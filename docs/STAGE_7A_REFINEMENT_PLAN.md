# Stage 7A-R — Geographic Explorer UX, Educational Experience & Data Presentation Refinement Plan

**Date:** 2026-12-14  
**Stage:** Stage 7A-R (Pre-Stage 7B Gate)  
**Scope:** Refine the Economy Explorer (`/economies`), Region Explorer (`/regions`), Economy Dossiers (`/economies/:economyId`), Region Dossiers (`/regions/:regionId`), and shared geographic, provenance, comparison, and homepage coverage components **without modifying any validated Stage 2 dataset (`129` files / `29,265` datapoints) or starting Stage 7B**.

---

## 1. Non-Negotiable Preservation Commitments

- **Immutable Datasets & Verification Records:** All `129` Stage 2 validated JSON files (`29,265` combined datapoints), provenance records, `VL-001`–`VL-022` verification ledger entries, precision classifications, and tolerances (`±0.5 pp`, `±0.3 pp`, `±1 pp`) remain untouched.
- **No Stage 7B Expansion:** `/industries`, `/industries/:industryId`, `/clusters`, and `/clusters/:clusterId` stay untouched as approved Stage 4 placeholders.
- **Bundle & Performance Budget:** Keep initial compressed JS+CSS well under `220 KB` (`191.38 KB` Stage 7A baseline) with zero Part II profile preloading on `/`, `/overview`, `/economies`, or `/regions`.
- **Sequential Browser Verification on Windows:** Execute Playwright sequentially (`npx playwright test --workers=1`) to prevent Chromium CPU timeout contention under parallel workers.

---

## 2. Consolidated Issue Inventory (`UI-7A-01` through `UI-7A-15`)

### UI-7A-01 — Reading-Level-Aware Terminology & Readable Comparison Operators
- **Affected Files & Verified Lines:**
  - `src/lib/data/stage7aGeoAdapter.ts` (`GEO_METRIC_SPECS` `ll. 165–313`, `buildProfileComparisonMatrix` `ll. 530–620`)
  - `src/routes/EconomiesPage.tsx` (`ll. 209–246, 368`)
  - `src/routes/RegionsPage.tsx` (`ll. 188–194`)
  - `src/components/charts/WorldChoroplethMap.tsx` (`ll. 140, 238, 546–547`)
  - `src/components/profiles/ProfileDossierSections.tsx` (`ll. 104–156, 312, 360–373, 1081`)
  - `src/components/profiles/GeoComparisonPanel.tsx` (`ll. 53`)
  - `src/components/data/SourceReference.tsx` (`ll. 97, 150–162`)
- **Problem:** Technical jargon (`Structural labour-market churn`, `Core skill disruption`, `Gen & Agentic AI Citation`, `Compatible Pool`, `Global Churn Ref.`, `High Talent Constraints`, `Verified Dossier Summary`, `WEF Region Metadata`, `Data Extraction Exception Notice`, `Source & Provenance Evidence`) and raw ASCII operators (`>=20`, `>=100`) dominate the default (`Simplified`) and `ELI5` experiences, reducing readability for general learners.
- **Proposed Solution:**
  1. Add reading-level-aware label & explanation helpers in `src/lib/data/stage7aGeoAdapter.ts` (`getGeoMetricDisplay(key, level)` and `getGeoUiVocabulary(level)`) preserving identical underlying numeric values across all three levels while mapping `ELI5`/`Simplified` to accessible labels (`Expected job changes`, `Skills expected to change`, `Employers expecting AI-driven change`, `Comparable economies/regions`, `Global job-change benchmark`, `Difficulty finding skilled workers`, `Key findings`, `Region`, `About this data`, `Sources & data details`) and preserving formal report nomenclature in `Detailed` mode.
  2. Replace raw `>=` operators in visible prose (`EconomiesPage.tsx`, `RegionsPage.tsx`, `ProfileDossierSections.tsx`, `WorldChoroplethMap.tsx`, `stage7aGeoAdapter.ts` denominators) with readable phrasing (`at least 20`, `at least 100`, `more than 1%`, or clean typographic `≥` where tabular compact notation is used).
  3. Add inline plain-language `% vs. pp` helper explanation in `ELI5` mode for map/benchmark cards so ordinary users understand percentage-point gaps vs. percentages.
- **Acceptance Criteria:** Switching between `ELI5`, `Simplified`, and `Detailed` visibly transforms metric labels, educational framing, drawer titles, and operator readability across `/economies`, `/regions`, and dossier pages without altering numerical values.

### UI-7A-02 — Geographic Coverage Accuracy (Remove Unsupported `~140+` & Universal `<20` Claims)
- **Affected Files & Verified Lines:**
  - `src/components/charts/WorldChoroplethMap.tsx` (`ll. 201, 238, 284, 546–548`)
  - `src/routes/EconomiesPage.tsx` (`ll. 209, 228–232, 420, 613–615`)
  - `src/components/charts/EditorialVisuals.tsx` (`l. 644`)
  - `src/features/homepage/HomeWorldStoriesFooterSections.tsx` (`l. 40`)
  - `src/components/profiles/ProfileDossierSections.tsx` (`ll. 1081–1082`)
- **Problem:** Stage 7A and Stage 5 components print unsupported `"~140+"` excluded country counts (`methodology.json` verifies only `55` economies meeting the `>=20` response threshold and `100` local staff requirement, not a validated universe count of `"~140+"`) and assume every unprofiled country fell below `<20` responses rather than stating what the report actually documents (`economies outside the 55 profiled economies are not included / unavailable in this dataset`).
- **Proposed Solution:**
  1. Replace every `"~140+"` reference and `"Excluded Nations (~140+)"` KPI card with verified dataset facts: `"Not Profiled in Dataset — Unprofiled territories are excluded from the 55-economy edition (VL-010)"` and KPI card `"Unprofiled Territories: Marked Unavailable (Report includes 55 covered economy profiles; other territories are not profiled)"`.
  2. Replace universal `<20 firms` assumptions on hatched map areas (`Uncovered (&lt;20 firms, VL-010)`) with `"Not profiled in dataset (VL-010)"` and explain in map disclosure that economies only appear in the 55-economy edition when the report's minimum publication sample (`at least 20 surveyed employers` with local operations) was met, while territories outside the 55-economy edition remain unavailable.
  3. Update `EditorialVisuals.tsx` and `HomeWorldStoriesFooterSections.tsx` consistently so Stage 5 visual assertions remain truthful.
- **Acceptance Criteria:** Zero occurrences of `"~140+"` remain in `src/`; every hatched map tile, legend entry, KPI card, and empty state strictly distinguishes unavailable data from `0%`.

### UI-7A-03 — Geographic Classification Audit (WEF Regional Groupings vs. UN M49 vs. App Mapping)
- **Affected Files & Verified Lines:**
  - `src/routes/RegionsPage.tsx` (`ll. 200–208`)
  - `data/validated/part2/geographic-metadata.json` (`Israel` `l. 262`, `Türkiye` `l. 562`, `Australia` `l. 28` — **read-only immutable source**)
- **Problem:** `RegionsPage.tsx` (`l. 202–203`) asserts *"while Israel and Türkiye sit under Middle East and Northern Africa in UN M49 metadata"*, misattributing WEF's `"Middle East and Northern Africa"` grouping to official UN M49 (where Western Asia / Europe transcontinental classifications differ).
- **Proposed Solution:** Correct copy in `RegionsPage.tsx` (`and ProfileDossierSections` geography disclosure when viewing Israel/Türkiye/Australia) to distinguish clearly between:
  1. **WEF's 9 Part II Regional Profiles** (`Middle East and Northern Africa` includes Israel & Türkiye in WEF's geographic grouping; `Oceania` has no standalone WEF regional profile so Australia appears only as an Economy Profile);
  2. **UN M49 statistical standards** (which differ for transcontinental/Western Asian assignments);
  3. **Application boundary geometry** (Natural Earth `1:110m` boundaries for map rendering).
- **Acceptance Criteria:** No page claims Israel/Türkiye sit in MENA *"in UN M49 metadata"*; `geographic-metadata.json` remains unaltered.

### UI-7A-04 — Non-Overlapping Quantitative Map Legend Intervals
- **Affected Files & Verified Lines:**
  - `src/components/charts/WorldChoroplethMap.tsx` (`ll. 44–48, 78–89, 217–228, 290, 343`)
- **Problem:** `getBinIndex` classifies values smoothly across `(maxV - minV) / 5`, whereas `binRanges` rounds `lo` and `hi` via `Math.round(...)`, producing overlapping visual boundaries (`28–33%`, `33–39%`, `39–44%`, `44–50%`, `50–55%`).
- **Proposed Solution:**
  1. Extract pure, exported map binning helpers (`computeMapBins(values, decimals)` and `getMapBinIndex(value, bins)`) in `WorldChoroplethMap.tsx` (or `stage7aGeoAdapter.ts` for direct unit testing).
  2. Partition `[minV, maxV]` into contiguous, strictly non-overlapping display ranges (for integer metrics: consecutive inclusive bounds or explicit half-open notation e.g. `10–15%`, `16–21%`, `22–27%`, `28–33%`, `34–38%`, or decimal bounds `< 39.0%` / `33.1–39.0%` for decimal metrics like `aiMacrotrendPct`) and ensure SVG fill color assignment uses **the exact same bin edges** via `getMapBinIndex` so every country's visual color matches one and only one legend interval.
- **Acceptance Criteria:** Adjacent legend bins never display identical boundary endpoints for the same unit step, and unit tests verify every min, max, integer, and decimal boundary maps unambiguously into the displayed bin.

### UI-7A-05 — Dynamic Dataset vs. Record Provenance Scoping (`WorldChoroplethMap`, `RegionsPage`, `GeoComparisonPanel`)
- **Affected Files & Verified Lines:**
  - `src/components/charts/WorldChoroplethMap.tsx` (`ll. 111–117`)
  - `src/lib/data/stage7aGeoAdapter.ts` (`ll. 377–414`)
  - `src/routes/RegionsPage.tsx` (`ll. 230–232`)
  - `src/components/profiles/GeoComparisonPanel.tsx` (lacks record-level `<SourceCitation>`)
- **Problem:** When `selectedEntry === null` on `/economies`, `WorldChoroplethMap` passes `sortedForTable.slice(0, 4)` to `ChartFrame`'s `provenanceRecords`. `SourceCitation` uses `records[0]` as its lead citation, making the 55-economy map header cite India's (`p. 154`) individual page as if it supported all 55 economies.
- **Proposed Solution:**
  1. Add `buildAggregateGeoProvenanceRecord(kind: 'economy' | 'region', metricKey: GeoMetricKey, entriesCount: number)` in `stage7aGeoAdapter.ts` pointing to the dataset-level Part II range (`pp. 119–228` for 55 Economies, `pp. 229–246` for 9 Regions) with aggregate `geography` (`"55 WEF Profiled Economies"` / `"9 WEF Profiled Regions"`), `recordId` (`DS-P2-ECONOMY-55-${metricKey}` / `DS-P2-REGION-9-${metricKey}`), and accurate global reference.
  2. When `selectedEntry` is set on the world map, dynamically switch `provenanceRecords` to `[buildGeoIndexProvenanceRecord(selectedEntry, selectedMetric)]` (citing that economy's exact page and figure); when unselected, pass `[buildAggregateGeoProvenanceRecord('economy', selectedMetric, sortedForTable.length)]`.
  3. On `RegionsPage` matrix, prepend the 9-region dataset-level provenance record followed by individual region records so the headline button cites `9 WEF Profiled Regions (pp. 229–246)` while opening the drawer reveals individual region records.
  4. Add a dynamic `<SourceCitation>` to `GeoComparisonPanel` citing all `loadedProfiles` currently compared so multi-profile comparison has full provenance.
- **Acceptance Criteria:** No unselected multi-economy map or matrix view cites a single country's PDF page as its lead button label; selecting/deselecting an economy updates the citation label and drawer records immediately.

### UI-7A-06 — `EvidenceDrawer` Semantic Accuracy, Human Extraction Labels & Source-Fidelity Phrasing
- **Affected Files & Verified Lines:**
  - `src/components/data/SourceReference.tsx` (`ll. 19–34, 48–50, 96–168`)
- **Problem:**
  1. `EvidenceDrawer` merges `rec.population` and `rec.denominator` into a single `"Denominator"` row (confusing survey respondent population with metric denominator/base).
  2. Omits dedicated `"Unit"` and `"Time Horizon"` rows in the metadata grid despite `ProvenanceRecord` carrying `unit` and `timePeriod`.
  3. Prints raw machine codes (`{rec.extractionMethod}`, e.g. `geometry_estimated` / `explicit_text`) unformatted.
  4. Prints `"Visually verified against rendered PDF page"` which can sound like independent verification of WEF's economic accuracy rather than verification of transcription fidelity against the WEF PDF.
  5. Hardcodes title `"Source & Provenance Evidence"` regardless of reading level.
- **Proposed Solution:**
  1. Read `explanationLevel` in `EvidenceDrawer`: title is `"Sources & data details"` in `eli5`/`simplified` and `"Source & Provenance Evidence"` in `detailed`.
  2. Add human-readable `formatExtractionMethod(method)` helper mapping `explicit_text` -> `"Direct text / table readout"`, `vector_geometry` -> `"Chart bar measurement (vector coordinates)"`, `color_scale_calibration` -> `"Heatmap colour scale estimate"`, `derived_calculation` -> `"Calculated from published breakdown"`, while appending raw code `(explicit_text)` in `detailed` mode.
  3. Clarify `formatVerificationLabel`:
     - `visually_verified` -> `"Matched to rendered WEF PDF page (source transcription verified)"`
     - `automatically_validated` -> `"Schema & math checked automatically (awaiting manual PDF check)"`
  4. Separate metadata rows cleanly inside `<dl>`:
     - `Survey Population` (`rec.population`)
     - `Metric Denominator / Base` (`rec.denominator` when present, or explicit note if identical to survey base)
     - `Unit` (`rec.unit`)
     - `Time Horizon` (`rec.timePeriod`)
     - `Published / Extracted Value`
     - `Extraction Method` (human-readable + internal code in Detailed)
     - `Source Fidelity & Verification`
  5. Update `handleCopy` citation format to include `geography` / metric context cleanly so copied citations never ambiguously omit which entity (`55 WEF Profiled Economies` vs `India`) the page citation belongs to.
  6. Update existing Stage 4/5/6 test matchers (`uiAndData.test.tsx`, `stage6Routes.test.tsx`, `stage5/5e/6/6e.spec.ts`) that previously queried `{ name: 'Source & Provenance Evidence' }` under `simplified` default to verify the new accessible drawer title cleanly.
- **Acceptance Criteria:** Opening any `SourceCitation` drawer cleanly separates Survey Population, Metric Base/Denominator, Unit, Time Horizon, Human Method, and Source Fidelity wording, with regression tests verifying both `Simplified` and `Detailed` modes.

### UI-7A-07 through UI-7A-10 — Dossier Summary De-Densification, Internal Numbering Alignment, Warning Hierarchy & Exception Clarity
- **Affected Files & Verified Lines:**
  - `src/components/profiles/ProfileDossierSections.tsx` (`ll. 337–376, 102–158, 391–435`)
  - `src/lib/data/stage7aGeoAdapter.ts` (new `buildStructuredProfileSummary(profile, derived, level)`)
- **Problem:**
  - `UI-7A-07`: `ProfileDossierSections.tsx` renders dense paragraph `profile.notableTrendsProse` identically across `ELI5`, `Simplified`, and `Detailed` modes (`ll. 359–366`).
  - `UI-7A-08`: `notableTrendsProse` reports PDF-rounded integers (e.g. `60%` or `82%`) right above calibrated bar cards showing `~60.1%` / `~81.9%`, without explaining PDF integer rounding vs. tenths-level vector extraction.
  - `UI-7A-09`: Prominent warning/info banners stack at the top of profile headers (e.g., United States vs `United States of America` internal canonical note + region notes + `VL-020` alert), overwhelming content before headline findings.
  - `UI-7A-10`: `VL-020` exception banner (`Data Extraction Exception Notice (VL-020)`) on Denmark (and 15 other profiles + Northern America) uses technical wording about *"Zero-width visual bars"*.
- **Proposed Solution:**
  1. Build `buildStructuredProfileSummary(profile, derived, level)` returning `3–4` scannable structured takeaways (Job Turnover vs. Global, Top Business Force, Top Skill Need, Fastest-Growing Role) for `ELI5` & `Simplified`, keeping full `notableTrendsProse` under an accessible expandable/inline synthesis block (`Key findings · Independent summary of report data`) in `Detailed` mode (or toggleable `"Read full narrative summary"` in `Simplified`) alongside an explicit **Precision note**: explaining why narrative text uses rounded whole percentages while bar-measured figures carry `~` tenths (`±0.5 pp`).
  2. Consolidate/demote `hasSpecialNamingNote` (`United States` vs `United States of America`) into a compact, collapsible `<details>` disclosure pill (`"About naming & geographic scope"`) inside the header metadata instead of a full-width top banner, preserving at most one crisp, non-repetitive primary population note per page.
  3. Reword `VL-020` exception notice cleanly per reading level (`title`: `"About missing bar graphics"` in `ELI5`/`Simplified`, `"Source chart zero-width rule (VL-020)"` in `Detailed`) explaining plainly that `0.0%` means the report chart printed no bar for that tiny bucket rather than missing data.

### UI-7A-11 & UI-7A-12 — Benchmark Headline Cards Readability & Directionality Clarity
- **Affected Files & Verified Lines:**
  - `src/components/profiles/ProfileDossierSections.tsx` (`ll. 102–158, 391–435`)
- **Problem:** All 6 benchmark cards look numerically dense without visual scale bars, use technical titles (`5-Year Structural Job Churn`, `High Talent Constraints Reported`, `Gen & Agentic AI Citation`), and risk letting `High Talent Constraints (75%)` or `Churn (28%)` look like positive scores vs. `Expansion (49%)`.
- **Proposed Solution:**
  1. Drive card titles, subtitles, and `gap` phrasing from `getGeoMetricDisplay(key, explanationLevel)`.
  2. Add a sleek, truthful `0–100%` SVG comparison bar on each card showing the entity bar vs. a vertical Global benchmark marker, using neutral/caution tones (`var(--data-caution)` for constraints/disruption pressure, `var(--data-growth)` only where genuine expansion/upskilling applies, `var(--accent-primary)` for neutral transformation rate) plus plain `X.X pp higher/lower than global` interpretation pills.

### UI-7A-13 & UI-7A-14 — Visual Peer Comparison (`GeoComparisonPanel`) & Empty/Single-Selection States
- **Affected Files & Verified Lines:**
  - `src/components/profiles/GeoComparisonPanel.tsx` (`ll. 1–223`)
- **Problem:** `GeoComparisonPanel` renders a dense numbers-only HTML table even when `2–3` economies/regions are compared, without a visual chart mode (`ChartFrame`-style toggle) or dynamic multi-profile `<SourceCitation>`. `1`-selected / `0`-selected states are functional but can be cleaner and action-oriented.
- **Proposed Solution:**
  1. Add a `[Visual Comparison | Data Table]` segmented view toggle inside `GeoComparisonPanel` alongside a metric selector dropdown covering all `7` compatible indicators (`churn`, `skillDisruption`, `workforceIncrease`, `hcConstraints`, `aiCitation`, `upskillingPlanned`, `prodIncrease`).
  2. Render truthful `0–100%` horizontal comparison bars for the `2–3` selected profiles + vertical Global reference line + exact precision-prefixed values + dynamic `<SourceCitation>` citing all compared profiles + clear directionality reminder (`Higher percentages on job changes, skill disruption, or talent barriers show greater transformation pressure—never stronger performance`).
  3. Provide clean 0-selected quick-start prompt (e.g., `"Compare India, Germany & USA"` preset link on Economies, `"Compare Europe, Northern America & Southern Asia"` on Regions) and clean 1-selected next-step guidance (`scroll/pick a second card or map selection`).

### UI-7A-15 — Mobile Layout Efficiency, Quick Navigation Actions & Visual Flow
- **Affected Files & Verified Lines:**
  - `src/routes/EconomiesPage.tsx` (`ll. 170–255`)
  - `src/routes/RegionsPage.tsx` (`ll. 170–214`)
- **Problem:** Mobile hero text + stacked KPI boxes push the interactive world map and regional matrix too far down the fold (`320px`/`390px`), and visitors lack prominent hero quick-action anchors to jump straight to Map / Matrix / Compare / Directory.
- **Proposed Solution:**
  1. Tighten hero vertical padding (`py-5 sm:py-9`), streamline `ELI5`/`Simplified` hero copy so key context sits crisply above the fold, and compact the mobile 2x2 KPI tiles on `/economies` (`p-3 sm:p-4`).
  2. Add accessible, high-contrast quick-action jump pills inside `/economies` and `/regions` heroes (`Jump to World Map`, `Compare Side by Side`, `Browse 55 Economies` / `9-Region Chart`, `Compare Regions`, `Browse 9 Regions`).

---

## 3. Regression Risk & Test Plan

| Risk Area | Guardrail & Test Coverage |
|---|---|
| Stage 5 (`/` / `HomeWorldStoriesFooterSections`) & `EditorialVisuals` text changes (`~140+` removal) | Verify `stage5.spec.ts`, `stage5e.spec.ts`, and `stage5Routes.test.tsx` contain zero broken assertions; run full Playwright & Vitest suites. |
| `EvidenceDrawer` reading-level-aware title change | Update existing exact `"Source & Provenance Evidence"` assertions across `uiAndData.test.tsx`, `stage6Routes.test.tsx`, and `stage5/5e/6/6e.spec.ts`, plus add explicit `ELI5`/`Simplified` vs `Detailed` tests in `uiAndData.test.tsx` & `stage7aRoutes.test.tsx`. |
| Map bin rounding / color consistency | Unit test `computeMapBins` & `getMapBinIndex` across min, max, fractional, and identical value edge cases inside `src/tests/unit/stage7aGeoAdapter.test.ts`. |
| Dataset immutability & lazy loading | Re-run Stage 2 data validation checks (`check_part1`/`part2` counts if needed) and verify `getLoadedDatasetCacheKeys()` stays `[]` on `/economies` mount. |
| Visual quality & responsive overflow (`320px–1920px`) | Capture Light & Dark desktop (`1440px`), tablet (`768px`), and mobile (`320px`/`390px`) screenshots in `audit/screenshots/stage7a-refinement/` via sequential Playwright (`--workers=1`) and inspect every PNG with `read_file`. |
