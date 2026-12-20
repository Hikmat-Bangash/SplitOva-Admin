# Splitova Admin

The owner console for **Splitova** (formerly Hisaab Barabar, code in `../hisaab`). It runs as its own Next.js app on the same Supabase project.

- **Overview:** people, active users, groups, money tracked, waiting payments; a growth chart, spending by category, money per week, busiest times, a "needs your attention" list, newest people, top groups and live activity.
- **Users:** search, filter, sort and export to CSV. Each profile shows the person's account details, money, groups, expenses, payments, their ideas and feedback, and admin history.
- **Block / Unblock / Delete:** each one asks you to confirm first. Delete never removes rows from the database. It hides the person's name, email and photo, blocks them forever, and takes them out of their groups. Their expenses stay, so nobody's balance changes.
- **Feature requests:** a New / Seen / Planned / Done board with a private note. It can tell the person in the app when their idea is planned or done.
- **Feedback**, **Groups**, **Money** (view only), **Announcements**, **Audit log** (can't be edited) and **Settings** (manage admins).

Same look as the app: Chai & Teal (light) and Midnight Mint (dark), built for phones first and laid out with a sidebar on desktop.

## Setup (one time)

1. **Database.** Your project already has real data, so run only **`../hisaab/supabase/admin-console-upgrade.sql`** in Supabase → **SQL Editor**. It only adds new columns, tables and functions; it never changes or deletes existing rows, runs as a single transaction, and is safe to run again. (`schema.sql` has the same changes for brand-new projects.)
2. **Environment.** In this folder, fill in `.env.local` (see `.env.example`):
   - `SUPABASE_SERVICE_ROLE_KEY`: Supabase → Project Settings → API → `service_role` / secret key. **Server only, never commit it.**
   - `SUPER_ADMIN_EMAILS`: your Google email (comma-separated if there is more than one owner).
3. **Google sign-in redirect.** Supabase → Authentication → URL Configuration → Redirect URLs. Add `http://localhost:3001/auth/callback`, and later your live admin URL plus `/auth/callback`.
4. Run it:

   ```bash
   npm install
   npm run dev        # http://localhost:3001
   ```

Sign in with the owner's Google account. Any other Google account is turned away with "This Google account is not an admin."

### Try it with sample data

```bash
ADMIN_DEMO=1 npm run dev
```

This skips sign-in and shows realistic sample data (42 people, 9 groups, about 600 expenses), so you can click around and even try Block / Delete. It only works with `npm run dev`. Production builds ignore it.

## Main app changes (in `../hisaab`)

- `proxy.ts` sends blocked or deleted accounts to a new `/blocked` screen. That screen shows the end date of the block and has WhatsApp and Sign out buttons.
- The app calls `touch_presence()` when it opens, which feeds "last seen" and the active-people chart.
- Announcements and "your idea is planned" messages show up in Notifications with the app logo.
- In the database, every write function also refuses blocked users.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 3001 |
| `npm run build` / `npm start` | Production build / server |
| `npm test` | Unit tests (money format, ranges, CSV, status, guards, store) |
| `npm run test:db` | Runs `../hisaab/supabase/schema.sql` twice in an in-memory Postgres (PGlite) and tests every admin function |
| `npm run lint` | ESLint |

## How it's built

Next.js 16, React 19, Tailwind 4, Zustand (range, confirm box, sheets), Recharts, zod, Supabase SSR, Phosphor icons.

Every page and server action calls `requireAdmin()`, even though the proxy has already checked. The service-role client lives in `src/lib/supabase/admin.ts`, which is marked `server-only`.
