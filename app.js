(function(){
'use strict';

/* ================= Constants ================= */
var TYPES={
  text: {label:'Text',                  w:110},
  long: {label:'Long text',             w:0},
  pick: {label:'Text, with suggestions',w:100},
  date: {label:'Date',                  w:110},
  check:{label:'Checkbox',              w:80},
  toc:  {label:'Project name (from Contents)',w:200}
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
var TOOLS={
  view:    {label:'View',            icon:'eye'},
  add:     {label:'Add row',         icon:'plus'},
  copy:    {label:'Copy rows',       icon:'copy'},
  del:     {label:'Delete rows',     icon:'trash'},
  filter:  {label:'Filter',          icon:'funnel'},
  sortAsc: {label:'Sort A to Z',     icon:'sortAsc'},
  sortDesc:{label:'Sort Z to A',     icon:'sortDesc'},
  find:    {label:'Find',            icon:'binoc'},
  database:{label:'Database',        icon:'db'},
  toc:     {label:'Contents (what each category and project is)', icon:'book'},
  undo:    {label:'Undo',            icon:'undo'},
  redo:    {label:'Redo',            icon:'redo'},
  exp:     {label:'Export CSV',      icon:'download'},
  spacer:  {label:'Flexible space',  icon:'space'},
  status:  {label:'Row count and save status', icon:'info'},
  settings:{label:'Settings',        icon:'gear'}
};
var DEFAULT_ON=['view','add','copy','del','filter','sortAsc','sortDesc','find','database','toc','spacer','status','settings'];
var COLOR_KEYS=[['bar','Toolbar background','--tb-bg'],['ink','Toolbar icons and text','--tb-ink'],['accent','Highlight (selection, buttons)','--accent'],['head','Column headings','--hd']];
var COLOR_DEF={light:{bar:'#fbfbfc',ink:'#3c4048',accent:'#2563eb',head:'#f7f7f8'},dark:{bar:'#1b1c20',ink:'#c9ccd2',accent:'#6ea0ff',head:'#1d1f23'}};
var OPS=[['contains','contains'],['eq','is exactly'],['starts','starts with'],['ends','ends with'],['not',"doesn't contain"],['blank','is empty'],['filled','is not empty']];
var CHECK_OPS=[['on','is checked'],['off','is not checked']];
var AZ='<text x="2.5" y="10" font-size="9.5" font-weight="700" font-family="system-ui,sans-serif" fill="currentColor" stroke="none">A</text><text x="2.5" y="21" font-size="9.5" font-weight="700" font-family="system-ui,sans-serif" fill="currentColor" stroke="none">Z</text>';
var ICONS={
  eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  funnel:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  sortAsc:AZ+'<path d="M17 4v15M13.5 15.5 17 19l3.5-3.5"/>',
  sortDesc:AZ+'<path d="M17 20V5M13.5 8.5 17 5l3.5 3.5"/>',
  binoc:'<circle cx="6.5" cy="15.5" r="3.5"/><circle cx="17.5" cy="15.5" r="3.5"/><path d="M10 15.5h4M3.5 13.5 6 5h3.5v8M20.5 13.5 18 5h-3.5v8"/>',
  db:'<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
  undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  redo:'<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
  download:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
  space:'<path d="M4 12h16M7 9l-3 3 3 3M17 9l3 3-3 3"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  caret:'<path d="m6 9 6 6 6-6"/>',
  book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5M8.5 7.5h7M8.5 11h5"/>'
};
var BLANK_RE=/^\s*$/, PAGE=1000, BATCH=500, RESERVED={id:1,ts:1,sample:1}, LOCAL_PREFS='pf-prefs-v3';

/* ================= Helpers ================= */
var $=function(s,r){return (r||document).querySelector(s);};
function el(t,c,txt){var e=document.createElement(t); if(c) e.className=c; if(txt!=null) e.textContent=txt; return e;}
function svg(name,cls){return '<svg class="'+(cls||'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[name]||'')+'</svg>';}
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
function isDark(){return window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches;}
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
  if((m=t.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/))){ var y=+m[3]; if(m[3].length<=2) y=y<50?2000+y:1900+y; return mkDate(y,+m[1],+m[2]); }
  var d=new Date(t); if(!isNaN(d)) return mkDate(d.getFullYear(),d.getMonth()+1,d.getDate());
  return '';
}
function fmtDate(s){ if(!ISO.test(s||'')) return ''; var p=s.split('-'); return (+p[1])+'/'+(+p[2])+'/'+p[0]; }
function truthy(v){return /^(1|y|yes|true|x|t|-1|✓|✔|checked)$/i.test(S(v).trim());}
function val(r,c){ return c.type==='check'?!!r[c.key]:S(r[c.key]); }
function shown(r,c){ return c.type==='check'?(r[c.key]?'Yes':''):c.type==='date'?fmtDate(r[c.key]):S(r[c.key]); }
function blankRec(ts){ var o={id:uuid(),ts:ts}; COLS.forEach(function(c){o[c.key]=c.type==='check'?false:'';}); return o; }
function padNum(v,c){ return c&&c.pad&&/^\d+$/.test(v)&&v.length<c.pad?v.padStart(c.pad,'0'):v; }
function convert(raw,c){ raw=S(raw); if(c.type==='check') return truthy(raw); if(c.type==='date') return parseDate(raw); if(c.type==='long') return raw.replace(/^\s+|\s+$/g,''); return padNum(raw.trim(),c); }
function clean(r){
  var o={};
  for(var k in r){ if(!Object.prototype.hasOwnProperty.call(r,k)) continue; var v=r[k]; if(typeof v==='string'||typeof v==='boolean'||typeof v==='number') o[k]=v; }
  o.id=S(r.id); o.ts=+r.ts||0; if(r.sample) o.sample=true; else delete o.sample;
  COLS.forEach(function(c){ if(c.type==='check') o[c.key]=!!r[c.key]; else if(c.type==='date') o[c.key]=parseDate(r[c.key]); else if(c.type==='toc') o[c.key]=tocName(o); else o[c.key]=S(r[c.key]); });
  return o;
}
function rowToRec(row){ var o=Object.assign({},row.data||{}); o.id=row.id; o.ts=+row.ts||0; o.sample=!!row.sample; return clean(o); }
function recToRow(r,dbId){
  var data={};
  for(var k in r){ if(!Object.prototype.hasOwnProperty.call(r,k)||RESERVED[k]||(COLMAP[k]&&COLMAP[k].type==='toc')) continue; var v=r[k]; if(typeof v==='string'||typeof v==='boolean'||typeof v==='number') data[k]=v; }
  return {id:r.id,database_id:dbId,data:data,ts:Math.round(+r.ts||0),sample:!!r.sample};
}
function validCols(a){
  if(!Array.isArray(a)) return null; var seen={}, out=[];
  a.forEach(function(c){
    if(!c||typeof c.key!=='string'||!/^[a-z][a-z0-9_]{0,31}$/.test(c.key)||RESERVED[c.key]||seen[c.key]||!TYPES[c.type]) return;
    var lb=S(c.label).trim().slice(0,40); if(!lb) return;
    var o={key:c.key,label:lb,type:c.type}; if(+c.w>=40&&+c.w<=1200) o.w=Math.round(+c.w); if(typeof c.u==='boolean') o.u=c.u; if(+c.pad>=1&&+c.pad<=12&&(c.type==='text'||c.type==='pick')) o.pad=Math.round(+c.pad);
    seen[c.key]=1; out.push(o);
  });
  return out.length?out:null;
}
function plainCols(){return COLS.map(function(c){var o={key:c.key,label:c.label,type:c.type}; if(c.w) o.w=c.w; if(typeof c.u==='boolean') o.u=c.u; if(c.pad) o.pad=c.pad; return o;});}
function firstOf(type){for(var i=0;i<COLS.length;i++) if(COLS[i].type===type) return COLS[i]; return null;}
function tsvCell(v){v=S(v); return /[\t\n\r"]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function parseTSV(t){
  t=S(t).replace(/\r\n?/g,'\n'); if(t.slice(-1)==='\n') t=t.slice(0,-1);
  var rows=[],row=[],f='',q=false;
  for(var i=0;i<t.length;i++){
    var ch=t[i];
    if(q){ if(ch==='"'){ if(t[i+1]==='"'){f+='"'; i++;} else q=false; } else f+=ch; }
    else if(ch==='"'&&f==='') q=true;
    else if(ch==='\t'){row.push(f); f='';}
    else if(ch==='\n'){row.push(f); rows.push(row); row=[]; f='';}
    else f+=ch;
  }
  row.push(f); rows.push(row); return rows;
}

/* ================= State ================= */
var CFG=window.PF_CONFIG||{}, sb=null, session=null, recovery=/type=recovery/.test(location.hash);
var COLS=[], COLMAP={};
var dbs=[], curDb=null, started=false;
var state={view:'table',filters:[],find:'',sort:null,editing:null};
var records=[], byId=new Map(), rank=new Map(), pin=new Set(), view=[], viewDirty=true;
var ready=false, loadFailed=false, loadSeq=0, loadedAt=0;
var pending=new Map(), wseq=0, flushing=false, failed=false, flushT=0, saveKind='connecting', saveMsg='';
var colsSaving=false, colsAgain=false, colsFailed=false;
var undoStack=[], redoStack=[];
var sel=null, marked=[], dragging=false, filling=null;
var prefs=null, prefsRemote=false, prefsT=0;
var rafId=0, toastT=0, popKind=null, popAnchor=null, hayCache=new WeakMap();

/* ================= Preferences (toolbar, view, colors, sort) ================= */
var DEFAULT_ORDER=['view','add','copy','del','filter','sortAsc','sortDesc','find','database','toc','undo','redo','exp','spacer','status','settings'];
function defaultPrefs(){
  return {tools:DEFAULT_ORDER.map(function(id){return {id:id,on:DEFAULT_ON.indexOf(id)>-1};}),
          pos:'top',labels:false,view:'table',colors:{},sort:{}};
}
function normPrefs(p){
  var d=defaultPrefs(); p=p&&typeof p==='object'?p:{};
  var seen={}, tools=[];
  (Array.isArray(p.tools)?p.tools:[]).forEach(function(t){ if(t&&TOOLS[t.id]&&!seen[t.id]){ seen[t.id]=1; tools.push({id:t.id,on:t.id==='settings'?true:!!t.on}); } });
  if(!tools.length) tools=d.tools;
  else DEFAULT_ORDER.forEach(function(id,i){
    if(seen[id]) return; seen[id]=1;
    /* a tool added in a newer version goes next to the tool before it in the default order */
    var at=tools.length; for(var j=i-1;j>=0;j--){ var k=tools.findIndex(function(t){return t.id===DEFAULT_ORDER[j];}); if(k>-1){ at=k+1; break; } }
    tools.splice(at,0,{id:id,on:id==='settings'||(id==='toc'&&DEFAULT_ON.indexOf(id)>-1)});
  });
  var colors={}; if(p.colors&&typeof p.colors==='object') COLOR_KEYS.forEach(function(k){ var v=p.colors[k[0]]; if(typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)) colors[k[0]]=v; });
  var sort={}; if(p.sort&&typeof p.sort==='object') Object.keys(p.sort).forEach(function(k){ var s=p.sort[k]; if(s&&typeof s.k==='string'&&(s.d===1||s.d===-1)) sort[k]={k:s.k,d:s.d}; });
  return {tools:tools,tocOpen:!!p.tocOpen,pos:p.pos==='bottom'?'bottom':'top',labels:!!p.labels,view:p.view==='sheet'?'sheet':'table',colors:colors,sort:sort};
}
function localPrefsKey(){return LOCAL_PREFS+':'+(session?session.user.id:'');}
async function loadPrefs(){
  var local=null; try{local=JSON.parse(localStorage.getItem(localPrefsKey())||'null');}catch(e){}
  try{
    var res=await sb.from('user_settings').select('prefs').eq('owner',session.user.id).maybeSingle();
    if(res.error) throw res.error;
    prefsRemote=true; prefs=normPrefs(res.data?res.data.prefs:local);
  }catch(e){ prefsRemote=false; prefs=normPrefs(local); }
}
function savePrefs(){
  try{localStorage.setItem(localPrefsKey(),JSON.stringify(prefs));}catch(e){}
  if(!prefsRemote||!session) return;
  clearTimeout(prefsT);
  prefsT=setTimeout(async function(){
    var res=await sb.from('user_settings').upsert({owner:session.user.id,prefs:prefs},{onConflict:'owner'});
    if(res.error) prefsRemote=false;
  },500);
}
function applyPrefs(){
  var root=document.documentElement.style;
  COLOR_KEYS.forEach(function(k){ if(prefs.colors[k[0]]) root.setProperty(k[2],prefs.colors[k[0]]); else root.removeProperty(k[2]); });
  $('#app').classList.toggle('tb-bottom',prefs.pos==='bottom');
  state.view=prefs.view;
  renderToolbar();
}

/* ================= Columns ================= */
function setCols(list){
  if(state.editing) commitEdit();
  COLS=list.map(function(c){var o={key:c.key,label:c.label,type:c.type}; if(c.w) o.w=c.w; if(typeof c.u==='boolean') o.u=c.u; if(c.pad) o.pad=c.pad; return o;});
  COLMAP={}; COLS.forEach(function(c){COLMAP[c.key]=c;});
  state.filters=state.filters.filter(function(f){return f.key==='*'||f.key==='__dup'||COLMAP[f.key];});
  if(state.sort&&!COLMAP[state.sort.k]) state.sort=null;
  records=records.map(clean); rebuildIndex(); hayCache=new WeakMap(); resort();
  if(!$('#ov').hidden) paintSettings();
  renderNow();
}
async function saveCols(){
  if(!curDb) return; var dbId=curDb.id; curDb.columns=plainCols();
  if(colsSaving){colsAgain=true; return;}
  colsSaving=true; setSave('saving');
  try{
    do{ colsAgain=false; var res=await sb.from('databases').update({columns:plainCols()}).eq('id',dbId); if(res.error) throw res.error; }while(colsAgain&&curDb&&curDb.id===dbId);
    colsFailed=false; if(!pending.size&&!flushing&&!failed) setSave('saved');
  }catch(e){ colsFailed=true; setSave('error','Column changes not saved. Click to retry'); }
  finally{ colsSaving=false; }
}
function changeCols(list,msg,undoFn){
  if(!canWrite()){colMsg('Saving is not available right now.'); return false;}
  setCols(list); saveCols(); colMsg('');
  if(msg) toast(msg,undoFn?'Undo':null,undoFn||null);
  return true;
}

/* ================= Records: in memory, saved to Supabase in batches ================= */
function rebuildIndex(){ byId=new Map(records.map(function(r){return [r.id,r];})); viewDirty=true; dupCache=null; }

/* ===== Unique file number: the columns ticked in Settings together must not repeat ===== */
var dupCache=null;
function uniqCols(){
  var ok=function(c){return c.type==='text'||c.type==='pick'||c.type==='date';};
  if(COLS.some(function(c){return typeof c.u==='boolean';})) return COLS.filter(function(c){return c.u&&ok(c);});
  return COLS.filter(function(c){return c.type==='text'||c.type==='pick';}).slice(0,3); /* default: first three text columns */
}
/* null when any part is empty: records with a part missing are not checked */
function ukey(r,uc){ var parts=[]; for(var i=0;i<uc.length;i++){ var v=S(r[uc[i].key]).trim().toLowerCase(); if(!v) return null; parts.push(v); } return uc.length?parts.join('\u0001'):null; }
function uShow(r,uc){ return uc.map(function(c){return shown(r,c).trim();}).join('-'); }
function dupInfo(){
  if(dupCache) return dupCache;
  var uc=uniqCols(), m=new Map(), ids=new Set();
  records.forEach(function(r){ var k=ukey(r,uc); if(k==null) return; var a=m.get(k); if(a) a.push(r.id); else m.set(k,[r.id]); });
  m.forEach(function(a){ if(a.length>1) a.forEach(function(id){ids.add(id);}); });
  dupCache={uc:uc,map:m,ids:ids}; return dupCache;
}
/* Returns the first clash a set of changes would create, or null. Records whose number did not change are not checked. */
function findClash(changes){
  var info=dupInfo(), uc=info.uc; if(!uc.length) return null;
  var changing=new Set(changes.map(function(p){return p[0];})), seen=new Map();
  for(var i=0;i<changes.length;i++){
    var id=changes[i][0], nr=changes[i][1]; if(!nr) continue;
    var k=ukey(nr,uc); if(k==null) continue;
    var old=byId.get(id); if(old&&ukey(old,uc)===k) { seen.set(k,id); continue; }
    if(seen.has(k)) return {rec:nr,other:byId.get(seen.get(k))||nr};
    var hit=(info.map.get(k)||[]).filter(function(x){return x!==id&&!changing.has(x);});
    if(hit.length) return {rec:nr,other:byId.get(hit[0])};
    seen.set(k,id);
  }
  return null;
}
function clashToast(c){
  var uc=uniqCols(), num=uShow(c.rec,uc), other=c.other;
  toast('File number '+num+' is now used more than once (row marked red).','Show other',function(){
    if(!other) return;
    var i=view.indexOf(byId.get(other.id));
    if(i<0){ state.filters=[]; state.find=''; setFind(''); i=view.indexOf(byId.get(other.id)); }
    if(i>-1){ setSel(i,COLS.indexOf(uc[0])); focusGrid(); }
  });
}
/* Every record change goes through apply(): [[id, record or null], ...]. One call = one undo step. */
function apply(changes,noUndo){
  if(!changes.length) return true;
  var clash=findClash(changes.map(function(p){return [p[0],p[1]?clean(p[1]):null];}));
  if(clash) setTimeout(function(){ clashToast(clash); },0); /* allowed, but the rows turn red */
  var before=[], after=[], map=new Map();
  changes.forEach(function(p){ var nr=p[1]?clean(p[1]):null; before.push([p[0],byId.get(p[0])||null]); after.push([p[0],nr]); map.set(p[0],nr); });
  var out=[];
  records.forEach(function(r){ if(map.has(r.id)){ var nr=map.get(r.id); if(nr) out.push(nr); map.delete(r.id); } else out.push(r); });
  map.forEach(function(nr){ if(nr) out.push(nr); });
  records=out; rebuildIndex();
  after.forEach(function(p){ pending.set(p[0],{op:p[1]?'up':'del',v:++wseq}); if(p[1]) pin.add(p[0]); });
  if(!noUndo){ undoStack.push({before:before,after:after}); if(undoStack.length>200) undoStack.shift(); redoStack=[]; }
  failed=false; setSave('saving'); clearTimeout(flushT); flushT=setTimeout(flush,400);
  return true;
}
function undo(){ if(state.editing) commitEdit(); if(!canWrite()) return; var u=undoStack.pop(); if(!u) return; if(apply(u.before,true)) redoStack.push(u); else undoStack.push(u); renderNow(); }
function redo(){ if(state.editing) commitEdit(); if(!canWrite()) return; var u=redoStack.pop(); if(!u) return; if(apply(u.after,true)) undoStack.push(u); else redoStack.push(u); renderNow(); }
async function flush(){
  if(flushing||!curDb||!pending.size) return; flushing=true; failed=false;
  var dbId=curDb.id;
  try{
    while(pending.size){
      var batch=Array.from(pending.entries()).slice(0,BATCH), ups=[], dels=[], res;
      batch.forEach(function(p){ if(p[1].op==='del') dels.push(p[0]); else { var r=byId.get(p[0]); if(r) ups.push(recToRow(r,dbId)); } });
      if(ups.length){ res=await sb.from('records').upsert(ups,{onConflict:'id'}); if(res.error) throw res.error; }
      if(dels.length){ res=await sb.from('records').delete().in('id',dels); if(res.error) throw res.error; }
      batch.forEach(function(p){ if(pending.get(p[0])===p[1]) pending.delete(p[0]); });
    }
    if(!colsFailed) setSave('saved');
  }catch(e){ failed=true; setSave('error','Not saved ('+errText(e)+'). Click to retry'); }
  finally{ flushing=false; if(pending.size&&!failed) flushT=setTimeout(flush,400); }
}
async function settle(){
  clearTimeout(flushT);
  for(var i=0;i<200&&(flushing||colsSaving);i++) await sleep(100);
  if(pending.size) await flush();
  for(var j=0;j<200&&(flushing||colsSaving);j++) await sleep(100);
  return !pending.size&&!failed&&!colsFailed;
}
function canWrite(){return !!curDb&&ready&&!loadFailed;}

/* ================= Loading ================= */
var DB_FIELDS='id,name,columns,created_at';
var tocOK=true;
async function fetchDbs(){
  var res=await sb.from('databases').select(tocOK?DB_FIELDS+',contents':DB_FIELDS).order('created_at');
  if(res.error&&tocOK&&/contents/i.test(errText(res.error))){ tocOK=false; return fetchDbs(); }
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
    records=all.map(rowToRec); rebuildIndex(); resort(); ready=true; loadFailed=false; loadedAt=Date.now(); banner(''); setSave('saved'); renderNow();
  }catch(e){
    if(seq!==loadSeq) return;
    ready=true; loadFailed=!records.length||loadFailed;
    banner("Couldn't load your records ("+errText(e)+"). Check your connection, then reload the page.");
    setSave('error','Not connected'); renderNow();
  }
}
async function openDb(id){
  if(state.editing) commitEdit();
  if(!(await settle())){ toast('Your last changes have not saved yet. Fix the connection, then switch.'); renderToolbar(); return; }
  var d=dbs.filter(function(x){return x.id===id;})[0]||dbs[0]; if(!d) return;
  curDb=d; try{localStorage.setItem(localPrefsKey()+':db',d.id);}catch(e){}
  records=[]; ready=false; loadFailed=false; pin=new Set(); undoStack=[]; redoStack=[]; sel=null;
  state.filters=[]; state.find=''; var fi=$('#findIn'); if(fi){fi.value=''; fi.parentElement.classList.remove('open');}
  state.sort=prefs.sort[d.id]||null;
  setCols(validCols(d.columns)||DEFAULT_COLS);
  setSave('connecting'); renderToolbar(); renderNow();
  await loadRecords();
  if(ready&&!sel) setSel(0,0,false,true);
}
async function startApp(){
  started=true; showApp();
  $('#who').textContent='Signed in as '+S(session.user.email);
  await loadPrefs(); applyPrefs();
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
    setSave('error','Not connected'); renderNow(); return;
  }
  var want=null; try{want=localStorage.getItem(localPrefsKey()+':db');}catch(e){}
  await openDb(dbs.some(function(d){return d.id===want;})?want:dbs[0].id);
}
function stopApp(){
  started=false; curDb=null; dbs=[]; records=[]; rebuildIndex(); pending.clear(); ready=false; sel=null;
  undoStack=[]; redoStack=[]; closePop(); $('#ov').hidden=true; $('#app').hidden=true;
}
async function refresh(){
  if(!started||!curDb||pending.size||flushing||colsSaving||state.editing||!$('#ov').hidden||popKind) return;
  try{
    var list=await fetchDbs(); if(!list.length) return; dbs=list;
    var d=dbs.filter(function(x){return x.id===curDb.id;})[0];
    if(!d){ await openDb(dbs[0].id); return; }
    curDb=d; renderToolbar();
    var c=validCols(d.columns)||DEFAULT_COLS; if(JSON.stringify(c)!==JSON.stringify(plainCols())) setCols(c);
    await loadRecords();
  }catch(e){}
}

/* ================= Status, banner, toast ================= */
function setSave(kind,msg){ saveKind=kind; saveMsg=msg||''; paintStatus(); if(kind==='error'&&!$('#stSave')) banner(msg); }
function banner(msg){var b=$('#banner'); b.textContent=msg||''; b.hidden=!msg;}
function toast(msg,label,act){
  var t=$('#toast'); t.replaceChildren(el('span',null,msg));
  if(act){var b=el('button',null,label); b.type='button'; b.addEventListener('click',function(){t.hidden=true; act();}); t.append(b);}
  t.hidden=false; clearTimeout(toastT); toastT=setTimeout(function(){t.hidden=true;},act?8000:3000);
}

/* ================= Filter, find, sort ================= */
function hay(r){
  var h=hayCache.get(r);
  if(h===undefined){ h=COLS.map(function(c){ return c.type==='date'?fmtDate(r[c.key])+' '+S(r[c.key]):c.type==='check'?'':S(r[c.key]); }).join('\u0001').toLowerCase(); hayCache.set(r,h); }
  return h;
}
function texts(r,c){ return c.type==='date'?[fmtDate(r[c.key]),S(r[c.key])]:[S(r[c.key])]; }
function opMatch(t,op,v){
  t=t.toLowerCase(); v=S(v).toLowerCase();
  if(op==='contains') return t.indexOf(v)>-1;
  if(op==='eq') return t.trim()===v.trim();
  if(op==='starts') return t.slice(0,v.length)===v;
  if(op==='ends') return v.length<=t.length&&t.slice(t.length-v.length)===v;
  if(op==='not') return t.indexOf(v)<0;
  if(op==='blank') return BLANK_RE.test(t);
  if(op==='filled') return !BLANK_RE.test(t);
  return true;
}
function matchCol(r,c,f){ var t=texts(r,c), neg=f.op==='not'||f.op==='blank'; return neg?t.every(function(x){return opMatch(x,f.op,f.val);}):t.some(function(x){return opMatch(x,f.op,f.val);}); }
function passFilter(r,f){
  if(f.key==='__dup') return dupInfo().ids.has(r.id);
  if(f.key==='*'){ var cs=COLS.filter(function(c){return c.type!=='check';}), neg=f.op==='not'||f.op==='blank'; return neg?cs.every(function(c){return matchCol(r,c,f);}):cs.some(function(c){return matchCol(r,c,f);}); }
  var c=COLMAP[f.key]; if(!c) return true;
  if(c.type==='check') return f.op==='on'?!!r[c.key]:!r[c.key];
  return matchCol(r,c,f);
}
function resort(){
  var s=state.sort&&COLMAP[state.sort.k]?state.sort:null, arr=records.slice(), keys=[];
  if(s){
    keys.push(COLMAP[s.k]);
    /* sorting by part of the file number also sorts by its other parts: 03-002-005, 03-004-001, 04-001-002 */
    var uc=uniqCols(), i=uc.indexOf(COLMAP[s.k]);
    if(i>-1) uc.slice(i+1).concat(uc.slice(0,i)).forEach(function(c){keys.push(c);});
  }
  arr.sort(function(a,b){
    for(var j=0;j<keys.length;j++){
      var c=keys[j], va=val(a,c), vb=val(b,c), r=0;
      if(c.type==='check') r=((va?1:0)-(vb?1:0))*s.d;
      else{ var ea=!va, eb=!vb; if(ea&&!eb) return 1; if(eb&&!ea) return -1; if(!ea) r=(c.type==='date'?(va<vb?-1:va>vb?1:0):coll.compare(va,vb))*s.d; }
      if(r) return r;
    }
    return (a.ts-b.ts)||(a.id<b.id?-1:1);
  });
  rank=new Map(arr.map(function(r,i){return [r.id,i];})); viewDirty=true;
}
function computeView(){
  var fs=state.filters, q=state.find.toLowerCase();
  var rows=records.filter(function(r){
    if(pin.has(r.id)) return true;
    for(var i=0;i<fs.length;i++) if(!passFilter(r,fs[i])) return false;
    if(q&&hay(r).indexOf(q)<0) return false;
    return true;
  });
  rows.sort(function(a,b){
    var ra=rank.has(a.id)?rank.get(a.id):Infinity, rb=rank.has(b.id)?rank.get(b.id):Infinity;
    if(ra!==rb) return ra<rb?-1:1; return (a.ts-b.ts)||(a.id<b.id?-1:1);
  });
  view=rows; viewDirty=false;
}
function narrowed(){return state.filters.length>0||!!state.find;}
function viewChanged(){ pin=new Set(); viewDirty=true; }
function hl(text,term){
  var f=document.createDocumentFragment(); text=S(text);
  if(!term||!text){f.append(text); return f;}
  var low=text.toLowerCase(), t=term.toLowerCase(), pos=0, i;
  if(low.length!==text.length){f.append(text); return f;}
  while((i=low.indexOf(t,pos))>-1){ if(i>pos) f.append(text.slice(pos,i)); f.append(el('mark',null,text.slice(i,i+t.length))); pos=i+t.length; }
  if(pos<text.length) f.append(text.slice(pos));
  return f;
}

/* ================= Formula bar: edit the selected cell, like Excel / Sheets ================= */
var fxAt=null;
function fxEl(){
  var w=el('span','fxbar'), nm=el('span','fxname'), inp=el('textarea','fxin');
  nm.id='fxName'; inp.id='fxIn'; inp.rows=1; inp.wrap='off'; inp.autocomplete='off'; inp.spellcheck=false; inp.setAttribute('aria-label','Contents of the selected cell');
  w.append(nm,el('span','fxlbl','fx'),inp);
  inp.addEventListener('focus',function(){
    if(state.editing) commitEdit(0,0,true);
    if(!sel){ inp.blur(); return; }
    var col=COLS[sel.ac], rec=view[sel.ar]||null;
    if(!col||inp.readOnly){ fxAt=null; return; }
    fxAt={r:sel.ar,c:sel.ac,id:rec?rec.id:null};
  });
  inp.addEventListener('input',function(){
    if(!fxAt) return; if(COLS[fxAt.c]&&COLS[fxAt.c].type!=='long'&&/\n/.test(inp.value)) inp.value=inp.value.replace(/\r?\n/g,' '); var td=cellTd(fxAt.r,fxAt.c), cv=td&&td.querySelector('.cv'); if(cv) cv.textContent=inp.value;
  });
  inp.addEventListener('keydown',function(e){
    if(!fxAt) return;
    if(e.key==='Enter'&&(e.altKey||e.ctrlKey)){ e.preventDefault(); inp.setRangeText('\n',inp.selectionStart,inp.selectionEnd,'end'); inp.dispatchEvent(new Event('input')); }
    else if(e.key==='Enter'){ e.preventDefault(); fxCommit(e.shiftKey?-1:1,0); }
    else if(e.key==='Tab'){ e.preventDefault(); fxCommit(0,e.shiftKey?-1:1); }
    else if(e.key==='Escape'){ e.preventDefault(); fxAt=null; renderNow(); focusGrid(); }
  });
  inp.addEventListener('blur',function(){ if(fxAt) fxCommit(0,0,true); });
  return w;
}
function fxCommit(dr,dc,blurred){
  var a=fxAt; fxAt=null; if(!a||!canWrite()) return;
  var td=cellTd(a.r,a.c); if(!td){ renderNow(); return; }
  state.editing={r:a.r,c:a.c,id:a.id,td:td,ed:$('#fxIn'),quick:false};
  commitEdit(dr,dc,blurred,false);
}
function paintFx(){
  var inp=$('#fxIn'), nm=$('#fxName'); if(!inp) return;
  if(document.activeElement===inp&&fxAt) return;
  var col=sel?COLS[sel.ac]:null, rec=sel?view[sel.ar]:null;
  if(!col){ inp.value=''; nm.textContent=''; inp.readOnly=true; inp.placeholder=''; return; }
  nm.textContent=col.label+' '+(sel.ar+1); nm.title=nm.textContent;
  var ed=state.editing&&state.editing.ed!==inp?state.editing.ed:null;
  inp.value=ed?ed.value:rec?(col.type==='date'?fmtDate(rec[col.key]):shown(rec,col)):'';
  inp.readOnly=!canWrite()||col.type==='check'||col.type==='toc';
  inp.placeholder=rec?'':(inp.readOnly?'':'Type to add a new row');
}

/* ================= Toolbar ================= */
function renderToolbar(){
  var bar=$('#toolbar'); if(!prefs) return;
  var findHad=document.activeElement&&document.activeElement.id==='findIn';
  bar.replaceChildren();
  var prev=null, fxDone=false;
  prefs.tools.forEach(function(t){
    if(!t.on||!TOOLS[t.id]) return;
    if(t.id==='spacer'){ var sp=el('span','tspacer'); if(!fxDone){ fxDone=true; sp.append(fxEl()); } bar.append(sp); prev='spacer'; return; }
    if(prev&&prev!=='spacer') bar.append(el('span','tsep'));
    bar.append(toolEl(t.id)); prev=t.id;
  });
  paintToolbar(); paintStatus(); paintFx();
  if(findHad&&$('#findIn')) $('#findIn').focus();
}
function toolEl(id){
  var T=TOOLS[id], b;
  if(id==='status'){
    var s=el('span','tstatus'), cnt=el('span','cnt'), sv=el('button','sv'); cnt.id='stCount'; sv.type='button'; sv.id='stSave'; s.append(cnt,sv); return s;
  }
  if(id==='find'){
    var w=el('span','tfind'); w.id='findWrap';
    b=el('button','tbtn'); b.type='button'; b.dataset.tool='find'; b.title='Find (Ctrl+F)'; b.setAttribute('aria-label','Find');
    b.innerHTML=svg('binoc'); if(prefs.labels) b.append(el('span','tl','Find'));
    var inp=el('input'); inp.type='search'; inp.id='findIn'; inp.placeholder='Find…'; inp.autocomplete='off'; inp.spellcheck=false; inp.setAttribute('aria-label','Find text'); inp.value=state.find;
    if(state.find) w.classList.add('open');
    w.append(b,inp); return w;
  }
  b=el('button','tbtn'); b.type='button'; b.dataset.tool=id; b.title=T.label; b.setAttribute('aria-label',T.label);
  if(id==='database'){
    b.classList.add('tdb'); b.title='Database: switch or add';
    b.innerHTML=(prefs.labels?svg('db'):'');
    b.append(el('span','nm',curDb?curDb.name:'…')); b.insertAdjacentHTML('beforeend',svg('caret','cr'));
    b.setAttribute('aria-label','Database: '+(curDb?curDb.name:'')); return b;
  }
  b.innerHTML=svg(T.icon);
  if(prefs.labels) b.append(el('span','tl',T.label));
  if(id==='filter'){ var bd=el('span','badge'); bd.id='fBadge'; bd.hidden=true; b.append(bd); }
  return b;
}
function selRows(){
  if(!sel) return []; var r1=Math.min(sel.ar,sel.br), r2=Math.min(Math.max(sel.ar,sel.br),view.length-1), out=[];
  for(var r=r1;r<=r2;r++) if(view[r]) out.push(view[r]); return out;
}
function tb(id){return $('#toolbar [data-tool="'+id+'"]');}
function paintToolbar(){
  if(!prefs) return;
  paintNav();
  var w=canWrite(), rows=selRows().length, col=sel?COLS[sel.ac]:null, b;
  if((b=tb('add'))) b.disabled=!w;
  if((b=tb('copy'))) b.disabled=!rows;
  if((b=tb('del'))) b.disabled=!w||!rows;
  if((b=tb('filter'))){ b.classList.toggle('on',state.filters.length>0); var bd=$('#fBadge'); if(bd){bd.hidden=!state.filters.length; bd.textContent=state.filters.length;} }
  ['sortAsc','sortDesc'].forEach(function(id,i){ var x=tb(id); if(!x) return; var d=i?-1:1; x.disabled=!col; x.classList.toggle('on',!!(state.sort&&col&&state.sort.k===col.key&&state.sort.d===d)); });
  if((b=tb('view'))) b.title='View: '+(state.view==='sheet'?'Sheet':'Table');
  if((b=tb('undo'))) b.disabled=!undoStack.length;
  if((b=tb('redo'))) b.disabled=!redoStack.length;
  if((b=tb('find'))) b.classList.toggle('on',!!state.find);
  if((b=tb('toc'))) b.classList.toggle('on',!!prefs.tocOpen);
  var nm=$('#toolbar .tdb .nm'); if(nm) nm.textContent=curDb?curDb.name:'…';
  document.title=(curDb?curDb.name+' · ':'')+'Personal Files';
}
function paintStatus(){
  var c=$('#stCount'), s=$('#stSave'); if(!c||!s) return;
  var n=view.length, t=records.length;
  c.textContent=!ready?'':narrowed()?(n+' of '+t+' rows'):(t+(t===1?' row':' rows'));
  s.classList.toggle('err',saveKind==='error'); s.disabled=saveKind!=='error';
  s.textContent=saveKind==='saving'?'Saving…':saveKind==='saved'?'Saved':saveKind==='error'?(saveMsg||'Not saved'):'Connecting…';
  s.title=saveKind==='error'?'Click to try again':'';
}
function runTool(id,btn){
  if(id!=='find'&&state.editing) commitEdit();
  if(id==='view') openPop('view',btn);
  else if(id==='add') addRow();
  else if(id==='copy') copyRows();
  else if(id==='del') deleteRows();
  else if(id==='filter') openPop('filter',btn);
  else if(id==='sortAsc') sortBy(1);
  else if(id==='sortDesc') sortBy(-1);
  else if(id==='find') toggleFind();
  else if(id==='database') openPop('db',btn);
  else if(id==='undo') undo();
  else if(id==='redo') redo();
  else if(id==='exp') saveCSV(view,true);
  else if(id==='settings') openSet();
  else if(id==='toc') toggleToc();
}
function sortBy(d){
  var c=sel?COLS[sel.ac]:null; if(!c){ toast('Click a cell in the column you want to sort.'); return; }
  if(state.sort&&state.sort.k===c.key&&state.sort.d===d) state.sort=null; else state.sort={k:c.key,d:d};
  if(curDb){ if(state.sort) prefs.sort[curDb.id]=state.sort; else delete prefs.sort[curDb.id]; savePrefs(); }
  pin=new Set(); resort(); renderNow(); focusGrid();
}
function toggleFind(){
  var w=$('#findWrap'), inp=$('#findIn'); if(!w) return;
  if(w.classList.contains('open')&&!inp.value){ w.classList.remove('open'); focusGrid(); return; }
  w.classList.add('open'); inp.focus(); inp.select();
}
function setFind(v){
  var a=$('#findIn'), b=$('#navFind'); if(a&&a!==document.activeElement) a.value=v; if(b&&b!==document.activeElement) b.value=v;
  if(a&&a!==document.activeElement) a.parentElement.classList.toggle('open',!!v);
  state.find=v; viewChanged(); renderNow(); if(view.length&&sel) setSel(0,sel.ac,false,true); }

/* ================= Contents: what each category / project is ================= */
/* Stored on the database row: contents = {c1: column key, c2: column key or '', d: {key: description}}. */
function tocKey(v1,v2){ v1=S(v1).trim().toLowerCase(); return v2==null?v1:v1+'\u0001'+S(v2).trim().toLowerCase(); }
function tocCfg(){
  var c=curDb&&curDb.contents&&typeof curDb.contents==='object'?curDb.contents:{}, cand=COLS.filter(function(x){return x.type==='text'||x.type==='pick';});
  var c1=COLMAP[c.c1]&&COLMAP[c.c1].type!=='check'&&COLMAP[c.c1].type!=='toc'?c.c1:(cand[0]?cand[0].key:(COLS[0]?COLS[0].key:''));
  var c2=c.c2===''?'':COLMAP[c.c2]&&c.c2!==c1&&COLMAP[c.c2].type!=='check'&&COLMAP[c.c2].type!=='toc'?c.c2:(cand[1]&&cand[1].key!==c1?cand[1].key:'');
  /* A file number made of only 2 parts (e.g. CAT # + FILE #) has one layer of categories: no sub-list */
  var uq=uniqCols(); if(uq.length&&uq.length<=2) c2='';
  var d={}; if(c.d&&typeof c.d==='object') Object.keys(c.d).forEach(function(k){ if(typeof c.d[k]==='string'&&c.d[k]) d[k]=c.d[k]; });
  var names={}; if(c.n&&typeof c.n==='object') Object.keys(c.n).forEach(function(k){ if(typeof c.n[k]==='string') names[k]=c.n[k]; });
  return {c1:c1,c2:c2,d:d,n:names};
}
/* "Project Name" column: the Contents description of the row's Category + Project. Worked out, never saved. */
var tocMemo=null, tocMemoSrc;
function tocName(r){
  var src=curDb?curDb.contents:null; if(!tocMemo||tocMemoSrc!==src||tocMemo.cols!==COLS){ tocMemo=tocCfg(); tocMemo.cols=COLS; tocMemoSrc=src; }
  var t=tocMemo; if(!t.c1) return '';
  var v1=S(r[t.c1]).trim(); if(!v1) return '';
  if(!t.c2) return t.d[tocKey(v1)]||'';
  var v2=S(r[t.c2]).trim(); return v2?(t.d[tocKey(v1,v2)]||''):'';
}
function tocNameCol(){ return COLS.filter(function(c){return c.type==='toc';})[0]||null; }
function refreshTocNames(){
  var tc=COLS.filter(function(c){return c.type==='toc';}); if(!tc.length) return;
  tocMemo=null; records.forEach(function(r){ tc.forEach(function(c){ r[c.key]=tocName(r); }); });
  hayCache=new WeakMap(); viewChanged(); resort();
}
function setProjName(on){
  var have=tocNameCol();
  if(on&&!have){
    var key='projname', i=2; while(COLMAP[key]) key='projname'+(i++);
    var lb='Project Name'; i=2; while(labelTaken(lb)) lb='Project Name '+(i++);
    var a=COLS.slice(), L=a.findIndex(function(c){return c.type==='long';}); a.splice(L>-1?L:a.length,0,{key:key,label:lb,type:'toc'});
    changeCols(a,'Added the '+lb+' column. It shows the project names from Contents.');
  } else if(!on&&have) changeCols(COLS.filter(function(c){return c.type!=='toc';}),'Removed the '+have.label+' column.');
}
var tocOpenSet=new Set(), tocDirty=false, tocSaving=false, tocAgain=false, tocQ='';
function toggleToc(){ prefs.tocOpen=!prefs.tocOpen; savePrefs(); renderNow(); if(prefs.tocOpen) setTimeout(tocMark,0); }
function tocMsg(t){ var m=$('#tocMsg'); if(m) m.textContent=t||''; }
async function saveToc(cfg){
  if(!curDb) return;
  curDb.contents=cfg; paintGridTips();
  if(!tocOK){ tocMsg('Not saved: run the updated supabase/schema.sql in Supabase to turn on Contents.'); return; }
  if(tocSaving){ tocAgain=true; return; }
  tocSaving=true; var dbId=curDb.id;
  try{
    do{ tocAgain=false; var res=await sb.from('databases').update({contents:curDb.contents}).eq('id',dbId);
      if(res.error){ if(/contents/i.test(errText(res.error))) tocOK=false; throw res.error; } }while(tocAgain);
    tocMsg('');
  }catch(e){ tocMsg(tocOK?'Not saved ('+errText(e)+'). Edit again to retry.':'Not saved: run the updated supabase/schema.sql in Supabase to turn on Contents.'); }
  finally{ tocSaving=false; }
}
function paintGridTips(){ refreshTocNames(); if(!state.editing) renderNow(); }
function setTocText(k,text){
  var cfg=tocCfg(); text=S(text).trim().slice(0,500);
  if(text) cfg.d[k]=text; else delete cfg.d[k];
  saveToc(cfg);
}
function tocFilter(v1,v2){
  var cfg=tocCfg();
  state.filters=state.filters.filter(function(f){return f.key!==cfg.c1&&f.key!==cfg.c2;});
  state.filters.push({key:cfg.c1,op:'eq',val:v1});
  if(v2!=null&&cfg.c2) state.filters.push({key:cfg.c2,op:'eq',val:v2});
  viewChanged(); renderNow(); if(view.length) setSel(0,sel?sel.ac:0);
}
function paintToc(force){
  var box=$('#toc'); if(!box) return;
  box.hidden=!prefs||!prefs.tocOpen||!started;
  if(box.hidden) return;
  if(!force&&box.contains(document.activeElement)&&document.activeElement.tagName!=='BUTTON'){ tocDirty=true; return; }
  tocDirty=false;
  var cfg=tocCfg(), C1=COLMAP[cfg.c1], C2=cfg.c2?COLMAP[cfg.c2]:null, w=canWrite();
  /* column choosers */
  ['#tocC1','#tocC2'].forEach(function(id,i){
    var sl=$(id); if(!sl) return; var cur=i?cfg.c2:cfg.c1, opts=[];
    if(i){ var o0=el('option',null,'(none)'); o0.value=''; opts.push(o0); }
    COLS.forEach(function(c){ if(c.type==='check'||c.type==='long'||c.type==='toc') return; var o=el('option',null,c.label); o.value=c.key; opts.push(o); });
    sl.replaceChildren.apply(sl,opts); sl.value=cur; sl.disabled=!w;
  });
  if(!C1){ $('#tocList').replaceChildren(el('p','tocempty','Add a column first.')); return; }
  /* group the records: value of column 1, then column 2 */
  var groups=new Map();
  function grp(v){ var k=tocKey(v); var g=groups.get(k); if(!g){ g={v:v,n:0,subs:new Map()}; groups.set(k,g); } return g; }
  records.forEach(function(r){
    var v1=S(r[C1.key]).trim(); if(!v1) return; var g=grp(v1); g.n++;
    if(C2){ var v2=S(r[C2.key]).trim(); if(v2){ var sk=tocKey(v2), s2=g.subs.get(sk); if(!s2){ s2={v:v2,n:0}; g.subs.set(sk,s2); } s2.n++; } }
  });
  /* entries that have a description but no records yet */
  Object.keys(cfg.d).forEach(function(k){
    var parts=k.split('\u0001'), nm=cfg.n[k]||'';
    var names=nm.split('\u0001'); var g=grp(groups.has(parts[0])?groups.get(parts[0]).v:(names[0]||parts[0]));
    if(parts.length>1&&C2&&!g.subs.has(parts[1])) g.subs.set(parts[1],{v:names[1]||parts[1],n:0});
  });
  var q=tocQ.trim().toLowerCase();
  var list=Array.from(groups.values()).sort(function(a,b){return coll.compare(a.v,b.v);});
  var frag=document.createDocumentFragment(), shownN=0;
  list.forEach(function(g){
    var k1=tocKey(g.v), d1=cfg.d[k1]||'';
    var subs=Array.from(g.subs.values()).sort(function(a,b){return coll.compare(a.v,b.v);});
    var hit1=!q||g.v.toLowerCase().indexOf(q)>-1||d1.toLowerCase().indexOf(q)>-1;
    var subHits=subs.filter(function(s){ var d2=cfg.d[tocKey(g.v,s.v)]||''; return !q||hit1||s.v.toLowerCase().indexOf(q)>-1||d2.toLowerCase().indexOf(q)>-1; });
    if(!hit1&&!subHits.length) return;
    shownN++;
    var open=q?true:tocOpenSet.has(k1);
    frag.append(tocRow(1,g.v,null,g.n,d1,k1,subs.length,open,w));
    if(open) subHits.forEach(function(s){ var k2=tocKey(g.v,s.v); frag.append(tocRow(2,g.v,s.v,s.n,cfg.d[k2]||'',k2,0,false,w)); });
  });
  if(!shownN) frag.append(el('p','tocempty',q?'Nothing matches "'+tocQ+'".':'No '+C1.label+' values yet. Type them in the grid.'));
  $('#tocList').replaceChildren(frag);
  tocMark(true);
}
/* Highlight the selected row's path (Category, then Project) in Contents */
var tocMarkKey='';
function tocMark(fromPaint){
  var box=$('#toc'); if(!box||box.hidden) return;
  var cfg=tocCfg(), r=sel?view[sel.ar]:null, v1=r?S(r[cfg.c1]).trim():'', v2=r&&cfg.c2?S(r[cfg.c2]).trim():'';
  var k1=v1?tocKey(v1):'', k2=v1&&v2?tocKey(v1,v2):'';
  if(k2&&!tocOpenSet.has(k1)&&!fromPaint){ tocOpenSet.add(k1); paintToc(); return; }
  Array.prototype.forEach.call(box.querySelectorAll('.tocrow.on,.tocrow.onp'),function(x){x.classList.remove('on','onp');});
  if(!k1) { tocMarkKey=''; return; }
  var e1=box.querySelector('.tocrow.l1[data-k="'+CSS.escape(k1)+'"]'), e2=k2?box.querySelector('.tocrow.l2[data-k="'+CSS.escape(k2)+'"]'):null;
  if(e1) e1.classList.add(e2?'onp':'on'); if(e2) e2.classList.add('on');
  var key=k1+'|'+k2; if(key!==tocMarkKey){ tocMarkKey=key; var t=e2||e1; if(t) t.scrollIntoView({block:'nearest'}); }
}
function tocRow(level,v1,v2,n,desc,key,nsub,open,w){
  var row=el('div','tocrow l'+level); row.dataset.k=key;
  var tw=el('button','tocex'); tw.type='button';
  if(level===1&&nsub){ tw.textContent=open?'▾':'▸'; tw.dataset.v1=v1; tw.setAttribute('aria-label',(open?'Hide ':'Show ')+'the items under '+v1); tw.setAttribute('aria-expanded',open?'true':'false'); }
  else { tw.disabled=true; tw.tabIndex=-1; tw.setAttribute('aria-hidden','true'); }
  var code=el('button','toccode',level===1?v1:v2); code.type='button'; code.dataset.v1=v1; if(v2!=null) code.dataset.v2=v2;
  code.title='Show only these records ('+n+')';
  var cnt=el('span','toccnt',String(n));
  var inp=el('input','tocdesc'); inp.type='text'; inp.value=desc; inp.dataset.k=key; inp.placeholder=w?'Add a description…':''; inp.disabled=!w; inp.maxLength=500;
  inp.dataset.name=v2!=null?v1+'\u0001'+v2:v1;
  inp.setAttribute('aria-label','Description of '+(v2!=null?v1+' / '+v2:v1));
  row.append(tw,code,inp,cnt); return row;
}

/* ================= Record bar (bottom) ================= */
var lastFilters=[];
function paintNav(){
  var pos=$('#navPos'), n=view.length, w=canWrite(), onNew=sel&&sel.ar>=n;
  if(pos&&document.activeElement!==pos) pos.value=!sel||!n&&!onNew?'':onNew?'*':String(sel.ar+1);
  $('#navOf').textContent=onNew?'new':'of '+n;
  var r=sel?sel.ar:-1;
  document.querySelector('[data-nav="first"]').disabled=!n||r<=0;
  document.querySelector('[data-nav="prev"]').disabled=!n||r<=0;
  document.querySelector('[data-nav="next"]').disabled=!n||r>=n-1;
  document.querySelector('[data-nav="last"]').disabled=!n||r===n-1;
  document.querySelector('[data-nav="new"]').disabled=!w;
  var f=$('#navFlt'), on=narrowed();
  f.classList.toggle('on',state.filters.length>0); f.querySelector('span').textContent=state.filters.length?'Filtered':'Unfiltered';
  f.disabled=!state.filters.length&&!lastFilters.length;
  f.title=state.filters.length?'Click to remove the filters (click again to put them back)':lastFilters.length?'Click to put the last filters back':'No filters set';
  $('#navView').textContent=state.view==='sheet'?'Sheet View':'Table View';
  document.querySelector('[data-nav="table"]').classList.toggle('on',state.view==='table');
  document.querySelector('[data-nav="sheet"]').classList.toggle('on',state.view==='sheet');
  void on;
}
function navGo(r){
  var c=sel?sel.ac:Math.max(0,COLS.findIndex(function(x){return x.type!=='check';}));
  if(state.editing) commitEdit();
  setSel(r,c); focusGrid();
}
function runNav(k){
  var n=view.length, r=sel?sel.ar:0;
  if(k==='first') navGo(0);
  else if(k==='prev') navGo(Math.max(0,r-1));
  else if(k==='next') navGo(Math.min(n-1,r+1));
  else if(k==='last') navGo(n-1);
  else if(k==='new'){ if(!canWrite()) return; var c=Math.max(0,COLS.findIndex(function(x){return x.type!=='check'&&COLS.indexOf(x)!==hiddenCol();})); if(state.editing) commitEdit(); setSel(n,c); startEdit(n,c); }
  else if(k==='table'||k==='sheet'){ if(state.view!==k) setView(k); }
}
function toggleFilters(){
  if(state.filters.length) clearFilters();
  else if(lastFilters.length){ state.filters=lastFilters.slice(); viewChanged(); renderNow(); }
}

/* ================= Popovers: view, filter, database ================= */
function closePop(){ $('#pop').hidden=true; popKind=null; popAnchor=null; }
function placePop(anchor){
  var p=$('#pop'), r=anchor.getBoundingClientRect();
  p.style.left='0px'; p.style.top='0px';
  var w=p.offsetWidth, h=p.offsetHeight;
  p.style.left=clamp(r.left,8,innerWidth-w-8)+'px';
  p.style.top=(prefs.pos==='bottom'?Math.max(8,r.top-h-6):Math.max(8,Math.min(r.bottom+6,innerHeight-h-8)))+'px';
}
function opt(label,sub,on,fn){
  var b=el('button','opt'); b.type='button'; var t=el('span','tick',on?'✓':''); var tx=el('span',null,label);
  if(sub) tx.append(el('small',null,sub)); b.append(t,tx); b.addEventListener('click',fn); return b;
}
function openPop(kind,anchor){
  if(popKind===kind){ closePop(); return; }
  var p=$('#pop'); p.replaceChildren(); popKind=kind; popAnchor=anchor;
  if(kind==='view'){
    p.append(el('h4',null,'View'));
    p.append(opt('Table','Wrapped text, easy to read',state.view==='table',function(){setView('table');}));
    p.append(opt('Sheet','Spreadsheet grid: arrow keys, copy and paste, drag to fill',state.view==='sheet',function(){setView('sheet');}));
  } else if(kind==='db') buildDbPop(p);
  else if(kind==='filter') buildFilterPop(p);
  p.hidden=false; placePop(anchor);
  if(kind!=='filter'){ var f=p.querySelector('button'); if(f) f.focus(); }
}
function setView(v){ prefs.view=v; state.view=v; savePrefs(); closePop(); renderNow(); paintToolbar(); focusGrid(); }
function buildDbPop(p){
  p.append(el('h4',null,'Databases'));
  dbs.forEach(function(d){ p.append(opt(d.name,null,curDb&&d.id===curDb.id,function(){ closePop(); if(!curDb||d.id!==curDb.id) openDb(d.id); })); });
  p.append(el('hr'));
  var row=el('div','row'), inp=el('input'); inp.type='text'; inp.placeholder='New database name'; inp.maxLength=60; inp.setAttribute('aria-label','New database name');
  var go=el('button','btn primary','Add'); go.type='button'; go.style.flex='none';
  var msg=el('div','msg');
  function add(){ createDb(inp.value,true,msg); }
  go.addEventListener('click',add); inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault(); add();}});
  row.append(inp,go); p.append(row,msg);
  p.append(opt('Manage databases…',null,false,function(){ closePop(); openSet('db'); }));
}
function buildFilterPop(p){
  var col=sel?COLS[sel.ac]:null, rec=sel&&view[sel.ar]?view[sel.ar]:null;
  p.append(el('h4',null,state.filters.length?'Add a filter (narrows the '+view.length+' rows shown)':'Filter rows'));
  var cs=el('select'); cs.setAttribute('aria-label','Column');
  var o0=el('option',null,'Any column'); o0.value='*'; cs.append(o0);
  COLS.forEach(function(c){var o=el('option',null,c.label); o.value=c.key; cs.append(o);});
  cs.value=col?col.key:'*';
  var os=el('select'); os.setAttribute('aria-label','Match');
  var vi=el('input'); vi.type='text'; vi.placeholder='Value'; vi.setAttribute('aria-label','Filter value');
  if(col&&rec&&col.type!=='check') vi.value=shown(rec,col);
  function showVal(){ vi.hidden=['blank','filled','on','off'].indexOf(os.value)>-1; }
  function fillOps(){
    var c=COLMAP[cs.value], list=c&&c.type==='check'?CHECK_OPS:OPS, cur=os.value;
    os.replaceChildren.apply(os,list.map(function(x){var o=el('option',null,x[1]); o.value=x[0]; return o;}));
    os.value=list.some(function(x){return x[0]===cur;})?cur:list[0][0]; showVal();
  }
  cs.addEventListener('change',fillOps); os.addEventListener('change',showVal);
  var r1=el('div','row'); r1.append(cs); var r2=el('div','row'); r2.append(os); var r3=el('div','row'); r3.append(vi);
  var msg=el('div','msg');
  var acts=el('div','acts'), cancel=el('button','btn','Cancel'), go=el('button','btn primary',state.filters.length?'Add filter':'Apply filter');
  cancel.type=go.type='button';
  function applyF(){
    var op=os.value, v=vi.value;
    if(!vi.hidden&&!v.trim()){ msg.textContent='Type something to filter by.'; vi.focus(); return; }
    state.filters.push({key:cs.value,op:op,val:vi.hidden?'':v});
    viewChanged(); closePop(); renderNow(); if(view.length) setSel(0,sel?sel.ac:0); focusGrid();
  }
  go.addEventListener('click',applyF); cancel.addEventListener('click',closePop);
  vi.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault(); applyF();}});
  acts.append(cancel,go);
  p.append(r1,r2,r3,msg,acts);
  fillOps(); if(col&&rec&&col.type!=='check'){ os.value='eq'; showVal(); }
  if(state.filters.length){
    p.append(el('hr'),el('h4',null,'Active filters'));
    state.filters.forEach(function(f,i){ p.append(opt(filterText(f),'Click to remove',false,function(){ removeFilter(i); closePop(); })); });
    p.append(opt('Clear all filters',null,false,function(){ clearFilters(); closePop(); }));
  }
  setTimeout(function(){ if(!vi.hidden){ vi.focus(); vi.select(); } else os.focus(); },0);
}
function filterText(f){
  if(f.key==='__dup') return 'Duplicate file numbers';
  var c=f.key==='*'?{label:'Any column'}:COLMAP[f.key]||{label:'?'};
  var op=(OPS.concat(CHECK_OPS).filter(function(x){return x[0]===f.op;})[0]||['',''])[1];
  return c.label+' '+op+(f.val?' "'+f.val+'"':'');
}
function removeFilter(i){ state.filters.splice(i,1); viewChanged(); renderNow(); }
function clearFilters(){ if(state.filters.length) lastFilters=state.filters.slice(); state.filters=[]; viewChanged(); renderNow(); }
function paintFbar(){
  var b=$('#fbar'); if(!state.filters.length){ b.hidden=true; b.replaceChildren(); return; }
  var nodes=state.filters.map(function(f,i){
    var c=el('span','fchip'), t=el('span'); t.textContent=filterText(f); var x=el('button',null,'✕'); x.type='button'; x.title='Remove this filter'; x.setAttribute('aria-label','Remove filter: '+filterText(f));
    x.addEventListener('click',function(){removeFilter(i);}); c.append(t,x); return c;
  });
  var clr=el('button','linkbtn','Clear all'); clr.type='button'; clr.addEventListener('click',clearFilters); nodes.push(clr);
  b.replaceChildren.apply(b,nodes); b.hidden=false;
}

/* ================= Grid rendering ================= */
function render(){ if(rafId) return; rafId=requestAnimationFrame(function(){ rafId=0; paint(); }); }
function renderNow(){ if(rafId){cancelAnimationFrame(rafId); rafId=0;} paint(); }
function gut(){return state.view==='sheet'?1:0;}
/* The "Obsolete" checkbox column: key obs, or a checkbox column named Obsolete. */
function obsIdx(){ return COLS.findIndex(function(c){return c.type==='check'&&(c.key==='obs'||/^obsolete$/i.test(c.label.trim()));}); }
/* Table view draws that checkbox under the short fields (in the cell left of the first long text), like a form. */
function hiddenCol(){ return -1; } /* the Obsolete checkbox is now its own column in both views */
function anchorIdx(oc){
  var L=COLS.findIndex(function(c){return c.type==='long';}), a=L>0?L-1:-1;
  if(a<0||COLS[a].type==='check'||a===oc) a=COLS.findIndex(function(c,i){return c.type!=='check'&&i!==oc;});
  return a;
}
function paint(){
  if(state.editing){ setTimeout(render,200); return; }
  if(viewDirty) computeView();
  var g=gut(), grid=$('#grid');
  grid.className=state.view==='sheet'?'sv':'tv';
  /* columns and header */
  var hid=hiddenCol(), anc=hid>-1?anchorIdx(hid):-1;
  var cg=$('#cg'), hdr=$('#hdr'), allFixed=COLS.every(function(c){return c.w||TYPES[c.type].w;}), total=g?44:0;
  cg.replaceChildren(); hdr.replaceChildren();
  /* With the Contents panel open, shrink the columns to fit beside it so none end up out of sight */
  var tocOn=!!(prefs&&prefs.tocOpen&&started), fitF=1, longW=320; $('#toc').hidden=!tocOn;
  if(tocOn){
    var avail=$('#gridwrap').clientWidth-2, gw=g?44:0, fixed=0, nl=0;
    COLS.forEach(function(c,i){ if(i===hid) return; var w=c.w||TYPES[c.type].w; if(w) fixed+=w; else nl++; });
    if(avail>0&&fixed+nl*320+gw>avail){
      longW=nl?Math.round(clamp((avail-gw-fixed)/nl,140,320)):0;
      if(fixed+nl*longW+gw>avail&&fixed) fitF=Math.max(0.3,(avail-gw-nl*longW)/fixed);
    }
  }
  if(g){ var gc=el('col'); gc.style.width='44px'; cg.append(gc); var corner=el('th','rn'); corner.title='Select all'; corner.dataset.c='all'; hdr.append(corner); }
  COLS.forEach(function(c,i){
    var th=el('th'); th.dataset.c=i;
    if(i===hid){ th.className='hidc'; hdr.append(th); return; }
    var w=c.w||TYPES[c.type].w, col=el('col'); col.dataset.c=i; if(w&&fitF<1) w=Math.max(34,Math.floor(w*fitF));
    if(w){ col.style.width=w+'px'; total+=w; } else total+=longW; cg.append(col); th.title=c.label+' (click to select the column)';
    th.append(el('span',null,c.label));
    if(state.sort&&state.sort.k===c.key) th.append(el('span','si',state.sort.d===1?'▲':'▼'));
    var rs=el('span','rs'); rs.dataset.c=i; th.append(rs); hdr.append(th);
  });
  grid.style.width=allFixed?total+'px':'100%'; grid.style.minWidth=total+'px';
  /* rows */
  var frag=document.createDocumentFragment(), oi=obsIdx(), obsCol=oi>-1?COLS[oi]:null, obsC=!!obsCol, longC=firstOf('long'), term=state.find;
  var di=dupInfo(), dupIds=di.ids, uSet={}; di.uc.forEach(function(c){uSet[c.key]=1;});
  var tc=tocCfg(), tipCols={};
  if(tc.c1) tipCols[tc.c1]=function(r){ return tc.d[tocKey(S(r[tc.c1]))]||''; };
  if(tc.c2) tipCols[tc.c2]=function(r){ var a=tc.d[tocKey(S(r[tc.c1]),S(r[tc.c2]))]; return a?(tc.d[tocKey(S(r[tc.c1]))]?tc.d[tocKey(S(r[tc.c1]))]+' › ':'')+a:''; };
  function rowEl(r,ri,ghost){
    var tr=el('tr'); if(ghost) tr.className='ghost'; else if(obsC&&r[obsCol.key]) tr.className='isobs';
    if(!ghost&&dupIds.has(r.id)){ tr.classList.add('duprow'); tr.title='This file number ('+uShow(r,di.uc)+') is used more than once'; }
    if(g) tr.append(el('td','rn',ghost?'':String(ri+1)));
    COLS.forEach(function(c,ci){
      var td=el('td'); td.dataset.r=ri; td.dataset.c=ci;
      if(c.type==='check'){ td.className=ci===hid?'chk hidc':'chk'; var ck=el('span','ck'); ck.dataset.on=r[c.key]?'1':''; ck.setAttribute('role','checkbox'); ck.setAttribute('aria-checked',r[c.key]?'true':'false'); ck.setAttribute('aria-label',c.label); td.append(ck); }
      else{
        var d=el('div','cv'); d.append(hl(shown(r,c),term)); if(obsC&&r[obsCol.key]&&c===longC) d.prepend(el('span','obs',obsCol.label.toUpperCase())); td.append(d);
        if(!ghost&&tipCols[c.key]){ var tip=tipCols[c.key](r); if(tip) d.title=tip; }
        if(c.type==='toc'){ td.classList.add('ro'); if(!ghost&&S(r[c.key])) d.title=S(r[c.key]); }
        if(c.type==='long'){ td.classList.add('lng'); if(state.view==='table'&&S(r[c.key])) d.title=S(r[c.key]); } if(c.key==='cad') td.classList.add('red');
        if(ci===anc){ var ol=el('div','obsl'+(ci>0?' ovr':'')), k2=el('span','ck'); k2.dataset.on=r[obsCol.key]?'1':''; k2.dataset.oc=hid;
          k2.setAttribute('role','checkbox'); k2.setAttribute('aria-checked',r[obsCol.key]?'true':'false'); k2.setAttribute('aria-label',obsCol.label);
          ol.append(el('span','ol',obsCol.label+':'),k2); td.append(ol); }
      }
      tr.append(td);
    });
    return tr;
  }
  view.forEach(function(r,ri){ frag.append(rowEl(r,ri,false)); });
  /* A blank row at the end: typing in it adds a record */
  if(canWrite()) frag.append(rowEl({},view.length,true));
  $('#tb').replaceChildren(frag);
  marked=[];
  paintEmpty(); paintFbar(); paintToolbar(); paintStatus(); paintToc();
  if(sel){ clampSel(); paintSel(); }
}
function paintEmpty(){
  var e=$('#empty'); e.replaceChildren();
  if(!ready){ e.append(el('p',null,'Loading your records…')); e.hidden=false; return; }
  if(loadFailed&&!records.length){ e.append(el('p',null,'Records could not be loaded. See the message above.')); e.hidden=false; return; }
  if(!records.length){
    e.append(el('p',null,'No records yet. Click the empty row above and start typing, or import a CSV in Settings.'));
    if(COLMAP.pre&&COLMAP.desc){ var b=el('button','linkbtn','Load 10 sample records'); b.type='button'; b.addEventListener('click',loadSamples); e.append(b); }
    e.hidden=false; return;
  }
  if(!view.length&&narrowed()){
    e.append(el('p',null,'No rows match the filter or find text.'));
    var c=el('button','linkbtn','Clear filters and find'); c.type='button'; c.addEventListener('click',function(){ state.filters=[]; state.find=''; var fi=$('#findIn'); if(fi) fi.value=''; viewChanged(); renderNow(); }); e.append(c);
    e.hidden=false; return;
  }
  e.hidden=true;
}

/* ================= Selection ================= */
/* sel: (ar,ac) is the active cell and anchor; (br,bc) the far corner of the range. */
function maxRow(){ return canWrite()?view.length:Math.max(0,view.length-1); }
function cellTd(r,c){ var tr=$('#tb').rows[r]; return tr?tr.cells[c+gut()]:null; }
function clampSel(){ if(!COLS.length){sel=null; return;} var m=maxRow(), n=COLS.length-1; sel.ar=clamp(sel.ar,0,m); sel.br=clamp(sel.br,0,m); sel.ac=clamp(sel.ac,0,n); sel.bc=clamp(sel.bc,0,n); }
function setSel(r,c,extend,noScroll){
  if(!COLS.length) return;
  var h=hiddenCol(); if(c===h) c=c+1<COLS.length?c+1:c-1;
  if(extend&&sel){ sel.br=r; sel.bc=c; }
  else sel={ar:r,ac:c,br:r,bc:c};
  clampSel(); paintSel(); if(!noScroll) reveal(sel.br,sel.bc); paintToolbar();
}
function box(){ return {r1:Math.min(sel.ar,sel.br),r2:Math.max(sel.ar,sel.br),c1:Math.min(sel.ac,sel.bc),c2:Math.max(sel.ac,sel.bc)}; }
function paintSel(){
  marked.forEach(function(x){ x.classList.remove('act','insel','selrow','xrow'); });
  Array.prototype.forEach.call($('#hdr').children,function(th){th.classList.remove('selcol');});
  marked=[]; var fh=$('#fh'); fh.hidden=true;
  /* shade the active cell's row and column */
  var xs=$('#xhair'); if(!xs){ xs=el('style'); xs.id='xhair'; document.head.append(xs); }
  xs.textContent=sel?'#tb td[data-c="'+(+sel.ac)+'"]:not(.insel):not(.hidc){background:var(--xh)}':'';
  if(!sel) return;
  var xr=$('#tb').rows[sel.ar]; if(xr){ xr.classList.add('xrow'); marked.push(xr); }
  var b=box(), multi=b.r1!==b.r2||b.c1!==b.c2, tbody=$('#tb'), g=gut();
  for(var r=b.r1;r<=b.r2;r++){
    var tr=tbody.rows[r]; if(!tr) continue;
    if(g){ tr.classList.add('selrow'); marked.push(tr); }
    if(multi) for(var c=b.c1;c<=b.c2;c++){ var td=tr.cells[c+g]; if(td){ td.classList.add('insel'); marked.push(td); } }
  }
  var a=cellTd(sel.ar,sel.ac); if(a){ a.classList.add('act'); marked.push(a); }
  tocMark(); paintFx();
  for(var hc=b.c1;hc<=b.c2;hc++){ var th=$('#hdr').children[hc+g]; if(th) th.classList.add('selcol'); }
  if(state.view==='sheet'&&!state.editing&&b.r2<view.length){
    var end=cellTd(b.r2,b.c2), wrap=$('#gridwrap');
    if(end){ var er=end.getBoundingClientRect(), wr=wrap.getBoundingClientRect();
      fh.style.left=(er.right-wr.left+wrap.scrollLeft-4)+'px'; fh.style.top=(er.bottom-wr.top+wrap.scrollTop-4)+'px'; fh.hidden=false; }
  }
}
function reveal(r,c){
  var td=cellTd(r,c), w=$('#gridwrap'); if(!td) return;
  var wr=w.getBoundingClientRect(), tr=td.getBoundingClientRect(), hh=$('#hdr').offsetHeight||30, lw=gut()?44:0;
  if(tr.top<wr.top+hh) w.scrollTop-=wr.top+hh-tr.top; else if(tr.bottom>wr.bottom) w.scrollTop+=tr.bottom-wr.bottom+2;
  if(tr.left<wr.left+lw) w.scrollLeft-=wr.left+lw-tr.left; else if(tr.right>wr.right) w.scrollLeft+=tr.right-wr.right+2;
}
function focusGrid(){ var g=$('#gridwrap'); if(document.activeElement!==g) g.focus({preventScroll:true}); }
function move(dr,dc,extend){
  if(!sel){ setSel(0,0); return; }
  var r=(extend?sel.br:sel.ar)+dr, c=(extend?sel.bc:sel.ac)+dc;
  if(dc&&c===hiddenCol()) c+=dc; if(c<0||c>=COLS.length) c=extend?sel.bc:sel.ac;
  setSel(clamp(r,0,maxRow()),clamp(c,0,COLS.length-1),extend);
}

/* ================= Editing ================= */
/* Character offset in a cell's text under the mouse, so a click puts the cursor there */
function caretAt(td,x,y){
  var cv=td.querySelector('.cv'); if(!cv) return null;
  var node=null, off=0;
  if(document.caretRangeFromPoint){ var rg=document.caretRangeFromPoint(x,y); if(rg){ node=rg.startContainer; off=rg.startOffset; } }
  else if(document.caretPositionFromPoint){ var cp=document.caretPositionFromPoint(x,y); if(cp){ node=cp.offsetNode; off=cp.offset; } }
  if(!node||!cv.contains(node)) return -1; /* clicked beside the text: cursor at the end */
  var pre=document.createRange(); pre.setStart(cv,0); pre.setEnd(node,off);
  var n=pre.toString().length, ob=cv.querySelector('.obs'); if(ob&&pre.intersectsNode(ob)) n-=ob.textContent.length;
  return Math.max(0,n);
}
function startEdit(r,c,initial,caret){
  if(!canWrite()) return; var col=COLS[c]; if(!col) return;
  if(col.type==='check'){ toggleChecks(r,c,true); return; }
  if(col.type==='toc'){ if(initial!=null) toast(col.label+' comes from Contents. Change it there (book icon).'); return; }
  var td=cellTd(r,c); if(!td) return;
  closePop(); $('#fh').hidden=true;
  var rec=view[r]||null, cur=rec?(col.type==='date'?fmtDate(rec[col.key]):S(rec[col.key])):'', ed;
  if(col.type==='long'){ ed=el('textarea','ed'); ed.rows=Math.max(2,Math.min(8,cur.split('\n').length)); }
  else{ ed=el('input','ed'); ed.type='text'; ed.autocomplete='off'; ed.spellcheck=false; }
  if(col.type==='pick'){ var dl=$('#pickList'); dl.replaceChildren.apply(dl,distinct(col.key).map(function(v){var o=el('option'); o.value=v; return o;})); ed.setAttribute('list','pickList'); }
  if(col.type==='date') ed.placeholder='m/d/yyyy';
  ed.setAttribute('aria-label',col.label);
  ed.value=initial!=null?initial:cur;
  var spare=null;
  if(!rec&&td.parentElement.classList.contains('ghost')){
    spare=td.parentElement.cloneNode(true);
    Array.prototype.forEach.call(spare.querySelectorAll('[data-r]'),function(x){ x.dataset.r=r+1; x.classList.remove('act','insel'); });
  }
  td.classList.add('editing'); td.replaceChildren(ed);
  function growGhost(){ if(spare&&ed.value!==''&&!spare.parentElement){ td.parentElement.after(spare); td.parentElement.classList.remove('ghost'); } }
  if(spare){ ed.addEventListener('input',growGhost); if(initial) growGhost(); }
  state.editing={r:r,c:c,id:rec?rec.id:null,td:td,ed:ed,quick:initial!=null};
  ed.addEventListener('keydown',edKey);
  ed.addEventListener('input',function(){ var f=$('#fxIn'); if(f) f.value=ed.value; }); paintFx();
  ed.addEventListener('blur',function(){ if(state.editing&&state.editing.ed===ed) commitEdit(0,0,true); });
  ed.focus();
  if(caret!=null){ var P=caret<0?ed.value.length:Math.min(caret,ed.value.length); try{ed.setSelectionRange(P,P);}catch(e){} }
  else if(initial==null&&ed.select) ed.select(); else { var L=ed.value.length; try{ed.setSelectionRange(L,L);}catch(e){} }
}
function commitEdit(dr,dc,blurred,keep){
  var e=state.editing; if(!e) return; state.editing=null;
  var col=COLS[e.c];
  if(col){
    var raw=e.ed.value, v=convert(raw,col), rec=e.id?byId.get(e.id):null;
    if(col.type==='date'&&raw.trim()&&!v) toast("Couldn't read that date. Use a form like 7/30/2026.");
    if(col.pad&&/^\d+$/.test(v)&&v.length>col.pad){
      toast(col.label+' holds '+col.pad+' digits; '+v+' has '+v.length+'.');
      if(keep){ renderNow(); sel={ar:e.r,ac:e.c,br:e.r,bc:e.c}; paintSel(); startEdit(e.r,e.c,raw); if(state.editing) state.editing.td.classList.add('bad'); return; }
      v=rec?S(rec[col.key]):'';
    }
    var okd=true;
    if(rec){ if(v!==S(rec[col.key])){ var nr=Object.assign({},rec); nr[col.key]=v; okd=apply([[rec.id,nr]]); } }
    else if(!e.id&&v!==''){ var n=blankRec(Date.now()); n[col.key]=v; okd=apply([[n.id,n]]); }
    if(!okd&&keep){ renderNow(); sel={ar:e.r,ac:e.c,br:e.r,bc:e.c}; paintSel(); startEdit(e.r,e.c,raw); if(state.editing) state.editing.td.classList.add('bad'); return; }
  }
  renderNow();
  sel={ar:e.r,ac:e.c,br:e.r,bc:e.c};
  if(dr||dc) move(dr||0,dc||0); else { clampSel(); paintSel(); paintToolbar(); }
  if(!blurred) focusGrid();
}
function cancelEdit(){ if(!state.editing) return; state.editing=null; renderNow(); focusGrid(); }
function edKey(e){
  var ed=state.editing; if(!ed) return; var col=COLS[ed.c];
  if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); cancelEdit(); return; }
  if(e.key==='Enter'&&!(col.type==='long'&&(e.shiftKey||e.altKey))){ e.preventDefault(); commitEdit(e.shiftKey?-1:1,0,false,true); return; }
  if(e.key==='Tab'){ e.preventDefault(); commitEdit(0,e.shiftKey?-1:1,false,true); return; }
  if(ed.quick&&col.type!=='long'){
    var k={ArrowDown:[1,0],ArrowUp:[-1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
    if(k){ e.preventDefault(); commitEdit(k[0],k[1],false,true); }
  }
}
function distinct(k){ var m=new Set(); records.forEach(function(r){var v=S(r[k]); if(v) m.add(v);}); return Array.from(m).sort(function(a,b){return coll.compare(a,b);}).slice(0,300); }
function toggleChecks(r,c,single){
  if(!canWrite()) return;
  var b=single?{r1:r,r2:r,c1:c,c2:c}:box(), targets=[], ch=[];
  for(var cc=b.c1;cc<=b.c2;cc++) if(COLS[cc].type==='check') targets.push(COLS[cc]);
  if(!targets.length) return;
  var recs=[]; for(var rr=b.r1;rr<=b.r2;rr++) recs.push(view[rr]||null);
  var allOn=recs.every(function(x){return x&&targets.every(function(t){return x[t.key];});});
  recs.forEach(function(x){
    var nr=x?Object.assign({},x):blankRec(Date.now()); targets.forEach(function(t){nr[t.key]=!allOn;}); ch.push([nr.id,nr]);
  });
  apply(ch); renderNow();
}
function clearRange(){
  if(!canWrite()||!sel) return; var b=box(), ch=[];
  for(var r=b.r1;r<=Math.min(b.r2,view.length-1);r++){
    var x=view[r], nr=Object.assign({},x), any=false;
    for(var c=b.c1;c<=b.c2;c++){ var col=COLS[c], v=col.type==='check'?false:''; if(col.type==='toc') continue; if(nr[col.key]!==v){ nr[col.key]=v; any=true; } }
    if(any) ch.push([x.id,nr]);
  }
  apply(ch); renderNow();
}
function addRow(){
  if(!canWrite()) return;
  var n=blankRec(Date.now()); apply([[n.id,n]]); renderNow();
  var i=view.indexOf(byId.get(n.id)), c=COLS.findIndex(function(x){return x.type!=='check';});
  if(i>-1){ setSel(i,Math.max(0,c)); if(c>-1) startEdit(i,c); }
}
function deleteRows(){
  if(!canWrite()) return; var rows=selRows(); if(!rows.length) return;
  apply(rows.map(function(r){return [r.id,null];})); renderNow();
  if(sel){ sel.br=sel.ar=Math.min(sel.ar,sel.br); sel.bc=sel.ac; clampSel(); paintSel(); paintToolbar(); }
  toast('Deleted '+rows.length+(rows.length===1?' row.':' rows.'),'Undo',undo);
}
function rowsTSV(rows,c1,c2){
  return rows.map(function(r){ var out=[]; for(var c=c1;c<=c2;c++){ var col=COLS[c]; out.push(tsvCell(col.type==='check'?(r[col.key]?'TRUE':'FALSE'):shown(r,col))); } return out.join('\t'); }).join('\n');
}
function copyRows(){
  var rows=selRows(); if(!rows.length) return;
  var t=rowsTSV(rows,0,COLS.length-1), n=rows.length;
  try{ navigator.clipboard.writeText(t).then(function(){toast('Copied '+n+(n===1?' row':' rows')+'. Paste into a spreadsheet or into this grid.');},function(){toast('Copy was blocked. Select the cells and press Ctrl+C instead.');}); }
  catch(e){ toast('Copy was blocked. Select the cells and press Ctrl+C instead.'); }
}
function rangeTSV(){ var b=box(), rows=[]; for(var r=b.r1;r<=Math.min(b.r2,view.length-1);r++) rows.push(view[r]); return rowsTSV(rows,b.c1,b.c2); }
function pasteText(text){
  if(!canWrite()||!sel||!S(text)) return;
  var grid=parseTSV(text), b=box(), ch=[], ts=Date.now(), made=0;
  if(grid.length===1&&grid[0].length===1&&(b.r1!==b.r2||b.c1!==b.c2)){
    for(var r=b.r1;r<=b.r2;r++){ var x=view[r]; if(!x) continue; var nr=Object.assign({},x); for(var c=b.c1;c<=b.c2;c++) nr[COLS[c].key]=convert(grid[0][0],COLS[c]); ch.push([x.id,nr]); }
    apply(ch); renderNow(); return;
  }
  var ids=[];
  grid.forEach(function(line,i){
    var x=view[b.r1+i], nr=x?Object.assign({},x):blankRec(ts+(made++));
    line.forEach(function(v,j){ var col=COLS[b.c1+j]; if(col) nr[col.key]=convert(v,col); });
    ch.push([nr.id,nr]); ids.push(nr.id);
  });
  apply(ch); renderNow();
  var last=view.indexOf(byId.get(ids[ids.length-1])), wide=Math.max.apply(null,grid.map(function(l){return l.length;}));
  sel={ar:b.r1,ac:b.c1,br:last>-1?last:b.r1,bc:Math.min(COLS.length-1,b.c1+wide-1)};
  clampSel(); paintSel(); paintToolbar();
  if(made) toast('Added '+made+' new '+(made===1?'row':'rows')+' from the paste.');
}
/* Fill down: repeat the source cells, or continue a number series (001, 002 → 003, 004…). */
function series(vals,n){
  var m=vals.map(function(v){return /^(.*?)(\d+)$/.exec(v);}), out=[];
  if(vals.length>=2&&m.every(Boolean)&&m.every(function(x){return x[1]===m[0][1];})){
    var nums=m.map(function(x){return parseInt(x[2],10);}), step=nums[1]-nums[0];
    if(step&&nums.every(function(x,i){return !i||x-nums[i-1]===step;})){
      var pad=m.some(function(x){return x[2].length>1&&x[2][0]==='0';}), w=Math.max.apply(null,m.map(function(x){return x[2].length;}));
      for(var k=1;k<=n;k++){ var v=nums[nums.length-1]+step*k; if(v<0) break; out.push(m[0][1]+(pad?String(v).padStart(w,'0'):String(v))); }
      if(out.length===n) return out;
    }
  }
  out=[]; for(var i=0;i<n;i++) out.push(vals[i%vals.length]); return out;
}
function doFill(to){
  if(!sel||!canWrite()) return;
  var b=box(); to=Math.min(to,view.length-1); if(to<=b.r2) return;
  var n=to-b.r2, upd=new Map();
  for(var c=b.c1;c<=b.c2;c++){
    var col=COLS[c], src=[];
    for(var r=b.r1;r<=b.r2;r++) src.push(col.type==='check'?!!view[r][col.key]:S(view[r][col.key]));
    var vals;
    if(col.type==='text'||col.type==='pick') vals=series(src,n);
    else { vals=[]; for(var i=0;i<n;i++) vals.push(src[i%src.length]); }
    for(var k=0;k<n;k++){ var x=view[b.r2+1+k]; var nr=upd.get(x.id)||Object.assign({},x); nr[col.key]=vals[k]; upd.set(x.id,nr); }
  }
  apply(Array.from(upd.entries())); renderNow();
  sel={ar:b.r1,ac:b.c1,br:to,bc:b.c2}; clampSel(); paintSel(); paintToolbar();
}

/* ================= Samples ================= */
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
  ], t=Date.now();
  apply(S0.map(function(a,i){var r=blankRec(t+i); Object.assign(r,{pre:a[0],num:a[1],date:a[2],desc:a[3],aprvd:a[4],cad:a[5],web:a[6],obs:a[7],sample:true}); return [r.id,r];}));
  pin=new Set(); resort(); renderNow(); setSel(0,0);
}
function removeSamples(){
  var ids=records.filter(function(r){return r.sample;}).map(function(r){return [r.id,null];}); if(!ids.length||!canWrite()) return;
  apply(ids); renderNow(); paintSettings(); toast('Removed '+ids.length+' sample records.','Undo',undo);
}

/* ================= CSV ================= */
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
function rowsToRecords(rows){
  if(!rows.length) return [];
  var map=rows[0].map(mapHeader), hits=map.filter(Boolean).length, start=1;
  if(hits<Math.min(2,COLS.length)){map=COLS.map(function(c){return c.key;}); start=0;}
  var t=Date.now(), out=[];
  for(var i=start;i<rows.length;i++){
    var o=blankRec(t+out.length), any=false;
    map.forEach(function(k,j){ var c=k&&COLMAP[k]; if(!c) return; o[k]=convert(rows[i][j],c); if(c.type!=='check'&&o[k]) any=true; });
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
function saveCSV(rows,viaToast){
  var say=viaToast?toast:ioMsg;
  if(!rows.length){ say('Nothing to export.'); return; }
  var url=URL.createObjectURL(new Blob(['﻿'+toCSV(rows)],{type:'text/csv;charset=utf-8'}));
  var a=el('a'); a.href=url; a.download=csvName(); document.body.append(a); a.click(); a.remove();
  setTimeout(function(){URL.revokeObjectURL(url);},4000); say('CSV downloaded: '+rows.length+' records.');
}
function doImport(){
  if(!canWrite()){ioMsg('Saving is not available right now.'); return;}
  var text=$('#ioText').value; if(!text.trim()){ioMsg('Choose a file or paste some rows first.'); return;}
  var recs=rowsToRecords(parseCSV(text));
  if(!recs.length){ioMsg('No usable rows found. Check that the first row holds column names.'); return;}
  var keep=recs;
  apply(keep.map(function(r){return [r.id,r];})); pin=new Set(); resort();
  $('#ioText').value=''; $('#ioFile').value=''; var nd=dupInfo().ids.size; ioMsg('Imported '+keep.length+' records.'+(nd?' '+nd+' records now share a file number (shown in red).':'')); renderNow(); paintSettings();
}

/* ================= Settings dialog ================= */
function colMsg(t){$('#colMsg').textContent=t||'';}
function dbMsg(t){$('#dbMsg').textContent=t||'';}
function openSet(focus){
  if(state.editing) commitEdit(); closePop();
  $('#ov').hidden=false; ioMsg(''); colMsg(''); dbMsg(''); $('#ioOut').hidden=true; $('#dbDelRow').hidden=true; paintSettings();
  if(focus==='db') $('#dbNew').focus(); else $('#dclose').focus();
}
function closeSet(){ $('#ov').hidden=true; focusGrid(); }
function paintUniq(){
  var box=$('#uqList'), uc=uniqCols(), w=canWrite(), set={}; uc.forEach(function(c){set[c.key]=1;});
  box.replaceChildren.apply(box,COLS.filter(function(c){return c.type==='text'||c.type==='pick'||c.type==='date';}).map(function(c){
    var l=el('label','chkl'), cb=el('input'); cb.type='checkbox'; cb.checked=!!set[c.key]; cb.dataset.k=c.key; cb.disabled=!w; cb.dataset.fk='uq-'+c.key;
    l.append(cb,document.createTextNode(' '+c.label)); return l;
  }));
  var m=$('#uqMsg'); m.replaceChildren();
  if(!uc.length){ m.textContent='Off: no columns ticked, so numbers may repeat.'; return; }
  var di=dupInfo(), n=di.ids.size;
  m.append(document.createTextNode('File number = '+uc.map(function(c){return c.label;}).join(' + ')+'. '));
  if(!n){ var ok=el('span','okt','No repeats.'); m.append(ok); return; }
  m.append(document.createTextNode(n+' records share a number with another record. '));
  var b=el('button','linkbtn','Show them'); b.type='button';
  b.addEventListener('click',function(){ state.filters=state.filters.filter(function(f){return f.key!=='__dup';}); state.filters.push({key:'__dup',op:'dup',val:''}); viewChanged(); closeSet(); renderNow(); if(view.length) setSel(0,COLS.indexOf(uc[0])); });
  m.append(b);
}
function paintSettings(){
  if(!prefs) return;
  var ae=document.activeElement, keepId=ae&&ae.dataset&&ae.dataset.fk?ae.dataset.fk:null;
  var w=canWrite(), n=COLS.length;
  /* toolbar list */
  var tl=$('#tbList'), tn=prefs.tools.length;
  tl.replaceChildren.apply(tl,prefs.tools.map(function(t,i){
    var row=el('div','lrow'), cb=el('input'); cb.type='checkbox'; cb.checked=t.on; cb.disabled=t.id==='settings'; cb.dataset.tid=t.id; cb.dataset.fk='tc-'+t.id;
    cb.setAttribute('aria-label','Show '+TOOLS[t.id].label);
    var ic=el('span','tic'); ic.innerHTML=svg(TOOLS[t.id].icon);
    var lb=el('span',null,TOOLS[t.id].label+(t.id==='settings'?' (always shown)':''));
    function ib(act,txt,label,dis){var b=el('button','ib',txt); b.type='button'; b.dataset.tid=t.id; b.dataset.tact=act; b.dataset.fk='t'+act+'-'+t.id; b.title=label; b.setAttribute('aria-label',label+': '+TOOLS[t.id].label); b.disabled=dis; return b;}
    row.append(cb,ic,lb,ib('up','▲','Move earlier',i===0),ib('down','▼','Move later',i===tn-1));
    return row;
  }));
  $('#tbPos').value=prefs.pos; $('#tbLabels').checked=prefs.labels;
  var sw=$('#tbColors'), def=COLOR_DEF[isDark()?'dark':'light'];
  sw.replaceChildren.apply(sw,COLOR_KEYS.map(function(k){
    var row=el('label','swatch'), inp=el('input'); inp.type='color'; inp.value=prefs.colors[k[0]]||def[k[0]]; inp.dataset.ck=k[0]; inp.dataset.fk='ck-'+k[0];
    var rs=el('button','linkbtn','Default'); rs.type='button'; rs.dataset.ckr=k[0]; rs.hidden=!prefs.colors[k[0]];
    row.append(inp,el('span',null,k[1]),rs); return row;
  }));
  /* database */
  if(document.activeElement!==$('#dbName')) $('#dbName').value=curDb?curDb.name:'';
  $('#dbName').disabled=$('#dbDel').disabled=!w;
  /* columns */
  var tcf=tocCfg(), tocC2=tcf.c2||tcf.c1, list=$('#colList');
  list.replaceChildren.apply(list,COLS.map(function(c,i){
    var row=el('div','colrow');
    var inp=el('input'); inp.type='text'; inp.value=c.label; inp.maxLength=40; inp.dataset.k=c.key; inp.dataset.fk='cn-'+c.key; inp.disabled=!w; inp.setAttribute('aria-label','Name of column '+(i+1));
    function ib(act,txt,label,dis){var b=el('button','ib'+(act==='del'?' del':''),txt); b.type='button'; b.dataset.k=c.key; b.dataset.act=act; b.dataset.fk='c'+act+'-'+c.key; b.title=label; b.setAttribute('aria-label',label+': '+c.label); b.disabled=!w||dis; return b;}
    var dg=el('input','dg'); dg.type='number'; dg.min='1'; dg.max='12'; dg.step='1'; dg.placeholder='—'; dg.value=c.pad||''; dg.dataset.k=c.key; dg.dataset.fk='dg-'+c.key;
    dg.title='Digits: numbers typed here are filled with leading zeros to this length (3 turns 1 into 001). Leave empty for none.';
    dg.setAttribute('aria-label','Digits for '+c.label); dg.disabled=!w||!(c.type==='text'||c.type==='pick'); if(dg.disabled&&!(c.type==='text'||c.type==='pick')) dg.style.visibility='hidden';
    row.append(inp,el('span','ty',TYPES[c.type].label),dg,ib('up','▲','Move left',i===0),ib('down','▼','Move right',i===n-1),ib('del','✕','Remove column',n<=1));
    if(c.key===tocC2){ var pl=el('label','pn'), pc=el('input'); pc.type='checkbox'; pc.className='pnck'; pc.checked=!!tocNameCol(); pc.disabled=!w; pc.dataset.fk='pn';
      pl.append(pc,document.createTextNode(' Show the '+(tcf.c2?'project':'category')+' name (from Contents) in a column before the description')); row.append(pl); }
    return row;
  }));
  $('#ncName').disabled=$('#ncType').disabled=$('#ncAdd').disabled=!w;
  paintUniq();
  $('#ioHint').textContent='The first row should hold column names: '+COLS.map(function(c){return c.label;}).join(', ')+'. Rows are added to this database.';
  $('#exAll').textContent='Download all ('+records.length+')'; $('#exView').textContent='Download current view ('+view.length+')';
  $('#ioGo').disabled=!w; $('#bRmSample').hidden=!records.some(function(r){return r.sample;});
  if(keepId){ var t=document.querySelector('[data-fk="'+keepId+'"]'); if(t&&!t.disabled) t.focus(); }
}
function toolsChanged(){ savePrefs(); renderToolbar(); paintSettings(); }
function labelTaken(lb,exceptKey){lb=lb.toLowerCase(); return COLS.some(function(c){return c.key!==exceptKey&&c.label.toLowerCase()===lb;});}
function setDigits(k,raw){
  var c=COLMAP[k]; if(!c) return; var n=parseInt(raw,10); n=n>=1&&n<=12?n:0;
  if((c.pad||0)===n) return;
  if(!changeCols(COLS.map(function(x){ if(x.key!==k) return x; var o=Object.assign({},x); if(n) o.pad=n; else delete o.pad; return o; }))) return;
  if(!n){ colMsg(c.label+': no digit limit.'); return; }
  var short=records.filter(function(r){ var v=S(r[k]).trim(); return /^\d+$/.test(v)&&v.length<n; });
  var m=$('#colMsg'); m.replaceChildren(document.createTextNode(c.label+' now holds '+n+' digits: typing 1 gives '+'1'.padStart(n,'0')+'. '));
  if(short.length){
    var b=el('button','linkbtn','Also fill '+short.length+' existing '+(short.length===1?'value':'values')+' with leading zeros'); b.type='button';
    b.addEventListener('click',function(){ var ch=short.map(function(r){ var o=Object.assign({},r); o[k]=S(r[k]).trim().padStart(n,'0'); return [r.id,o]; }); apply(ch); renderNow(); colMsg('Updated '+ch.length+' values in '+c.label+'.'); });
    m.append(b);
  }
}
function renameCol(k,raw){
  var c=COLMAP[k]; if(!c) return; var lb=S(raw).trim().slice(0,40);
  if(lb===c.label) return;
  if(!lb){colMsg('A column needs a name.'); paintSettings(); return;}
  if(labelTaken(lb,k)){colMsg('Another column is already called '+lb+'.'); paintSettings(); return;}
  changeCols(COLS.map(function(x){return x.key===k?Object.assign({},x,{label:lb}):x;}));
}
function moveCol(k,dir){ var i=COLS.findIndex(function(c){return c.key===k;}), j=i+dir; if(i<0||j<0||j>=COLS.length) return; var a=COLS.slice(), t=a[i]; a[i]=a[j]; a[j]=t; changeCols(a); }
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
  var d=curDb, old=d.name; d.name=n; renderToolbar(); dbMsg('');
  var res=await sb.from('databases').update({name:n}).eq('id',d.id);
  if(res.error){ d.name=old; renderToolbar(); if(!$('#ov').hidden) $('#dbName').value=old; dbMsg('Rename not saved: '+errText(res.error)); }
  else toast('Database renamed to '+n+'.');
}
async function createDb(raw,fromPop,msgEl){
  var say=function(t){ if(msgEl) msgEl.textContent=t; else dbMsg(t); };
  var n=S(raw).trim().slice(0,60);
  if(!n){say('Type a name for the new database.'); return;}
  if(dbNameTaken(n)){say('You already have a database called '+n+'.'); return;}
  var same=fromPop||$('#dbCopy').checked, cols=same&&COLS.length?plainCols():DEFAULT_COLS;
  say('');
  var res=await sb.from('databases').insert({name:n,columns:cols}).select(DB_FIELDS).single();
  if(res.error){say('Could not create it: '+errText(res.error)); return;}
  dbs.push(res.data); $('#dbNew').value=''; closePop(); if(!$('#ov').hidden) closeSet(); await openDb(res.data.id);
  toast('Created the '+n+' database'+(same?' with the same columns':'')+'. Change columns in Settings.');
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
  dbs=dbs.filter(function(x){return x.id!==d.id;}); if(prefs.sort[d.id]){ delete prefs.sort[d.id]; savePrefs(); }
  closeSet(); await openDb(dbs[0].id);
  toast('Deleted the '+d.name+' database and its records.');
}

/* ================= Sign-in ================= */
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
  var email=$('#aEmail').value.trim(), pw=$('#aPass').value, pw2=$('#aPass2').value, go=$('#aGo'), res, back=location.origin+location.pathname;
  if(amode!=='reset'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){aMsg('Enter your email address.'); return;}
  if(amode==='signup'||amode==='reset'){ if(pw.length<8){aMsg('Use at least 8 characters for the password.'); return;} if(pw!==pw2){aMsg('The two passwords do not match.'); return;} }
  if(amode==='signin'&&!pw){aMsg('Enter your password.'); return;}
  go.disabled=true; aMsg('');
  try{
    if(amode==='signin'){ res=await sb.auth.signInWithPassword({email:email,password:pw}); if(res.error) throw res.error; }
    else if(amode==='signup'){ res=await sb.auth.signUp({email:email,password:pw,options:{emailRedirectTo:back}}); if(res.error) throw res.error; if(!res.data.session) showAuth('signin','Check your email and click the confirmation link, then sign in here.',true); }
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
  } else { session=null; if(started) stopApp(); if($('#auth').hidden||amode==='reset') showAuth('signin'); }
}
async function signOut(){
  if(state.editing) commitEdit();
  if(!(await settle())){ toast('Some changes have not saved yet. Fix the connection first, or export a CSV.'); return; }
  await sb.auth.signOut();
}

/* ================= Wiring ================= */
function cellFrom(t){ var td=t&&t.closest?t.closest('td[data-r]'):null; return td?{r:+td.dataset.r,c:+td.dataset.c,td:td}:null; }
function selectAll(){ sel={ar:0,ac:0,br:Math.max(0,view.length-1),bc:COLS.length-1}; clampSel(); paintSel(); paintToolbar(); }
function wire(){
  var gw=$('#gridwrap'), tbody=$('#tb'), hdr=$('#hdr'), bar=$('#toolbar');
  bar.addEventListener('click',function(e){
    if(e.target.closest('#stSave')){ if(colsFailed) saveCols(); if(failed) flush(); else if(loadFailed) location.reload(); return; }
    var b=e.target.closest('[data-tool]'); if(!b||b.disabled) return; runTool(b.dataset.tool,b);
  });
  bar.addEventListener('mousedown',function(e){ if(state.editing&&e.target.closest('[data-tool]')&&e.target.closest('[data-tool]').dataset.tool!=='find') e.preventDefault(); });
  bar.addEventListener('input',function(e){ if(e.target.id==='findIn') setFind(e.target.value); });
  bar.addEventListener('keydown',function(e){
    if(e.target.id!=='findIn') return;
    if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); if(e.target.value){ e.target.value=''; setFind(''); } else { $('#findWrap').classList.remove('open'); focusGrid(); } }
    else if(e.key==='Enter'||e.key==='ArrowDown'){ e.preventDefault(); if(view.length) setSel(0,sel?sel.ac:0); focusGrid(); }
  });
  bar.addEventListener('focusout',function(e){ if(e.target.id==='findIn'&&!e.target.value) setTimeout(function(){ var w=$('#findWrap'), fi=$('#findIn'); if(w&&fi&&document.activeElement!==fi&&!fi.value) w.classList.remove('open'); },150); });

  /* grid mouse */
  tbody.addEventListener('mousedown',function(e){
    if(e.button!==0) return;
    if(fxAt) fxCommit(0,0,true);
    if(state.editing&&state.editing.td.contains(e.target)) return;
    var tr=e.target.closest('tr'); if(!tr) return;
    if(e.target.classList.contains('rn')){
      var ri=Array.prototype.indexOf.call(tbody.rows,tr); if(state.editing) commitEdit();
      e.preventDefault();
      if(e.shiftKey&&sel){ sel.br=ri; sel.ac=0; sel.bc=COLS.length-1; } else sel={ar:ri,ac:0,br:ri,bc:COLS.length-1};
      clampSel(); paintSel(); paintToolbar(); focusGrid(); return;
    }
    var p=cellFrom(e.target); if(!p) return;
    var tvEdit=state.view==='table'&&!e.shiftKey&&!e.target.classList.contains('ck')&&COLS[p.c]&&COLS[p.c].type!=='check'&&COLS[p.c].type!=='toc'&&canWrite();
    var at=tvEdit?caretAt(p.td,e.clientX,e.clientY):null;
    if(state.editing) commitEdit();
    if(tvEdit){ e.preventDefault(); closePop(); setSel(p.r,p.c,false,true); dragging=false; var td2=cellTd(p.r,p.c); if(td2) startEdit(p.r,p.c,null,at); return; }
    e.preventDefault(); focusGrid(); closePop();
    setSel(p.r,p.c,e.shiftKey,true); dragging=!e.shiftKey;
    if(e.target.dataset.oc&&!e.shiftKey){ dragging=false; toggleChecks(p.r,+e.target.dataset.oc,true); return; }
    if(e.target.classList.contains('ck')&&!e.shiftKey){ dragging=false; toggleChecks(p.r,p.c,true); }
  });
  tbody.addEventListener('mouseover',function(e){ if(!dragging||!sel) return; var p=cellFrom(e.target); if(p&&(p.r!==sel.br||p.c!==sel.bc)){ sel.br=p.r; sel.bc=p.c; clampSel(); paintSel(); paintToolbar(); } });
  tbody.addEventListener('dblclick',function(e){ var p=cellFrom(e.target); if(p&&COLS[p.c]&&COLS[p.c].type!=='check') startEdit(p.r,p.c); });
  hdr.addEventListener('mousedown',function(e){
    if(e.target.classList.contains('rs')) return;
    var th=e.target.closest('th'); if(!th) return; e.preventDefault();
    if(state.editing) commitEdit();
    if(th.dataset.c==='all') return selectAll(), focusGrid();
    var c=+th.dataset.c, last=Math.max(0,view.length-1);
    if(e.shiftKey&&sel){ sel.ar=0; sel.br=last; sel.bc=c; } else sel={ar:0,ac:c,br:last,bc:c};
    clampSel(); paintSel(); paintToolbar(); focusGrid();
  });
  /* column resize */
  hdr.addEventListener('pointerdown',function(e){
    var h=e.target.closest('.rs'); if(!h) return; e.preventDefault(); e.stopPropagation();
    var c=+h.dataset.c, th=h.parentElement, x0=e.clientX, w0=th.offsetWidth, colEl=$('#cg col[data-c="'+c+'"]'), w=w0;
    h.classList.add('on'); h.setPointerCapture(e.pointerId);
    function mv(ev){ w=clamp(w0+ev.clientX-x0,48,1200); colEl.style.width=w+'px'; }
    function up(){ h.removeEventListener('pointermove',mv); h.removeEventListener('pointerup',up); h.classList.remove('on');
      if(Math.abs(w-w0)>2&&canWrite()){ setCols(COLS.map(function(x,i){return i===c?Object.assign({},x,{w:Math.round(w)}):x;})); saveCols(); } }
    h.addEventListener('pointermove',mv); h.addEventListener('pointerup',up);
  });
  /* fill handle (sheet view) */
  $('#fh').addEventListener('mousedown',function(e){ e.preventDefault(); e.stopPropagation(); if(!sel) return; filling={to:box().r2}; });
  document.addEventListener('mousemove',function(e){
    if(!filling||!sel) return; var p=cellFrom(document.elementFromPoint(e.clientX,e.clientY)), b=box();
    var to=p?clamp(p.r,b.r2,view.length-1):filling.to; if(to===filling.to) return;
    Array.prototype.forEach.call(document.querySelectorAll('.fillprev'),function(x){x.classList.remove('fillprev');});
    filling.to=to; for(var r=b.r2+1;r<=to;r++) for(var c=b.c1;c<=b.c2;c++){ var td=cellTd(r,c); if(td) td.classList.add('fillprev'); }
  });
  document.addEventListener('mouseup',function(){
    dragging=false;
    if(!filling) return; var to=filling.to; filling=null;
    Array.prototype.forEach.call(document.querySelectorAll('.fillprev'),function(x){x.classList.remove('fillprev');});
    doFill(to); focusGrid();
  });
  gw.addEventListener('scroll',function(){ if(sel&&state.view==='sheet'&&!state.editing) paintSel(); },{passive:true});

  /* grid keyboard */
  gw.addEventListener('keydown',function(e){
    if(state.editing||e.target!==gw) return;
    var k=e.key, mod=e.ctrlKey||e.metaKey;
    if(mod&&(k==='z'||k==='Z')){ e.preventDefault(); if(e.shiftKey) redo(); else undo(); return; }
    if(mod&&(k==='y'||k==='Y')){ e.preventDefault(); redo(); return; }
    if(mod&&(k==='a'||k==='A')){ e.preventDefault(); selectAll(); return; }
    if(!sel){ if(/^Arrow|^Tab$|^Enter$/.test(k)){ e.preventDefault(); setSel(0,0); } return; }
    var arrows={ArrowDown:[1,0],ArrowUp:[-1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};
    if(arrows[k]){ e.preventDefault(); var d=arrows[k];
      if(mod){ var r=d[0]>0?maxRow():d[0]<0?0:(e.shiftKey?sel.br:sel.ar), c=d[1]>0?COLS.length-1:d[1]<0?0:(e.shiftKey?sel.bc:sel.ac); setSel(r,c,e.shiftKey); }
      else move(d[0],d[1],e.shiftKey); return; }
    if(k==='Tab'){ e.preventDefault(); var nc=sel.ac+(e.shiftKey?-1:1), nr=sel.ar; if(nc>=COLS.length){nc=0; nr++;} if(nc<0){nc=COLS.length-1; nr--;} if(nc===hiddenCol()){ nc+=e.shiftKey?-1:1; if(nc>=COLS.length){nc=0; nr++;} if(nc<0){nc=COLS.length-1; nr--;} } setSel(clamp(nr,0,maxRow()),nc); return; }
    if(k==='Home'){ e.preventDefault(); setSel(mod?0:sel.ar,0,e.shiftKey); return; }
    if(k==='End'){ e.preventDefault(); setSel(mod?maxRow():sel.ar,COLS.length-1,e.shiftKey); return; }
    if(k==='PageDown'||k==='PageUp'){ e.preventDefault(); move((k==='PageDown'?1:-1)*Math.max(5,Math.floor(gw.clientHeight/30)),0,e.shiftKey); return; }
    if(k==='Enter'||k==='F2'){ e.preventDefault(); startEdit(sel.ar,sel.ac); return; }
    if(k==='Escape'){ if(sel.ar!==sel.br||sel.ac!==sel.bc) setSel(sel.ar,sel.ac); return; }
    if(k==='Delete'||k==='Backspace'){ e.preventDefault(); clearRange(); return; }
    if(k===' '&&COLS[sel.ac]&&COLS[sel.ac].type==='check'){ e.preventDefault(); toggleChecks(sel.ar,sel.ac,false); return; }
    if(k.length===1&&!mod&&!e.altKey){ var col=COLS[sel.ac]; if(col&&col.type!=='check'){ e.preventDefault(); startEdit(sel.ar,sel.ac,k); } }
  });
  document.addEventListener('copy',function(e){ if(document.activeElement!==gw||!sel||state.editing) return; e.preventDefault(); e.clipboardData.setData('text/plain',rangeTSV()); });
  document.addEventListener('cut',function(e){ if(document.activeElement!==gw||!sel||state.editing) return; e.preventDefault(); e.clipboardData.setData('text/plain',rangeTSV()); clearRange(); });
  document.addEventListener('paste',function(e){ if(document.activeElement!==gw||!sel||state.editing) return; e.preventDefault(); pasteText(e.clipboardData.getData('text/plain')); });

  /* global keys */
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){ if(popKind){ var a=popAnchor; closePop(); if(a) a.focus(); return; } if(!$('#ov').hidden){ closeSet(); return; } }
    if(!started||!$('#ov').hidden||!$('#auth').hidden) return;
    if((e.ctrlKey||e.metaKey)&&(e.key==='f'||e.key==='F')&&$('#findIn')){ e.preventDefault(); if(state.editing) commitEdit(); $('#findWrap').classList.add('open'); $('#findIn').focus(); $('#findIn').select(); }
  });
  document.addEventListener('mousedown',function(e){ if(popKind&&!$('#pop').contains(e.target)&&!(popAnchor&&popAnchor.contains(e.target))) closePop(); });
  window.addEventListener('resize',function(){ closePop(); if(prefs&&prefs.tocOpen) render(); else if(sel) paintSel(); });
  document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible'&&Date.now()-loadedAt>30000) refresh(); });
  window.addEventListener('beforeunload',function(e){ if(pending.size||flushing){ e.preventDefault(); e.returnValue=''; } });

  /* contents panel */
  if($('#tocX')) $('#tocX').addEventListener('click',function(){ toggleToc(); focusGrid(); });
  $('#tocList').addEventListener('click',function(e){
    var ex=e.target.closest('.tocex'); if(ex&&ex.dataset.v1!=null){ var k=tocKey(ex.dataset.v1); if(tocOpenSet.has(k)) tocOpenSet.delete(k); else tocOpenSet.add(k); paintToc(); return; }
    var c=e.target.closest('.toccode'); if(c){ tocFilter(c.dataset.v1,c.dataset.v2!=null?c.dataset.v2:null); }
  });
  $('#tocList').addEventListener('change',function(e){ var t=e.target; if(!t.classList.contains('tocdesc')) return;
    var cfg=tocCfg(), v=t.value.trim().slice(0,500); if(v) { cfg.d[t.dataset.k]=v; cfg.n[t.dataset.k]=t.dataset.name; } else { delete cfg.d[t.dataset.k]; delete cfg.n[t.dataset.k]; }
    saveToc(cfg); });
  $('#tocList').addEventListener('keydown',function(e){ if(e.target.classList.contains('tocdesc')&&e.key==='Enter'){ e.preventDefault(); e.target.blur(); } });
  $('#toc').addEventListener('focusout',function(){ setTimeout(function(){ if(tocDirty&&!$('#toc').contains(document.activeElement)) paintToc(); },0); });
  ['#tocC1','#tocC2'].forEach(function(id,i){ if($(id)) $(id).addEventListener('change',function(e){ var cfg=tocCfg(); if(i) cfg.c2=e.target.value; else { cfg.c1=e.target.value; if(cfg.c2===cfg.c1) cfg.c2=''; } tocOpenSet.clear(); saveToc(cfg); paintToc(); }); });

  /* record bar */
  $('#navbar').addEventListener('click',function(e){ var b=e.target.closest('[data-nav]'); if(b&&!b.disabled) runNav(b.dataset.nav); });
  $('#navFlt').addEventListener('click',toggleFilters);
  $('#navFind').addEventListener('input',function(e){ setFind(e.target.value); });
  $('#navFind').addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); if(view.length) navGo(0); } else if(e.key==='Escape'&&e.target.value){ e.preventDefault(); e.stopPropagation(); e.target.value=''; setFind(''); } });
  $('#navPos').addEventListener('focus',function(e){ e.target.select(); });
  $('#navPos').addEventListener('keydown',function(e){
    if(e.key==='Enter'){ e.preventDefault(); var v=parseInt(e.target.value,10); if(v>0&&view.length) navGo(Math.min(v,view.length)-1); else { paintNav(); focusGrid(); } }
    else if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); e.target.blur(); paintNav(); focusGrid(); }
  });
  $('#navPos').addEventListener('blur',function(){ setTimeout(paintNav,0); });

  /* settings: toolbar */
  $('#tbList').addEventListener('change',function(e){ var t=e.target; if(t.type!=='checkbox') return; var x=prefs.tools.filter(function(y){return y.id===t.dataset.tid;})[0]; if(x&&x.id!=='settings'){ x.on=t.checked; toolsChanged(); } });
  $('#tbList').addEventListener('click',function(e){ var b=e.target.closest('button[data-tact]'); if(!b||b.disabled) return;
    var i=prefs.tools.findIndex(function(y){return y.id===b.dataset.tid;}), j=i+(b.dataset.tact==='up'?-1:1); if(i<0||j<0||j>=prefs.tools.length) return;
    var t=prefs.tools[i]; prefs.tools[i]=prefs.tools[j]; prefs.tools[j]=t; toolsChanged(); });
  $('#tbPos').addEventListener('change',function(e){ prefs.pos=e.target.value==='bottom'?'bottom':'top'; savePrefs(); applyPrefs(); });
  $('#tbLabels').addEventListener('change',function(e){ prefs.labels=e.target.checked; savePrefs(); renderToolbar(); });
  $('#tbColors').addEventListener('input',function(e){ var k=e.target.dataset.ck; if(!k) return; prefs.colors[k]=e.target.value; applyPrefs(); });
  $('#tbColors').addEventListener('change',function(e){ if(e.target.dataset.ck){ savePrefs(); paintSettings(); } });
  $('#tbColors').addEventListener('click',function(e){ var k=e.target.dataset.ckr; if(!k) return; e.preventDefault(); delete prefs.colors[k]; savePrefs(); applyPrefs(); paintSettings(); });
  $('#tbReset').addEventListener('click',function(){ var d=defaultPrefs(); prefs.tools=d.tools; prefs.pos='top'; prefs.labels=false; prefs.colors={}; savePrefs(); applyPrefs(); paintSettings(); toast('Toolbar reset to default.'); });

  /* settings: unique file number */
  $('#uqList').addEventListener('change',function(e){ var t=e.target; if(t.type!=='checkbox') return;
    var cur={}; uniqCols().forEach(function(c){cur[c.key]=1;}); cur[t.dataset.k]=t.checked?1:0;
    changeCols(COLS.map(function(c){ return Object.assign({},c,{u:!!cur[c.key]}); })); });

  /* settings: columns */
  var nt=$('#ncType'); Object.keys(TYPES).forEach(function(k){ if(k==='toc') return; var o=el('option',null,TYPES[k].label); o.value=k; nt.append(o);});
  $('#colList').addEventListener('change',function(e){ var t=e.target; if(t.tagName!=='INPUT') return; if(t.classList.contains('pnck')){ setProjName(t.checked); return; } if(t.classList.contains('dg')) setDigits(t.dataset.k,t.value); else renameCol(t.dataset.k,t.value); });
  $('#colList').addEventListener('keydown',function(e){ if(e.target.tagName==='INPUT'&&e.target.type!=='checkbox'&&e.key==='Enter'){e.preventDefault(); if(e.target.classList.contains('dg')) setDigits(e.target.dataset.k,e.target.value); else renameCol(e.target.dataset.k,e.target.value);} });
  $('#colList').addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b||b.disabled) return;
    if(b.dataset.act==='up') moveCol(b.dataset.k,-1); else if(b.dataset.act==='down') moveCol(b.dataset.k,1); else if(b.dataset.act==='del') removeCol(b.dataset.k); });
  $('#ncAdd').addEventListener('click',addCol);
  $('#ncName').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault(); addCol();}});

  /* settings: database */
  $('#dbName').addEventListener('change',renameDb);
  $('#dbName').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault(); e.target.blur();}});
  $('#dbAdd').addEventListener('click',function(){ createDb($('#dbNew').value,false); });
  $('#dbNew').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault(); createDb($('#dbNew').value,false);}});
  $('#dbDel').addEventListener('click',function(){ dbMsg(''); $('#dbDelRow').hidden=false; $('#dbDelName').value=''; $('#dbDelName').placeholder='Type '+(curDb?curDb.name:'')+' to confirm'; $('#dbDelName').focus(); });
  $('#dbDelNo').addEventListener('click',function(){ $('#dbDelRow').hidden=true; dbMsg(''); });
  $('#dbDelGo').addEventListener('click',deleteDb);

  /* settings: import / export / account */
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
  $('#bRmSample').addEventListener('click',removeSamples);
  $('#bOut').addEventListener('click',signOut);

  /* sign-in */
  $('#authForm').addEventListener('submit',submitAuth);
  $('#aSwap').addEventListener('click',function(){ showAuth(amode==='signin'?'signup':'signin'); });
  $('#aForgot').addEventListener('click',function(){ showAuth('forgot'); });
}

/* ================= Start ================= */
function init(){
  prefs=normPrefs(null); wire();
  COLS=DEFAULT_COLS.slice(); COLMAP={}; COLS.forEach(function(c){COLMAP[c.key]=c;});
  if(!window.supabase||!CFG.url||!CFG.key){ showAuth('signin','This app is not connected to its database yet: add the Supabase key to config.js.'); $('#aGo').disabled=true; return; }
  sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  showAuth('signin');
  sb.auth.onAuthStateChange(function(ev,s){ setTimeout(function(){onAuth(ev,s);},0); });
}
init();
})();
