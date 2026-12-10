# Personal Files

A private, searchable file database in the browser: sort and filter every column,
search all fields by keyword, keep several databases (each with its own columns),
and import or export CSV. Sign-in and storage are handled by Supabase; each account
can only ever read and change its own databases and records.

Plain HTML, CSS and JavaScript, no build step.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Page markup: sign-in screen, table, settings dialog |
| `styles.css` | All styles (light and dark) |
| `app.js` | The app: sign-in, databases, columns, records, search, CSV |
| `config.js` | Supabase project URL and public (anon / publishable) key |
| `supabase/schema.sql` | Tables and row level security rules; run once in Supabase |
| `vendor/` | Supabase JS client 2.119.2 (MIT), served from this site |
| `vercel.json` | Security headers for Vercel hosting |

## Setup

1. **Database.** In Supabase open *SQL Editor → New query*, paste all of
   `supabase/schema.sql` and press *Run*.
2. **Key.** In Supabase open *Project Settings → API Keys* and copy the **anon public**
   key (or the **publishable** key, `sb_publishable_…`). Paste it into `config.js` as `key`.
   Never use the `service_role` / secret key here.
3. **Sign-in links.** In Supabase open *Authentication → URL Configuration*. Set
   *Site URL* to the app's web address (e.g. `https://your-app.vercel.app`) and add the
   same address under *Redirect URLs*. Confirmation and password-reset emails link there.
4. **Hosting.** Import this repository in Vercel (*Add New → Project*), framework preset
   *Other*, no build command. Every push to `main` redeploys.
5. **Sign-ups.** Anyone can create an account from the sign-in screen; each account
   starts with an empty "Personal Files" database and can never see anyone else's data.
   Keep *Authentication → Sign In / Providers → Confirm email* on. To close sign-ups,
   turn off *Allow new users to sign up* on the same page. Supabase's built-in email
   sends only a few messages an hour; for more, add your own SMTP under
   *Authentication → Emails → SMTP Settings*.

## Running it locally

Any static file server works, for example:

```bash
npx serve .
```

Add `http://localhost:3000` to Supabase's *Redirect URLs* if you use sign-in links locally.

## Notes

- Columns are stored per database. Removing a column hides it; values already entered
  in it stay stored in the records.
- Changes save automatically. If saving fails, the status bar says so; click it to retry.
- Use *Settings → Export* now and then for a CSV backup.
