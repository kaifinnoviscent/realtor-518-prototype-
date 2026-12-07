# 518 Realty — Functional Test Report

## Revision 2 — Product-quality pass (2026-12-07)

### Commands executed in this pass (final code state)

| Command | Result |
|---|---|
| `npm run lint` | **PASS.** ESLint reports no problems. |
| `npm run build` (`tsc -b && vite build`) | **PASS.** 462 kB JS (132 kB gzip), 45 kB CSS. `dist/` is now **4.1 MB**, down from roughly 15 MB of images alone, after moving unreferenced full-size originals to `assets-src/images/`. |
| `npx playwright test` (Desktop Chromium 1280×800 + Mobile Chromium Pixel 5) | **PASS: 55 passed, 1 skipped.** The skipped test, "hovering a result card highlights its map pin", is desktop-only by design. Run time is 2.2 minutes. |
| `node scripts/capture-screens.mjs docs/acceptance/screenshots/after` | **PASS.** 48 full-page captures (8 routes × 6 viewports). "No console errors, page errors or horizontal overflow detected." |

**How the suite grew:**
- **Revision 1:** 1 test × 2 projects.
- **Earlier in this pass:** 36 tests.
- **After the engineering review:** 48 (47 passed, 1 skipped).
- **After the product review:** 56 (55 passed, 1 skipped).

Every run listed was executed. No assertions were loosened. The tests that changed:

- **The existing `e2e.spec.ts` was adjusted to the new, intended behaviour.** A guest's Save Search now prompts sign-in instead of claiming success. The mobile showing dialog now keeps its confirmation visible until the user selects Done.
- **The screenshot folder moved into the repo.** It was previously an absolute path outside the repository.
- **One new test was fixed for a timing bug in the test itself.** It counted rows before the tab had rendered.

### New automated coverage (`tests/product-quality.spec.ts`)

| Area | Scenarios |
|---|---|
| Navigation | An unknown listing or route shows a not-found state with a page title. Route changes start at the top of the page. `#hash` links land on their target. |
| Discovery | Filter chips with per-filter removal and "Clear all". Impossible price ranges are disabled. Sort by price and pagination (`page=2`). Guest saves merge into the account on sign-in, and the Saved view lists them. Map pins, district labels and the preview dock stay in sync with no pin overlapping the header. Hovering a card highlights its pin (desktop). |
| Details | Every gallery photo is reachable by thumbnail and by previous/next. Land listings use a labelled illustration. |
| Enquiries / CRM honesty | A guest enquiry reaches the CRM with phone "Not provided" and stays out of the sample buyer's history. The leads CSV neutralises spreadsheet formulas (`=HYPERLINK(...)` is exported as text). |
| Buyer portal | Saved-search Undo. The Undo toast is not removed on a timer (still present after 6 s), and focus moves to the heading after delete. Profile validation and dirty-state Save. Redirects only go to same-site paths: `//evil`, `/%09/`, `/%0A/`, `/%5C/` and `https://` are rejected, while a same-site path with a query is kept. A new registration starts clean, and quick entry restores the sample buyer. |
| Admin | Status filter, scoped inspector (badge equals "Showing Request" in the Showings section), note guard and Listings CSV. An unsaved note never moves to a different lead when the inspector switches. Toggling a featured listing keeps unsaved CMS edits. The CMS cannot feature more than the 6 homepage slots. Leads are listed newest first. Lead status, assignment and notes persist across reload. CMS headline and featured edits reach the homepage. CMS and settings validation. Reset Demo needs confirmation. ConfirmDialog opens on Cancel. |
| Conversion | A successful showing request moves focus to its confirmation (desktop inline form and mobile dialog). |

### Verified manually in the browser pane (DOM measurements)

| Check | Result |
|---|---|
| Sticky map on a short desktop screen (1280×720) | The preview dock's "Open Listing" button sits at y=569, within the 720px viewport. Before: its bottom edge was at 1022. |
| Gallery with 2 and 3 photos (1280) | 2 photos stack as full-width rows. With 3, the last photo spans both columns, so there are no empty cells. |
| Land detail (`prop-107`) | The illustration uses `object-fit: contain`, so the full plan (boundary, north arrow) is visible. The spec grid uses 2 columns for 2 facts. |
| First listing on mobile `/properties` | At 390×844 the first card starts at y=642 (reviewer measured 842). At 320×640 it starts at y=700 (was 965), still just below the fold. |
| Toast position, desktop | Bottom-right (y 710–780 at 800px tall), no longer covering the header's "Saved (n)" link. |

### Not covered / not run

- Screen readers, real touch devices, Safari and Firefox, and throttled networks.
- The production build is not served for E2E; Playwright reuses the Vite dev server.
- The `reviewer/` folder holds the independent reviewer's own scripts. They were run by the reviewer against a code state that was still changing; see `final-acceptance-report.md`.

---

## Revision 1 — Previous evidence (preserved unchanged below)

**Test Date:** 2026-12-07  
**Workspace:** Repository root (`518-realty-prototype`)  
**Test Suite:** `tests/e2e.spec.ts` (`@playwright/test` v1.51.0) + Independent Subagent Browser Harness

---

## 1. Automated Build, Lint & Playwright Execution Summary

| Check | Command | Scope | Outcome | Notes |
|---|---|---|---|---|
| **TypeScript + Production Build** | `npm run build` (`tsc -b && vite build`) | All `src/` TypeScript & CSS assets | **PASS** (Exit 0, `3.61s`) | Output bundle: `dist/assets/index-DwYuO1Ej.css` (`34.84 kB`), `dist/assets/index-dLd55yX5.js` (`444.00 kB`) |
| **Static Linting** | `npm run lint` (`eslint .`) | All `.ts`/`.tsx` files | **PASS** (Exit 0) | 0 errors, 0 warnings |
| **Playwright E2E — Desktop Chromium** | `npm run test:e2e` | `1280×800` + `1440×900`, `768×1024`, `360×800`, `320×640` sweeps | **PASS** (`16.0s`) | Full guest, search, map, detail, showing validation, buyer login, reload persistence, admin CSV export, MLS sync, overflow, and image checks |
| **Playwright E2E — Mobile Chromium** | `npm run test:e2e` | `390×844` (Pixel 5 profile) | **PASS** (`12.3s`) | Full mobile navigation, map dock non-occlusion, mobile showing modal, buyer portal, admin CRM, image checks, and 0 console/page errors |
| **Independent Subagent Re-Audit** | Live Chromium Playwright scripts | All 13 prior findings (`F-01`–`F-13`) + SEO & CSV export | **PASS** | All 13 findings verified resolved with zero console/page errors and screenshot artifacts saved |

---

## 2. Functional Scenarios Tested & Verified (Live Browser)

### Positive Journeys
1. **Guest First Impression & Homepage Enquiry (`/`):** Confirmed guest boot (`Saved (0)` + `Sign In`, empty contact inputs) and visible `#1b1e1c` enquiry card heading (`Start an Enquiry (Demo)`).
2. **Hero Search -> Discovery (`/properties`):** Typing `"Albany"` and submitting routes to `/properties?q=Albany` with filtered cards.
3. **Grid / List / Map Switching & Save Search Modal:** Toggled `List`, `Map`, and `Grid`; verified `0` map pins occluded by `.map-preview-dock`; saved search via native `<dialog>` and confirmed single toast emission.
4. **Property Detail (`/properties/prop-101`):** Verified above-the-fold `<h1>` & `$1,485,000` price at `1280×800`, gallery thumbnail switching, non-overlapping Location Map above Attribution Notice, favorite toggling, and structured date/window showing submission (`Jordan Alvarez`).
5. **Buyer Auth, Portal & Refresh Persistence (`/login`, `/buyer`):** Logged in via `"Quick Demo Entry: Continue as Claire Bennett"`, edited profile name to `"Claire M. Bennett"`, reloaded page (`F5`), and verified updated name persisted via `localStorage`.
6. **Admin CRM, CSV Export, CMS & MLS Sync (`/admin`):** Confirmed new showing lead (`Jordan Alvarez`) appeared in CRM, verified real browser CSV download (`518-realty-leads-demo.csv`), triggered simulated MLS sync check log, and verified all 8 nav sections reachable at `768×1024` and `390×844`.
7. **Per-Route Technical SEO:** Subagent verified unique `document.title` updates across all 11 tested routes.

### Negative & Edge-Case Scenarios
1. **Empty & Invalid Form Submissions:** Verified inline error alerts (`role="alert"`) on `/contact`, `/properties/:id` (showing form without date/name/email), and `/login` (empty submit & invalid email).
2. **Zero-Result Filter Recovery:** Entering `"zzzznonexistent"` rendered empty state `"No sample listings match those filters"` with functional `"Reset All Filters"` button.
3. **Structured Date Enforcement:** Replaced free-text showing date with `<input type="date">` + time-window `<select>`, preventing arbitrary text entry.
4. **Browser Back / Forward & Refresh:** Verified URL query state restoration across Back/Forward and `localStorage` state continuity across reload (`F5`).
5. **Narrow Reflow (`320×640`):** Verified `scrollWidth === 320` (`0px` horizontal overflow) across `/`, `/properties`, `/properties/prop-101`, `/advisors`, `/buyer`, and `/admin`.
6. **Console, Page Errors & Image Integrity:** `0` `console.error`, `0` `pageerror`, and `100%` of rendered `<img>` tags loaded with `naturalWidth > 0`.

---

## 3. Untested / Excluded Areas

- **Production Backend / API Error States:** Network 500s, latency timeouts, real RESO OAuth/ingestion, Amazon SES email delivery, and server-side RBAC are intentionally out of scope for this frontend prototype.
- **Throttled Mobile Network (Slow 3G) & Screen-Reader AT:** Marked Category E (not executed in headless Chromium).
