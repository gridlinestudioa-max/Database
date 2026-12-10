(function(){
'use strict';

/* ---------- Column types and the starting column set (columns are edited in Settings) ---------- */
var TYPES={
  text: {label:'Text',                 w:100, flt:'text'},
  long: {label:'Long text',            w:0,   flt:'text'},
  pick: {label:'Text, dropdown filter',w:90,  flt:'pick'},
  date: {label:'Date',                 w:124, flt:'year'},
  check:{label:'Checkbox',             w:96,  flt:'bool'}
};
var DEFAULT_COLS=[
  {key:'pre',  label:'Prefix',      type:'text'},
  {key:'num',  label:'Number',      type:'text'},
  {key:'date', label:'Date',        type:'date'},
  {key:'desc', label:'Description', type:'long'},
  {key:'aprvd',label:'Aprvd',       type:'pick'},
  {key:'cad',  label:'Cad',         type:'pick'},
  {key:'web',  label:'Web',         type:'check'},
  {key:'obs',  label:'Obsolete',    type:'check'}
];
var COLS=[], COLMAP={};
var BLANK='__blank__', PREFKEY='pf-prefs-v2', PAGE=1000, BATCH=500;
var RESERVED={id:1,ts:1,sample:1};

/* ---------- Helpers ---------- */
var $=function(s,r){return (r||document).querySelector(s);};
function el(t,c,txt){var e=document.createElement(t); if(c) e.className=c; if(txt!=null) e.textContent=txt; return e;}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms);});}
function clamp(n,a,b){return Math.min(Math.max(n,a),b);}
function S(v){return v==null?'':String(v);}
function uuid(){
  if(window.crypto&&crypto.randomUUID) return crypto.randomUUID();
  var b=new Uint8Array(16); crypto.getRandomValues(b); b[6]=(b[6]&15)|64; b[8]=(b[8]&63)|128;
  var h=Array.prototype.map.call(b,function(x){return (x+256).toString(16).slice(1);}).join('');
  return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
}
function errText(e){return S(e&&(e.message||e.error_description||e.msg))||'unknown error';}
var coll=new Intl.Collator(undefined,{numeric:true,sensitivity:'base'});

var ISO=/^\d{4}-\d{2}-\d{2}$/;
function mkDate(y,m,d){
  if(m<1||m>12||d<1||d>31||y<1000||y>9999) return '';
  var dt=new Date(Date.UTC(y,m-1,d)); if(dt.getUTCMonth()!==m-1) return '';
  return y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
}
function parseDate(t){
  t=S(t).trim(); if(!t) return ''; var m;
  if((m=t.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/))) return mkDate(+m[1],+m[2],+m[3]);
  if((m=t.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/))){
    var y=+m[3]; if(m[3].length<=2) y=y<50?2000+y:1900+y; return mkDate(y,+m[1],+m[2]);
  }
  var d=new Date(t); if(!isNaN(d)) return mkDate(d.getFullYear(),d.getMonth()+1,d.getDate());
  return '';
}
function fmtDate(s){ if(!ISO.test(s||'')) return ''; var p=s.split('-'); return (+p[1])+'/'+(+p[2])+'/'+p[0]; }
function val(r,c){ return c.type==='check'?!!r[c.key]:S(r[c.key]); }
function blankRec(ts){ var o={id:uuid(),ts:ts}; COLS.forEach(function(c){o[c.key]=c.type==='check'?false:'';}); return o; }
function clean(r){
  var o={};
  for(var k in r){ if(!Object.prototype.hasOwnProperty.call(r,k)) continue; var v=r[k]; if(typeof v==='string'||typeof v==='boolean'||typeof v==='number') o[k]=v; }
  o.id=S(r.id); o.ts=+r.ts||0; if(r.sample) o.sample=true; else delete o.sample;
  COLS.forEach(function(c){ if(c.type==='check') o[c.key]=!!r[c.key]; else if(c.type==='date') o[c.key]=parseDate(r[c.key]); else o[c.key]=S(r[c.key]); });
  return o;
}
function rowToRec(row){ var o=Object.assign({},row.data||{}); o.id=row.id; o.ts=+row.ts||0; o.sample=!!row.sample; return clean(o); }
function recToRow(r,dbId){
  var data={};
  for(var k in r){ if(!Object.prototype.hasOwnProperty.call(r,k)||RESERVED[k]) continue; var v=r[k]; if(typeof v==='string'||typeof v==='boolean'||typeof v==='number') data[k]=v; }
  return {id:r.id,database_id:dbId,data:data,ts:Math.round(+r.ts||0),sample:!!r.sample};
}
function validCols(a){
  if(!Array.isArray(a)) return null; var seen={}, out=[];
  a.forEach(function(c){
    if(!c||typeof c.key!=='string'||!/^[a-z][a-z0-9_]{0,31}$/.test(c.key)||RESERVED[c.key]||seen[c.key]||!TYPES[c.type]) return;
    var lb=S(c.label).trim().slice(0,40); if(!lb) return;
    seen[c.key]=1; out.push({key:c.key,label:lb,type:c.type});
  });
  return out.length?out:null;
}
function plainCols(){return COLS.map(function(c){return {key:c.key,label:c.label,type:c.type};});}
function firstOf(type){for(var i=0;i<COLS.length;i++) if(COLS[i].type===type) return COLS[i]; return null;}

/* ---------- State ---------- */
var CFG=window.PF_CONFIG||{}, sb=null, session=null, recovery=/type=recovery/.test(location.hash);
var dbs=[], curDb=null, started=false, wired=false;
var state={q:'',scope:'all',flt:{},sort:[],cur:null,editing:null,follow:false};
var records=[], byId=new Map(), dataVer=0, view=[], viewDirty=true;
var ready=false, loadFailed=false, loadSeq=0, loadedAt=0, dl=null;
var pending=new Map(), wseq=0, flushing=false, failed=false, flushT=0;
var colsSaving=false, colsAgain=false, colsFailed=false;
var holdUntil=0, rafId=0, rt=0, toastT=0, pickVer=-1, curTerms={}, hayCache=new WeakMap();

function prefKey(){return PREFKEY+':'+(session?session.user.id:'');}
function loadPrefs(){try{return JSON.parse(localStorage.getItem(prefKey())||'{}')||{};}catch(e){return {};}}
function savePrefs(p){try{localStorage.setItem(prefKey(),JSON.stringify(Object.assign(loadPrefs(),p)));}catch(e){}}

/* ---------- Column schema (stored on the database row) ---------- */
function setCols(list){
  if(state.editing) commitEdit();
  COLS=list.map(function(c){return {key:c.key,label:c.label,type:c.type};});
  COLMAP={}; COLS.forEach(function(c){COLMAP[c.key]=c;});
  var f={}; COLS.forEach(function(c){f[c.key]=state.flt[c.key]||'';}); state.flt=f;
  state.sort=state.sort.filter(function(s){return COLMAP[s.k];});
  if(state.scope!=='all'&&!COLMAP[state.scope]) state.scope='all';
  records=records.map(clean); rebuild(); hayCache=new WeakMap(); pickVer=-1; viewDirty=true;
  buildHead(); syncControls(); if(!$('#ov').hidden) paintSettings(); render();
}
async function saveCols(){
  if(!curDb) return; var dbId=curDb.id; curDb.columns=plainCols();
  if(colsSaving){colsAgain=true; return;}
  colsSaving=true; setSave('saving');
  try{
    do{
      colsAgain=false;
      var res=await sb.from('databases').update({columns:plainCols()}).eq('id',dbId);
      if(res.error) throw res.error;
    }while(colsAgain&&curDb&&curDb.id===dbId);
    colsFailed=false; if(!pending.size&&!flushing&&!failed) setSave('saved');
  }catch(e){ colsFailed=true; setSave('error','Column changes not saved. Click to retry'); }
  finally{ colsSaving=false; }
}
function changeCols(list,msg,undo){
  if(!canWrite()){colMsg('Saving is not available right now.'); return false;}
  setCols(list); saveCols(); colMsg('');
  if(msg) toast(msg,undo?'Undo':null,undo||null);
  return true;
}

/* ---------- Records: kept in memory, written to Supabase in batches ---------- */
function rebuild(){ byId=new Map(records.map(function(r){return [r.id,r];})); dataVer++; viewDirty=true; }
function queue(ids,op){
  ids.forEach(function(id){pending.set(id,{op:op,v:++wseq});});
  failed=false; setSave('saving'); clearTimeout(flushT); flushT=setTimeout(flush,400);
}
function addRecords(list){ records=records.concat(list); rebuild(); queue(list.map(function(r){return r.id;}),'up'); }
function updateRec(id,patch){
  var old=byId.get(id); if(!old) return null;
  var nr=Object.assign({},old,patch);
  records=records.map(function(r){return r.id===id?nr:r;}); rebuild(); queue([id],'up'); return nr;
}
function delRecords(ids){
  var set=new Set(ids), gone=[];
  records=records.filter(function(r){ if(set.has(r.id)){gone.push(r); return false;} return true; });
  if(gone.length){ rebuild(); queue(gone.map(function(r){return r.id;}),'del'); }
  return gone;
}
async function flush(){
  if(flushing||!curDb||!pending.size) return; flushing=true; failed=false;
  var dbId=curDb.id;
  try{
    while(pending.size){
      var batch=Array.from(pending.entries()).slice(0,BATCH), ups=[], dels=[];
      batch.forEach(function(p){ if(p[1].op==='del') dels.push(p[0]); else { var r=byId.get(p[0]); if(r) ups.push(recToRow(r,dbId)); } });
      var res;
      if(ups.length){ res=await sb.from('records').upsert(ups,{onConflict:'id'}); if(res.error) throw res.error; }
      if(dels.length){ res=await sb.from('records').delete().in('id',dels); if(res.error) throw res.error; }
      batch.forEach(function(p){ if(pending.get(p[0])===p[1]) pending.delete(p[0]); });
    }
    if(!colsFailed) setSave('saved');
  }catch(e){
    failed=true; setSave('error','Not saved ('+errText(e)+'). Click to retry');
  }finally{ flushing=false; if(pending.size&&!failed) flushT=setTimeout(flush,400); paintStatus(); }
}
async function settle(){
  clearTimeout(flushT);
  for(var i=0;i<200&&(flushing||colsSaving);i++) await sleep(100);
  if(pending.size) await flush();
  for(var j=0;j<200&&(flushing||colsSaving);j++) await sleep(100);
  return !pending.size&&!failed&&!colsFailed;
}
function canWrite(){return !!curDb&&ready&&!loadFailed;}

/* ---------- Loading databases and records ---------- */
var DB_FIELDS='id,name,columns,created_at';
async function fetchDbs(){
  var res=await sb.from('databases').select(DB_FIELDS).order('created_at');
  if(res.error) throw res.error; return res.data||[];
}
async function loadRecords(){
  var seq=++loadSeq, dbId=curDb.id, all=[], from=0;
  try{
    for(;;){
      var res=await sb.from('records').select('id,data,ts,sample').eq('database_id',dbId).order('ts').order('id').range(from,from+PAGE-1);
      if(res.error) throw res.error;
      all=all.concat(res.data||[]); if(!res.data||res.data.length<PAGE) break; from+=PAGE;
    }
    if(seq!==loadSeq||!curDb||curDb.id!==dbId||pending.size||state.editing) return;
    records=all.map(rowToRec); rebuild(); ready=true; loadFailed=false; loadedAt=Date.now(); banner(''); setSave('saved'); render();
  }catch(e){
    if(seq!==loadSeq) return;
    ready=true; loadFailed=!records.length||loadFailed;
    banner("Couldn't load your records ("+errText(e)+"). Check your connection, then reload the page.");
    setSave('error','Not connected'); render();
  }
}
async function openDb(id){
  if(!(await settle())){ toast('Your last changes have not saved yet. Fix the connection, then switch.'); paintDbPicker(); return; }
  var d=dbs.filter(function(x){return x.id===id;})[0]||dbs[0]; if(!d) return;
  curDb=d; savePrefs({db:d.id});
  if(state.editing) cancelEdit();
  records=[]; ready=false; loadFailed=false; state.cur=null;
  state.q=''; state.scope='all'; state.flt={};
  var p=loadPrefs(); state.sort=(p.sort&&Array.isArray(p.sort[d.id])?p.sort[d.id]:[]).filter(function(s){return s&&typeof s.k==='string'&&(s.d===1||s.d===-1);});
  setCols(validCols(d.columns)||DEFAULT_COLS);
  paintDbPicker(); setSave('connecting'); render();
  await loadRecords();
}
async function startApp(){
  started=true; showApp();
  $('#who').textContent='Signed in as '+S(session.user.email); $('#who').title=S(session.user.email);
  setSave('connecting'); renderNow();
  try{
    dbs=await fetchDbs();
    if(!dbs.length){
      var res=await sb.from('databases').insert({name:'Personal Files',columns:DEFAULT_COLS}).select(DB_FIELDS).single();
      if(res.error) throw res.error; dbs=[res.data];
    }
  }catch(e){
    ready=true; loadFailed=true;
    banner("Couldn't reach your databases ("+errText(e)+"). If this is a new setup, run supabase/schema.sql in Supabase first.");
    setSave('error','Not connected'); render(); return;
  }
  var want=loadPrefs().db; await openDb(dbs.some(function(d){return d.id===want;})?want:dbs[0].id);
}
function stopApp(){
  started=false; curDb=null; dbs=[]; records=[]; rebuild(); pending.clear(); ready=false;
  $('#ov').hidden=true; $('#app').hidden=true;
}
async function refresh(){
  if(!started||!curDb||pending.size||flushing||colsSaving||state.editing||!$('#ov').hidden) return;
  try{
    var list=await fetchDbs(); if(!list.length) return; dbs=list;
    var d=dbs.filter(function(x){return x.id===curDb.id;})[0];
    if(!d){ await openDb(dbs[0].id); return; }
    curDb=d; paintDbPicker();
    var c=validCols(d.columns)||DEFAULT_COLS; if(JSON.stringify(c)!==JSON.stringify(COLS)) setCols(c);
    await loadRecords();
  }catch(e){}
}

/* ---------- Status text ---------- */
function setSave(kind,msg){
  var b=$('#save'); b.classList.remove('err'); b.disabled=true;
  if(kind==='saving') b.textContent='Saving…';
  else if(kind==='saved') b.textContent='All changes saved';
  else if(kind==='error'){ b.textContent=msg||'Not saved'; b.classList.add('err'); b.disabled=false; }
  else b.textContent='Connecting…';
}
function banner(msg){var b=$('#banner'); b.textContent=msg||''; b.hidden=!msg;}
function toast(msg,label,act){
  var t=$('#toast'); t.replaceChildren(el('span',null,msg));
  if(act){var b=el('button',null,label); b.type='button'; b.addEventListener('click',function(){t.hidden=true; act();}); t.append(b);}
  t.hidden=false; clearTimeout(toastT); toastT=setTimeout(function(){t.hidden=true;},act?8000:3200);
}

/* ---------- Search, filter, sort ---------- */
function colText(r,c){
  var v=r[c.key];
  if(c.type==='check') return v?c.label:'';
  if(c.type==='date') return S(v)+' '+fmtDate(v);
  return S(v);
}
function hay(r){
  var h=hayCache.get(r);
  if(h===undefined){h=COLS.map(function(c){return colText(r,c);}).join('\u0001').toLowerCase(); hayCache.set(r,h);}
  return h;
}
function parseQ(s){
  var inc=[],exc=[];
  (s.match(/-?"[^"]*"|\S+/g)||[]).forEach(function(t){
    var neg=false; if(t.length>1&&t.charAt(0)==='-'&&/^-["A-Za-z0-9]/.test(t)){neg=true; t=t.slice(1);}
    t=t.replace(/^"|"$/g,'').toLowerCase(); if(!t) return; (neg?exc:inc).push(t);
  });
  return {inc:inc,exc:exc};
}
function matchQ(r,q){
  var h=state.scope==='all'?hay(r):colText(r,COLMAP[state.scope]).toLowerCase(), i;
  for(i=0;i<q.inc.length;i++) if(h.indexOf(q.inc[i])<0) return false;
  for(i=0;i<q.exc.length;i++) if(h.indexOf(q.exc[i])>-1) return false;
  return true;
}
function anyFilter(){return COLS.some(function(c){return !!state.flt[c.key];});}
function passF(r){
  for(var i=0;i<COLS.length;i++){
    var c=COLS[i], f=state.flt[c.key], kind=TYPES[c.type].flt, v; if(!f) continue;
    if(kind==='text'){ if(S(r[c.key]).toLowerCase().indexOf(f.toLowerCase())<0) return false; }
    else if(kind==='year'){ v=S(r[c.key]).slice(0,4); if(f===BLANK){if(v) return false;} else if(v!==f) return false; }
    else if(kind==='pick'){ v=S(r[c.key]); if(f===BLANK){if(v) return false;} else if(v!==f) return false; }
    else if(kind==='bool'){ if(f==='1'&&!r[c.key]) return false; if(f==='0'&&r[c.key]) return false; }
  }
  return true;
}
function mkCmp(){
  var keys=state.sort.filter(function(s){return COLMAP[s.k];});
  return function(a,b){
    for(var i=0;i<keys.length;i++){
      var s=keys[i], c=COLMAP[s.k], va=val(a,c), vb=val(b,c), r;
      if(c.type==='check'){ r=((va?1:0)-(vb?1:0))*s.d; }
      else{
        var ea=!va, eb=!vb; if(ea||eb){ if(ea&&eb) continue; return ea?1:-1; }
        r=(c.type==='date'?(va<vb?-1:va>vb?1:0):coll.compare(va,vb))*s.d;
      }
      if(r) return r;
    }
    return (a.ts-b.ts)||(a.id<b.id?-1:1);
  };
}
function computeView(){
  var q=parseQ(state.q), hasQ=q.inc.length||q.exc.length;
  var rows=anyFilter()?records.filter(passF):records.slice();
  if(hasQ) rows=rows.filter(function(r){return matchQ(r,q);});
  rows.sort(mkCmp()); view=rows;
}
function hasQuery(){var q=parseQ(state.q); return q.inc.length>0||q.exc.length>0;}
function hlTerms(){
  var q=parseQ(state.q), t={};
  COLS.forEach(function(c){
    var a=(state.scope==='all'||state.scope===c.key)?q.inc.slice():[];
    if(TYPES[c.type].flt==='text'&&state.flt[c.key]) a.push(state.flt[c.key].toLowerCase());
    t[c.key]=a;
  });
  return t;
}
function hl(text,terms){
  var f=document.createDocumentFragment(); text=S(text);
  if(!terms.length||!text){f.append(text); return f;}
  var low=text.toLowerCase(); if(low.length!==text.length){f.append(text); return f;}
  var ranges=[];
  terms.forEach(function(t){var i=0; if(!t) return; while((i=low.indexOf(t,i))>-1){ranges.push([i,i+t.length]); i+=t.length;}});
  if(!ranges.length){f.append(text); return f;}
  ranges.sort(function(a,b){return a[0]-b[0];});
  var merged=[ranges[0].slice()];
  for(var k=1;k<ranges.length;k++){var l=merged[merged.length-1]; if(ranges[k][0]<=l[1]) l[1]=Math.max(l[1],ranges[k][1]); else merged.push(ranges[k].slice());}
  var pos=0;
  merged.forEach(function(r){ if(r[0]>pos) f.append(text.slice(pos,r[0])); f.append(el('mark',null,text.slice(r[0],r[1]))); pos=r[1]; });
  if(pos<text.length) f.append(text.slice(pos));
  return f;
}

/* ---------- Rendering: every matching row is shown, no pages ---------- */
function held(){return !!state.editing||Date.now()<holdUntil;}
function render(){
  if(rafId) return;
  rafId=requestAnimationFrame(function(){
    rafId=0;
    if(held()){clearTimeout(rt); rt=setTimeout(render,160); return;}
    paint();
  });
}
function renderNow(){ if(rafId){cancelAnimationFrame(rafId); rafId=0;} paint(); }
function idle(){holdUntil=Date.now()+700; clearTimeout(rt); rt=setTimeout(render,740);}

function paint(){
  if(viewDirty){computeView(); viewDirty=false;}
  curTerms=hlTerms();
  var frag=document.createDocumentFragment();
  view.forEach(function(r){frag.append(rowEl(r));});
  $('#tb').replaceChildren(frag);
  paintEmpty(); paintHeads(); paintPickers(); paintChips(); paintStatus();
  if(state.follow){ var tr=$('#tb tr.cur'); if(tr) revealRow(tr); state.follow=false; }
}
function revealRow(tr){
  var w=$('#gridwrap'), g=w.getBoundingClientRect(), r=tr.getBoundingClientRect(), hh=60;
  if(r.top-g.top<hh) w.scrollTop-=hh-(r.top-g.top); else if(r.bottom>g.bottom) w.scrollTop+=r.bottom-g.bottom;
}
function isObs(r){return !!(COLMAP.obs&&COLMAP.obs.type==='check'&&r.obs);}
function rowEl(r){
  var tr=document.createElement('tr'); tr.dataset.id=r.id;
  if(r.id===state.cur) tr.classList.add('cur'); if(isObs(r)) tr.classList.add('isobs');
  tr.append(el('td','sel'));
  COLS.forEach(function(c){tr.append(cellEl(r,c));});
  var act=el('td','act');
  var cp=el('button','rb rb-copy','Copy'); cp.type='button'; cp.title='Copy a one-line summary of this record';
  var dl_=el('button','rb rb-del','Delete'); dl_.type='button'; dl_.title='Delete this record';
  act.append(cp,dl_); tr.append(act); return tr;
}
function cellEl(r,c){
  var td=document.createElement('td'); td.dataset.col=c.key;
  if(c.type==='check'){
    td.className='c chk c-'+c.key;
    var cb=document.createElement('input'); cb.type='checkbox'; cb.checked=!!r[c.key];
    cb.setAttribute('aria-label',c.label+' for '+recName(r)); td.append(cb);
  } else fillCell(td,r,c);
  return td;
}
function fillCell(td,r,c){
  td.className='c c-'+c.key; td.replaceChildren();
  var v=el('div','v'); v.tabIndex=0; v.title='Click to edit';
  v.append(hl(c.type==='date'?fmtDate(r[c.key]):val(r,c),curTerms[c.key]||[]));
  if(isObs(r)&&c===firstOf('long')){v.classList.add('hasobs'); v.append(el('span','obsmark',COLMAP.obs.label.toUpperCase()));}
  td.append(v);
}
function recName(r){
  var a=COLS.filter(function(c){return c.type==='text'||c.type==='pick';}).slice(0,2).map(function(c){return S(r[c.key]);}).filter(Boolean);
  return a.join('-')||'record';
}
function paintEmpty(){
  var e=$('#empty'); e.replaceChildren();
  if(!ready){ e.append(el('h2',null,'Loading your records…')); e.hidden=false; return; }
  if(loadFailed&&!records.length){ e.append(el('h2',null,'Records could not be loaded'),el('p',null,'See the message above. Nothing has been changed.')); e.hidden=false; return; }
  if(!records.length){
    e.append(el('h2',null,'No records yet'),el('p',null,'Add a record, import a CSV from Settings, or load a few sample records to try the sorting, filters and keyword search.'));
    var a=el('div','acts');
    a.append(mkBtn('+ New record',newRecord,true),mkBtn('Import CSV',function(){openSet('import');}),mkBtn('Load 10 sample records',loadSamples));
    e.append(a); e.hidden=false; return;
  }
  if(!view.length){
    e.append(el('h2',null,'No records match'),el('p',null,'Try fewer words, or clear the search and filters.'));
    var a2=el('div','acts'); a2.append(mkBtn('Clear search & filters',function(){clearAll(true);},true)); e.append(a2); e.hidden=false; return;
  }
  e.hidden=true;
}
function mkBtn(label,fn,primary){var b=el('button','btn'+(primary?' primary':''),label); b.type='button'; b.addEventListener('click',fn); return b;}

function paintHeads(){
  var multi=state.sort.length>1;
  Array.prototype.forEach.call($('#hdr').children,function(th){
    var k=th.dataset.col; if(!k) return;
    var i=state.sort.findIndex(function(s){return s.k===k;}), arr=$('.arr',th);
    if(i<0){th.setAttribute('aria-sort','none'); arr.textContent='▲▼';}
    else{th.setAttribute('aria-sort',state.sort[i].d===1?'ascending':'descending'); arr.textContent=(state.sort[i].d===1?'▲':'▼')+(multi?(i+1):'');}
  });
  Array.prototype.forEach.call($('#flt').querySelectorAll('.f'),function(f){f.classList.toggle('on',!!state.flt[f.dataset.f]);});
}
function distinct(k){
  var m=new Set(); records.forEach(function(r){var v=S(r[k]); if(v) m.add(v);});
  return Array.from(m).sort(function(a,b){return coll.compare(a,b);}).slice(0,400);
}
function fillSelect(k,first,blank,vals){
  var s=$('select[data-f="'+k+'"]'); if(!s) return; var cur=state.flt[k]||'';
  var opts=[['',first],[BLANK,blank]].concat(vals.map(function(v){return [v,v];}));
  if(cur&&cur!==BLANK&&vals.indexOf(cur)<0) opts.push([cur,cur]);
  s.replaceChildren.apply(s,opts.map(function(p){var o=el('option',null,p[1]); o.value=p[0]; return o;})); s.value=cur;
}
function paintPickers(){
  if(pickVer===dataVer) return; pickVer=dataVer;
  COLS.forEach(function(c){
    if(c.type==='pick') fillSelect(c.key,'All','(blank)',distinct(c.key));
    else if(c.type==='date'){
      var ys=new Set(); records.forEach(function(r){var v=S(r[c.key]); if(v) ys.add(v.slice(0,4));});
      fillSelect(c.key,'All years','(no date)',Array.from(ys).sort().reverse());
    }
  });
}
var STOP=new Set('the and for with from this that are was were not but all any can per via into onto out off new old set one two see also etc has have had its our your their'.split(' '));
function paintChips(){
  var box=$('#chips'), n=view.length, longs=COLS.filter(function(c){return c.type==='long';});
  if(!n||!longs.length){box.hidden=true; return;}
  var q=parseQ(state.q), counts=new Map();
  view.forEach(function(r){
    var txt=longs.map(function(c){return S(r[c.key]);}).join(' ').toLowerCase(); if(!txt.trim()) return;
    var seen=new Set(txt.match(/[a-z][a-z0-9'\-]{2,}/g)||[]);
    seen.forEach(function(w){ if(!STOP.has(w)) counts.set(w,(counts.get(w)||0)+1); });
  });
  var list=Array.from(counts).filter(function(p){
    var w=p[0]; if(n>1&&p[1]===n) return false;
    return !q.inc.some(function(t){return t.indexOf(w)>-1||w.indexOf(t)>-1;});
  }).sort(function(a,b){return b[1]-a[1]||(a[0]<b[0]?-1:1);}).slice(0,18);
  if(!list.length){box.hidden=true; return;}
  var nodes=[el('span','lbl',hasQuery()?'Narrow by:':'Common words:')];
  list.forEach(function(p){
    var b=el('button','chip'); b.type='button'; b.dataset.w=p[0];
    b.append(el('span',null,p[0]),el('small',null,String(p[1]))); b.title='Search for '+p[0]; nodes.push(b);
  });
  box.replaceChildren.apply(box,nodes); box.hidden=false;
}
function curIndex(){ if(!state.cur) return -1; for(var i=0;i<view.length;i++) if(view[i].id===state.cur) return i; return -1; }
function paintStatus(){
  var n=view.length, total=records.length, i=curIndex();
  $('#nTot').textContent=n;
  var pos=$('#nPos'); if(document.activeElement!==pos) pos.value=i>=0?String(i+1):'';
  $('#nFirst').disabled=$('#nPrev').disabled=!n||i===0; $('#nNext').disabled=$('#nLast').disabled=!n||i===n-1;
  var f=anyFilter()||hasQuery(); $('#ftxt').textContent=f?'Filtered':'Unfiltered'; $('#fstat').classList.toggle('on',f);
  $('#hits').textContent=f?(n+' of '+total):(total+(total===1?' record':' records'));
  $('#qclr').hidden=!state.q;
  $('#bNew').disabled=!canWrite();
  $('#bRmSample').hidden=!records.some(function(r){return r.sample;});
  $('#bClear').disabled=!f;
}
function paintDbPicker(){
  var s=$('#dbPick');
  var opts=dbs.map(function(d){var o=el('option',null,d.name); o.value=d.id; return o;});
  var nw=el('option',null,'+ New database…'); nw.value='__new__'; opts.push(nw);
  s.replaceChildren.apply(s,opts); if(curDb) s.value=curDb.id;
  var name=curDb?curDb.name:'Personal Files';
  $('#dbTitle').textContent=name; document.title=name+' · Personal Files';
}

/* ---------- Header and filter controls (rebuilt when columns change) ---------- */
function buildHead(){
  var cg=$('#cg'), hdr=$('#hdr'), flt=$('#flt'), minW=26+96;
  cg.replaceChildren(); hdr.replaceChildren(); flt.replaceChildren();
  function colw(w){var c=document.createElement('col'); if(w) c.style.width=w+'px'; return c;}
  cg.append(colw(26)); hdr.append(el('th')); flt.append(el('th'));
  COLS.forEach(function(c){
    var w=TYPES[c.type].w; minW+=w||300; cg.append(colw(w));
    var th=el('th'); th.dataset.col=c.key; th.setAttribute('aria-sort','none');
    var b=el('button','hbtn'); b.type='button'; b.title='Click to sort. Shift+click adds a second sort.';
    b.append(el('span',null,c.label),el('span','arr','▲▼')); th.append(b); hdr.append(th);
    var fh=el('th'), ctl, kind=TYPES[c.type].flt;
    if(kind==='text'){ctl=el('input','f'); ctl.type='text'; ctl.placeholder='Filter'; ctl.autocomplete='off';}
    else{
      ctl=el('select','f');
      if(kind==='bool'){[['','Any'],['1','Yes'],['0','No']].forEach(function(p){var o=el('option',null,p[1]); o.value=p[0]; ctl.append(o);});}
    }
    ctl.dataset.f=c.key; ctl.setAttribute('aria-label','Filter '+c.label); fh.append(ctl); flt.append(fh);
  });
  cg.append(colw(96)); hdr.append(el('th')); flt.append(el('th'));
  $('#grid').style.minWidth=Math.max(minW,600)+'px';
  var sc=$('#scope'), o0=el('option',null,'All columns'); o0.value='all'; sc.replaceChildren(o0);
  COLS.forEach(function(c){var o=el('option',null,c.label); o.value=c.key; sc.append(o);});
  pickVer=-1;
}
function syncControls(){
  $('#q').value=state.q; $('#scope').value=state.scope;
  Array.prototype.forEach.call($('#flt').querySelectorAll('.f'),function(f){f.value=state.flt[f.dataset.f]||'';});
}
function saveSort(){ if(!curDb) return; var p=loadPrefs(), m=p.sort&&typeof p.sort==='object'&&!Array.isArray(p.sort)?p.sort:{}; m[curDb.id]=state.sort; savePrefs({sort:m}); }
function toggleSort(k,multi){
  var i=state.sort.findIndex(function(s){return s.k===k;});
  if(!multi){
    if(i===0&&state.sort.length===1){ if(state.sort[0].d===1) state.sort=[{k:k,d:-1}]; else state.sort=[]; }
    else state.sort=[{k:k,d:1}];
  } else {
    if(i<0) state.sort.push({k:k,d:1}); else if(state.sort[i].d===1) state.sort[i]={k:k,d:-1}; else state.sort.splice(i,1);
  }
  saveSort(); viewDirty=true; render();
}
function setFilter(k,v){state.flt[k]=v; viewDirty=true; render();}
function setQuery(v){state.q=v; $('#q').value=v; viewDirty=true; render();}
function clearAll(keepSort){
  state.q=''; state.scope='all'; Object.keys(state.flt).forEach(function(k){state.flt[k]='';});
  if(!keepSort){state.sort=[]; saveSort();}
  syncControls(); viewDirty=true; pickVer=-1; render();
}

/* ---------- Editing ---------- */
function cellOf(id,key){return $('#tb tr[data-id="'+id+'"] td[data-col="'+key+'"]');}
function startEdit(td){
  if(!canWrite()||!td) return;
  var tr=td.parentElement, id=tr.dataset.id, key=td.dataset.col, c=COLMAP[key], rec=byId.get(id);
  if(!rec||!c||c.type==='check') return;
  if(state.editing) commitEdit();
  setCur(id);
  var ed;
  if(c.type==='long'){ed=document.createElement('textarea'); ed.rows=2; ed.value=S(rec[key]);}
  else{ed=document.createElement('input'); ed.type=c.type==='date'?'date':'text'; ed.value=S(rec[key]); ed.autocomplete='off';}
  ed.className='ed'; ed.setAttribute('aria-label',c.label);
  td.replaceChildren(ed);
  state.editing={id:id,key:key,td:td,ed:ed};
  ed.addEventListener('keydown',edKey); ed.addEventListener('blur',function(){commitEdit();});
  if(c.type==='long'){ed.addEventListener('input',function(){ed.style.height='auto'; ed.style.height=Math.max(ed.scrollHeight+2,40)+'px';}); ed.style.height=Math.max(ed.scrollHeight+2,40)+'px';}
  ed.focus(); if(c.type!=='date'&&ed.select) ed.select();
}
function commitEdit(){
  var e=state.editing; if(!e) return; state.editing=null;
  var rec=byId.get(e.id), c=COLMAP[e.key]; if(!rec||!c) return;
  var v=c.type==='date'?parseDate(e.ed.value):e.ed.value.trim();
  if(v!==S(rec[e.key])){ var p={}; p[e.key]=v; rec=updateRec(e.id,p); state.follow=true; }
  if(e.td.isConnected) fillCell(e.td,rec,c); idle(); paintStatus();
}
function cancelEdit(){
  var e=state.editing; if(!e) return; state.editing=null;
  var rec=byId.get(e.id); if(rec&&COLMAP[e.key]&&e.td.isConnected) fillCell(e.td,rec,COLMAP[e.key]);
}
function editable(tr){return Array.prototype.filter.call(tr.children,function(x){return x.classList.contains('c')&&!x.classList.contains('chk');});}
function nextCell(td,dir){
  var tr=td.parentElement, cells=editable(tr), i=cells.indexOf(td)+dir;
  if(i>=0&&i<cells.length) return cells[i];
  var other=dir>0?tr.nextElementSibling:tr.previousElementSibling; if(!other) return null;
  var oc=editable(other); return dir>0?oc[0]:oc[oc.length-1];
}
function edKey(e){
  var ed=state.editing; if(!ed) return; var c=COLMAP[ed.key];
  if(e.key==='Escape'){e.preventDefault(); var t=ed.td; cancelEdit(); var v=$('.v',t); if(v) v.focus(); return;}
  if(e.key==='Enter'&&!(c&&c.type==='long'&&e.shiftKey)){e.preventDefault(); var t2=ed.td; commitEdit(); var v2=$('.v',t2); if(v2) v2.focus(); return;}
  if(e.key==='Tab'){e.preventDefault(); var nx=nextCell(ed.td,e.shiftKey?-1:1); commitEdit(); if(nx) startEdit(nx);}
}
function setCur(id){
  state.cur=id;
  Array.prototype.forEach.call($('#tb').children,function(tr){tr.classList.toggle('cur',tr.dataset.id===id);});
  paintStatus();
}
function newRecord(){
  if(!canWrite()) return;
  if(state.editing) commitEdit();
  var cleared=anyFilter()||hasQuery(); if(cleared) clearAll(true);
  var r=blankRec(Date.now());
  addRecords([r]); state.cur=r.id; state.follow=true; holdUntil=0; renderNow();
  var first=COLS.filter(function(c){return c.type!=='check';})[0];
  if(first) startEdit(cellOf(r.id,first.key));
  if(cleared) toast('Search and filters cleared so the new record shows.');
}
function deleteRec(id){
  if(!canWrite()) return; if(state.editing) commitEdit();
  var gone=delRecords([id]); if(!gone.length) return;
  if(state.cur===id) state.cur=null; holdUntil=0; render();
  toast('Record deleted.','Undo',function(){addRecords(gone); state.cur=gone[0].id; state.follow=true; holdUntil=0; render();});
}
function copyText(t,ok){
  function fail(){toast('Copy was blocked here. Select the text and press Ctrl+C.');}
  try{navigator.clipboard.writeText(t).then(function(){toast(ok);},fail);}catch(e){fail();}
}
function summary(r){
  var d=firstOf('date'), l=firstOf('long');
  return [recName(r),d?fmtDate(r[d.key]):'',l?S(r[l.key]).replace(/\s*\n\s*/g,' '):''].filter(Boolean).join('  ');
}

/* ---------- Samples ---------- */
function loadSamples(){
  if(!canWrite()) return;
  var S0=[
    ['TAX','2024','2025-02-14',"2024 federal return, filed\nW-2s and 1099s attached",'JD','MS',false,false],
    ['TAX','2023','2024-03-02','2023 state return and receipts','JD','MS',false,false],
    ['HOME','001','2022-06-30','Lease agreement, 12 months, signed copy','JD','',false,false],
    ['HOME','002','2023-06-15','Lease renewal and rent increase notice','JD','',true,false],
    ['AUTO','101','2021-09-12','Title and registration, 2014 sedan','','AB',true,false],
    ['AUTO','102','2024-01-08','Insurance policy declarations page','JD','AB',false,false],
    ['INS','010','2020-11-03',"Renter's insurance policy (replaced)",'','',false,true],
    ['TRIP','204','2025-07-19','Flight confirmations and hotel booking, summer trip','','',false,false],
    ['WORK','300','2023-04-21','Offer letter and benefits summary','JD','MS',false,false],
    ['PHOTO','500','2019-08-05','Scanned family photos, box 2','','AB',true,false]
  ];
  var t=Date.now();
  addRecords(S0.map(function(a,i){var r=blankRec(t+i); Object.assign(r,{pre:a[0],num:a[1],date:a[2],desc:a[3],aprvd:a[4],cad:a[5],web:a[6],obs:a[7],sample:true}); return clean(r);}));
  toast('Loaded 10 sample records. Remove them any time from the tool strip.'); render();
}
function removeSamples(){
  var ids=records.filter(function(r){return r.sample;}).map(function(r){return r.id;}); if(!ids.length||!canWrite()) return;
  var gone=delRecords(ids); state.cur=null; render();
  toast('Removed '+gone.length+' sample records.','Undo',function(){addRecords(gone); render();});
}

/* ---------- CSV ---------- */
function parseCSV(text){
  text=text.replace(/^﻿/,''); var first=text.split(/\r?\n/,1)[0]||'';
  var best=[['\t',(first.match(/\t/g)||[]).length],[';',(first.match(/;/g)||[]).length],[',',(first.match(/,/g)||[]).length]].sort(function(a,b){return b[1]-a[1];})[0];
  var D=best[1]?best[0]:',', rows=[], row=[], f='', q=false;
  for(var i=0;i<text.length;i++){
    var ch=text[i];
    if(q){ if(ch==='"'){ if(text[i+1]==='"'){f+='"'; i++;} else q=false; } else f+=ch; }
    else if(ch==='"'&&f==='') q=true;
    else if(ch===D){row.push(f); f='';}
    else if(ch==='\n'||ch==='\r'){ if(ch==='\r'&&text[i+1]==='\n') i++; row.push(f); f=''; rows.push(row); row=[]; }
    else f+=ch;
  }
  if(f!==''||row.length){row.push(f); rows.push(row);}
  return rows.filter(function(r){return r.some(function(c){return S(c).trim()!=='';});});
}
var SYN={pre:['prefix','pre'],num:['number','num','no','no.','#'],date:['date'],desc:['description','desc','name','title','file','details'],aprvd:['aprvd','approved','approval','approver'],cad:['cad','drafter'],web:['web'],obs:['obsolete','obs']};
function mapHeader(h){
  var k=S(h).trim().toLowerCase(); if(!k) return null;
  for(var i=0;i<COLS.length;i++) if(COLS[i].label.toLowerCase()===k) return COLS[i].key;
  for(var key in SYN) if(COLMAP[key]&&SYN[key].indexOf(k)>-1) return key;
  return null;
}
function truthy(v){return /^(1|y|yes|true|x|t|-1|✓|✔)$/i.test(S(v).trim());}
function rowsToRecords(rows){
  if(!rows.length) return [];
  var map=rows[0].map(mapHeader), hits=map.filter(Boolean).length, start=1;
  if(hits<Math.min(2,COLS.length)){map=COLS.map(function(c){return c.key;}); start=0;}
  var t=Date.now(), out=[];
  for(var i=start;i<rows.length;i++){
    var o=blankRec(t+out.length), any=false;
    map.forEach(function(k,j){
      var c=k&&COLMAP[k]; if(!c) return; var raw=S(rows[i][j]), v=raw.trim();
      if(c.type==='check') o[k]=truthy(v);
      else if(c.type==='date') o[k]=parseDate(v);
      else if(c.type==='long') o[k]=raw.replace(/^\s+|\s+$/g,'');
      else o[k]=v;
      if(c.type!=='check'&&o[k]) any=true;
    });
    if(any) out.push(o);
  }
  return out;
}
function toCSV(rows){
  function q(v){v=String(v); return /[",\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
  var out=[COLS.map(function(c){return q(c.label);}).join(',')];
  rows.forEach(function(r){out.push(COLS.map(function(c){return q(c.type==='check'?(r[c.key]?'Yes':'No'):S(r[c.key]));}).join(','));});
  return out.join('\r\n')+'\r\n';
}
function allRows(){return records.slice().sort(function(a,b){return (a.ts-b.ts)||(a.id<b.id?-1:1);});}
function csvName(){
  var d=new Date(), base=S(curDb&&curDb.name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'database';
  return base+'-'+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'.csv';
}
function ioMsg(t){$('#ioMsg').textContent=t;}
function saveCSV(rows){
  if(!rows.length){ioMsg('Nothing to export.'); return;}
  var url=URL.createObjectURL(new Blob(['﻿'+toCSV(rows)],{type:'text/csv;charset=utf-8'}));
  var a=el('a'); a.href=url; a.download=csvName(); document.body.append(a); a.click(); a.remove();
  setTimeout(function(){URL.revokeObjectURL(url);},4000); ioMsg('CSV downloaded: '+rows.length+' records.');
}
function doImport(){
  if(!canWrite()){ioMsg('Saving is not available right now.'); return;}
  var text=$('#ioText').value; if(!text.trim()){ioMsg('Choose a file or paste some rows first.'); return;}
  var recs=rowsToRecords(parseCSV(text));
  if(!recs.length){ioMsg('No usable rows found. Check that the first row holds column names.'); return;}
  addRecords(recs); $('#ioText').value=''; $('#ioFile').value=''; ioMsg('Imported '+recs.length+' records.'); holdUntil=0; render();
}

/* ---------- Settings dialog: database, columns, import, export ---------- */
function colMsg(t){$('#colMsg').textContent=t||'';}
function dbMsg(t){$('#dbMsg').textContent=t||'';}
function openSet(focus){
  if(state.editing) commitEdit();
  $('#ov').hidden=false; ioMsg(''); colMsg(''); dbMsg(''); $('#ioOut').hidden=true; $('#dbDelRow').hidden=true; paintSettings();
  if(focus==='import'){ $('#ioFile').scrollIntoView({block:'center'}); $('#ioFile').focus(); }
  else if(focus==='newdb'){ $('#dbNew').focus(); }
  else $('#dclose').focus();
}
function closeSet(){$('#ov').hidden=true; $('#bSet').focus();}
function paintSettings(){
  var ae=document.activeElement, keep=ae&&ae.closest&&ae.closest('#colList')?{k:ae.dataset.k,a:ae.dataset.act||'name'}:null;
  var w=canWrite(), list=$('#colList'), n=COLS.length;
  if(document.activeElement!==$('#dbName')) $('#dbName').value=curDb?curDb.name:'';
  $('#dbName').disabled=$('#dbDel').disabled=!w;
  list.replaceChildren.apply(list,COLS.map(function(c,i){
    var row=el('div','colrow');
    var inp=el('input'); inp.type='text'; inp.value=c.label; inp.maxLength=40; inp.dataset.k=c.key; inp.disabled=!w; inp.setAttribute('aria-label','Name of column '+(i+1));
    function ib(act,txt,label,dis){var b=el('button','ib'+(act==='del'?' del':''),txt); b.type='button'; b.dataset.k=c.key; b.dataset.act=act; b.title=label; b.setAttribute('aria-label',label+': '+c.label); b.disabled=!w||dis; return b;}
    row.append(inp,el('span','ty',TYPES[c.type].label),ib('up','▲','Move left',i===0),ib('down','▼','Move right',i===n-1),ib('del','✕','Remove column',n<=1));
    return row;
  }));
  if(keep){ var t=keep.a==='name'?$('#colList input[data-k="'+keep.k+'"]'):$('#colList button[data-k="'+keep.k+'"][data-act="'+keep.a+'"]'); if(t&&!t.disabled) t.focus(); }
  $('#ncName').disabled=$('#ncType').disabled=$('#ncAdd').disabled=!w;
  $('#ioHint').textContent='The first row should hold column names: '+COLS.map(function(c){return c.label;}).join(', ')+'. Rows are added to this database.';
  $('#exAll').textContent='Download all ('+records.length+')'; $('#exView').textContent='Download current view ('+view.length+')';
  $('#ioGo').disabled=!w;
}
function labelTaken(lb,exceptKey){lb=lb.toLowerCase(); return COLS.some(function(c){return c.key!==exceptKey&&c.label.toLowerCase()===lb;});}
function renameCol(k,raw){
  var c=COLMAP[k]; if(!c) return; var lb=S(raw).trim().slice(0,40);
  if(lb===c.label) return;
  if(!lb){colMsg('A column needs a name.'); paintSettings(); return;}
  if(labelTaken(lb,k)){colMsg('Another column is already called '+lb+'.'); paintSettings(); return;}
  changeCols(COLS.map(function(x){return x.key===k?{key:x.key,label:lb,type:x.type}:x;}));
}
function moveCol(k,dir){
  var i=COLS.findIndex(function(c){return c.key===k;}), j=i+dir; if(i<0||j<0||j>=COLS.length) return;
  var a=COLS.slice(), t=a[i]; a[i]=a[j]; a[j]=t; changeCols(a);
}
function removeCol(k){
  if(COLS.length<=1){colMsg('Keep at least one column.'); return;}
  var prev=COLS.slice(), c=COLMAP[k], dbId=curDb.id; if(!c) return;
  changeCols(COLS.filter(function(x){return x.key!==k;}),'Removed the '+c.label+' column.',function(){ if(canWrite()&&curDb.id===dbId){setCols(prev); saveCols();} });
}
function addCol(){
  var lb=$('#ncName').value.trim().slice(0,40), type=$('#ncType').value;
  if(!lb){colMsg('Type a name for the new column.'); $('#ncName').focus(); return;}
  if(labelTaken(lb)){colMsg('Another column is already called '+lb+'.'); return;}
  if(!TYPES[type]) return;
  var key; do{ key='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5); }while(COLMAP[key]);
  if(changeCols(COLS.concat([{key:key,label:lb,type:type}]),'Added the '+lb+' column.')){ $('#ncName').value=''; $('#ncName').focus(); }
}
function dbNameTaken(n,exceptId){n=n.toLowerCase(); return dbs.some(function(d){return d.id!==exceptId&&d.name.toLowerCase()===n;});}
async function renameDb(){
  if(!curDb||!canWrite()) return; var n=$('#dbName').value.trim().slice(0,60);
  if(n===curDb.name) return;
  if(!n){dbMsg('A database needs a name.'); $('#dbName').value=curDb.name; return;}
  if(dbNameTaken(n,curDb.id)){dbMsg('You already have a database called '+n+'.'); return;}
  var d=curDb, old=d.name; d.name=n; paintDbPicker(); dbMsg('');
  var res=await sb.from('databases').update({name:n}).eq('id',d.id);
  if(res.error){ d.name=old; paintDbPicker(); if(!$('#ov').hidden) $('#dbName').value=old; dbMsg('Rename not saved: '+errText(res.error)); }
  else toast('Database renamed to '+n+'.');
}
async function createDb(){
  var n=$('#dbNew').value.trim().slice(0,60);
  if(!n){dbMsg('Type a name for the new database.'); $('#dbNew').focus(); return;}
  if(dbNameTaken(n)){dbMsg('You already have a database called '+n+'.'); return;}
  var cols=$('#dbCopy').checked?plainCols():DEFAULT_COLS;
  $('#dbAdd').disabled=true; dbMsg('');
  var res=await sb.from('databases').insert({name:n,columns:cols}).select(DB_FIELDS).single();
  $('#dbAdd').disabled=false;
  if(res.error){dbMsg('Could not create it: '+errText(res.error)); return;}
  dbs.push(res.data); $('#dbNew').value=''; closeSet(); await openDb(res.data.id);
  toast('Created the '+n+' database.');
}
async function deleteDb(){
  if(!curDb) return;
  if($('#dbDelName').value.trim()!==curDb.name){dbMsg('Type the name exactly as shown to confirm: '+curDb.name); return;}
  if(dbs.length<=1){dbMsg('Create another database before deleting your only one.'); return;}
  if(!(await settle())){dbMsg('Your last changes have not saved yet. Try again in a moment.'); return;}
  var d=curDb; $('#dbDelGo').disabled=true;
  var res=await sb.from('databases').delete().eq('id',d.id);
  $('#dbDelGo').disabled=false;
  if(res.error){dbMsg('Could not delete it: '+errText(res.error)); return;}
  dbs=dbs.filter(function(x){return x.id!==d.id;}); closeSet(); await openDb(dbs[0].id);
  toast('Deleted the '+d.name+' database and its records.');
}

/* ---------- Sign-in screen ---------- */
var amode='signin';
function aMsg(t,ok){var m=$('#aMsg'); m.textContent=t||''; m.classList.toggle('ok',!!ok);}
function showAuth(mode,msg,ok){
  amode=mode; $('#auth').hidden=false;
  var signup=mode==='signup', forgot=mode==='forgot', reset=mode==='reset';
  $('#aTitle').textContent=reset?'Set a new password':signup?'Create your account':forgot?'Reset your password':'Personal Files';
  $('#aLead').textContent=reset?'Choose a new password for your account.':signup?'Use an email you can open: a confirmation link is sent there.':forgot?'Enter your email and a reset link will be sent to it.':'Sign in to open your file databases.';
  $('#aEmailWrap').hidden=reset; $('#aPassWrap').hidden=forgot; $('#aPass2Wrap').hidden=!(signup||reset);
  $('#aPass').autocomplete=signup||reset?'new-password':'current-password';
  $('#aGo').textContent=reset?'Save new password':signup?'Create account':forgot?'Send reset link':'Sign in';
  $('#aSwap').textContent=mode==='signin'?'Create an account':'Back to sign in';
  $('#aForgot').hidden=mode!=='signin'; $('#aSwap').hidden=reset;
  $('#aPass').value=''; $('#aPass2').value=''; aMsg(msg||'',ok);
  setTimeout(function(){ var f=reset?$('#aPass'):$('#aEmail'); if(f&&!f.disabled) f.focus(); },0);
}
function showApp(){ $('#auth').hidden=true; $('#app').hidden=false; }
async function submitAuth(e){
  e.preventDefault(); if(!sb) return;
  var email=$('#aEmail').value.trim(), pw=$('#aPass').value, pw2=$('#aPass2').value, go=$('#aGo'), res;
  var back=location.origin+location.pathname;
  if(amode!=='reset'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){aMsg('Enter your email address.'); return;}
  if((amode==='signup'||amode==='reset')){ if(pw.length<8){aMsg('Use at least 8 characters for the password.'); return;} if(pw!==pw2){aMsg('The two passwords do not match.'); return;} }
  if(amode==='signin'&&!pw){aMsg('Enter your password.'); return;}
  go.disabled=true; aMsg('');
  try{
    if(amode==='signin'){ res=await sb.auth.signInWithPassword({email:email,password:pw}); if(res.error) throw res.error; }
    else if(amode==='signup'){
      res=await sb.auth.signUp({email:email,password:pw,options:{emailRedirectTo:back}}); if(res.error) throw res.error;
      if(!res.data.session) showAuth('signin','Check your email and click the confirmation link, then sign in here.',true);
    }
    else if(amode==='forgot'){ res=await sb.auth.resetPasswordForEmail(email,{redirectTo:back}); if(res.error) throw res.error; showAuth('signin','If that email has an account, a reset link is on its way.',true); }
    else if(amode==='reset'){
      res=await sb.auth.updateUser({password:pw}); if(res.error) throw res.error;
      recovery=false; history.replaceState(null,'',location.pathname);
      var s=await sb.auth.getSession(); if(s.data.session){ session=s.data.session; if(!started) startApp(); else showApp(); toast('Password changed.'); }
    }
  }catch(err){ aMsg(errText(err)); }
  finally{ go.disabled=false; }
}
function onAuth(ev,s){
  if(ev==='PASSWORD_RECOVERY'||(recovery&&s)){ session=s; showAuth('reset'); return; }
  if(s&&s.user){
    var changed=!session||session.user.id!==s.user.id; session=s;
    if(changed||!started){ if(started) stopApp(); startApp(); }
    if(/access_token|type=/.test(location.hash)) history.replaceState(null,'',location.pathname);
  } else {
    session=null; if(started) stopApp();
    if($('#auth').hidden||amode==='reset') showAuth('signin');
  }
}
async function signOut(){
  if(state.editing) commitEdit();
  if(!(await settle())){ toast('Some changes have not saved yet. Fix the connection first, or export a CSV.'); return; }
  await sb.auth.signOut();
}

/* ---------- Wiring ---------- */
function wire(){
  var qEl=$('#q'), qt=0;
  qEl.addEventListener('input',function(){clearTimeout(qt); qt=setTimeout(function(){state.q=qEl.value; viewDirty=true; render();},110);});
  qEl.addEventListener('keydown',function(e){ if(e.key==='Escape'){ if(qEl.value){e.preventDefault(); setQuery('');} else qEl.blur(); }});
  $('#qclr').addEventListener('click',function(){setQuery(''); qEl.focus();});
  $('#scope').addEventListener('change',function(e){state.scope=e.target.value; viewDirty=true; render();});
  $('#hdr').addEventListener('click',function(e){var th=e.target.closest('th'); if(th&&th.dataset.col) toggleSort(th.dataset.col,e.shiftKey);});
  $('#flt').addEventListener('input',function(e){if(e.target.tagName==='INPUT') setFilter(e.target.dataset.f,e.target.value);});
  $('#flt').addEventListener('change',function(e){if(e.target.tagName==='SELECT') setFilter(e.target.dataset.f,e.target.value);});
  $('#chips').addEventListener('click',function(e){var b=e.target.closest('.chip'); if(!b) return; var w=b.dataset.w; setQuery(state.q.trim()?state.q.trim()+' '+w:w);});
  $('#bClear').addEventListener('click',function(){clearAll(true);});
  $('#fstat').addEventListener('click',function(){if(anyFilter()||hasQuery()) clearAll(true);});
  $('#bNew').addEventListener('click',newRecord);
  $('#bSet').addEventListener('click',function(){openSet();});
  $('#bRmSample').addEventListener('click',removeSamples);
  $('#bOut').addEventListener('click',signOut);
  $('#dbPick').addEventListener('change',function(e){
    var v=e.target.value; if(v==='__new__'){ e.target.value=curDb?curDb.id:''; openSet('newdb'); return; }
    if(curDb&&v!==curDb.id) openDb(v);
  });
  $('#save').addEventListener('click',function(){ if(colsFailed) saveCols(); if(failed){setSave('saving'); flush();} else if(loadFailed) location.reload(); });

  var tb=$('#tb');
  tb.addEventListener('mousedown',function(e){var tr=e.target.closest('tr'); if(tr&&tr.dataset.id!==state.cur) setCur(tr.dataset.id);});
  tb.addEventListener('click',function(e){
    var tr=e.target.closest('tr'); if(!tr) return; var id=tr.dataset.id;
    if(e.target.closest('.rb-del')){deleteRec(id); return;}
    if(e.target.closest('.rb-copy')){var r=byId.get(id); if(r) copyText(summary(r),'Copied a one-line summary.'); return;}
    var v=e.target.closest('.v'); if(v) startEdit(v.parentElement);
  });
  tb.addEventListener('keydown',function(e){
    var v=e.target.closest&&e.target.closest('.v'); if(!v||state.editing) return;
    if(e.key==='Enter'||e.key==='F2'){e.preventDefault(); startEdit(v.parentElement);}
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      var tr=v.closest('tr'), o=e.key==='ArrowDown'?tr.nextElementSibling:tr.previousElementSibling;
      if(o){e.preventDefault(); var t=$('td[data-col="'+v.parentElement.dataset.col+'"] .v',o); if(t) t.focus();}
    }
  });
  tb.addEventListener('change',function(e){
    var cb=e.target; if(cb.type!=='checkbox') return;
    var td=cb.closest('td'), tr=td.parentElement, id=tr.dataset.id, key=td.dataset.col;
    if(!canWrite()){cb.checked=!cb.checked; return;}
    var p={}; p[key]=cb.checked; var rec=updateRec(id,p); if(!rec) return;
    var nt=rowEl(rec); tr.replaceWith(nt); var nc=$('td[data-col="'+key+'"] input',nt); if(nc) nc.focus(); idle();
  });

  function nav(i){ if(!view.length) return; i=clamp(i,0,view.length-1); state.cur=view[i].id; state.follow=true; render(); }
  $('#nFirst').addEventListener('click',function(){nav(0);});
  $('#nLast').addEventListener('click',function(){nav(view.length-1);});
  $('#nPrev').addEventListener('click',function(){nav(Math.max(0,curIndex()-1));});
  $('#nNext').addEventListener('click',function(){nav(curIndex()+1);});
  $('#nPos').addEventListener('keydown',function(e){ if(e.key==='Enter'){var n=parseInt(e.target.value,10); if(n>0){nav(n-1); e.target.blur();}} });
  $('#nPos').addEventListener('change',function(e){var n=parseInt(e.target.value,10); if(n>0) nav(n-1);});

  var nt=$('#ncType'); Object.keys(TYPES).forEach(function(k){var o=el('option',null,TYPES[k].label); o.value=k; nt.append(o);});
  $('#colList').addEventListener('change',function(e){ if(e.target.tagName==='INPUT') renameCol(e.target.dataset.k,e.target.value); });
  $('#colList').addEventListener('keydown',function(e){ if(e.target.tagName==='INPUT'&&e.key==='Enter'){e.preventDefault(); renameCol(e.target.dataset.k,e.target.value);} });
  $('#colList').addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b||b.disabled) return;
    if(b.dataset.act==='up') moveCol(b.dataset.k,-1); else if(b.dataset.act==='down') moveCol(b.dataset.k,1); else if(b.dataset.act==='del') removeCol(b.dataset.k);
  });
  $('#ncAdd').addEventListener('click',addCol);
  $('#ncName').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault(); addCol();}});

  $('#dbName').addEventListener('change',renameDb);
  $('#dbName').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault(); e.target.blur();}});
  $('#dbAdd').addEventListener('click',createDb);
  $('#dbNew').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault(); createDb();}});
  $('#dbDel').addEventListener('click',function(){ dbMsg(''); $('#dbDelRow').hidden=false; $('#dbDelName').value=''; $('#dbDelName').placeholder='Type '+(curDb?curDb.name:'')+' to confirm'; $('#dbDelName').focus(); });
  $('#dbDelNo').addEventListener('click',function(){ $('#dbDelRow').hidden=true; dbMsg(''); });
  $('#dbDelGo').addEventListener('click',deleteDb);

  $('#dclose').addEventListener('click',closeSet);
  $('#ov').addEventListener('mousedown',function(e){if(e.target===$('#ov')) closeSet();});
  $('#ioFile').addEventListener('change',function(e){
    var f=e.target.files&&e.target.files[0]; if(!f) return;
    f.text().then(function(t){$('#ioText').value=t; ioMsg('Loaded '+f.name+'. Press Import rows to add it.');},function(){ioMsg('Could not read that file.');});
  });
  $('#ioGo').addEventListener('click',doImport);
  $('#exAll').addEventListener('click',function(){saveCSV(allRows());});
  $('#exView').addEventListener('click',function(){saveCSV(view);});
  $('#exCopy').addEventListener('click',function(){
    var csv=toCSV(allRows()), out=$('#ioOut');
    function fallback(){out.value=csv; out.hidden=false; out.focus(); out.select(); ioMsg('Copy was blocked here. The CSV is selected below: press Ctrl+C.');}
    try{navigator.clipboard.writeText(csv).then(function(){ioMsg('Copied '+records.length+' records as CSV.');},fallback);}catch(e){fallback();}
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&!$('#ov').hidden){closeSet(); return;}
    var tag=document.activeElement&&document.activeElement.tagName;
    if(e.key==='/'&&started&&!/^(INPUT|TEXTAREA|SELECT)$/.test(tag)&&$('#ov').hidden&&$('#auth').hidden){e.preventDefault(); qEl.focus(); qEl.select();}
  });
  document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible'&&Date.now()-loadedAt>30000) refresh(); });
  window.addEventListener('beforeunload',function(e){ if(pending.size||flushing){ e.preventDefault(); e.returnValue=''; } });

  $('#authForm').addEventListener('submit',submitAuth);
  $('#aSwap').addEventListener('click',function(){ showAuth(amode==='signin'?'signup':'signin'); });
  $('#aForgot').addEventListener('click',function(){ showAuth('forgot'); });
}

/* ---------- Start ---------- */
function init(){
  wire(); setCols(DEFAULT_COLS);
  if(!window.supabase||!CFG.url||!CFG.key){
    showAuth('signin','This app is not connected to its database yet: add the Supabase key to config.js.');
    $('#aGo').disabled=true; return;
  }
  sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  showAuth('signin');
  sb.auth.onAuthStateChange(function(ev,s){ setTimeout(function(){onAuth(ev,s);},0); });
}
init();
})();
