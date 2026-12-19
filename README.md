# Accelerate RVCE — Official Website

> **Innovate · Connect · Inspire**
>
> The official website of **Accelerate — The Computer Science Club of RV College of Engineering (RVCE), Bengaluru** (est. 2023).

## Architecture

| Layer | Implementation |
|---|---|
| Frontend | React 19 + TypeScript + Vite + React Router + Tailwind CSS 4 |
| Backend | Node 22 + Express 4 + SQLite (`better-sqlite3`) in [`server/`](server/) |
| Auth | Email/password (scrypt hashes), HS256 JWT (12 h sessions), server-side route guards |
| Deployment | **Cloudflare Pages** (frontend) + **Render** (API) — see [Deployment](#deployment) |

The public site works with or without the backend: if `VITE_API_URL` is unset it renders bundled seed content from `src/data/` (recruitment defaults to *closed*). Admin, live content editing, recruitment submissions and contact messages require the API.

## Routes

| Route | Page |
|---|---|
| `/` | Home (interactive constellation hero, about, disciplines, featured projects/events, leadership, recruitment CTA) |
| `/about` | About Accelerate, domain teams, timeline |
| `/events` / `/events/:slug` | Event listings with filters; per-event detail (the HACK4SDG gallery lives at `/events/hack4sdg`) |
| `/projects` / `/projects/:slug` | Project showcase with technology filter; per-project case study |
| `/team` | Faculty advisors + core team by division |
| `/recruitment` | Status-aware application form (open/closed driven by the API) |
| `/contact` | Contact channels + message form |
| `/resources`, `/contribute` | Learning library, contributor workflow (existing pages, preserved) |
| `/admin/login`, `/admin` | Administrator sign-in + dashboard |
| `*` | Custom 404 |

## Local development

Prerequisites: Node.js 20+.

### Frontend only (seed-data mode)

```bash
npm install
npm run dev        # http://localhost:5173
```

### Full stack (frontend + API + SQLite)

Terminal 1 — backend:

```bash
cd server
cp .env.example .env   # set ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET
npm install
npm run dev            # http://localhost:4000  (seeds demo content on first boot)
```

Terminal 2 — frontend pointed at the API:

```bash
cp .env.example .env.local   # VITE_API_URL=http://localhost:4000
npm install
npm run dev
```

Then:

- Browse the site at `http://localhost:5173`.
- Sign in at `http://localhost:5173/admin/login` with the admin credentials from `server/.env`.
- In the dashboard, **Settings → Open recruitment** to enable the public application form.

> **WSL gotcha:** if `which npm` inside WSL prints a `/mnt/c/Program Files/nodejs/npm` path, you are
> running the *Windows* npm against the Linux filesystem — installs will corrupt `node_modules/.bin`
> (`EISDIR`/`EPERM` on `\\wsl.localhost\...` paths). Fix by installing Linux Node (recommended:
> [nvm](https://github.com/nvm-sh/nvm) — `nvm install 22`), or use `corepack npm <command>` in the
> meantime, which runs npm under your Linux `node`. After switching, `rm -rf node_modules server/node_modules`
> and reinstall cleanly.

### Scripts

| Command | Effect |
|---|---|
| `npm run dev` / `npm run build` / `npm run preview` | Frontend dev server / production build (`tsc` + Vite) / preview |
| `npm run lint` | Oxlint |
| `npm run server:dev` | API in watch mode |
| `npm --prefix server start` | API in production mode |

## API summary

Base URL: `$VITE_API_URL`. Responses use `{ data: … }` on success and `{ error: { message, fields? } }` on failure.

Public:

- `GET /api/health`
- `GET /api/events`, `GET /api/events/:slug`
- `GET /api/projects`, `GET /api/projects/:slug`
- `GET /api/team`
- `GET /api/settings/recruitment`
- `POST /api/applications` — validated; `403` when closed, `409` on duplicate email+USN
- `POST /api/contact`

Admin (Bearer JWT required):

- `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/change-password`
- `POST/PUT/DELETE /api/admin/events|members|projects`
- `GET /api/admin/applications`, `PATCH /api/admin/applications/:id`, `GET /api/admin/applications/export.csv`
- `GET /api/admin/contact`
- `GET /api/admin/stats`, `PUT /api/admin/settings` (recruitment toggle)
- `POST /api/uploads` — image upload (5 MB, images only)

## Deployment

### 1. Backend → Render

1. Push the repo. In Render: **New → Web Service** (or use the included [`render.yaml`](render.yaml) Blueprint).
2. Root directory: `server`. Build: `npm install`. Start: `npm start`.
3. Environment variables (see [`server/.env.example`](server/.env.example)):
   `NODE_ENV=production`, `FRONTEND_ORIGIN=https://<your-pages-domain>,http://localhost:5173`,
   `ADMIN_EMAIL`, `ADMIN_PASSWORD` (strong), `JWT_SECRET` (long random string),
   and optionally `DATABASE_PATH`.
4. Note the service URL, e.g. `https://accelerate-api.onrender.com`.

> **Persistent storage caveat:** Render's free plan has an ephemeral filesystem — the SQLite DB and uploaded images under `server/` reset on redeploy/restart. For durable data either attach a Render **Persistent Disk** and set `DATABASE_PATH=/var/data/accelerate.db` (and keep uploads in mind), or accept periodic re-seeding. The site re-seeds starter content automatically when the DB is empty, but admin-created content and applications would be lost.

### 2. Frontend → Cloudflare Pages

1. **Workers & Pages → Create → Pages → Connect to Git**, select this repo.
2. Build command: `npm run build` · Build output directory: `dist` · Root directory: `/`.
3. Environment variable (Production and Preview): `VITE_API_URL=https://accelerate-api.onrender.com` (your Render URL, no trailing slash).
4. Deploy. SPA routing for deep links is handled by `public/_redirects` (`/* → /index.html`).

If you later attach the custom domain `accelerate-rvce.github.io` in Cloudflare, add it to the API's `FRONTEND_ORIGIN` and redeploy the API.

> The previous GitHub Pages workflow was removed — deep links such as `/events/hack4sdg` need the Cloudflare SPA fallback. (The old hash URLs like `/#/events/hack4sdg` are no longer used; the canonical path is `/events/hack4sdg`.)

## Content & data notes

- Seed content lives in `src/data/` (public fallback) and `server/seed.js` (first-boot DB seed). Some legacy seed entries (e.g. a couple of 2026 event dates) predate the overhaul — **review them in the admin dashboard** and correct dates/links before relying on them.
- No member photographs, biographies or social handles were invented: team cards show initials avatars until real photos are uploaded via the dashboard. Likewise, project contributor lists are empty until filled in by admins.
- Applicant data is never exposed publicly; only authenticated admins can list or export applications.

## Project structure

```
src/
  pages/        Home, About, Events, EventDetail, Projects, ProjectDetail,
                Team, Recruitment, Contact, Resources, Contribute, NotFound
  pages/admin/  AdminLogin, AdminDashboard
  components/   Navbar, Footer, Hero (+ HeroCanvas constellation), PageHeader, Reveal, BrandIcons
  lib/          api.ts (API client), data.ts (React hooks w/ seed fallback)
  data/         Seed content (projects, events, team, hack4sdg gallery, resources)
server/         Express API (index.js, db.js, auth.js, seed.js)
public/         _redirects (SPA fallback), sitemap.xml, robots.txt, event photos
```
