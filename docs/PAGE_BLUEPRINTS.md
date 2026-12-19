# Page Blueprints (26 Application Modules) — FutureWork 2032

> **Stage:** Stage 3C Deliverable  
> **Companion Specs:** [`HOMEPAGE_BLUEPRINT.md`](file:///f:/Future%20of%20Work%202032/docs/HOMEPAGE_BLUEPRINT.md), [`ROUTE_REGISTRY.md`](file:///f:/Future%20of%20Work%202032/docs/ROUTE_REGISTRY.md), [`VISUALIZATION_CATALOG.md`](file:///f:/Future%20of%20Work%202032/docs/VISUALIZATION_CATALOG.md)

---

## Universal Module Baseline (Inherited Across All 26 Modules)

Every page inherits these standardized **Baseline Contracts** unless explicitly overridden in its module blueprint below:
* **Explanation Level Behavior:** Respects global header level (`ELI5` / `Simplified [default]` / `Detailed`) for all prose, chart captions, and glossary triggers without ever mutating numerical chart data or suppressing caveats.
* **Source-Reference & Precision UX:** Every chart renders inside `ChartFrame` with `PrecisionBadge`, unit/period tags, `[Chart | Data Table]` switch, and expandable `EvidenceDrawer` linking to PDF pages + `/sources#VL-*`.
* **Responsive Breakpoints (`320px–1920px`):** Desktop `>=1024px` (`12-col`, side-by-side panels/charts); Tablet `768–1023px` (`8-col`, collapsible filter bar); Mobile `320–767px` (`4-col`, single-column chart stack, horizontal-scroll tables with sticky first column, `>=44px` controls).
* **Loading / Empty / Error Contract:** Fixed-height skeleton placeholders matching chart dimensions (`CLS <= 0.1`), helpful reset CTAs on zero-filter matches, and `DataErrorBoundary` with `datasetId` + retry on dynamic fetch failures.
* **Accessibility & Performance:** Route-level `React.lazy()` code splitting, semantic `h1–h4` hierarchy, `:focus-visible` outlines, keyboard controls, and `sr-only` chart summaries.

---

## Module Blueprints (`M-01` to `M-26`)

### `M-01` — Discover Hub (`/discover`)
1. **User Intention:** Choose a plain-language guided track without drowning in technical filters.
2. **Information Hierarchy:** Welcome prompt → 4 Curated Learning Tracks (*Total Jobs*, *AI & Humans*, *Your Skills*, *Careers & Regions*) → Interactive Sandbox previews (`100 Workers`, `Task vs Job`) → Recommended Story & Explorer next steps.
3. **Layout & Visuals:** Editorial single-column `max-w-[960px]` track selector alternating with split sandbox embeds (`Waffle100Grid`, `HeadlineWaterfall`).
4. **Datasets & Criteria:** `DS-EDU-CONCEPTS` (`8` concepts), `DS-GLOBAL-EMP`, `DS-GLOSSARY`. Done when an ELI5/Simplified visitor navigates cleanly to any core story or explorer in <=2 clicks.

### `M-02` — Global Employment Overview (`/overview`)
1. **User Intention:** Inspect the exact arithmetic, drivers, and macro limitations behind `217M / 128M / +89M`.
2. **Information Hierarchy:** Headline Churn KPIs → Interactive `1,480M` Formal-Base Waterfall & Waffle (`VIZ-HERO-WAFFLE`) → Macrotrend Job Contribution (`Fig 2.6`, `VIZ-MACRO-BUBBLE`) → ILO Macro Context (`youth unemployment`, `informal base`, `GDP/inflation`) → Scope & China-Multiplier Caveats (`VL-006`).
3. **Layout & Visuals:** Asymmetric macro narrative (`66ch`) + wide analytical charts (`1280px`); distinct callout distinguishing *WEF Employer Expectations* from *ILO Observed Context*.
4. **Controls & Datasets:** `MetricMode [Gross Churn | Net Change]`, `MacrotrendSort`. Uses `DS-GLOBAL-EMP`, `DS-MACRO`, `DS-TRAINING` (`Fig 3.15`). Done when users reconcile `+89M = 217M − 128M` and see `1.48B` (~`48%` formal) context clearly.

### `M-03` — Forces of Change (`/trends` & `/trends/:trendId`)
1. **User Intention:** Explore all `25` macrotrends across `5` families, business impact balances, combinations, and demographic splits.
2. **Information Hierarchy:** Family Filter Strip (`Tech`, `Geopolitics`, `Demographics`, `Macroeconomics`, `Climate`) → Diverging Positive/Negative Impact Chart (`VIZ-MACRO-BUBBLE`) → `21` Trend Combinations Matrix (`Fig 1.4`) → High/Low Income Demographic Splits → Isolated `NVIDIA Box 1.1` Partner Card → `:trendId` detail view (`25` dedicated routes).
3. **Layout & Controls:** Sticky top family pills + sortable horizontal diverging bars; clicking any trend opens `/trends/:trendId` with job churn contribution and Part II regional variation.
4. **Datasets & Guardrails:** `DS-MACRO`, `DS-PARTNERS` (`NVIDIA`, isolated per `VL-009`), `DS-ENTITY-LINKS`. Done when all `25` trends filter, sort, and inspect cleanly.

### `M-04` — Jobs Explorer (`/jobs`)
1. **User Intention:** Search, filter, and compare all `158` Part I occupations without confusing `%` growth with total millions.
2. **Information Hierarchy:** Prominent **% Rate vs Absolute Millions Warning Banner** → Sticky Filter Bar (`Search`, `Outlook: Growing/Declining`, `Top-15 Fastest`, `Has Millions Fig 2.3`, `Job Family`) → `OccupationBarbell` (`VIZ-JOBS-DUMBBELL`) → Full Sortable Table View.
3. **Layout & Controls:** `1360px` explorer shell; URL-synced `?q=&outlook=&metric=&sort=`. Rows with `null` absolute millions display `"Not in Fig 2.3 Top 15 (Reported as % only)"` rather than `0`.
4. **Datasets & Guardrails:** `DS-JOBS` (`158` roles, `geometry_estimated` badges `<=0.2 pp`). Search hit for `"pilot"` or `"flight attendant"` surfaces `VL-018` note linking to `/industries/aviation`.

### `M-05` — Occupation Detail (`/jobs/:occupationId`)
1. **User Intention:** Inspect one role's growth/displacement dynamics, transition options, AI depth, and country/industry appearances.
2. **Information Hierarchy:** Role Header (Family badge, Outlook pill, `Net %`, `Creation %`, `Displacement %`, `Abs Net M` if Top-15) → Creation-vs-Displacement Dumbbell vs Macro Benchmark → Chapter 4 Transition Feasibility (if among `27` roles, else explicit scope notice) → Chapter 5 AI Depth (`33` labeled roles or family context) → Part II Key Role Appearances (`DS-ENTITY-LINKS`).
3. **Layout & Datasets:** `2-col` hero KPI strip + clean hairline detail sections; uses `DS-JOBS`, `DS-TRANSITIONS`, `DS-AI`, `DS-ENTITY-LINKS`.

### `M-06` — Skills Explorer (`/skills`)
1. **User Intention:** Discover core 2027 skills, rising/declining trajectories, hiring scarcity, and industry heatmaps.
2. **Information Hierarchy:** Category Filter (`5` New Economy Groups) → Primary `4-Quadrant 2032 Portfolio` (`Fig 3.13`, `VIZ-SKILLS-QUAD`) → `Skill Evolution Diverging Bar` (`Fig 3.6`) & `Hard-to-Hire` toggle (`Fig 3.10a vs 3.10b`) → Zoomable `34×28 Industry Heatmap` (`Figs 3.4, 3.8, 3.12`, `VIZ-SKILLS-HEATMAP`) → `9-Region Matrix` & `28 Archetypes` (`Fig 3.9`) → Isolated `Coursera / BetterUp / Indeed` Partner Spotlights (`VL-009`).
3. **Guardrails:** Heatmaps carry persistent `"~ Colour-interpolated estimate (±1–2 pp)"` banner (`VL-003`) + keyboard-sortable numeric table fallback.

### `M-07` — Skill Detail (`/skills/:skillId`)
1. **User Intention:** Grasp one skill's plain meaning, real-world workplace example, global/regional trend, and sector demand.
2. **Information Hierarchy:** Level-Adaptive Skill Definition & Workplace Example → 4 KPI Metrics (`Core 2027 %`, `Net Increase pp`, `Hard-to-Hire %`, `2032 Quadrant`) → `28`-Industry Heatmap Slice (`Core / Rising / Scarcity` toggle with `~ ±1–2 pp` badge) → `9`-Region Comparison Bars → Co-Selected Skills (`Fig 3.5`) & Top-5 Part II Profiles (`DS-ENTITY-LINKS`).
3. **Datasets:** `DS-SKILLS`, `DS-GLOSSARY`, `DS-ENTITY-LINKS`.

### `M-08` — AI & Automation Explorer (`/ai`)
1. **User Intention:** Understand AI adoption depth, human-vs-agent models, risks, and workflow restructuring.
2. **Information Hierarchy:** Headline AI Framing (`60%`, `82%`, `79%`) → Interactive **Task vs. Job Workflow Simulator** (prominently badged `Educational Simulation — Not Empirical WEF Prediction`) → Operational Deployment Modes (`Table 5.2` & `Fig 5.11`) → `15`-Family AI Depth Strip (`Fig 5.12`, rendering `33` named + `45` anonymous dots per `VL-004`) → Emerging AI Tasks (`Table 5.1` with `VL-007` LLM translation note) → Governance & Risks (`Fig 5.14–5.15`) + Isolated `ADP` & `NVIDIA` Boxes.
3. **Guardrails:** Explicit anti-sensationalism copy clarifying augmentation vs replacement.

### `M-09` — Career Transitions Explorer (`/transitions`)
1. **User Intention:** Evaluate realistic role-to-role move pathways and required bridging/unlocking skills across frontline retail, clerical, assembly, logistics, care, and analytical work.
2. **Information Hierarchy:** `VL-008` O*NET Exclusion Notice (`29` skills / `119` roles modeled; `5` AI/green skills excluded) → Transition Tier Explorer across `27` Declining Roles (`Fig 4.7`: `Clear` / `Stretch` / `Limited`) → `2027 → 2032` Convergence Slopegraph (`Fig 4.9`) → Bridging vs Unlocking Skills (`Fig 4.8`) → Skill Gap Drivers (`Fig 4.10`) → Isolated `LinkedIn` Cross-Industry Flow Card (`Box 4.1`) → CTA to `/career-navigator`.
3. **Guardrails:** Anonymous scatter distributions (`Figs 4.2, 4.4, 4.5`) explicitly stay unlabelled per `VL-004`; showcase diverse non-tech adjacent moves alongside analytical roles cleanly.

### `M-10` — Economy Explorer (`/economies`)
1. **User Intention:** Browse all `55` covered economies via map or accessible directory without guessing uncovered nations.
2. **Information Hierarchy:** View Toggle (`World Choropleth Map` | `Accessible Directory Table`) + Region Filter + Metric Selector (`Labour Churn`, `Top Tech Trend`, `AI Literacy Rise`, `Upskilling Need`) → Interactive SVG Natural Earth Map (`VIZ-GEO-MAP`) with diagonal-hatched unavailable slate (`~140+` uncovered nations) → Searchable `55`-Economy Directory + Uncovered Country Lookup Drawer (`VL-010`).
3. **Datasets:** `DS-GEO-META`, `DS-PROFILE-REGISTRY`, `DS-BENCHMARKS`, slim pre-indexed summary metrics.

### `M-11` — Economy Profile (`/economies/:economyId`)
1. **User Intention:** Explore a single economy's complete 2-page dossier benchmarked cleanly against Global Diamonds.
2. **Information Hierarchy:** `ProfileDossierHeader` (Country name, Region link, `Operating in economy >=100 local staff` denominator, PDF pages, verification badge, `Compare` CTA) → Synthesized `NotableTrendsSummary` (original prose summarizing verified numbers, honoring `VL-001`) → 6 Dossier Sections (`25 Macrotrends Bullet vs Global Diamond`, `Key Roles Barbell`, `Top-5 Core & Rising Skills`, `100-Worker Upskilling Grid`, `Workforce Constraints & Management/Policy Top-5`, `AI Productivity 7-Bucket vs Global`) → Connected Entities (`Region`, `Compare`, `Story`).
3. **Guardrails:** Top-5 truncation notice (`non-Top-5 items unreported, not 0%`); `<6` Key Roles exception disclosure (`VL-017`).

### `M-12` & `M-13` — Region Explorer (`/regions`) & Region Profiles (`/regions/:regionId`)
1. **User Intention:** Inspect all `9` regional profiles while preserving headquarters-based methodology isolation (`VL-019`).
2. **Information Hierarchy:** Explicit Denominator Notice (`Headquartered in region`, distinct from Economy `operating in` pools—never average country scores!) → Region Summary Matrix → Individual `9` Region Dossiers reusing `VIZ-PROFILE-*` charts + links to associated Economies (`profile-registry`).

### `M-14` & `M-15` — Industry Explorer (`/industries`) & Industry Profiles (`/industries/:industryId`)
1. **User Intention:** Explore all `28` industries across employment outlook, archetypes (`Fig 3.9`), training ROI (`Fig 3.18`), and 2-page sector dossiers.
2. **Information Hierarchy:** `VL-002` Sector Headcount Notice → Cluster Filter (`Table A1`) + Archetype Matrix (`Fig 3.9`) + `100-Worker` by Industry (`Fig 3.16`) + Training ROI Scatter (`Fig 3.18`) → Sector Directory → Individual `28` Industry Dossiers (Aviation profile displays `VL-018` crew role note & missing global diamond indicator).

### `M-16` & `M-17` — Industry Cluster Explorer (`/clusters`) & Cluster Profiles (`/clusters/:clusterId`)
1. **User Intention:** Understand WEF's `17` industry ecosystem clusters (`Table A1`, `p. 109`) and member sectors.
2. **Information Hierarchy:** Cluster Taxonomy Matrix (`Table A1` constituent industry badges, noting clusters are non-aggregated survey strata rather than simple sums) → `17` Cluster Directory → Individual `17` Cluster Dossiers.

### `M-18` — Workforce Strategies (`/workforce`)
1. **User Intention:** Examine how employers plan hiring, internal mobility, training ROI, constraints, and policy preferences.
2. **Information Hierarchy:** `100-Worker` Workforce Strategy Allocation (`Fig 3.15`) & ROI Lag (`54% >= 6 months`, `Fig 3.17`) → Workforce Size & Location Drivers (`Figs 5.1, 5.4`) → Human Capital Constraints (`Fig 5.2`) & Strategies (`Fig 5.3`) → Management Practices (`Fig 5.6`), Talent Pools (`Fig 5.7`), Assessment (`Fig 5.8`), Public Policies (`Fig 5.9`) → Isolated `Workhuman`, `ADP`, `Handshake` Partner Cards.

### `M-19` — Comparison Centre (`/compare`)
1. **User Intention:** Compare up to `4` entities side-by-side (`Economies`, `Regions`, `Industries`, `Clusters`, `Occupations`, `Skills`) safely.
2. **Architecture:** Governed strictly by `DS-COMPATIBILITY` (`6` allowed modes, `5` blocked pairings) — full UX specification in [`COMPARISON_UX.md`](file:///f:/Future%20of%20Work%202032/docs/COMPARISON_UX.md).

### `M-20` — Career Navigator (`/career-navigator`)
1. **User Intention:** Generate private, local-only career learning exploration tailored solely to optional visitor inputs without fake suitability scores or owner-specific prefilled defaults.
2. **Architecture:** Unselected neutral starter flow & full deterministic 4-zone design in [`CAREER_NAVIGATOR_DESIGN.md`](file:///f:/Future%20of%20Work%202032/docs/CAREER_NAVIGATOR_DESIGN.md).

### `M-21` — Interactive Stories (`/stories` & `/stories/:storyId`)
1. **User Intention:** Experience guided scroll-driven explanations spanning frontline, care, retail, manufacturing, agriculture, trades, technology, and global regional perspectives in 3–5 minutes.
2. **Architecture:** `14` balanced storyboards detailed in [`STORYTELLING_ARCHITECTURE.md`](file:///f:/Future%20of%20Work%202032/docs/STORYTELLING_ARCHITECTURE.md) & [`STORYBOARDS.md`](file:///f:/Future%20of%20Work%202032/docs/STORYBOARDS.md).

### `M-22` — Report Library (`/report`, `/report/:chapterId`, `/report/:chapterId/:sectionId`)
1. **User Intention:** Navigate the entire `345`-page PDF hierarchy cleanly via original educational summaries, interactive charts, and reading progress.
2. **Information Hierarchy:** Left Chapter Tree (`10` Divisions + `109` Profiles index) + Reading Progress Bar (`localStorage`) + Main Section Canvas (original synthesis honoring `VL-001`, linked `ChartFrame` artifacts, PDF page tags, bookmark toggle) + Subsection Figure/Table Checklist (`71` Part I items).

### `M-23` — Glossary (`/glossary`)
1. **User Intention:** Look up plain-language and technical definitions for domain terms across the report.
2. **Information Hierarchy:** Search + Alphabetical `A–Z` Bar + Category Filter → Expandable Terms showing **ELI5 / Simplified / Detailed** tabs, practical examples, `"Appears in"` deep links, and PDF page citations (`48+` core terms).

### `M-24` — Methodology (`/methodology`)
1. **User Intention:** Audit WEF survey methodology, sample sizes, formal-employment scaling (`1.48B`), O*NET modeling, and `100` Endnotes.
2. **Information Hierarchy:** 5-Part Survey Overview (`1,568` firms, `>=500` staff, May–Sep 2026) → Annex Equations (`pp. 107–113`, KaTeX rendered) → Data Exclusions & Sample Thresholds (`>=20`) → Searchable Endnotes (`1–100`).

### `M-25` — Sources & Verification Ledger (`/sources`)
1. **User Intention:** Verify PDF checksum authenticity, extraction methods (`Tier 1–4`), precision breakdown (`29,265` datapoints), and all `21` Verification Ledger entries.
2. **Information Hierarchy:** PDF Fingerprint (`cc11124e...`, `345` pp.) & Consolidated Audit KPIs (`10,280` published / `16,080` geometry / `2,856` colour / `19` corroborated / `25` derived / `5` unavailable) → Interactive Filterable Verification Ledger (`VL-001`–`VL-021` segmented strictly by `Source Authenticity`, `Licensing`, `Extraction Accuracy`, `Methodological Limitation`).

### `M-26` — About (`/about`), Search (`/search`), & Bookmarks (`/bookmarks`)
* **`/about`:** Platform educational purpose, non-WEF independence statement, `VL-001` permission gating disclosure, accessibility/privacy notes (zero tracking/telemetry).
* **`/search`:** Dedicated multi-facet `Fuse.js` search page complementary to `⌘K` palette (see [`SEARCH_ARCHITECTURE.md`](file:///f:/Future%20of%20Work%202032/docs/SEARCH_ARCHITECTURE.md)).
* **`/bookmarks`:** Manage locally saved charts, stories, profiles, occupations, skills, and Report Library chapter progress (`Export JSON` / `Clear Local Data`).
