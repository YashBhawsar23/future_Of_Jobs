# Stage 7B Implementation Plan — Industry & Cluster Explorers

**Date:** 2026-12-15  
**Routes Covered:** `/industries`, `/industries/:industryId` (`28` Industries), `/clusters`, `/clusters/:clusterId` (`17` Industry Clusters)  
**Predecessor Baseline:** Stage 7A Final Closure (`185.03 KB` initial gz JS+CSS, `70/70` Vitest, `22` active Playwright tests, `129` checksummed datasets).

---

## 1. Architecture & Data-Loading Strategy (`Stage 7B.1`)

* **Derived Index Generation ([`scripts/transformation/build_sector_explorer_index.py`](file:///f:/Future%20of%20Work%202032/scripts/transformation/build_sector_explorer_index.py)):**
  - Generates lightweight [`data/metadata/sectorExplorerIndex.json`](file:///f:/Future%20of%20Work%202032/data/metadata/sectorExplorerIndex.json) (served via `vite.config.ts` `/data/meta/metadata/sectorExplorerIndex.json` so `dist/` JS bundle incurs **0 KB** data overhead and zero eager loading of the `45` full profile JSONs).
  - Includes all `28` industries and `17` clusters with headline metrics (`labourChurnPct`, `skillDisruptionPct`, `workforceIncreasePct`, `hcConstraintsPct`, `aiMacrotrendPct`, `upskillingPlannedPct`, `productivityIncreaseSharePct`), verified `relatedClusterIds`/`relatedIndustryIds`, Top-1 macrotrend/skill/role highlights, `exceptions`, and `VL-017`/`VL-018`/`VL-020` flags.
* **Extended Cross-Entity Appearances ([`scripts/transformation/build_entity_profile_counts.py`](file:///f:/Future%20of%20Work%202032/scripts/transformation/build_entity_profile_counts.py)):**
  - Extends `src/data/part2EntityProfileCounts.json` with `industrySlugs` (`<= 28`) and `clusterSlugs` (`<= 17`) alongside `economySlugs` (`<= 55`) and `regionSlugs` (`<= 9`) so `/trends/:trendId`, `/jobs/:occupationId`, and `/skills/:skillId` link seamlessly into Stage 7B dossiers.
* **Typed Domain Adapter ([`src/lib/data/stage7bSectorAdapter.ts`](file:///f:/Future%20of%20Work%202032/src/lib/data/stage7bSectorAdapter.ts)):**
  - Reuses shared [`GEO_METRIC_SPECS`](file:///f:/Future%20of%20Work%202032/src/lib/data/stage7aGeoAdapter.ts) / `SECTOR_SURVEY_POPULATION` and [`formatThresholdOperators`](file:///f:/Future%20of%20Work%202032/src/lib/formatting/metrics.ts) with distinct `industry` (`Surveyed employers operating in the industry (≥20 responses)`) vs. `industry_cluster` (`Surveyed employers across constituent Table A1 industries`) survey populations and metric denominators (`VL-023`).
  - Enforces dataset-level aggregate provenance (`pp. 249–304` for `28` Industries; `pp. 306–339` for `17` Clusters) cleanly separate from single-profile provenance.
  - Exposes headline summary analytics (`highestChurn`, `highestSkillDisruption`, `highestExpansion`, tying cleanly where applicable), verified presets (**Technology**, **Financial**, **Industrial**, **Consumer** for industries; **Tech & Finance**, **Energy & Built**, **Health, Care & Consumer** for clusters), and reading-level insight generators (`ELI5` without misleading "rotate" wording, `Simplified`, `Detailed`).

---

## 2. Experience & Component Design Applying Deferred Stage 7A UX Lessons

### Reusable & Upgraded Components (`Stage 7B.2`–`7B.6`)
1. **Prominent Numerical Statistics & Educational Insights ([`ProfileDossierSections.tsx`](file:///f:/Future%20of%20Work%202032/src/components/profiles/ProfileDossierSections.tsx)):**
   - Supports `profileType === 'industry' | 'industry_cluster'` cleanly alongside `'economy' | 'region'` without breaking Stage 7A parity.
   - Displays prominent large tabular headline statistics (`3xl/4xl`), clear unit subtitles (`% of covered roles` vs. `% of employers surveyed` vs. `% of core skills`), explicit percentage-point (`pp`) benchmark scales on comparison tracks (`0%`–`100%` ticks + `Global` diamond/dashed line), genuine reading-level explanations (`ELI5` 100-job / 100-employer analogies, `Simplified` practical framing, `Detailed` statistical & Annex citations), and collapsible `"About this profile's scope & technical notes"` isolating internal `VL-*` codes out of primary consumer headlines.
   - Handles `VL-002` explicitly (`sector_headcount_estimates` omission disclosed transparently), `VL-017` (`3`/`4` roles on *Water & waste management* / *Institutional investors* framed as *"Among the roles reported for this industry"*), `VL-018` (*Aviation* `Commercial pilots` / `Flight attendants` null Global growth displayed as `Not reported`), and related Cluster ↔ Industry cross-links.
2. **Upgraded Comparison Visualization ([`GeoComparisonPanel.tsx`](file:///f:/Future%20of%20Work%202032/src/components/profiles/GeoComparisonPanel.tsx)):**
   - Parameterize cleanly into `ProfileComparisonPanel` (keeping `GeoComparisonPanel` exported cleanly for Stage 7A compatibility) supporting `'economy' | 'region' | 'industry' | 'industry_cluster'`.
   - Implements the deferred Stage 7A UX upgrades cleanly while maintaining backward parity: larger SVG plotting canvas (`viewBox="0 0 360 28"`), explicit numeric axis ticks (`0%`, `25%`, `50%`, `75%`, `100%`), clear Global benchmark flag label on the dashed marker, higher visual hierarchy for entity names and percentage-point (`pp`) gaps, and curated valid industry/cluster preset links.
3. **Interactive Industry Landscape Scatter (`IndustryLandscapeScatter.tsx`, `/industries`):**
   - Plots all `28` industries with **X = Expected job changes (`labourChurnPct`)** and **Y = Skills expected to change (`skillDisruptionPct`)**, equal-sized markers (`r = 6` — strictly respecting `VL-002`, zero employment bubble sizing), dashed Global reference crosshairs (`23%` X, `40%` Y), keyboard-focusable points (`tabIndex={0}`, `role="button"`, `aria-pressed`), cluster filter dim/highlight, hover/focus inspector panel + `ChartFrame` accessible **Data Table** toggle, zero quadrant value judgments, and direct navigation / comparison buttons.
4. **Industry Rankings & Searchable Directory (`/industries`):**
   - Switchable horizontal ranked bar chart across all compatible registry metrics (`labourChurnPct`, `skillDisruptionPct`, `workforceIncreasePct`, `aiMacrotrendPct`, `hcConstraintsPct`, `upskillingPlannedPct`) with ascending/descending sorting, search highlight, neutral/accent bar coloring (avoiding false green=high / red=low value judgements), and `ChartFrame` Data Table + dynamic aggregate/selected provenance.
   - `ExplorerDirectoryControls` directory (`12`/page cards & Compact list modes, persistent compare selection across filters/pages) with cluster filter, metric sort, bookmark button, and verified icons/categories.
5. **Cluster Explorer & Interactive Table A1 Relationship Explorer (`/clusters`, `/clusters/:clusterId`):**
   - Dedicated editorial hero distinguishing `17` WEF Table A1 industry clusters from `28` individual industries (no world map, no geographic hub framing, no unweighted industry averaging).
   - Interactive `17`-cluster ranked bar visualization across all `7` compatible metrics + Global reference lines + full Data Table.
   - **Industry-to-Cluster Relationship Explorer (`SectorClusterRelationshipExplorer.tsx`):** Clean dual-mode `[Grouped Ecosystem Cards | Complete Relationship Table]` component built directly from verified `profile-registry.json` Table A1 links (`0` fabricated edge weights/Sankey widths, keyboard expandable accordions highlighting cluster size `1`, `2`, or `3` industries, direct profile/compare links, and accessible non-graphical table parity).
   - 3-cluster peer comparison matrix (`SectorComparisonPanel`) using `COMP-CLUST-CLUST` compatibility rules.

---

## 3. Navigation, Search, Discover & Testing Strategy (`Stage 7B.5`–`7B.7`)

* **Routes & Legacy Support:** Replace `/industries`, `/industries/:industryId`, `/clusters`, `/clusters/:clusterId` placeholders in [`router.tsx`](file:///f:/Future%20of%20Work%202032/src/app/router.tsx) with lazy-loaded route chunks.
* **Search & Discovery:** Extend [`SearchModal.tsx`](file:///f:/Future%20of%20Work%202032/src/components/navigation/SearchModal.tsx) lazily via `loadSectorExplorerIndex()` (`28` Industries + `17` Clusters with aliases like `'IT'`, `'Tech'`, `'Finance'`, `'Banking'`, `'Aviation'`, `'Healthcare'`, `'Energy'`, `'Oil'`); promote `cat-industries` (`status: 'available'`) in [`stage5Adapters.ts`](file:///f:/Future%20of%20Work%202032/src/lib/data/stage5Adapters.ts) and [`HomeWorldStoriesFooterSections.tsx`](file:///f:/Future%20of%20Work%202032/src/features/homepage/HomeWorldStoriesFooterSections.tsx); add industry & cluster links inside [`EntityGeoAppearancesBox.tsx`](file:///f:/Future%20of%20Work%202032/src/components/profiles/EntityGeoAppearancesBox.tsx).
* **Acceptance & Verification:**
  - Dataset checksum match across all `129` files (`stage7b-dataset-checksums.json`) + Stage 2 validation (`25/25`).
  - Unit tests (`stage7bSectorAdapter.test.ts` covering all `28` industries, all `17` clusters, `VL-002`/`017`/`018`/`020`/`021`/`023`, `1:N` mapping, operator formatting, and reading levels).
  - Component integration tests (`stage7bRoutes.test.tsx` + updated `stage5Routes.test.tsx`).
  - Full Playwright E2E + `axe-core` Light/Dark (`320px–1920px`) in `stage7b.spec.ts` (`--workers=1`) with all required screenshots captured in `audit/screenshots/stage7b/` and inspected via `read_file`.
  - Keep initial compressed JS+CSS `<= 220 KB`.
