# 518 Realty — Final Demo Workflow & GitHub Delivery Report

**Date:** 2026-12-07  
**Status:** Demonstration-Ready Frontend Prototype (**not** production-ready)  
**Implementation Commit:** `4f04fc4227f696bb56500c675715669713aa6a8c` (`4f04fc4`, parent `5f89585`)  
**Branch:** `main`  
**Remote Repository:** `git@github.com:kaifinnoviscent/realtor-518-prototype-.git`

> **Prototype & Simulation Disclaimer:** All listings (`DEMO-518-*`), photography, land parcel SVGs, advisor profiles, buyer credentials, email notifications, CRM records, and MLS sync runs are **illustrative local demonstration workflows**. No real MLS/RESO API, Amazon SES email service, production identity provider, or backend database is connected.

---

## 1. Completed Interactive Dummy Workflows

### A. Guest & Public Storefront
- **Homepage (`/`)**: CMS-driven hero copy and 6-slot featured listings, category cards with live inventory counts (`Residential`, `Commercial`, `Land & Acreage`, `Open Houses`), brokerage philosophy, illustrative advisors, editorial briefs, consultation form, and footer.
- **Property Discovery (`/properties`)**: URL-synchronized search (`?q=`), category, property type, status (`Active`, `New Listing`, `Open House`, `Under Contract`), non-invertible min/max price range, bedrooms/bathrooms, saved-only filter (`?saved=1`), sorting (`Featured`, `Price High-Low`, `Price Low-High`, `Year Built`), 6-per-page pagination, Grid/List/Schematic Map views, removable active filter chips, and zero-results recovery.
- **Property Details (`/properties/:id`)**: Image gallery with previous/next controls, all thumbnails, and `n / N` counter; full specifications and amenities; corridor schematic map; enquiry & showing request forms; related listings; filter-preserving back link (`Back to Property Discovery`); and a dedicated `NotFoundPage` for unknown listing IDs.
- **Advisors & Resources (`/advisors`, `/advisors/:id`, `/resources`, `/insights`, `/about`, `/contact`)**: Office filtering, advisor profile pages with `NotFoundPage` for unknown IDs, ARIA-clean Buyer/Seller resource toggles (`role="group"` + `aria-pressed`), `#faq-privacy` anchor scrolling, and Market Insights article briefs.

### B. Simulated Authentication & Account Isolation (`/login`, `/register`, `/buyer`)
- **Validation & Error Feedback**:
  - Registration requires full name, valid email, 6+ character password, and matching password confirmation, with show/hide toggles for both password fields.
  - Duplicate email registration is blocked against existing demo/registered accounts with inline alert feedback.
  - Sign-in validates against seeded demo accounts and registered session accounts, reporting clear inline errors for unknown emails, wrong passcodes, or paused buyer accounts.
- **Multi-Account Isolation**:
  - Each buyer account owns an isolated `BuyerPortfolio` (`account`, `favorites`, `recentlyViewed`, `savedSearches`, `enquiries`, `emailPreferences`, `status`).
  - Guest `favorites` and `recentlyViewed` are stored separately from buyer portfolios (`guestFavorites`, `guestRecentlyViewed`).
  - On sign-in, guest `favorites` merge into the signed-in buyer's portfolio only; guest `recentlyViewed` never leaks into any buyer account.
  - Newly registered accounts start with clean `recentlyViewed`, `savedSearches`, and `enquiries`.
  - Signing out immediately hides all private buyer data and returns the UI to Guest state.
- **Security Hygiene**: No passwords or secrets are ever written to `localStorage`; `?redirect=` strictly enforces same-origin path-relative targets.

### C. Buyer Portal (`/buyer`)
- Clickable dashboard summary tiles navigating to Saved Properties, Saved Searches, Recently Viewed, and Enquiry History.
- Inline Saved Search renaming (`Edit` -> `Save` / `Cancel`), alert frequency updates (`Instant`, `Daily`, `Weekly`), `Run Search`, and deletion with a non-expiring Undo toast.
- Profile Settings with email validation, dirty-state `Save`, `Discard changes`, and inline status confirmation.
- Email Alert Preferences persisted locally across reloads (explicitly labelled as no-send placeholders).
- Enquiry History synchronized with Admin CRM status updates (`Logged`, `Showing Pending`, `Contacted`, `Showing Scheduled`, `Qualified`, `Archived`).

### D. Enquiry & Showing Request Workflows (`EnquiryForm`)
- Required-field validation, email format validation, optional phone format validation (7–15 digits when entered), future-date enforcement (`<input type="date">`), and time-window selection.
- Duplicate submission prevention (blocks identical in-session repeats with a warning alert).
- Simulated delivery-failure toggle (`Simulate submission failure`) displaying a recoverable warning alert while preserving form inputs for retry.
- Submissions log to Admin CRM immediately (with `"Not provided"` when phone is omitted) and to the signed-in buyer's Enquiry History.

### E. Admin & CRM Console (`/admin`)
- **Dashboard**: Metrics derived dynamically from live state (`leads`, `properties`, `managedBuyers`, `cmsContent`, `syncLogs`).
- **Leads & Showing Requests**: Status filter pills with counts, keyword search, sorting (`Newest First`, `Oldest First`, `Contact Name A–Z`, `Status`), scoped inspector, status updates (synced back to Buyer Portal), advisor assignment, per-lead internal notes, and formula-safe CSV export.
- **Buyer Accounts**: Search by name/email, Buyer Profile & Activity Inspector (profile facts, saved property links, enquiry/lead history), Pause/Activate status toggles, and CSV export.
- **Listings Overview**: Search, category/status filters, Listing Editor (`status`, `price`, `openHouseSlot` persisted across reloads), Homepage Featured toggle (enforcing the 6-slot limit), and CSV export.
- **Website CMS**: Live editing of announcement banner, hero headline/subheadline, and brokerage intro title/summary; validation; `Discard Changes`; inline publish confirmation; and 6-slot featured listing limit.
- **MLS Sync & Logs**: Current sync status, last sync timestamp, dataset breakdown, `Run Simulated Sync Check` (`Running` -> `Simulated Success`), `Simulate Sync Failure` (`Simulated Error`), and full sync history table.
- **Settings**: Brokerage display/contact/disclaimer editing, default lead advisor selection, `Restore Default Settings` (with `ConfirmDialog`), and `Reset All Demo Data` (with `ConfirmDialog`).

---

## 2. State Persistence & Seed Data

- **Storage Key:** `518-realty-demo-state-v2` (with automatic migration from `518-realty-demo-state-v1`).
- **Persisted Entities:** `activeBuyerId`, `isAdminDemoSignedIn`, `buyerPortfolios` (keyed by buyer ID), `guestFavorites`, `guestRecentlyViewed`, `properties`, `leads`, `cmsContent`, `syncLogs`, `adminSettings`.
- **Seed Data (`src/data/mockData.ts`):**
  - 10 illustrative listings (`DEMO-518-1042` through `DEMO-518-1299`) across Residential, Commercial, and Land, spanning Saratoga Springs, Loudonville, Delmar, Albany, Niskayuna, Troy, Kinderhook, Clifton Park, and Rexford.
  - 4 illustrative advisor profiles (`HM`, `DC`, `PS`, `MV`).
  - 3 illustrative Market Insights articles.
  - 3 seeded buyer portfolios (`Claire Bennett`, `Nora Lindqvist`, `Julian Patel`), 5 CRM leads, 2 saved searches for Claire, 3 MLS sync logs (idle, simulated success, simulated error example), and default CMS/settings.

---

## 3. Demo Accounts (Testing Reference)

| Role | Email | Passcode | Initial State |
|---|---|---|---|
| Guest Visitor | — | — | Clean guest session (`Saved (0)`) |
| Demo Buyer 1 (Claire Bennett) | `claire.bennett@demo-buyer.example` | `demo518` | 3 saved homes, 2 saved searches, 2 enquiries |
| Demo Buyer 2 (Nora Lindqvist) | `nora.l@example-client.test` | `demo518` | 2 saved homes, 1 saved search, 1 enquiry |
| Demo Buyer (Julian Patel) | `j.patel@example-client.test` | `demo518` | Seeded as `Paused` in Admin CRM |
| Demo Administrator | `admin@demo-518realty.example` | `admin518` | Opens `/admin` Operations Console |

---

## 4. Verification Results (Final State)

| Check | Command | Result |
|---|---|---|
| **ESLint** | `npm run lint` | **PASS** — 0 errors, 0 warnings |
| **TypeScript + Production Build** | `npm run build` | **PASS** — `dist/assets/index-CQkXBnka.css` (45.09 kB), `dist/assets/index-yxxK8GD3.js` (494.85 kB) |
| **Playwright E2E Suite** | `npm run test:e2e` | **PASS** — **67 passed, 1 skipped** (`hovering or focusing a result card highlights its map pin` intentionally skipped on Mobile Chromium) across Desktop Chromium (`1280×800`) and Mobile Chromium (`390×844`), including `1440×900`, `768×1024`, `360×800`, and `320×640` sweeps |
| **6-Viewport Visual & Overflow Sweep** | `node scripts/capture-screens.mjs docs/acceptance/screenshots/after` | **PASS** — 48 captures (8 routes × 6 viewports); `No console errors, page errors or horizontal overflow detected.` |
| **Security & Path Hygiene Scan** | `Select-String` secret & local-path check | **PASS** — 0 secrets, 0 `.env` files, 0 local machine paths |

---

## 5. Repository Preparation & GitHub Delivery

- **Git Initialization:** Initialized `main` branch preserving remote `Initial commit` (`5f89585`) from `git@github.com:kaifinnoviscent/realtor-518-prototype-.git`.
- **`.gitignore`:** Excludes `node_modules/`, `dist/`, `coverage/`, `playwright-report/`, `test-results/`, `.vite/`, `.cache/`, `*.tsbuildinfo`, logs, OS/editor files, `.env*` (except `.env.example`), and private key/cert patterns while preserving `src/`, `tests/`, `public/`, `assets-src/`, `scripts/`, `README.md`, and `docs/acceptance/`.
- **`.env.example`:** Not created because the application uses no environment variables.
- **Node Version:** `.nvmrc` (`24`) and `package.json` `engines.node` (`^20.19.0 || >=22.12.0`).
- **CI Workflow:** `.github/workflows/ci.yml` runs `npm ci`, `npm run lint`, `npm run build`, Playwright Chromium setup, and `npm run test:e2e`.
- **Previous Audit Evidence:** Preserved in `docs/acceptance/` (`final-acceptance-report.md`, `requirements-traceability.md`, `end-user-experience-audit.md`, `visual-quality-audit.md`, `accessibility-audit.md`, `functional-test-report.md`, `issue-register.md`).

---

## 6. Remaining Known Limitations

1. **Simulated Integrations Only:** MLS/RESO sync, authentication, email alerts, and CRM storage are local browser simulations and not connected to external services.
2. **Schematic Map & Illustrative Media:** The map uses relative schematic coordinates (`mapCoords`), not geocoded map tiles; land parcels use SVG illustrations; advisor profiles use monogram tiles.
3. **External HLRD Unavailable:** Clause-by-clause HLRD sign-off remains untestable without the external document.
4. **Manual AT / Cross-Browser Scope:** Screen-reader testing (NVDA/VoiceOver/JAWS), Safari/Firefox, and throttled-network testing were not executed in this environment.
