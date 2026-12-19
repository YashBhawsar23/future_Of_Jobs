# Visualization Catalog & Design System — FutureWork 2032

> **Stage:** Stage 3C Comprehensive Specification (Expanded from Stage 2A Baseline)  
> **Machine-Readable Registry:** [`data/design/visualizations.json`](file:///f:/Future%20of%20Work%202032/data/design/visualizations.json)  
> **Core Rule:** Select visualization form strictly by statistical shape; never force pie charts or 3D effects; pair every chart with `ChartFrame`, `PrecisionBadge`, keyboard operability, screen-reader summary, and `[Data Table]` toggle.

---

## 1. Chart-Family Design Matrix (`16` Evaluated Chart Families)

| Chart Family | Appropriate Use Cases | Inappropriate / Avoid | Axis & Label Behavior | Accessibility & Table Fallback |
|---|---|---|---|---|
| **Horizontal Bar / Ranked Lollipop** | Long category labels (`Skills`, `Top-5 Part II`, `Strategies`), comparisons against a `Global ◆` diamond | Unsorted nominal lists >40 rows without search/paging | Right-aligned numeric labels (`tnum`); non-truncated category names up to 2 lines | Semantic `<table>` ordered by current sort; keyboard focus row highlight |
| **Diverging Bar & Barbell / Dumbbell** | Simultaneous `Created (+)` vs `Displaced (−)` (`Fig 2.2`, `Key Roles`) & `Pos vs Neg Impact` (`Fig 1.2`) | Unidirectional metrics (`Core Share %`) | Explicit vertical zero spine; signed `+` / `−` values; net marker dot + optional `Global ◆` | `▲ +` / `▼ −` cues never relying on color alone; tabular columns `Created / Displaced / Net` |
| **Waterfall Chart** | Arithmetic bridge (`217M − 128M = +89M`) | Multi-category shares not summing cleanly | Floating connectors showing subtractive displacement clearly | 4-row arithmetic table + `sr-only` equation summary |
| **10×10 Waffle / Pictogram Grid** | Humanizing out-of-100 proportions (`Fig 3.15` `36/31/19/14`, Part II Upskilling) | Continuous decimals or high-cardinality distributions (`>5` buckets) | Zero X/Y clutter; interactive cohort buttons highlighting grid squares | Cohort filter buttons announce exact worker counts; hidden grid semantics replaced by concise list |
| **Vertical Bar / Grouped Bar** | Short categorical groups (`Workforce size`, `Handshake Box 5.4`, `5–7` time horizons) | Long occupation or economy titles (rotate labels hurts reading) | Zero Y-baseline enforced; subtle dashed gridlines | Grouped `<th scope="col|row">` matrix table |
| **100% Stacked Bar** | Exhaustive parts summing to `100%` (`Fig 3.6`, `Fig 5.1`, `AI Productivity 7-bucket`, `Fig 4.7`) | Categories that overlap or leave large unmeasured sums | Display explicit `100%` envelope; preserve `0.0%` omitted buckets cleanly (`VL-020`) | Complete column table preserving every bucket |
| **Scatter & Bubble Quadrant** | 2D tradeoffs (`Fig 3.13` Core vs Net Increase, `Fig 3.18` ROI vs Training) | Dense overlapping points without hover/filter or unlabeled meaning | Explicit median dashed crosshairs; bubble legend disclosing area scaling | Includes anonymous background points labeled per `VL-004`; searchable table |
| **1D Strip Distribution Plot** | Job family distributions (`Fig 5.12` AI Depth `2.0–4.0`) | Pie/radar substitutes | Non-zero axis (`2.0–4.0`) prominently annotated as bounded index scale! | Renders `33` named + `45` anonymous dots without inventing names |
| **Slopegraph / Before-After Line** | Two-period shifts (`Fig 4.9` `2027→2032`, `ADP Box 5.2`) | >4 crossing lines without interactive isolate hover | Direct end labels; hover highlights single trajectory | Exact `2027`, `2032`, `Delta` columns |
| **Heatmap Matrix (`34×28`)** | 2D dense cross-tab (`Figs 3.4, 3.8, 3.12`) | Small 4-item summaries (overkill) | Sticky header + row column; zoom/category filter; `~ ±1–2 pp` (`VL-003`) badge | Keyboard roving `tabIndex` grid + sortable numeric matrix table |
| **Choropleth World Map (`SVG`)** | Geographic coverage across `55` economies (`DS-GEO-META`) | Uncovered nations imputed as `0%` (`VL-010`) or small island invisibility without list fallback | Diagonal hatch + muted slate for `~140+` uncovered nations; pan/zoom + region filter | Synchronized **Accessible 55-Economy Directory Table** directly accessible via tab/toggle |
| **Sankey / Pathway Flow** | Proportions of transitions (`Clear / Stretch / Limited`) & `LinkedIn` cross-sector mobility | Invented 1-to-1 job transitions unsupported by `DS-TRANSITIONS` | Explicit origin-to-tier thickness; prominent `VL-008` O*NET exclusion banner | Grouped breakdown table |
| **Line / Area Trend** | Historical trajectories (`Fig 3.1` disruption `2016–2027`, `Workhuman Box 3.4`) | Unordered discrete categories | Clear date intervals; dashed projection segments when applicable | Chronological accessible table |
| **Comparison Small Multiples** | Synchronized side-by-side comparison (`/compare` across `2–4` profiles) | Mixing incompatible units (`%` vs `M`) or `operating in` vs `headquartered in` | Locked shared X-axis scale across synchronized rows | Unified multi-entity `<table>` with `CompatibilityGuardBanner` |
| **Pie / 3D Charts (Explicitly Rejected)** | *None* | Avoided universally across FutureWork 2032 for human perceptual inaccuracy | — | — |

---

## 2. Canonical Visualization Catalog (`15` Core Interactive Visuals)

| Viz ID | Canonical Route(s) | Dataset(s) | Primary Form | Required UX & Caveat Rules |
|---|---|---|---|---|
| `VIZ-HERO-WAFFLE` | `/`, `/overview` | `DS-GLOBAL-EMP` | `HeadlineWaterfall` + `Waffle` | `1.48B` formal denominator (`~48%` global) & China scaling (`VL-006`) |
| `VIZ-MACRO-BUBBLE` | `/overview`, `/trends` | `DS-MACRO` | `DivergingBarChart` + `CombinationMatrix` | Separate `% citing` vs `pp impact` vs `Fig 2.6` millions |
| `VIZ-JOBS-DUMBBELL` | `/jobs`, `/jobs/:id` | `DS-JOBS` | `OccupationBarbell` | Explicit `% Rate` vs `Absolute M` toggle; `null` for `128` non-Top-15 (`Fig 2.3`) |
| `VIZ-SKILLS-QUAD` | `/skills` | `DS-SKILLS` | `QuadrantScatter` | Median lines + `±2 pp` bubble uncertainty badge |
| `VIZ-SKILLS-HEATMAP` | `/skills`, `/skills/:id` | `DS-SKILLS` (`Figs 3.4, 3.8, 3.12`) | `SkillHeatmapMatrix` + `Archetypes` | Mandatory `~ Colour-estimated (±1–2 pp)` (`VL-003`) |
| `VIZ-WORKERS-100` | `/overview`, `/workforce`, `/stories` | `DS-TRAINING` (`Figs 3.15, 3.16`) | `Waffle100Grid` + `100% Stacked Bar` | Highlight `14/100` unreached & `54% >=6mo` ROI lag |
| `VIZ-TRANS-PATHWAYS` | `/transitions` | `DS-TRANSITIONS` | `100% Stacked` + `Slopegraph` + `Diverging` | `VL-008` O*NET exclusion (`5` skills) & `VL-004` anonymous dots |
| `VIZ-AI-DEPTH-STRIP` | `/ai` | `DS-AI` (`Table 5.1–5.2`, `Fig 5.11–5.12`) | `1D Strip Scatter (2.0–4.0)` + `Stacked` | `33` named + `45` anonymous dots (`VL-004`), `VL-007` LLM coding note |
| `VIZ-PARTNER-CARDS` | `/trends`, `/skills`, `/ai`, `/transitions`, `/workforce` | `DS-PARTNERS` (`8` boxes) | Isolated Small Multiples | Mandatory `PartnerIsolationBanner` (`VL-009`) |
| `VIZ-GEO-MAP` | `/economies` | `DS-GEO-META`, `DS-PROFILE-REGISTRY` | `WorldChoroplethMap` + Directory | Hatched unavailable countries (`VL-010`), ISO codes separate from survey values |
| `VIZ-PROFILE-MACRO` | All `:detail` profile routes | `macrotrends_25` | `GlobalBenchmarkBullet` + Diverging Pill | `~ geometry_estimated (±0.5 pp)` bars vs `explicitly_published` Net dif; denominator tag |
| `VIZ-PROFILE-ROLES` | All `:detail` profile routes | `keyRoles` (`1..6`) | `OccupationBarbell` (zero-centered) | Dynamic axis bounds; handle `<6` (`VL-017`) & missing Aviation Global ◆ (`VL-018`) |
| `VIZ-PROFILE-SKILLS-STRATS` | All `:detail` profile routes | `coreSkillsToday`, `skillsOnTheRise`, `talentManagement`, `policies`, `strategies` | Ranked Horizontal Bars (`Top 5/3`) + ◆ | Explicit `"Outside Top 5/3 = unreported, not 0%"` notice |
| `VIZ-PROFILE-WORKFORCE-100` | Profile routes + `/compare` | `workforceUpskillingOutlook`, `workforceProductivity` | `Waffle100Grid` + `7-Bucket 100% Bar` | Preserve `0.0%` buckets (`VL-020`) & `±1 pp` integer rounding |
| `VIZ-COMPARE-CENTRE` | `/compare` | `DS-COMPATIBILITY` + profile JSONs | Synchronized Small Multiples | Enforce `VL-019` region isolation & `VL-002` headcount block |

---

## 3. Stage 5 Implemented Lightweight Visualizations (`EditorialVisuals.tsx` & `Waffle100Chart.tsx`)

To protect Homepage & Overview initial bundle budgets without sacrificing visual clarity, Stage 5 renders theme-aware SVG/CSS visualizations inside `ChartFrame` (providing semantic `[Data Table]` parity, `PrecisionBadge`, and `SourceCitation`), deferring the lazy `vendor-echarts` runtime (`366 KB` gz) to Stage 6–8 dense explorers:

1. **`HeadlineWaterfallSvg` (`src/components/charts/EditorialVisuals.tsx`):** SVG arithmetic bridge showing **Jobs Created (`+217M`)**, **Jobs Displaced (`−128M`)**, and **Net Change (`+89M`)**, plus toggleable **Gross Churn (`345M` across `1,480M` formal baseline)** mode (`/` & `/overview`, plus interactive live recomputation in `/overview#simulator`).
2. **`OccupationBarbellList` (`src/components/charts/EditorialVisuals.tsx`):** Zero-centered diverging dual-barbell CSS/SVG comparison strictly separating `% Rate (Fig 2.2)` from `Absolute Millions (Fig 2.3 Top 15)` (`/` & `/overview`), accompanied by `▲ +` / `▼ −` shape cues and `~ Est. (±0.5 pp vector calibration)` badges.
3. **`SkillCore40Strip` (`src/components/charts/EditorialVisuals.tsx`):** Accessible `40% Shifting / 60% Stable Core` proportion strip (`Fig 3.1`, `/`).
4. **`Waffle100Chart` (`src/components/charts/primitives/Waffle100Chart.tsx`):** Interactive `10×10` grid (`Fig 3.15`: `36` unchanged / `31` upskilled / `19` reskilled / `14` unreached) with keyboard cohort buttons and screen-reader announcements (`/` & `/overview`).

---

## 4. Stage 6 Implemented Explorer Visualizations (`Skills`, `Jobs`, `Trends`)

1. **`SkillQuadrantScatterSvg` (`src/components/charts/SkillVisuals.tsx`, `/skills`):** Implements `VIZ-SKILLS-QUAD` (`Fig 3.13`, p. 53) using `d3-scale` (`scaleLinear`, `scaleSqrt`) and median crosshair lines across all `34` canonical skills with keyboard-selectable `<circle role="button">` bubbles inside `<svg role="group">` and explicit `±2 pp` bubble-size calibration notes.
2. **`SkillHeatmapMatrix` (`src/components/charts/SkillVisuals.tsx`, `/skills`):** Implements `VIZ-SKILLS-HEATMAP` (`Figs 3.4, 3.8, 3.12`) across all `2,856` colour-interpolated cells (`34×28`) with arrow-key roving `tabIndex`, contrast-bounded (`<= 40%` tint saturation) diverging/sequential fills, matching colour legends, **Focused Explorer** (`1 Industry → All Skills` / `1 Skill → 28 Industries` on desktop & mobile), **All 952 Cells (Table)** (`28`/page paginated full-cell semantic `<table>`), and dynamic `Fig 3.4/3.8/3.12` `EvidenceDrawer` provenance (`VL-003`). Summary table explicitly labels **Derived 28-Ind Mean**.
3. **`JobsPage` Interactive Diverging Barbell & Focused Comparison (`src/routes/JobsPage.tsx`, `/jobs`):** Expands `VIZ-JOBS-DUMBBELL` across all `158` canonical `%` roles (`Fig 2.2`, `±0.5 pp`) vs. `30` Top-15 net shift `M` roles (`Fig 2.3`, `±0.2M`) with Top 5/10/20/50/All result controls, single-sided `"—"` Figure 2.3 missing opposite-component labels in `OccupationBarbellList`, up-to-3 role comparison persisting across filters/pages, and `VL-018` Aviation crew isolation.
4. **`TrendsPage` Multi-Metric Ranking & `Fig 1.4` Combinations (`src/routes/TrendsPage.tsx`, `/trends`):** Implements `25`-trend searchable bar explorer (`Top 10` / `All 25` toggle) toggling **Employer Share (%)** (`Fig 1.1`), **Expected Impact (pp)** (`Fig 1.2` `derived`), and **Attributed Jobs (M)** (`Fig 2.6 p. 30` `geometry_estimated`) alongside overlapping multi-family bars (`Fig 1.4`) and isolated `NVIDIA Box 1.1` (`VL-009`).

---

## 5. Stage 7A Geographic & Part II Profile Visualizations (`/economies`, `/regions`, `:detail`)

1. **`WorldChoroplethMap` (`src/components/charts/WorldChoroplethMap.tsx`, `/economies`):** Pre-projected Natural Earth `1:110m` vector SVG (`data/metadata/worldMap110m.json`, `geoNaturalEarth1`, Antarctica excluded) with `52` covered country polygons + `3` exact projected pins (`Bahrain`, `Hong Kong SAR, China`, `Singapore`), theme-matched 5-bin sequential palettes, diagonal hatched `VL-010` pattern for ~140+ excluded nations, interactive inspector card, `"Check uncovered countries"` search drawer, and full `55`-row semantic `Data Table` toggle inside `ChartFrame`.
2. **`ProfileDossierView` Chart Suite (`src/components/profiles/ProfileDossierSections.tsx`, `/economies/:id`, `/regions/:id`):** Theme-aware SVG Bullet+Diamond charts (`25` Macrotrends, Top-5 Core & Rising Skills), diverging Creation/Displacement Key Roles chart (`VL-018` graceful `null` globals), interactive `10×10` `100`-Worker Upskilling Grid, and `7`-bucket AI Productivity comparison chart (`VL-020` `0.0%` preservation).
3. **Regional Comparison Matrix (`src/routes/RegionsPage.tsx`, `/regions`):** Horizontal indicator comparison across all `9` HQ-weighted WEF global regions against Global dashed reference lines with `Data Table` parity and dataset-level aggregate provenance (`pp. 229–246`).
4. **Peer Visual Comparison (`src/components/profiles/GeoComparisonPanel.tsx`, `/economies` & `/regions`):** Toggleable `0–100%` horizontal bar chart vs. full `7`-indicator matrix with vertical Global benchmark markers, semantic caution/growth bar tones, and multi-profile source citations.
5. **World Choropleth Binning (`src/components/charts/WorldChoroplethMap.tsx`):** `computeMapBins` & `getMapBinIndex` enforce strictly non-overlapping integer/decimal legend intervals (`10–15%`, `16–21%`, etc.) and dynamic aggregate (`pp. 119–228`) vs. single-economy provenance switching.

---

## 6. Stage 8A AI & Automation Visualizations (`/ai`, `src/features/ai/*`)

1. **Deployment Spectrum & Expected 2032 Allocations (`AiJobsAndWorkplaceCharts.tsx`, `AiScenarioAndConcepts.tsx`):** Combines an interactive `Table 5.2` 5-level spectrum inspector with `Fig 5.11` (`p. 96`) expected 2032 role-share bars (`99%` integer rounding kept un-normalized with opaque `--bg-surface` pills) plus non-additive `Table 5.1` (`p. 93`) horizontal pillar charts.
2. **Non-Additive Technology Macrotrend Diverging Balance (`Fig 2.6`, `p. 29`, `AiJobsAndWorkplaceCharts.tsx`):** Dual-sided horizontal bars plotted on `DivergingScaleAxis` (`-20M..+20M`, `±0.2M` geometry bars formatted to `0.1M` half-up matching printed `Net +0.4M`) paired with separate non-trend-attributed context (`+67M / -48M`) and full technical 2-decimal geometry inside `EvidenceDrawer`.
3. **3-Swimlane 1D AI Deployment Depth Strip & 158-Role Directory (`Fig 5.12`, `p. 97`, `AiJobsAndWorkplaceCharts.tsx`):** Bounded `2.0–4.0` strip plot separated across `Growing net (22)`, `Stable net (0)` (explanatory empty-tier notice), and `Declining net (11)` swimlanes with deterministic y-staggering, omitting `45` anonymous plot dots (`VL-004`) and flagging `125` unindexed canonical occupations clearly.
4. **Industry/Geography Rankers, Strategies (`Fig 5.13`), Risks (`Fig 5.14`), Productivity Comparison (`Fig 5.10` vs `Box 5.3`), & AI Skills (`AiSectorGeoStrategiesSection.tsx`):** Lazily ranks `28` sectors (`VL-002`) and isolated `55` operating-in economies vs `9` HQ regions (`VL-019`) with `<1 pp` uncertainty tie notes; displays tied `=6.` strategy ranks + pillar color legend (`Fig 5.13`); compares separate `WEF employer-reported roles` vs `ADP surveyed employees` distributions (`VL-009`); and switches `DS-SKILLS` axes dynamically between `0–100 pp` (`Fig 3.6`) and `0–100%` (`Figs 3.3, 3.10`) with signed scale fallback (`computeSkillAxisScale`) and `Published` precision.
