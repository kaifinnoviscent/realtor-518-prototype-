# 518 Realty — Accessibility & Usability Audit (WCAG 2.2 AA Target)

## Revision 2 — Product-quality pass (2026-12-07)

**Method:**
- Code inspection.
- Playwright assertions (`tests/product-quality.spec.ts`).
- DOM measurements in the browser pane.
- An independent product, UX and accessibility review (`518-realty-final-product-reviewer`). It swept 31 routes × 6 viewports for overflow, image alt text, heading order, touch targets and console errors.

**Still not covered:**
- Screen-reader testing with NVDA, VoiceOver or JAWS.
- Real touch devices.
- 400% zoom.

| Criterion | Change in this pass | Evidence | Status |
|---|---|---|---|
| 1.3.1 Info & Relationships | Specs are now a `<dl>`. Beds/Baths are a labelled `role="group"`. The results grid has an `h2` ("Search results", visually hidden), fixing the h1→h3 skip the reviewer found (R-11). The inspector contact is a `<dl>`. | DOM check: `H1 → H2 Search results → H3 cards` | PASS (DOM) |
| 1.4.3 Contrast | District labels on the schematic map were `rgba(22,48,38,.62)` at 10px, about **3.7:1** (R-04). Now `#163026` on an ivory chip at 82% opacity, well above 7:1 by calculation. | `pages.css` `.map-board__district` | PASS (calculated) |
| 2.1.1 Keyboard / 2.4.3 Focus Order | A duplicate tab stop was removed: card image links are now `tabIndex=-1 aria-hidden`, and the title link is the single stop. Focus moves to the confirmation after a successful enquiry or showing request (R-02). Focus moves to the "Saved Searches" heading after a delete. ConfirmDialog opens on **Cancel**, not ×, via `data-autofocus` (R-08). Admin "Open" on narrow layouts moves focus to the inspector heading. | Tests: "confirmation dialogs open with focus on the safe Cancel action", "a successful showing request moves focus to its confirmation", "Undo toast is not removed on a timer…" | PASS (automated) |
| 2.2.1 Timing Adjustable | Toasts with an action (Undo) are **never removed on a timer**; they stay until dismissed, used or replaced (at most 3 shown). Plain confirmations (4.2 s) pause while hovered or focused. | Test: "Undo toast is not removed on a timer…" (Undo still present after 6 s) | PASS (automated) |
| 2.4.2 Page Titled | Not-found routes and listings now get "Page Not Found — 518 Realty" instead of silently showing the homepage or another listing. Discovery titles reflect context (Open Houses, New Listings, Land & Acreage). | Not-found test | PASS |
| 2.5.8 Target Size | Toast close and action buttons grew from 28/32px to 40px. On coarse pointers, filter chips, status filters and toast controls are at least 44px. | `components.css` `@media (pointer: coarse)` | PASS (AA). 44px on touch. |
| 3.3.1 / 3.3.3 Error Identification | New field-level validation with focus, `aria-invalid` and `aria-describedby` on sign-in/register, Buyer profile (name, email), CMS (hero headline, brokerage title) and Admin settings (name, email). Showing dates in the past are rejected. | Tests: profile, CMS and settings validation | PASS (automated) |
| 4.1.2 Name, Role, Value | Map pins expose `aria-pressed` and full names ("Title, $price, City"). The CMS toggles were named only "Feature"/"Featured" ×10 (R-13); they are now "Feature {listing} on homepage" with `aria-pressed`. The auth mode switch used `role="tab"` with `aria-pressed` and no tabpanel (invalid); it is now a button group with `aria-pressed`. | DOM / tests | PASS (DOM) |
| 2.3.3 Motion from Interactions | JavaScript smooth scrolling (map → card, admin inspector) now uses `smoothBehavior()`, which respects `prefers-reduced-motion`. Route-change scroll resets use `behavior: 'instant'`. | `src/utils/motion.ts`, `App.tsx` | PASS (code). Not emulated in a browser. |
| 1.4.10 Reflow | 0px horizontal overflow on all captured routes at 320–1440. The reviewer also found 0 across 31 routes × 6 viewports. | `scripts/capture-screens.mjs` output; reviewer `sweep-results.json` | PASS |
| 1.1.1 Non-text Content | Parcel illustrations have a descriptive alt: "Illustrative parcel plan … (not a photograph)". Decorative article thumbnails use `alt=""`. Every `<img>` has alt text (reviewer sweep). | Reviewer sweep | PASS |

### Residual accessibility items (honest)

- **Undo reachability (R-07, Low).** After a delete, keyboard focus goes to the section heading. The Undo toast no longer expires, but it sits at the end of the DOM, so it is still several Tab stops away. Removing a favourite has no Undo.
- **Hover-only cue.** Highlighting a map pin by hovering a card is a mouse-only enhancement. Keyboard focus on a card does the same.
- **Not tested with assistive technology.** Screen-reader announcements are untested (Category E): the live region for toasts, `role="status"` confirmations, and the `aria-live` result count.

---

## Revision 1 — Previous evidence (preserved unchanged below)

**Audit Date:** 2026-12-07  
**Target Standard:** WCAG 2.2 Level AA  
**Verification Methods Used:** Live Playwright Chromium keyboard traversal, computed DOM/CSS checks, mathematical sRGB contrast verification, `320px` reflow & `200%` (`720×450`) zoom checks, and full TSX/CSS code inspection.

---

## 1. Accessibility Verification Ledger

| Criterion | Title | Level | Method & Evidence | Initial Status | Post-Fix Status | Notes |
|---|---|---|---|---|---|---|
| **1.4.3** | Contrast (Minimum) | AA | Live computed CSS (`f01-enquiry-heading-1440.png`) + sRGB calculation on `tokens.css` | **FAIL** (`F-01` 1.07:1, `F-11` `.badge--brass` 4.39:1) | **PASS** (Checked pairs) | `.surface-card` inside `.section--forest` now `#1b1e1c` on `#ffffff` (**16.81:1**); `--color-brass` darkened to `#785826` (**5.69:1** on `#f5efe4` and **5.53:1** on `#f1ece3`). *Note: hero eyebrow text over photography remains dynamic/Category E.* |
| **1.4.4** | Resize Text | AA | Playwright browser resize at `720×450` (200% zoom equivalent on `1440×900`) | **PASS** | **PASS** | `0` horizontal overflow and readable layout scaling across audited routes. |
| **1.4.10** | Reflow | AA | Playwright browser resize at `320×640` across `/`, `/properties`, `/properties/prop-101`, `/advisors`, `/buyer`, `/admin` | **FAIL** (`F-08`: `/advisors` 382px, `/admin` 370px, `/properties/prop-101` 330px) | **PASS** | All 6 routes verified `scrollWidth === 320` (`0px` overflow) in `task-320` & subagent re-audit (`f08-320-*.png`). |
| **1.4.11** | Non-text Contrast | AA | Code & browser focus inspection (`b4-input-focus-ring.png`) | **PASS** | **PASS** | `2px solid #163026` outline on `#faf7f2`/`#ffffff` (>13:1) and border `#dcd4c7`/`#4a514c` on inputs. |
| **2.4.1** | Bypass Blocks | A | Live keyboard `Tab` test on `/` (`task-75`) | **PASS** | **PASS** | `.skip-link` (`Skip to main content`) receives first `Tab` focus and jumps to `#main-content`. |
| **2.4.7 / 2.4.11** | Focus Visible / Focus Appearance | AA | 20-step `Tab` traversal + modal `Escape` in Playwright | **PASS** | **PASS** | Visible `2px` focus rings on links, buttons, inputs, and native `<dialog>` close return. |
| **2.5.8** | Target Size (Minimum) | AA | DOM bounding-box sweep (`390×844`, `360×800`) | **PASS** (AA) | **PASS** (AA) | Primary buttons/inputs `>= 44×44px` (exceeds 2.5.8 `24×24px`); `.btn--sm` (`38px`), segmented buttons (`36px`), and `.toast__close` (`28px`) meet 2.5.8 AA while sitting below optional 2.5.5 AAA `44px` ergonomic target. |
| **3.3.1 / 3.3.3** | Error Identification & Suggestion | A / AA | Live empty & invalid email submits on `/contact`, `/properties/:id`, `/login` | **PASS** | **PASS** | `aria-invalid`, `aria-describedby`, `role="alert"`, helpful correction text, and focus routed to first invalid field. |
| **1.3.1 / 4.1.2** | Info & Relationships / Name, Role, Value | A | Source inspection + DOM queries (`ModalDialog`, `EnquiryForm`, `AdminCrmPage`) | **PARTIAL** (`F-12` duplicate `<h1>`) | **PASS (Code/DOM)** | `ModalDialog` heading changed from `<h1>` to `<h2>` (`h1Count: 1` verified). **Screen-reader AT behavior remains Category E (Untested).** |
| **2.3.3** | Reduced Motion | AAA | `reset.css` `@media (prefers-reduced-motion: reduce)` + emulated browser check | **PASS** | **PASS** | Transitions/animations reduced to `0.01ms` and smooth scroll disabled. |

---

## 2. Contrast Calculations for Design System Tokens (`src/styles/tokens.css`)

| Foreground / Background Pair | Ratio | WCAG 1.4.3 AA (4.5:1 normal / 3:1 large) |
|---|---|---|
| Charcoal `#1b1e1c` on Ivory `#faf7f2` | **15.73:1** | Pass |
| Slate `#4a514c` on Ivory `#faf7f2` | **7.64:1** | Pass |
| Muted `#5f6661` on Stone `#f1ece3` | **5.01:1** | Pass |
| Brass `#785826` on Brass Tint `#f5efe4` (updated from `#8c6932`) | **5.69:1** | Pass (Fixed `F-11`) |
| Brass `#785826` on Stone `#f1ece3` (updated from `#8c6932`) | **5.53:1** | Pass |
| Brass Light `#d8be90` on Forest `#163026` | **7.87:1** | Pass |
| Ivory `#faf7f2` on Forest `#163026` | **13.23:1** | Pass |
| Error `#962f29` on White `#ffffff` | **7.68:1** | Pass |

---

## 3. Untested Accessibility Areas (Category E)

- **Screen-Reader Assistive Technology:** No live NVDA, VoiceOver, or JAWS testing was performed in this headless Chromium environment. Specifically, screen-reader announcements for CSS `data-label` responsive stacked tables (`.data-table--responsive`), live toast regions (`aria-live="polite"`), and `aria-pressed` segmented toggles require manual AT testing before production release.
- **Dynamic Hero Overlay Contrast:** Hero eyebrow text (`#d8be90`) sits over a dark gradient scrim covering photography; exact minimum pixel contrast varies slightly across image regions.
