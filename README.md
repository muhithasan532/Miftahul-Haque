# Miftahul Haque — Portfolio & CMS

Next.js (App Router) · TypeScript · Tailwind CSS v4 · PostgreSQL · Drizzle ORM.

## What's inside
- Public site: `/`, `/work`, `/work/[slug]`, `/about`, `/contact`, `sitemap.xml`, `robots.txt`.
- Admin CMS: `/admin/login`, `/admin` (dashboard, site content, home page, projects, services, skills, about, process, messages, media library, SEO, account).
- All public text lives in PostgreSQL (`site_content` key/value registry in `src/lib/content-registry.ts`, plus structured tables for projects, services, skills, process, navigation, SEO). Defaults are seeded once on first run and never overwrite edits.

## Setup
1. Copy `.env.example` to `.env` and set `DATABASE_URL`.
2. Apply the schema: `npx drizzle-kit push` (or run the SQL in `drizzle/`).
3. `npm run build && npm run start`.
4. Open `/admin/login`. While no administrator exists, the page shows a one-time **setup form** to create the account. It disappears once an admin exists. Set `ADMIN_SETUP_TOKEN` to additionally protect it. There is no public registration and no default password.

## Security notes
- Sessions: random token in an httpOnly, SameSite=Lax cookie (Secure over HTTPS); only a SHA-256 hash is stored in `admin_sessions`. Passwords use scrypt.
- `/admin` is gated by `src/proxy.ts` (optimistic) **and** verified against the database in every layout, server action and the upload route (`assertAdmin` / `requireAdmin`).
- Uploads: server-side size limit and magic-byte detection (JPEG/PNG/WebP/AVIF/GIF, PDF for the CV); random file names; no SVG.
- Contact form: zod validation, honeypot, time trap, per-IP (hashed) rate limit.
- Login is rate limited per IP and per email.

## Connection pooling
On a serverless host, point `DATABASE_URL` at Supabase's **transaction-mode** pooler (port `6543`). The session-mode pooler (port `5432`) pins a server connection per client and allows only 15 of them, which fails with `(EMAXCONNSESSION) max clients reached in session mode` once the platform runs more than a handful of instances. `src/db/index.ts` rewrites a Supabase pooler URL on port 5432 to 6543 automatically (opt out with `PG_POOLER_MODE=session`), keeps each instance pool small (`PG_POOL_MAX`, default 5 on serverless) and reuses the pool across warm invocations.

## Note on Supabase
This project was built in a sandbox that provides PostgreSQL only, with no Supabase project credentials. The data layer is plain PostgreSQL via Drizzle, auth is cookie sessions, and uploaded files are stored on disk (`UPLOAD_DIR`) and served from `/api/media/*`. On a serverless host such as Vercel the disk is ephemeral, so set `DATABASE_URL` to a hosted Postgres (a Supabase database works) and move `src/lib/storage.ts` to Supabase Storage or another object store before deploying there.
