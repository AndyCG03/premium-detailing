<p align="center">
  <img src="https://raw.githubusercontent.com/AndyCG03/andy_clemente_portfolio/main/public/projects/site-premium-detailing.jpg" alt="Premium Auto & Trucks Detailing" width="100%">
</p>

<h1 align="center">Premium Auto & Trucks Detailing</h1>

<p align="center">Vehicle detailing website for the Houston area</p>

<p align="center">
  <a href="https://www.premiumdetailwork.com"><b>Website</b></a>
</p>

Website for Premium Auto & Trucks Detailing: services, pricing, coverage by city, results and a booking wizard, plus an admin area to edit the content.

**Stack:** React, TypeScript, Vite and Supabase, deployed on Vercel.

## Run

```bash
npm install
cp .env.example .env
npm run dev
```

Leave `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` empty to run in demo mode, with the data stored in the browser.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Type-check, build and prerender |
| `npm run preview` | Preview the build |
| `npm run typecheck` | TypeScript only |
| `npm run indexnow` | Notify search engines through IndexNow |

## Structure

| Path | Content |
|---|---|
| `src/config/business.ts` | Business data |
| `src/data/` | Services and default content |
| `src/sections/` | Home page sections |
| `src/pages/` | Home, city, admin and legal pages |
| `src/lib/` | Data access, coverage and content logic |
| `api/` | Vercel functions |
| `supabase/` | Database files |

---

<p align="center">
  <sub>Built by <a href="https://andyclemente.com"><b>Andy Clemente Gago</b></a><br>
  <a href="https://andyclemente.com">andyclemente.com</a> · <a href="https://github.com/AndyCG03">GitHub</a> · <a href="https://www.linkedin.com/in/andy-clemente-gago/">LinkedIn</a></sub>
</p>
