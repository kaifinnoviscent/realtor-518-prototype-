# 518 Realty — End-User Experience Audit

## Revision 2 — Product-quality pass (2026-12-07)

**Primary-agent journey review.** This was done in a live browser and with Playwright scripts, before and after the changes. An independent reviewer (`518-realty-final-product-reviewer`) then re-walked the journeys; its findings are recorded in `final-acceptance-report.md` and `issue-register.md`.

### Friction found in this pass (not covered by Revision 1)

| Persona | Friction observed | Fix | Verified by |
|---|---|---|---|
| A — First-time visitor | Footer and nav links opened the next page **scrolled to the bottom** (no scroll reset in the SPA). `/insights#article` and `/resources#faq-privacy` did not scroll to their anchors. | `ScrollManager` in `App.tsx` | "route changes start at the top…" test |
| A — First-time visitor | A mistyped URL silently redirected to the homepage. | A `NotFoundPage` with a page title | Not-found test |
| B — Serious buyer | `/properties/<unknown id>` **silently showed a different listing** (`prop-101`), which could mislead a buyer following a stale link. | A "This listing isn’t available" state | Not-found test |
| B — Serious buyer | The fourth photo of four-photo listings was unreachable. | The gallery renders all thumbnails, plus previous/next and a counter | Gallery test |
| B — Serious buyer | Min $1M with max $500k silently produced zero results. Active filters could only be cleared all at once. | Impossible price options disabled; per-filter chips | Filter-chip test |
| B — Serious buyer | A guest pressing "Save Search" was told it was saved "to your Buyer Portal", when they had none. The search was later attached to the *sample buyer* account. | Sign-in prompt with return to the same search (`?redirect=`, same-site only) | `e2e.spec.ts` guest dialog · redirect test |
| B — Mobile | On "Book Showing", the dialog **closed immediately on success**. The only confirmation was a 4-second toast. | Confirmation stays in the dialog, with a Done button | `e2e.spec.ts` (mobile project) |
| C — Returning buyer | Hearts saved as a guest **disappeared on sign-in** (a separate list). Registering a new account showed the sample buyer's enquiries and searches. | Guest saves merge on sign-in; new accounts start clean | "guest saves carry into the account" test |
| C — Returning buyer | Deleting a saved search was instant and irreversible. | Undo in the toast | Undo test |
| C — Returning buyer | Profile accepted any email and the Save button was always active. There was no inline confirmation. | Validation with focus, a dirty-state Save, inline "Profile saved", and Discard | Profile test |
| C — Returning buyer | Dashboard tiles looked clickable but were not. "Recently Viewed" and "Enquiry History" had no empty states. | Tiles open their tabs; empty states added | Reviewer pass |
| D — Admin | Leads without a phone number showed the **brokerage's own number** (`(518) 555-0100`) as the lead's phone. | Shows "Not provided"; no fabricated value | Guest-enquiry test |
| D — Admin | In "Showing Requests", the inspector could show a non-showing lead. On tablet and phone, "Inspect" updated a panel far below with no cue. | Inspector limited to visible leads; scrolls and focuses on narrow layouts | Admin test |
| D — Admin | "Reset Demo" wiped everything with one click, from both the ribbon and Settings. | Confirmation dialog | Reset Demo test |
| D — Admin | Empty hero headlines and invalid contact emails could be published. | Inline validation with focus | CMS/settings validation test |
| E — Mobile | Four full-width category cards (≈1,200px of scrolling) before any listing appeared. | Compact 2×2 grid under 640px | `screenshots/after/home-390.png` |

### Journey outcomes after the pass

| Persona | Outcome |
|---|---|
| A — First-time visitor | Completes: hero search or category → results → detail → enquiry. The guest confirmation explains that the request went to the CRM only. |
| B — Serious buyer | Completes: filter with chips → map with district context → full gallery → showing request with a future-date check. The save search prompts sign-in and returns to the search. |
| C — Returning buyer | Completes: sign-in (guest saves kept) → saved properties and searches (with Undo) → enquiry history → profile with validation → alerts. |
| D — Administrator | Completes: dashboard tile → filtered leads → status, assignment and note (persisted across reload) → CMS publish → featured toggle → Listings CSV → simulated MLS log → settings. |
| E — Mobile visitor | Completes the same journeys at 390, 360 and 320px with zero horizontal overflow (automated sweep). |

### Independent reviewer walk-through (`518-realty-final-product-reviewer`)

The reviewer walked the serious-buyer, returning-buyer, admin and mobile journeys live, plus a scripted sweep of 31 routes × 6 viewports. **Verdict: READY AFTER MINOR CORRECTIONS**, with no Blocker or High findings. The main friction points it raised, all since addressed (see `issue-register.md`, R-series):
- The CMS silently dropped a 7th featured listing.
- Focus was lost after a showing request.
- Mobile discovery showed no listing on the first screen.
- Map labels were hard to read on phones.
- Desktop toasts covered the header.

**Not tested (Category E):** screen readers (NVDA, VoiceOver, JAWS), throttled networks, and real-user emotional trust or conversion. These personas are assumed, not grounded in user research.

---

## Revision 1 — Previous evidence (preserved unchanged below)

**Subagent:** `518-realty-end-user-experience-reviewer`  
**Skills Applied:** `end-user-experience-auditor` (`~/.gemini/config/skills/end-user-experience-auditor/SKILL.md` + `personas.md`, `human-fidelity-protocol.md`, `bias-and-validity-controls.md`, `heuristics-and-wcag.md`, `report-template.md`, `real-user-validation-kit.md`), `web-design-guidelines`, `playwright-testing-workflow`  
**Audit Date:** 2026-12-07  
**Mode:** Mode A (Live Playwright Chromium against `http://localhost:5173`) + Full Source Inspection (`30` files)  
**Subagent Full Report Archive:** `~/.gemini/antigravity/brain/5e562595-3a86-4802-a35f-d8fc85db2247/ux-audit/report.md`

---

## 1. Honest Scope Box

- **What this audit tells us:** Live-browser behavior across 12 routes (`/`, `/properties`, `/properties/:id`, `/advisors`, `/advisors/:id`, `/resources`, `/insights`, `/about`, `/contact`, `/login`, `/register`, `/buyer`, `/admin`) at 7 viewport configurations (`1440×900`, `1280×800`, `768×1024`, `720×450` 200% zoom, `390×844`, `360×800`, `320×640`), including B4 double-reproduced failure verification before fixes and a complete live-browser re-verification pass after fixes.
- **What this audit cannot tell us:** Actual screen-reader experience with NVDA, VoiceOver, or JAWS (**Category E**), Slow 3G network throttling (**Category E**), and real human emotional trust, perceived value, or conversion intent (**Category E**, non-simulable per B6).
- **Persona Evidence Grade Summary:** **5 Assumed personas** (Personas A–E; 0 Grounded, 0 Partial — no real user research data was supplied).

---

## 2. Simulated User Journeys (Personas A–E) — Before & After Corrections

### Persona A — First-Time Property Visitor (`1440×900`)
- **Initial Audit Outcome:** *Partial / Struggles on enquiry card* — Arriving on `/` showed `Saved (3)` and pre-filled `Claire Bennett` PII inside public enquiry/contact forms (`F-06`), placed an internal `Admin CRM` primary CTA in the consumer navbar, rendered `"Start an Enquiry (Demo)"` invisible white-on-white (`#faf7f2` on `#ffffff`, **1.07:1 contrast**, `F-01`), omitted FAQ/Privacy links, and mixed `"Market Insights"` vs `"Market Information & Blog"`.
- **Post-Fix Re-Verification:** Public `/` now opens cleanly as a guest (`Saved (0)` + `Sign In`, zero pre-filled stranger PII, prototype controls consolidated into the dark presentation ribbon), `"Start an Enquiry (Demo)"` renders at `#1b1e1c` on `#ffffff` (**16.81:1**), navigation/footer labels match `"Market Insights"`, and `/resources#faq-privacy` answers demo data-handling questions.
- `[SIMULATED -- evidence ID: F-06, confidence: High]` A first-time visitor arriving on a clean guest session avoids the trust shock of seeing another person's name pre-filled in a contact form.

### Persona B — Serious Property Buyer (`1280×800`)
- **Initial Audit Outcome:** *Struggles on Map & Property Detail* — Core search, URL filtering, sorting, Grid/List, and zero-results reset worked well, but Map View had overlapping pins and a floating overlay card covering `$295k` (`F-05`); `/properties/prop-101` pushed title/price/form below the `800px` fold (`F-10`), shifted the Location Map `71px` out of its container onto the Attribution Notice (`F-02`), fired duplicate toasts on favorite toggle (`F-07`), showed a dead `"Filters"` button on desktop (`F-10`), and accepted arbitrary text like `"Alex Mercer"` as a showing date (`F-11`).
- **Post-Fix Re-Verification:** `/properties/prop-101` displays `<h1>` and `$1,485,000` cleanly above the `1280×800` fold (`y: 282–326px`), the Location Map stays within its card (`top: 0px`) well clear of the Attribution Notice, Map View docks its preview card below the canvas with `0` pin collisions and `0` occluded pins, favorite toggles emit exactly `1` toast, the desktop `"Filters"` no-op button is hidden `>= 640px`, and Showing Requests enforce `<input type="date">` + a structured time-window select.

### Persona C — Returning Buyer (`1280×800`)
- **Initial Audit Outcome:** *Blocked on Refresh Persistence* — Portal tabs and auth validation worked in-memory, but `Sign Out (Demo)` left `Saved (3)` in the header (`F-06`), duplicate toasts covered bottom-right `Saved Searches` buttons (`F-07`), `profileForm` state risked going stale on account switches (`F-13`), and pressing `F5` wiped all saved homes, profile edits, alert toggles, and enquiries (`F-04`).
- **Post-Fix Re-Verification:** `localStorage` persistence (`518-realty-demo-state-v1`) preserves profile updates, saved properties, saved searches, enquiries, and CRM data across `F5` reload; toast notifications appear top-right below the header; and signing out cleanly returns the header to `Saved (0)` + `Sign In`.

### Persona D — Brokerage Administrator (`1440×900` & `768×1024`)
- **Initial Audit Outcome:** *Desktop Smooth / Tablet `768×1024` Blocked* — Lead triage, notes, CMS, listings, and MLS sync worked at `1440×900`, though CSV export was absent. At `768×1024`, 3 of 8 admin sections (`Listings Overview`, `MLS Sync & Logs`, `Settings`) disappeared off-screen with no scroll cue (`F-03`), and lead status/advisor dropdowns truncated inside narrow 2-column splits (`F-09`).
- **Post-Fix Re-Verification:** All 8 Admin CRM sections wrap cleanly inside the `768×1024` viewport (`inViewportX: true` for all 8 buttons), Leads & Enquiries stacks cleanly below `1120px` so dropdowns remain untruncated, and working `Export CSV` downloads (`518-realty-leads-demo.csv` and buyer CSV) operate on Leads, Showings, and Buyer Accounts.

### Persona E — Mobile & Accessibility Visitor (`390×844`, `360×800`, `320×640`, `720×450`, Keyboard)
- **Initial Audit Outcome:** *Blocked on Map View / Struggles on Mobile Portals & `320px` Reflow* — Mobile drawer, `Escape`, `200%` zoom, and keyboard `Tab` focus rings passed, but mobile Map View had 7 pin collisions and 6/10 pins covered by `.map-board__overlay-card` (`F-05`), Buyer and Admin tabs clipped mid-word (`"Saved"`, `"Showir"`, `F-03`), and `320px` reflow overflowed on `/advisors`, `/admin`, and `/properties/prop-101` (`F-08`).
- **Post-Fix Re-Verification:** Mobile Map View (`390×844`) shows `0` pin collisions and `0` occluded pins; all 7 Buyer Portal tabs and 8 Admin CRM sections wrap cleanly inside `390×844`, `360×800`, and `320×640`; and all tested routes pass `320×640` reflow with `scrollWidth === 320` (`0` horizontal overflow).

---

## 3. Remaining Minor UX Observations (Non-Blocking)

1. On `/properties?view=map` at `390×844` (`reverify/f05-map-scrolled-390.png`), the `"SELECT PIN TO INSPECT"` helper badge sits close (`~4px`) above the `$695k` pin without overlapping.
2. When browsing as a guest (`!isBuyerSignedIn`), clicking `Saved (1)` in the top header routes to `/properties` rather than a dedicated guest-shortlist filter view until signed in.
3. `Listings Overview` in Admin CRM does not include an `Export CSV` button (available on Leads, Showing Requests, and Buyer Accounts).
4. Screen-reader AT testing (`NVDA` / `VoiceOver` / `JAWS`) and Slow 3G network testing remain **Category E (Untested)** and should be included in real-user validation ahead of production.
