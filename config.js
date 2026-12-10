// Supabase connection for this app.
// Both values are meant to be public: the database's row level security rules
// (supabase/schema.sql) are what keep each account's records private.
// Never put the "service_role" or "secret" key here.
window.PF_CONFIG = {
  url: 'https://koifvcgcsmymwibzjxmy.supabase.co',
  // Supabase dashboard > Project Settings > API Keys: the "anon" public key
  // (or the "publishable" key that starts with sb_publishable_).
  key: 'sb_publishable_IRdxHQaHXg_OXmSNMeXtfA_tISCy8gE'
};
