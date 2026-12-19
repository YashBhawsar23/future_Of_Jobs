# Stage 7B Visual & Accessibility Audit Report

**Audit Date:** 2026-12-15  
**Scope:** `/industries`, `/industries/:industryId`, `/clusters`, `/clusters/:clusterId` across Desktop Light (`1440×960`), Desktop Dark (`1440×960`), and Mobile (`320px`, `390px` through `1920px`).  
**Screenshot Archive:** `audit/screenshots/stage7b/` (`15` PNG captures inspected visually via `read_file`).

---

## 1. Visual & Accessibility Defects Discovered and Fixed

### Defect VS-7B-01: `axe-core` Flagged Three WCAG / ARIA Regressions on `/industries`
- **Root Cause:**
  1. `nested-interactive`: `IndustryLandscapeScatter` SVG initially carried `role="img"` while containing focusable `<circle role="button" tabIndex={0}>` points.
  2. `heading-order`: `ChartFrame` renders `<h3>` without an enclosing section `<h2>` landmark on `/industries`.
  3. `link-in-text-block`: Inline `Cluster:` links styled with `no-underline` inside muted metadata `<p>` tags had contrast ratio `1.1:1` relative to surrounding muted body color without non-color link indicators.
- **Resolution:** Updated `<svg role="group">` (consistent with `WorldChoroplethMap`), inserted accessible `<h2 className="sr-only">` landmarks before `IndustryLandscapeScatter` and the rankings `ChartFrame`, and styled inline `<p>` links with `underline decoration-[var(--accent-primary)]/40 underline-offset-2`. Post-fix `axe-core` scan: **0 violations** in Light and Dark modes.

### Defect VS-7B-02: `320px` Viewport Horizontal Overflow (`762px > 320px`)
- **Root Cause:** Placing `<SectionJumpNav>` inside the hero button `flex-wrap` container constrained neither its width (`max-w-full`) nor grid placement, expanding `scrollWidth` to `762px` on `320px` viewports once data hydrated. Filter `<Select>` wrappers inside CSS grids also lacked `min-w-0`.
- **Resolution:** Promoted `<SectionJumpNav>` cleanly to a full-bleed band directly below `<SectionBand>` hero on `IndustriesPage` and `ClustersPage` (matching `EconomiesPage` and `ProfileDossierSections`), and added `min-w-0` / `max-w-full` constraints on all filter/ranking `<Select>` containers and scatter grid panes. Verified **0 horizontal overflow** across `320px`, `360px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px`.

### Defect VS-7B-03: Scatter Copy Bounds, Label Collision & Delta Text Duplication
- **Root Cause:**
  1. Initial scatter takeaway copy stated `16% (Oil & gas)` and `35% to 48%`, whereas verified Part II figures span `12% (Aviation)` to `34% (Care & social services)` for churn and `34% (Water & waste)` to `48% (Media & sport)` for core-skill changes.
  2. `Oil and gas` (`16%, 40%`) callout text overlapped an unlabeled `19%, 40%` neighbor circle.
  3. Inspector card appended `" vs Global"` onto `formatSignedPpDelta(...)`, producing `"0.0 pp vs. global vs Global"`.
- **Resolution:** Corrected exact data bounds in `IndustryLandscapeScatter.tsx`, offset `Oil and gas` and `Automotive` callouts cleanly above their markers (`cy - 11`), and removed the duplicated suffix.

### Defect VS-7B-04: Comparison Label Terminology & Bar Tick Alignment
- **Root Cause:**
  1. `GeoComparisonPanel` displayed `Comparable economies or regions` for sector comparisons.
  2. `0%–100%` percentage scale tick rows used percentage margin hacks (`sm:mx-[25%]`) that drifted slightly from the CSS `grid-cols-12` bar tracks (`industries-compare-light.png`, `industries-rankings-light.png`).
- **Resolution:** Parameterized `Comparable industries` / `Comparable industry clusters` in `GeoComparisonPanel`, and aligned `0%`, `25%`, `50%`, `75%`, `100%` ticks inside matching `grid-cols-12` rows on `GeoComparisonPanel`, `IndustriesPage`, and `ClustersPage`.

### Defect VS-7B-05: Premature Unhydrated Mobile Screenshots
- **Root Cause:** First E2E capture took `390px` screenshots after a fixed `150ms` timeout before lazy chunk hydration completed (`"Loading validated research data..."`).
- **Resolution:** Awaited `expect(page.getByRole('heading', { level: 1 })).toBeVisible()` before measuring overflow and capturing mobile screenshots; verified full hydrated mobile compositions in `industries-mobile-390.png`, `clusters-mobile-390.png`, and `industries-aviation-mobile-390.png`.

---

## 2. Final Inspected Screenshot Inventory (`audit/screenshots/stage7b/`)

1. `industries-light-1440.png` — Desktop Light `/industries` hero, 4 headline insight cards, compact quick actions, `SectionJumpNav`, and scatter entry.
2. `industries-scatter-light.png` — 28-industry equal-radius (`VL-002`) scatter plot with dashed Global lines (`23%`, `40%`), category group pills, and clickable Inspector Card.
3. `industries-rankings-light.png` — Top-10 ranked industries bar chart with neutral accent bars, pixel-aligned `0%–100%` ticks, and Global `23%` dashed benchmark marker.
4. `industries-compare-light.png` — 3-industry lazy-loaded comparison (`Information and technology services`, `Care, personal and social services`, `Aviation`), aligned ticks, and shared skills/roles summary.
5. `industries-dark-1440.png` — Desktop Dark `/industries` surface hierarchy and high-contrast typography.
6. `clusters-light-1440.png` — Desktop Light `/clusters` Table A1 ecosystem framing and 4 cluster headline cards.
7. `clusters-ecosystem-light.png` — Expandable 17-cluster ecosystem accordion (`Advanced industrials` expanded showing 3 linked constituent industries).
8. `cluster-transport-detail.png` — `/clusters/transport` detail dossier with `Table A1 Ecosystem · 2 industries` pill and `VL-002` disclosure.
9. `industry-aviation-simplified.png` — `/industries/aviation` Simplified dossier with `Table A1 Cluster: Transport →` pill and `VL-018` missing Global benchmark isolation.
10. `industry-aviation-source-drawer.png` — Detailed mode right-hand `Source & Provenance Evidence` drawer showing `Industry / Sector Scope: Aviation` and distinct `Survey Population` vs. `Metric Denominator / Base` (`VL-023`).
11. `industry-investors-eli5.png` — `/industries/institutional-and-private-investors` in `ELI5` mode with accessible `100-job` analogy and `VL-017` (`4` published roles) handling.
12. `industry-aerospace-dark.png` — `/industries/aerospace-and-defense` Dark theme detail page with `VL-020` explicit zero-width productivity disclosure banner.
13. `industries-mobile-390.png` — Hydrated `390px` mobile `/industries` layout (`0` overflow).
14. `clusters-mobile-390.png` — Hydrated `390px` mobile `/clusters` layout (`0` overflow).
15. `industries-aviation-mobile-390.png` — Hydrated `390px` mobile `/industries/aviation` detail layout (`0` overflow).
