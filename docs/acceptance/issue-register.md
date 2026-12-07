# 518 Realty — Consolidated Issue Register

## Revision 2 — Product-quality pass (2026-12-07)

**Sources:**
- The primary agent's own review.
- The engineering reviewer (code review, findings E-xx).
- `518-realty-final-product-reviewer`, an independent product, UX and accessibility review in a live browser (findings R-xx).

**Severity:** P0 Blocker · P1 High · P2 Medium · P3 Low.

### Defects found and fixed by the primary agent (Q-series)

| ID | Issue | Sev | Fix | Verification |
|---|---|---|---|---|
| Q-01 | `/properties/<unknown id>` silently rendered `prop-101` | P1 | Not-found state "This listing isn’t available" | Not-found test |
| Q-02 | Unknown routes redirected to home without explanation | P2 | `NotFoundPage` with a page title | Not-found test |
| Q-03 | No scroll reset on route change; `#hash` anchors ignored | P2 | `ScrollManager` (instant reset; back/forward left alone) | Scroll/hash test |
| Q-04 | The 4th gallery photo was unreachable | P2 | All thumbnails, previous/next, counter | Gallery test |
| Q-05 | Leads without a phone showed the brokerage's number `(518) 555-0100` (fabricated data) | P1 | Shows "Not provided"; no fallback | Guest enquiry test |
| Q-06 | Guest enquiries and saved searches were written into the sample buyer's account; new registrations inherited Claire's records | P1 | Signed-in-only buyer history; clean registration | Guest enquiry and registration tests |
| Q-07 | Guest favourites were lost on sign-in | P2 | Merged into the account, with a toast | Guest saves test |
| Q-08 | A guest Save Search claimed success "to your Buyer Portal" | P2 | Sign-in prompt with a safe return redirect | `e2e.spec.ts` |
| Q-09 | Land listings showed house photography | P2 | Original SVG parcel illustrations, labelled | Land test |
| Q-10 | A real-looking office street address was hardcoded on the homepage | P2 | Neutral placeholder plus a migration of stored state | Code and screenshots |
| Q-11 | Reset Demo had no confirmation | P2 | ConfirmDialog | Reset test |
| Q-12 | The admin inspector showed leads outside the active filter or section | P2 | Inspector scoped to visible leads | Admin test |
| Q-13 | Mobile "Book Showing" dialog closed before the confirmation could be read | P2 | Confirmation and Done button | `e2e.spec.ts` mobile |
| Q-14 | Inverted price ranges were possible | P3 | Impossible options disabled | Filter test |
| Q-15 | Images were 0.8–1.3 MB each, including card thumbnails | P2 | 1200w/640w derivatives with `srcset` | `optimize-images.py` output |
| Q-16 | The E2E suite wrote screenshots outside the repository | P3 | Moved to `docs/acceptance/screenshots/e2e` | Suite run |
| Q-17 | The card image link duplicated the title link as a tab stop | P3 | `tabIndex=-1 aria-hidden` | Suite run |

### Engineering reviewer findings (E-series)

| ID | Finding | Sev | Resolution |
|---|---|---|---|
| E-01 | **Open redirect bypass.** `/login?redirect=/%09/evil.example` → `//evil.example` after a browser strips the tab | **P1** | **FIXED & RE-REVIEWED.** Rejects whitespace, control characters and backslashes, then requires `new URL(value, origin).origin === origin`. Tests cover `%09`, `%0A`, `%5C`, `//` and `https://`. The engineering re-review verified it against more variants (`%0D`, Unicode spaces, `/%2F%2F`, `javascript:`), with no new Critical or High issues. |
| E-02 | An unsaved admin note could be saved to a different lead when the inspector switched | P2 | **FIXED.** The note draft is keyed to its lead. Regression test added. |
| E-03 | The Undo toast vanished after 8 s regardless of focus; focus fell to `<body>` after a delete | P2 | **FIXED.** Action toasts are no longer removed on a timer; plain toasts pause on hover and focus; focus moves to the section heading. Re-review rated the first version (10 s pausable) PARTIAL, which led to the persistent-toast change. Test added. |
| E-04 | Toggling a featured listing wiped unsaved CMS edits | P2 | **FIXED.** The draft resync keeps fields that are being edited. Test added. |
| E-05 | Gaps in test coverage (registration, redirect variants, district labels, weak assertions) | P2 | **FIXED.** Tests added and strengthened (inspector badge, exact Feature toggle). |
| E-06 | Smooth scroll animated route changes; JS smooth scroll ignored reduced motion; back/forward jumped to the top; the results bar was hidden under the sticky header | P3 | **FIXED.** `behavior: 'instant'`, `smoothBehavior()`, POP navigation skipped, `scroll-margin-top`. |
| E-07 | Three competing `.spec-grid` rules; land detail cropped; gallery gaps with 2–3 photos; sticky map too tall on short screens | P3 | **FIXED.** One rule plus `:has()` 2-column variants, `object-fit: contain` for illustrations, thumbnail rail rules, viewport-fitted board. Browser-measured. |
| E-08 | `role="tab"` with `aria-pressed` on the auth switch; small touch targets; duplicate status-filter label | P3 | **FIXED.** Button group; 40px, or 44px on coarse pointers; duplicate select removed. |
| E-09 | localStorage shallow merge could drop nested keys or throw on `officeAddress` | P3 | **FIXED.** Per-key merge for nested objects, plus optional chaining. |
| E-10 | 12 MB of unreferenced originals shipped in `dist/` | P3 | **FIXED.** Moved to `assets-src/images/`; `dist/` is 4.1 MB. |
| E-11 | CSV formula injection from public form input | P3 | **FIXED.** Cells starting with `= + - @ \t \r` are prefixed with `'`. Test added. |
| E-12 | The saved-search label included "Saved properties only" while the query dropped it | P3 | **FIXED.** Summary excludes the personal saved toggle. |
| E-13 | Dead `__capture_signin` key in the capture script | P3 | **FIXED.** Removed. |
| E-14 | Card image alt text sits inside an `aria-hidden` link, so it is never announced | P3 | **OPEN (no user impact).** The visible "Illustrative parcel graphic" badge carries the meaning. |

### Independent product reviewer findings (R-series)

The reviewer's verdict: READY AFTER MINOR CORRECTIONS. It found no Blocker or High issues, and regressions F-01 to F-14 still hold.

| ID | Finding | Sev | Resolution |
|---|---|---|---|
| R-01 | The CMS let a 7th listing be featured; the homepage silently dropped one | P2 | **FIXED.** Capped at 6, with a notice; further "Feature" buttons disabled. Test added. |
| R-02 | Focus dropped to `<body>` after a successful showing request | P2 | **FIXED.** Focus moves to the confirmation. Test added (desktop and mobile). |
| R-03 | On mobile `/properties`, the first listing started below the first screen (390: y=842; 320: y=965) | P2 | **IMPROVED.** On phones the ribbon announcement, banner eyebrow and lede are hidden and the title is smaller. Now 390: y=642 (visible); 320: y=700 (still just below a 640px fold). |
| R-04 | District label contrast was about 3.7:1 | P2 | **FIXED.** Forest text on an ivory chip. |
| R-05 | Pins covered district labels on phones; detail-map labels collided; a selected pin wrapped | P2 | **FIXED.** District labels hidden under 640px (pins take priority); pins never wrap. Measured: 0 overlaps at 390. |
| R-06 | Desktop toasts covered the header navigation, including "Saved (n)" | P3 | **FIXED.** Bottom-right placement at ≥1024px. |
| R-07 | Undo still needs many Tab stops from the heading; removing a favourite has no Undo | P3 | **OPEN.** Acceptable for a demo; see the accessibility audit. |
| R-08 | ConfirmDialog opened with focus on × instead of Cancel | P3 | **FIXED.** `data-autofocus` honoured after `showModal()`. Test added. |
| R-09 | Card hover could replace a keyboard-chosen pin after the list auto-scrolled (seen once, not reproduced headless) | P3 | **MITIGATED.** Hover is ignored for 900 ms after a pin selection scrolls the list. |
| R-10 | Land illustration cropped in the cover frame | P3 | **FIXED** (same as E-07). |
| R-11 | Heading order on `/properties` jumped from h1 to h3 | P3 | **FIXED.** Visually hidden h2 "Search results". |
| R-12 | Admin leads were not in date order | P3 | **FIXED.** Newest first. Test added. |
| R-13 | CMS toggles had non-unique names | P3 | **FIXED.** "Feature {listing} on homepage". |
| R-14 | The email alert "Monthly … brief" was described as "Quarterly & monthly" | P3 | **FIXED.** Copy corrected. |
| R-15 | Demo ribbon links are 19px tall | Info | **OPEN.** Passes 2.5.8 through the spacing exception; prototype-only chrome. |

### Status of Revision 1 open items

- **F-15: PARTIALLY CLOSED.**
  - Closed: land listings now use labelled illustrations, a Listings CSV exists, and guest "Saved" opens a saved-only results view.
  - Still open: there is no real land or commercial photography.
- **F-16: STILL OPEN.** The HLRD is unavailable in the workspace (searched the project, parent workspace directory to depth 4, Downloads, Documents and Desktop), and assistive-technology testing has not been done.

---

## Revision 1 — Previous evidence (preserved unchanged below)

**Compiled From:** Independent UX Subagent (`518-realty-end-user-experience-reviewer`) + Visual, Accessibility, Requirements & Functional Audits  
**Audit Date:** 2026-12-07

---

## 1. Consolidated Issue Register

| ID | Issue | Category | Severity | Route / Component | Evidence | Recommended Fix & Resolution Status |
|---|---|---|---|---|---|---|
| **F-01** | Invisible white-on-white enquiry heading (`"Start an Enquiry (Demo)"`, `#faf7f2` on `#ffffff`, **1.07:1 contrast**) | Visual / WCAG 1.4.3 | **P0** | `/` (`HomePage.tsx:L563`, `layout.css`) | `b4-white-on-white-heading.png` | **FIXED & VERIFIED:** Scoped `.section--forest .surface-card h1..h4` to `#1b1e1c`; re-verified at **16.81:1** (`reverify/f01-enquiry-heading-1440.png`). |
| **F-02** | Location Map shifted `71px` outside card and overlapped Attribution Notice by `39px` at `>= 1080px` | Layout / Visual | **P1** | `/properties/:id` (`PropertyDetailPage.tsx`, `pages.css`) | `b4-map-overlap-1280.png` | **FIXED & VERIFIED:** Scoped sticky positioning to `.map-split .map-board` and set `top: auto` on detail map (`reverify/f02-detail-map-1280.png`). |
| **F-03** | Admin (`768px`, `390px`) & Buyer (`390px`) horizontal nav clipped words (`"Showir"`, `"Saved"`) and hid 3–5 sections off-screen | Navigation / Responsive | **P1** | `/admin`, `/buyer` (`pages.css`) | `persona-d-admin-768.png`, `persona-e-buyer-390.png` | **FIXED & VERIFIED:** Converted narrow `<1024px`/`<960px` portal navs to clean wrapped pill bars; all 8 Admin & 7 Buyer tabs visible (`reverify/f03-admin-768.png`, `f03-buyer-signedin-390.png`). |
| **F-04** | Zero persistence across browser reload (`F5`); all saved homes, notes, profile edits, and CMS changes reverted silently | Functional / State | **P1** | `PrototypeProvider.tsx` | `persona-c-after-reload-1280.png` | **FIXED & VERIFIED:** Added versioned `localStorage` persistence (`518-realty-demo-state-v1`) + `Reset Demo` action (`reverify/f04-after-reload-buyer.png`). |
| **F-05** | Map View had 7 pin collisions & overlay card covered 6/10 pins on `390×844` (and 1 pin at `1280×800`) | Usability / Visual | **P1** | `/properties?view=map` (`PropertiesPage.tsx`, `mockData.ts`) | `persona-e-map-390.png`, `persona-b-view-map-1280.png` | **FIXED & VERIFIED:** Moved preview into `.map-preview-dock` below canvas and separated all 10 `mapCoords` (`0` collisions, `0` covered pins in `reverify/f05-map-scrolled-390.png`). |
| **F-06** | App booted pre-authenticated as stranger `Claire Bennett` (`Saved (3)`), leaked PII into public forms, left `Saved (3)` after sign-out, and featured `Admin CRM` as loud primary CTA | UX / Trust | **P1** | `PrototypeProvider.tsx`, `SiteLayout.tsx` | `persona-a-home-1440.png`, `persona-c-signed-out-1280.png` | **FIXED & VERIFIED:** Boot cleanly as Guest (`Saved (0)`, empty forms, `Sign In` primary button); moved `Load Demo Buyer`, `Admin & CRM Console`, and `Reset Demo` to top prototype ribbon (`reverify/f06-home-guest-1440.png`). |
| **F-07** | Duplicate stacked toast notifications emitted per favorite click (`StrictMode` impure state updater) | Interaction | **P2** | `PrototypeProvider.tsx` | `b4-duplicate-toast.png` | **FIXED & VERIFIED:** Moved `pushToast` outside state updater and repositioned toast viewport top-right (`reverify/f07-single-toast-1440.png`). |
| **F-08** | `320px` CSS reflow overflow on `/advisors` (`382px`), `/admin` (`370px`), and `/properties/prop-101` (`330px`) | WCAG 1.4.10 Reflow | **P2** | `AdvisorsPage.tsx`, `components.css`, `pages.css`, `layout.css` | `persona-e-320-admin.png`, `b4-320-advisors.png` | **FIXED & VERIFIED:** Added grid `min-width: 0`, wrap support on badges/segmented controls/CTA bar, and full-width mobile filter select; `0px` overflow at `320×640` (`reverify/f08-320-*.png`). |
| **F-09** | `768×1024` `<select>` text truncation on Homepage hero search (`"All categc"`) & Admin CRM Leads (`"Showing Sch..."`) | Responsive / Visual | **P2** | `pages.css`, `AdminCrmPage.tsx` | `persona-e-768-home.png`, `persona-d-leads-768.png` | **FIXED & VERIFIED:** Added `2×2` hero grid (`640–1023px`) and `.crm-split` stacking below `1120px` (`reverify/f09-home-768.png`, `f09-admin-leads-768.png`). |
| **F-10** | Dead desktop `"Filters"` toggle on `/properties` and Property Detail `<h1>`/price pushed below `1280×800` fold | Usability / Hierarchy | **P2** | `PropertiesPage.tsx`, `PropertyDetailPage.tsx` | `persona-b-detail-1280.png` | **FIXED & VERIFIED:** Hid mobile-only `"Filters"` button `>= 640px` and moved Property Detail title/price header above compact `23.5rem` gallery (`reverify/f10-detail-abovefold-1280.png`). |
| **F-11** | `.badge--brass` contrast **4.39:1** (`< 4.5:1`), free-text showing date accepting `"Alex Mercer"`, inconsistent `"Market Insights"` labels, and absent FAQ/Privacy link | Polish / WCAG / Form UX | **P2** | `tokens.css`, `EnquiryForm.tsx`, `SiteLayout.tsx`, `ResourcesPage.tsx` | Contrast script + `persona-b-showing-submitted-1280.png` | **FIXED & VERIFIED:** Darkened `--color-brass` to `#785826` (**5.69:1**), added `<input type="date">` + time-window `<select>`, standardized `"Market Insights"`, and added `/resources#faq-privacy`. |
| **F-12** | Duplicate `<h1>` landmark inside open `ModalDialog` | Accessibility (Cat. C) | **P3** | `ModalDialog.tsx` | DOM inspection | **FIXED & VERIFIED:** Changed dialog title to `<h2>`; `h1Count === 1` even when modal open. |
| **F-13** | Stale `profileForm` state in `BuyerPortalPage` when buyer account changed while mounted | State / React (Cat. C) | **P3** | `BuyerPortalPage.tsx` | Source inspection | **FIXED & VERIFIED:** Synced `profileForm` via `useEffect` on `buyerAccount`; verified dynamic update after demo registration. |
| **F-14** | Missing Admin CSV Export & per-route SEO `<title>` / meta descriptions | Requirements Gap (Phase 3) | **P2** | `AdminCrmPage.tsx`, `App.tsx` | Source & functional audit | **FIXED & VERIFIED:** Added CSV export on Leads, Showings, and Buyer Accounts + `RouteSeoManager` in `App.tsx`. *(Listings Overview CSV export remains optional P3.)* |
| **F-15** | Land listings (`prop-107`, `prop-110`) reuse estate photography due to upstream image-gen HTTP 503; Listings table lacks CSV export; `"SELECT PIN TO INSPECT"` sits close (`~4px`) to `$695k` pin at `390px`; Guest `Saved (1)` routes to `/properties` | Minor Polish / Asset Gap | **P3** | `mockData.ts`, `PropertiesPage.tsx`, `SiteLayout.tsx`, `AdminCrmPage.tsx` | Visual audit & re-audit | **OPEN (Non-Blocking):** Documented for future content/polish pass prior to client launch. |
| **F-16** | External 518 Realty HLRD unavailable in workspace; screen-reader AT & Slow 3G untested | Audit / Process Limitation | **E** | Workspace & headless Chromium | Phase 0 & Section B.7 | **OPEN (External / AT):** Request original HLRD for final clause sign-off; schedule NVDA/VoiceOver & real-user validation before production. |
