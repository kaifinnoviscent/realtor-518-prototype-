# 518 Realty — Visual & Perceptual Quality Audit

## Revision 2 — Product-quality pass (2026-12-07)

**Method:** full-page captures at 1440×900, 1280×800, 768×1024, 390×844, 360×800 and 320×640 with `scripts/capture-screens.mjs`. "Before" captures are in `screenshots/before/` (1440 and 390) and "after" captures in `screenshots/after/` (all six widths). Each screen was inspected visually by the primary agent, then reviewed independently (see `final-acceptance-report.md`).

### What the fresh review found (before this pass)

The Revision 1 scorecard was generous. The interface was clean, but several things undermined credibility for a brokerage:

1. **Land listings showed houses.** `prop-107` (Kinderhook meadow acreage) used a modern-house photo, and `prop-110` (Rexford timber parcel) used the hero estate photo. The homepage "Land & Acreage" category card also showed a house. A buyer scanning for land would distrust the whole site.
2. **The map had no geography.** Pins sat on a blank grid with no place names, so "browse by corridor" was not possible. The schematic was also not labelled as being out of scale.
3. **The detail gallery hid a photo.** Only the first three thumbnails rendered, so the fourth image of 4-photo listings could not be reached. There was no previous/next and no position counter.
4. **Specs wrapped awkwardly.** "1.65 Acres · 2022" was squeezed into one tile and wrapped at 1280px.
5. **Discovery hierarchy was weak.** The result count was small grey text, active filters were a run-on summary string, and the Beds/Baths control squeezed two selects under one label.
6. **The homepage order delayed discovery.** Category entry points sat below the featured grid, and the hero quick links duplicated the category cards.
7. **Admin on mobile was bulky.** Every lead card carried an "INSPECT" label row, and the inspector rendered far below with no cue.
8. **Image weight was heavy.** Eleven JPEGs at 0.8–1.3 MB each were served at full size, even for 300px card thumbnails.

### Changes made and their visual effect

| Area | Change | Evidence |
|---|---|---|
| Imagery | New `public/images/web/` derivatives at 1200px/q80 (150–330 KB) plus 640px card variants (50–100 KB) used through `srcset`. Originals in `public/images/` are untouched. | `scripts/optimize-images.py` output: e.g. hero 1079 KB → 263 KB; card thumbnails ~60–90 KB |
| Land listings | Two original vector **parcel plan illustrations** (`land-parcel-meadow.svg`, `land-parcel-ridge.svg`: contours, woodland, stream, dashed parcel boundary, north arrow; brand palette; ~18 KB each). Labelled "Illustrative parcel graphic" on cards, and "site photography to be supplied" on the detail page. | `screenshots/after/properties-map-1440.png`, `detail-land-*.png` |
| Homepage | Category entry points moved directly under the hero, with real listing counts. Hero quick links trimmed to non-duplicated "Popular" links. Featured grid moved to a stone band, with an empty state. Compact 2×2 category grid on phones. | `screenshots/after/home-*.png` |
| Discovery | Result count is emphasised. Removable filter chips and "Clear all". Beds/Baths grouped properly. Saved toggle. Compact page banner. | `screenshots/after/properties-*.png` |
| Map | District labels, a "Not to geographic scale" notice, pins in a canvas below the header (never overlapping it), a sticky map column on desktop, and a tidier preview dock. | `screenshots/after/properties-map-*.png` |
| Detail | All thumbnails (2×2 grid on desktop), previous/next overlay buttons, a "n / N" counter, a 3-column spec grid (beds, baths, area, lot, year, price per sq ft), and the shared schematic map with district context. | `screenshots/after/detail-*.png` |
| Admin | Status filter pills with counts replace the duplicate select. Compact "Open"/"Viewing" row action, a "Received" column, a contact definition list in the inspector, and actionable metric tiles. | `screenshots/after/admin-*.png` |
| Shared | Danger button style for destructive confirmation, a toast action button (Undo), and a highlighted card state using the forest outline. | Component CSS appended to `components.css` |

### Remaining visual limitations (honest)

- **No new photography was generated.** This environment has no image-generation capability. Interior shots still repeat across residential galleries, and the commercial listing `prop-108` still uses the brokerage-studio interior as its primary image.
- **Advisors use monogram tiles**, by design, to avoid fabricated portraits of people who could be mistaken for real staff.
- **The map is a schematic.** It communicates relative corridors only and cannot support real geographic browsing.
- **The parcel illustrations** are clearly graphics, not photographs. They are honest, but less emotive than real land photography, which the client should supply.

---

## Revision 1 — Previous evidence (preserved unchanged below)

**Audit Date:** 2026-12-07  
**Viewports Evaluated:** `1440×900` (Desktop), `1280×800` (Laptop), `768×1024` (Tablet Portrait), `390×844` (Mobile), `360×800` (Narrow Mobile), `320×640` (Reflow)  
**Evidence Sources:** Subagent pre-fix screenshots (`ux-audit/evidence/`) + post-fix captures (`screenshots-after/` & `ux-audit/evidence/reverify/`)

---

## 1. Per-Screen Visual Scorecard (Before Fixes → After Fixes)

| Screen | Desktop (`1440`/`1280`) | Tablet (`768×1024`) | Mobile (`390`/`360`) | Key Visual Evidence & Assessment |
|---|---|---|---|---|
| **1. Homepage (`/`)** | C+ → **A-** | C → **B+** | B- → **A-** | Fixed white-on-white enquiry heading (`F-01`, now `#1b1e1c` on `#ffffff` at 16.81:1), guest header hierarchy (`Saved (0)` + `Sign In`), and `768px` 2×2 hero search grid (`F-09`). |
| **2. Property Discovery (`/properties`)** | B → **A-** | B → **A-** | B → **A-** | Clean 3-col / 2-col / 1-col grid and list cards; dead desktop `"Filters"` button hidden `>= 640px` (`F-10`); crisp tabular pricing. |
| **3. Map View (`/properties?view=map`)** | D → **B+** | D → **B+** | F → **B+** | Eliminated 7 mobile pin overlaps and moved preview card to `.map-preview-dock` below canvas so 0 pins are covered (`F-05`). |
| **4. Property Details (`/properties/:id`)** | D+ → **A-** | B → **A-** | B+ → **A-** | Title, `$1,485,000` price, address, and badges now appear cleanly above the `1280×800` fold (`F-10`); `.map-board` sticky offset removed (`F-02`). |
| **5. Advisors (`/advisors`, `/advisors/:id`)** | B+ → **A-** | B → **A-** | C+ → **B+** | Constrained `#office-filter` width and flex-wrapping so cards hold clean proportions down to `320px` (`F-08`). *(Uses editorial monogram tiles rather than fabricated agent photos by design.)* |
| **6. Buyer Portal (`/buyer`)** | B+ → **A-** | B → **A-** | D → **B+** | Replaced horizontal overflow strip with clean wrapped pill navigation at `< 960px` so all 7 tabs are visible (`F-03`). |
| **7. Login / Registration (`/login`)** | A- → **A-** | A- → **A-** | A- → **A-** | Editorial card framing, clear password toggle, calm validation, and transparent Quick Demo Entry. |
| **8. Admin Dashboard (`/admin`)** | A- → **A-** | D → **B+** | D → **B+** | Wrapped all 8 sidebar items into view on tablet/mobile (`F-03`) and hid redundant sidebar demo box below `1024px`. |
| **9. CRM Leads (`/admin?section=leads`)** | B+ → **A-** | C- → **B+** | C → **B+** | `.crm-split` stacks table + inspector below `1120px`, fixing `768px` dropdown clipping (`F-09`); added `Export CSV` button. |
| **10. Website CMS (`/admin?section=cms`)** | A- → **A-** | D → **B+** | D → **B+** | Accessible on tablet/mobile via wrapped nav; clean 2-col editor + featured property toggles. |

---

## 2. Evaluation Across Visual Criteria (Post-Correction State)

### A. First Impression
The public storefront opens with a strong architectural photograph at golden hour (`hero-estate.jpg`), restrained gradient scrim, editorial `Newsreader` serif typography, and an immediately usable search panel (`Location`, `Category`, `Property type`, `Explore Listings`). Moving `Admin CRM` and demo shortcuts into the dark top prototype ribbon and booting in a clean guest state resolved the initial ambiguity around whether the product was a consumer brokerage or an internal admin tool.

### B. Typography
`Newsreader` (serif display) paired with `Plus Jakarta Sans` (UI/body) and `JetBrains Mono` (MLS demo IDs and timestamps) creates authentic architectural editorial hierarchy. Tabular numerals (`font-variant-numeric: tabular-nums`) keep prices, metrics, and table timestamps aligned. Mobile headings and `.spec-grid__value` scale fluidly via `clamp()`.

### C. Layout & Spacing
Consistent `1320px` container width, warm ivory (`#faf7f2`) alternating with soft stone (`#f1ece3`) section bands, generous card padding, and clean `4px–10px` architectural radii avoid generic SaaS template bloat. Tablet (`768×1024`) and narrow mobile (`320px–390px`) transitions now reflow without clipping or overflow.

### D. Property Photography
All 11 local `.jpg` assets in `public/images/` loaded with `naturalWidth > 0` across desktop and mobile Playwright sweeps:
- **Strengths:** Natural lighting, consistent architectural realism, clean 4:3 and 16:10 `object-fit: cover` framing, and zero watermarks or text artifacts.
- **Limitation:** One upstream land-meadow image request returned HTTP 503 during initial asset generation, so the two land parcels (`prop-107`, `prop-110`) reuse `prop-modern-exterior.jpg` and `hero-estate.jpg`, and interior rooms repeat across property galleries. Sufficient for a prototype, though dedicated land/diverse room sets are recommended for production.

### E. Components
Buttons, inputs, selects, segmented controls, property cards, native `<dialog>` modals, sticky property action bar, tables, badges, empty states, and single-fire top-right toast notifications behave cohesively across public, buyer, and admin surfaces. Loading states for asynchronous network calls are intentionally absent because operations execute synchronously against local state.

### F. Brand Identity
Deep forest green (`#163026`), warm ivory (`#faf7f2`), stone (`#f1ece3`), muted sage (`#6c8776`), and WCAG-compliant brass (`#785826` / `#d8be90`) establish a credible, grounded regional brokerage identity with zero emoji UI icons or excessive gradients.

### G. Product Coherence
The public website, Buyer Portal, and Admin CRM share the same token system, typography, button language, and card surfaces while appropriately shifting density from editorial whitespace (public) to operational tables and inspectors (admin). Enquiries submitted on Property Details immediately appear in both Buyer Enquiry History and Admin CRM Leads, persisted via `localStorage`.
