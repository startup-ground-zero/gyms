# LA Elite Fitness & Power House — Gym Manager

A small web app for managing two gyms, **LA Elite Fitness** and **Power House**:

- **Owners** (Stella & Giannis) and **admin** (KK) sign in with a password to record income/cost
  entries per gym and view weekly/monthly/annual statistics (income, costs, profit, breakdowns by
  category, staff activity, and a side-by-side gym comparison).
- **7 staff members** (Varvouzos, Giannis K, Stella K, Semina, Anna, Katerina, Kiki) log their daily
  PT / Group / Reformer / Kids activity **without a password** — they just pick their name.
- Owners/admin can add, rename, or deactivate staff members at any time.
- Income/cost entries and activity logs can be exported as CSV (opens directly in Excel).

## Tech stack

- **Next.js 16** (App Router, TypeScript, Tailwind CSS)
- **Prisma 6** ORM — SQLite for local development, swap to PostgreSQL for production (see below)
- **jose** for signed session cookies, **bcryptjs** for password hashing
- **Recharts** for the statistics dashboard charts

## Getting started (local development)

1. Install dependencies:

   ```bash
   npm install
   ```

2. `.env` is already included with local defaults — the database, session secret, and
   password hashes are pre-configured for development:
   - Stella's password: `stella123`
   - Giannis's password: `giannis123`
   - KK's password: `471825`

   **Change these before putting the app online** — see "Changing passwords" below.

3. Create the local SQLite database and seed the two gyms + 7 staff members:

   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

4. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Changing passwords

Passwords are never stored in plain text — only their bcrypt hash is stored in environment
variables. Each person has their own password, stored as `<NAME>_PASSWORD_HASH`
(`STELLA_PASSWORD_HASH`, `GIANNIS_PASSWORD_HASH`, `KK_PASSWORD_HASH`). To set a new password:

```bash
node -e "console.log(require('bcryptjs').hashSync('yourNewPassword', 10))"
```

Put the result in the matching `<NAME>_PASSWORD_HASH` variable in `.env` (or in your hosting
provider's environment variables for production). **Every `$` in the hash must be escaped as `\$`
in `.env` files**, because Next.js expands unescaped `$VAR` references in `.env` files — this
escaping is only needed in `.env` files, not when entering values directly in a hosting
provider's dashboard (e.g. Netlify/Vercel environment variable settings).

## Project structure

- `prisma/schema.prisma` — data model: `Gym`, `StaffMember`, `Transaction` (income/cost),
  `ActivityLog`
- `prisma/seed.ts` — seeds the two gyms and seven staff members
- `src/lib/` — database client, session/auth helpers, date-range helpers for stats, constants
- `src/app/staff` — public activity-logging form
- `src/app/owner` — password-protected dashboard, finance entry, staff management, CSV export
- `src/app/api` — REST API routes used by the pages above
- `src/proxy.ts` — redirects unauthenticated visitors away from `/owner/*` (Next 16's renamed
  `middleware.ts`); every protected API route also checks the session independently

## Deploying online (GitHub + Vercel)

This app is ready to deploy for free:

1. **Push this repository to GitHub.**
2. **Create a free PostgreSQL database** at [Neon](https://neon.tech) (free tier, explicitly
   allows commercial use). SQLite's local file won't persist on serverless hosting, so production
   needs a real hosted database.
3. In `prisma/schema.prisma`, change the datasource provider:

   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

4. **Import the project into [Netlify](https://netlify.com)** from your GitHub repo. Netlify's
   free tier explicitly allows commercial/business use — unlike Vercel's free "Hobby" tier, which
   is restricted to personal/non-commercial projects, so it isn't suitable for a real business.
5. In the Netlify project's environment variable settings, set:
   - `DATABASE_URL` — your Postgres connection string
   - `SESSION_SECRET` — a new random value (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
   - `STELLA_PASSWORD_HASH`, `GIANNIS_PASSWORD_HASH`, `KK_PASSWORD_HASH` — new password hashes
     (see above). Paste them exactly as generated — the `\$` escaping trick is only needed inside
     `.env` files, not when entering values directly in a hosting dashboard.
6. The existing `prisma/migrations` folder was generated for SQLite and won't apply to Postgres.
   Delete it, then — with `DATABASE_URL` pointing at your new Postgres database — run
   `npx prisma migrate dev --name init` locally to create fresh Postgres migrations, commit the
   new `prisma/migrations` folder, and push. Finally run `npx prisma db seed` once (locally, with
   `DATABASE_URL` set to the production database) to seed the two gyms and seven staff members.

From then on, every push to GitHub automatically redeploys the app.
