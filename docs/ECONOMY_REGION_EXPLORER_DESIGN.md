# Economy & Region Explorer UX Design — Stage 7A

> **Routes:** `/economies`, `/economies/:economyId`, `/regions`, `/regions/:regionId`  
> **Primary Audience:** Students, Job Seekers, Career Switchers, Business Leaders, Researchers  
> **Reusability Target:** [`ProfileDossierView`](file:///f:/Future%20of%20Work%202032/src/components/profiles/ProfileDossierSections.tsx) and [`ExplorerDirectoryControls.tsx`](file:///f:/Future%20of%20Work%202032/src/components/data/ExplorerDirectoryControls.tsx) prepare directly for Stage 7B (`/industries`, `/clusters`).

---

## 1. Non-Map Accessibility Parity & Keyboard Flow

The World Choropleth Map (`VIZ-GEO-MAP`, [`WorldChoroplethMap.tsx`](file:///f:/Future%20of%20Work%202032/src/components/charts/WorldChoroplethMap.tsx)) never serves as an exclusive gate to country intelligence:
* **Chart vs. Data Table Toggle (`ChartFrame`):** One click swaps the SVG map for a sortable semantic HTML `<table>` listing all `55` economies (exact `%`, percentage-point delta vs. Global, WEF region, and direct profile link).
* **Keyboard Map Navigation:** All `52` covered country polygons and `3+` territory pins expose `tabIndex={0}`, `role="button"`, `aria-pressed`, descriptive `aria-label` (entity name, value, unit, global delta), `Enter`/`Space` selection, and synced inspector panel announcements (`aria-live="polite"`).
* **Paginated Directory (`12`/page, Cards & Compact List):** Every economy and metric remains discoverable without pointing devices or color perception.

---

## 2. Three-Level Explanation & Non-Judgmental Metric Framing

* **ELI5:** Everyday wording explaining why job mix, tech readiness, and local training differ across countries without implying job guarantees or salaries.
* **Simplified:** Interprets local employer expectations against Global benchmarks using percentage-point gaps (`+5.0 pp vs. global 23%`) and clarifies directional meaning (e.g., higher *Talent Constraints* = stronger reported difficulty finding skilled workers, not stronger hiring).
* **Detailed:** Preserves PDF page ranges, survey thresholds (`>=100` staff / `>=20` responses vs. headquarters sampling), geometry calibration bounds (`±0.5 pp`, `±0.3 pp`), and ledger notices (`VL-010`, `VL-019`, `VL-020`, `VL-021`).

---

## 3. Peer Comparison Flow (Up to 3 Economies or 3 Regions)

* Driven cleanly by URL `?compare=slug1,slug2,slug3` across `/economies` and `/regions` (plus deep-link `"Compare Economy"` / `"Compare Region"` actions on detail dossiers).
* Selection persists seamlessly across pagination (`Page 1..5`), metric switching, and regional filtering.
* Enforces `checkComparisonCompatibility` (`economy ↔ economy` and `region ↔ region` only) and only fetches the `2–3` full profile JSONs when comparing `>= 2` peers.
* Displays aligned Global benchmark column, metric-specific precision badges, percentage vs. percentage-point clarity, and shared Top-5 skills / Top-6 roles with an explicit **Top-5 truncation warning** (non-top-5 skills are unreported, never `0%`).

---

## 4. Reusable Component Architecture Prepared for Stage 7B

Stage 7B (`28 Industries` & `17 Industry Clusters`) inherits two modular subsystems without duplication:
1. **`ProfileDossierView` ([`ProfileDossierSections.tsx`](file:///f:/Future%20of%20Work%202032/src/components/profiles/ProfileDossierSections.tsx)):** Renders all recurring `ProfileRecord` panels (Header, Verified Summary, `6` Headline Benchmark cards, `25` Macrotrends vs Global Diamond, Key Roles diverging chart, Top-5 Core & Rising Skills, `100`-Worker Grid, `7`-Bucket AI Productivity, and Practices/Policies/Strategies) cleanly for `industry` and `industry_cluster` payloads—including safe `null` global diamonds (`VL-018` Aviation crew roles) and truncated `<6` Key Roles (`VL-017` Water & Waste / Investors).
2. **`useDirectoryPagination` + `ExplorerDirectoryToolbar` + `ExplorerDirectoryPagination` ([`ExplorerDirectoryControls.tsx`](file:///f:/Future%20of%20Work%202032/src/components/data/ExplorerDirectoryControls.tsx)):** Provides `12`-item card pagination + compact table views for `28` industries and `17` clusters.
