# 518 Realty — Interactive Client Presentation Prototype

An editorial real estate web platform prototype designed for **518 Realty** client demonstration and Innoviscent internal review.

> **Simulation & Prototype Notice:** All property listings (`DEMO-518-*`), architectural photography, parcel illustrations, advisor profiles, buyer accounts, email alerts, CRM records, and MLS sync logs are **illustrative demonstration data** persisted locally in browser `localStorage`. Live MLS/RESO feeds, production authentication, email delivery (Amazon SES), and backend databases are **simulated locally** and are not connected.

---

## 1. Project Overview & Purpose

This repository contains a complete, interactive frontend demonstration of a regional real estate brokerage platform spanning:

- **Public Storefront:** Architectural editorial homepage, property discovery, listing details, advisory directory, buyer/seller resources, market insights, and consultation forms.
- **Buyer Portal:** Simulated buyer registration/sign-in, isolated multi-account portfolios, saved properties, saved searches (create, rename, cadence, delete + Undo), recently viewed history, enquiry history, profile management, and email alert toggles.
- **Admin & CRM Console:** Operational dashboard derived from live demo state, lead/showing triage, sorting, advisor assignment, internal notes, buyer account inspection/pause/activate, listings search/filter/editing, website content management (homepage, page text, articles) with a 6-slot featured cap, visitor analytics counts, simulated MLS sync (running/success/failure logs), brokerage settings, and CSV exports with formula-injection protection.

### Prototype Limitations

- **No Backend or Live Integrations:** Authentication, MLS/RESO synchronization, CRM storage, and email notifications are simulated in-browser only (`518-realty-demo-state-v2` in `localStorage`).
- **Illustrative Media & Schematic Map:** The map uses relative schematic corridor coordinates (`mapCoords`), not live geocoding or map tiles. Land listings use original SVG parcel plan graphics rather than site photography.
- **Non-Production Security Model:** Passwords are validated in-memory for demo UX only and are **never** stored in `localStorage`. Admin access (`/admin`) is open for demonstration walkthroughs without server-side RBAC.
- **Browser & AT Coverage:** Automated E2E verification runs on Desktop and Mobile Chromium via Playwright; manual screen-reader (NVDA/VoiceOver/JAWS), Safari/Firefox, and slow-network testing have not been conducted.

---

## 2. Feature Overview

### Public Website (`/`, `/about`, `/advisors`, `/advisors/:id`, `/resources`, `/insights`, `/contact`)
- CMS-driven hero headline, announcement ribbon, brokerage intro, and 6-slot featured listings grid.
- Category entry points (Residential, Commercial, Land & Acreage, Open Houses) with live inventory counts.
- Advisor directory with office filtering, monogram tiles, and dedicated advisor profiles (with not-found handling for unknown IDs).
- Buyer & seller guides (steps, saved checklist, mortgage and sale-proceeds estimators, Q&A), privacy notice (`/resources#faq-privacy`), and sample Market Insights briefs (`/insights#slug`).
- **How this demo works** (`/guide`): plain-language walkthrough, glossary, and what is working, partly working or simulated.

### Property Discovery (`/properties`) & Details (`/properties/:id`)
- URL-synchronized keyword/MLS search, category, property type, status (`Active`, `New Listing`, `Open House`, `Under Contract`), non-invertible min/max price range, bedrooms/bathrooms, saved-only filter (`?saved=1`), sorting, and 6-per-page pagination.
- Removable active filter chips and zero-results recovery.
- Grid, List, and interactive Schematic Map views with docked preview cards and card/pin synchronization.
- Property detail gallery (previous/next, all thumbnails, counter), specifications, amenities, corridor schematic context, enquiry/showing request form (with phone validation, duplicate prevention, and simulated delivery-error toggle), and sticky mobile CTA bar.

### Buyer Portal (`/buyer`, `/login`, `/register`)
- Clean guest default (`Saved (0)`, `Sign In`) with guest favourites merged on sign-in and guest `Recently Viewed` kept isolated.
- Registration with password confirmation, duplicate-email detection, and clean account initialization.
- Multi-account isolation and switching between demo buyers without cross-account data leakage.
- Operational dashboard tiles, saved properties, saved search editing/renaming/deletion with persistent Undo toast, enquiry history synchronized with Admin CRM status updates, profile validation, and alert toggles.

### Staff Dashboard (`/admin`)
Every section opens with a short "What is this page?" explanation, and unfamiliar terms have a help button.

- Live-derived metrics for leads, triage queue, showing requests, inventory breakdown, buyer accounts, featured slots, and latest MLS check.
- Leads & Showing Requests workspace with status pills, search, sorting (`Newest`, `Oldest`, `Name`, `Status`), scoped inspector, advisor assignment, per-lead note drafts, and CSV export.
- Buyer Accounts search, profile/activity inspector (saved listings & enquiries), status pause/activate toggle, and CSV export.
- Property Listings search, category/status filters, listing editor (status, price, open house slot), featured toggle (capped at 6), and CSV export.
- Website Content: homepage editing with `Discard Changes`, page text for About/Resources/Insights/Contact, and articles (draft, publish, edit, delete).
- Visitor Analytics: counts of page views, property views, searches, saves and enquiries from this browser only; events are also pushed to `window.dataLayer` for a future analytics account.
- MLS Listing Feed simulator with `Running`, `Simulated Success`, and `Simulated Error` states, timestamp/count summaries, and log history.
- Brokerage Settings with validation, `Restore Default Settings` confirmation, and `Reset All Demo Data` confirmation.

---

## 3. Technology Stack

- **React 19** + **TypeScript** (`~5.7.2`)
- **Vite** (`^4.3.4` React plugin / Vite 7)
- **React Router DOM v7**
- **Lucide React** icons
- Custom design-token CSS architecture (`tokens.css`, `reset.css`, `layout.css`, `components.css`, `pages.css`)
- **Playwright** (`@playwright/test`) for E2E and multi-viewport responsive testing
- **ESLint 9** with TypeScript and React Hooks plugins

---

## 4. Project Structure

```text
.
├── .github/workflows/ci.yml      # GitHub Actions lint, build & Playwright CI
├── .nvmrc                        # Node.js version declaration (24)
├── assets-src/images/            # Full-size source images (excluded from dist/)
├── docs/acceptance/              # Acceptance audits, traceability, and screenshots
├── public/images/web/            # Optimised 1200w/640w JPEGs and land parcel SVGs
├── scripts/                      # Screenshot capture & asset generation helpers
├── src/
│   ├── components/               # Shared UI (SiteLayout, PropertyCard, EnquiryForm, SchematicMap, ModalDialog, etc.)
│   ├── data/mockData.ts          # Seed properties, advisors, articles, buyers, leads, CMS & settings
│   ├── pages/                    # Route pages (Home, Properties, Detail, Auth, BuyerPortal, AdminCrm, etc.)
│   ├── state/                    # PrototypeContext & PrototypeProvider (localStorage v2 + account isolation)
│   ├── styles/                   # Design tokens, reset, layout, component, and page CSS
│   ├── types/domain.ts           # TypeScript domain models
│   └── utils/                    # Formatting, image srcset, and reduced-motion helpers
└── tests/
    ├── e2e.spec.ts               # End-to-end guest -> buyer -> admin & multi-viewport sweep
    └── product-quality.spec.ts   # Functional, security, isolation, accessibility & regression tests
```

---

## 5. Prerequisites & Installation

- **Node.js:** `>=20.19.0` or `>=22.12.0` (tested on **Node.js 24**, see `.nvmrc`)
- **npm:** Included with Node.js

```bash
npm install
```

To install the Playwright Chromium browser binary for running the E2E suite:

```bash
npx playwright install --with-deps chromium
```

*(On Windows/macOS where OS libraries are already present, `npx playwright install chromium` is sufficient.)*

---

## 6. Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite local development server at `http://localhost:5173` |
| `npm run build` | Run TypeScript type check (`tsc -b`) and build production bundle to `dist/` |
| `npm run preview` | Preview the built `dist/` bundle locally |
| `npm run lint` | Run ESLint across the codebase |
| `npm run test:e2e` | Run the Playwright E2E and responsive test suite |
| `npm test` | Run lint, production build, and Playwright E2E suite sequentially |

Playwright automatically starts/reuses the Vite dev server on `http://localhost:5173`.

### Supporting Asset & Screenshot Scripts

```bash
node scripts/capture-screens.mjs docs/acceptance/screenshots/after   # 8 routes x 6 viewports
python scripts/optimize-images.py                                    # regenerate public/images/web/* from assets-src/images (requires Pillow)
python scripts/generate-parcel-illustrations.py                      # regenerate illustrative land parcel SVGs
```

---

## 7. Demo Accounts & Resetting Data

### Demo Accounts (Simulated Local Auth Only)

| Role | Name | Email | Demo Passcode | Notes |
|---|---|---|---|---|
| **Guest Visitor** | — | — | — | Default initial state; favourites stored in guest session shortlist and merged on sign-in |
| **Demo Buyer 1** | Claire Bennett | `claire.bennett@demo-buyer.example` | `demo518` | Primary seeded buyer with sample saved homes, searches, and enquiries |
| **Demo Buyer 2** | Nora Lindqvist | `nora.l@example-client.test` | `demo518` | Secondary seeded buyer for testing account switching & isolation |
| **Demo Buyer (Paused)** | Julian Patel | `j.patel@example-client.test` | `demo518` | Seeded as `Paused` in Admin CRM; demonstrates blocked sign-in until activated |
| **Demo Administrator** | Brokerage Admin | `admin@demo-518realty.example` | `admin518` | Opens `/admin`; `/admin` is also directly reachable via the top prototype ribbon |
| **New Buyer** | Any | Any unused email | Any 6+ chars | Register at `/register` for a clean, isolated portfolio |

> **Auth Notice:** Authentication is simulated solely for prototype demonstration. No real credentials, tokens, or secrets are used, and passwords are never written to `localStorage`.

### Resetting Demo Data

- Click **Reset Demo** in the dark top prototype ribbon (public site) and confirm in the dialog, **or**
- Open **Staff Dashboard → Settings → Reset All Demo Data** and confirm, **or**
- Clear `518-realty-demo-state-v2` from browser `localStorage`.

---

## 8. Acceptance Documentation & Evidence

All engineering, UX, visual, accessibility, functional, and delivery reports are stored in `docs/acceptance/`:

- [Final Demo Workflow & GitHub Delivery](./docs/acceptance/final-demo-workflow-and-github-delivery.md)
- [Final Acceptance Report](./docs/acceptance/final-acceptance-report.md)
- [Requirements Traceability](./docs/acceptance/requirements-traceability.md)
- [End-User Experience Audit](./docs/acceptance/end-user-experience-audit.md)
- [Visual Quality Audit](./docs/acceptance/visual-quality-audit.md)
- [Accessibility Audit](./docs/acceptance/accessibility-audit.md)
- [Functional Test Report](./docs/acceptance/functional-test-report.md)
- [Issue Register](./docs/acceptance/issue-register.md)
- [Netlify Deployment Record](./docs/deployment/netlify-deployment.md)
- Visual evidence captures: `docs/acceptance/screenshots/` (`before/`, `after/`, `e2e/`, `reviewer/`)

---

## 9. Netlify Deployment

### Live Prototype & Build Settings

- **Live URL:** `https://518-realty-prototype.netlify.app`
- **Netlify Site Name:** `518-realty-prototype`
- **Build Command:** `npm run build` (`tsc -b && vite build`)
- **Publish Directory:** `dist`
- **Node Version:** `24` (declared in `.nvmrc` and `netlify.toml`)
- **Environment Variables Required:** None. The prototype runs entirely client-side with local `localStorage` persistence.

### SPA Routing & Security Headers (`netlify.toml`)

- **SPA Fallback:** `[[redirects]]` routes `/*` to `/index.html` with status `200` so direct navigation and browser refreshes on nested React Router routes (`/properties/prop-101`, `/advisors/adv-1`, `/buyer`, `/admin`) resolve cleanly without overriding static files in `public/` or `assets/`.
- **Headers:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and `Cache-Control: public, max-age=31536000, immutable` on `/assets/*`.

### Deployment Procedure & Verification

1. Ensure local checks pass (`npm run lint && npm run build`).
2. Deploy via Netlify Git Continuous Deployment (linking `netlify.toml` at repo root) or Netlify CLI (`netlify deploy --prod` after linking, ensuring `.netlify/` remains gitignored).
3. Verify the live URL by checking HTTP 200 on `/` and nested routes (`/properties/prop-101`, `/buyer`, `/admin`), testing interactive discovery/buyer/admin flows, confirming `0` console/page/network errors, and checking responsive layouts (`1440px` to `320px`).

### Prototype Limitations on Live Hosting

- MLS/RESO feeds, authentication, email alerts, and CRM storage remain **simulated in browser `localStorage`** (`518-realty-demo-state-v2`) with no backend database.
- The map is a schematic corridor view, not a live geocoded map.
- Analytics and external email delivery (Amazon SES) are not connected.
