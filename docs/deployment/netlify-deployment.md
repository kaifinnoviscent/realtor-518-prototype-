# Netlify Deployment Record — 518 Realty Prototype

## Summary

| Field | Value |
|---|---|
| **Netlify Site Name** | `518-realty-prototype` |
| **Site ID** | `fff74bde-d43e-42df-bc64-9fa2c053d590` |
| **Live URL** | `https://518-realty-prototype.netlify.app` |
| **Deploy ID** | `6b16be01e5e4362e72a58faf` |
| **Build Command** | `npm run build` (`tsc -b && vite build`) |
| **Publish Directory** | `dist` |
| **Node Version** | `24` (`netlify.toml` + `.nvmrc`) |
| **Environment Variables Required** | None (client-side prototype only) |
| **Deployment Method** | Netlify remote build & atomic deploy via Netlify MCP (`netlify.toml` at root) |
| **Deployment Timestamp** | `2026-12-07T14:09Z` (`2026-12-07 19:39 IST`) |
| **Visitor Access** | Public (team SSO default disabled for presentation access) |

---

## Configuration Applied

- Created [`netlify.toml`](../../netlify.toml) at repository root:
  - Build command `npm run build`, publish directory `dist`, `NODE_VERSION = "24"`.
  - SPA fallback `/* -> /index.html` (`status = 200`) so nested React Router paths and browser refreshes work directly.
  - Security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`) and immutable cache headers for `/assets/*`.
- Added `.netlify/` to [`.gitignore`](../../.gitignore).

---

## Live Production Verification Results

Tested directly against `https://518-realty-prototype.netlify.app` after deployment:

- **HTTP & SPA Refresh Checks:**
  - `/`, `/properties`, `/properties/prop-101`, `/advisors/adv-1`, `/buyer`, `/admin` all return `HTTP 200` with `netlify.toml` security headers active.
  - Full page reload (`page.reload()`) on nested routes (`/about`, `/advisors`, `/advisors/adv-1`, `/resources`, `/insights`, `/contact`, `/properties/prop-101`, `/buyer`, `/admin`) renders cleanly with no 404s.
- **Public Storefront & Discovery:**
  - Homepage hero, all images (`naturalWidth > 0`), category/price filtering, sorting, Grid/List/Map views, property details, showing request submission, and unknown listing not-found state (`/properties/does-not-exist`) all verified working.
- **Buyer Portal:**
  - Registration flow, guest favorite carry-over, saved properties, recently viewed, saved searches, and reload persistence verified.
- **Admin / CRM Console:**
  - Dashboard, Leads & Enquiries triage (status change, advisor assignment, internal note), CSV export (`518-realty-leads-demo.csv`), Website Content, and Settings screens verified.
- **Responsive & Technical Checks:**
  - `0` horizontal overflow across `1440px`, `1280px`, `768px`, `390px`, and `320px` on `/`, `/properties`, `/properties/prop-101`, `/advisors`, `/buyer`, and `/admin`.
  - `0` console errors, `0` uncaught page errors, `0` failed requests (`>= 400`), and `0` exposed secrets.

---

## Outstanding Limitations & Optional Next Steps

- **Prototype Scope:** All MLS/RESO feeds, authentication, email alerts, and CRM storage are simulated locally in `localStorage` (`518-realty-demo-state-v2`). The map is schematic, and analytics are not connected.
- **Optional Manual Step (Git Continuous Deployment):** This deploy was published as an atomic Netlify build without connecting GitHub continuous deployment in the Netlify dashboard. If automatic deploys on every `git push` to `main` are desired later, link `kaifinnoviscent/realtor-518-prototype-` under **Project configuration → Continuous deployment** in the Netlify dashboard.
