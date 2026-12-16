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
   - Owner password (Stella / Giannis): `owner123`
   - Admin password (KK): `admin123`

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
variables. To set a new password:

```bash
node -e "console.log(require('bcryptjs').hashSync('yourNewPassword', 10))"
```

Put the result in `OWNER_PASSWORD_HASH` or `ADMIN_PASSWORD_HASH` in `.env` (or in your hosting
provider's environment variables for production). **Every `$` in the hash must be escaped as `\$`
in `.env` files**, because Next.js expands unescaped `$VAR` references in `.env` files.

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
2. **Create a PostgreSQL database** — e.g. a free [Neon](https://neon.tech) or
   [Vercel Postgres](https://vercel.com/storage/postgres) database. SQLite's local file won't
   persist on serverless hosting, so production needs a real hosted database.
3. In `prisma/schema.prisma`, change the datasource provider:

   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

4. **Import the project into [Vercel](https://vercel.com/new)** from your GitHub repo.
5. In the Vercel project settings, set these environment variables:
   - `DATABASE_URL` — your Postgres connection string
   - `SESSION_SECRET` — a new random value (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
   - `OWNER_PASSWORD_HASH` / `ADMIN_PASSWORD_HASH` — new password hashes (see above); escape every
     `$` as `\$` when entering them.
6. The existing `prisma/migrations` folder was generated for SQLite and won't apply to Postgres.
   Delete it, then — with `DATABASE_URL` pointing at your new Postgres database — run
   `npx prisma migrate dev --name init` locally to create fresh Postgres migrations, commit the
   new `prisma/migrations` folder, and push. Finally run `npx prisma db seed` once (locally, with
   `DATABASE_URL` set to the production database) to seed the two gyms and seven staff members.

From then on, every push to GitHub automatically redeploys the app.
