# Personal Files

A private file database in the browser with a compact, spreadsheet-like grid: one
toolbar of icons (view, add, copy, delete, filter, sort, find, database, settings)
that each account can rearrange, hide and recolour; a Table or Sheet view; several
databases, each with its own columns; and CSV import and export. Sign-in and storage are handled by Supabase; each account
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
- Changes save automatically. If saving fails, the status in the toolbar says so; click it to retry.
- Contents (book icon) lists each category and its projects with a description you
  type in. Descriptions are stored on the database row (`contents` column, added by
  `supabase/schema.sql`) and show when you hover over those cells.
  Categories and projects come from the grid; selecting a row highlights its path in Contents.
- Formula bar (in the toolbar's flexible space): shows the selected cell; click it to edit.
  Enter saves and moves down, Tab moves right, Esc cancels, Alt+Enter adds a line break.
- Settings → Columns: tick "Show the project name…" (on the project column's row) to add a
  read-only Project Name column before Description. It shows the Contents description for
  each row's category + project, updates when Contents changes, and is never saved per record.
- Toolbar layout, colours, view and sort are saved per account in the `user_settings`
  table. If that table is missing (an older setup), they are kept in the browser only:
  re-run `supabase/schema.sql` to add it. The script is safe to run again.
- Keyboard in the grid: arrows move, Shift extends the selection, typing replaces a cell,
  Enter or F2 edits, Delete clears, Ctrl+C / Ctrl+V copy and paste with spreadsheets,
  Ctrl+Z undoes, Ctrl+F finds.
- Use *Settings → Export* now and then for a CSV backup.
