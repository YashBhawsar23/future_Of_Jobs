# Component Catalog — FutureWork 2032

> **Stage:** Stage 3B Deliverable  
> **Machine-Readable Inventory:** [`data/design/components.json`](file:///f:/Future%20of%20Work%202032/data/design/components.json)

---

## 1. Component Architecture Overview

Components are cleanly divided into **5 domain layers** without CSS duplication or bloated visual cards:

1. **Foundation (`C-FND-*`):** Typographic primitives (`EditorialHeading`, `TabularStat`, `MetricDelta`), surface containers, `Button`, `SegmentedControl`, `FilterChip`, `PrecisionBadge`, `MissingValueState`, `SkeletonBlock`, `ErrorFallback`.
2. **Navigation & Chrome (`C-NAV-*`):** `SiteHeader` (5-item desktop bar), `ExploreMegaMenu` (3-column grouped drawer), `MobileNavDrawer`, `BreadcrumbTrail`, `SiteFooter` (4-col + independent notice), `SearchModal` (`⌘K` Fuse.js), `BookmarkButton`.
3. **Data & Visualization (`C-VIZ-*`):** `ChartFrame` (universal wrapper), `ChartDataTable` (accessible `<table>` toggle), `EvidenceDrawer` (provenance/ledger inspector), `HeadlineWaterfall`, `Waffle100Grid`, `DivergingBarChart`, `OccupationBarbell`, `QuadrantScatter`, `SkillHeatmapMatrix`, `WorldChoroplethMap`, `SankeyTransitionFlow`, `GlobalBenchmarkBullet`, `PartnerIsolationBanner`, `CompatibilityGuardBanner`.
4. **Educational & Storytelling (`C-EDU-*`):** `ExplanationLevelSwitcher` (global + local block override), `AdaptiveProse` (renders `level1Eli5 / level2Simplified / level3Detailed`), `GlossaryTerm` (inline popover trigger), `ScrollytellingStage`, `InteractiveQuizCard`, `AITaskSimulator` (explicitly badged educational demo), `NavigatorWizard` (local 4-zone results).
5. **Profile & Library (`C-PRF-*`):** `ProfileDossierHeader`, `NotableTrendsSummary`, `KeyRolesSection`, `TopSkillsRankedList`, `Upskilling100Grid`, `AIProductivity7Bar`, `ConnectedEntitiesBand`, `ReportChapterNav`, `VerificationLedgerTable`.

---

## 2. Core Component Contracts (Key Examples)

| ID | Component | Key Variants / Modes | Required States | Key Accessibility Spec |
|---|---|---|---|---|
| `C-VIZ-FRAME` | `ChartFrame` | `editorial` (story width), `explorer` (full width), `compact` (profile 2-col) | `ready`, `loading-skeleton`, `empty-filter`, `error`, `table-view` | Includes `aria-label` summary, `sr-only` numeric takeaway, `[Chart \| Data Table]` segmented tab, and keyboard-focusable Evidence toggle. |
| `C-FND-PREC` | `PrecisionBadge` | `explicit`, `corroborated`, `geometry` (`~ ±0.5 pp`), `colour` (`~ ±1–2 pp`), `derived`, `mixed` (`Mixed: Pub. & ~Est.`), `unavailable` | `compact-pill`, `expanded-tooltip` | Distinct color + symbol (`~`, lock/check, mixed) + hover/focus/touch-tap tooltip (`Disclosure.tsx`); hides raw `VL-*` codes in `Easy`/`Standard` inside `MissingValueBlock`; meets `>= 4.5:1` AA. |
| `C-VIZ-SCALE` | `HorizontalScaleTrack` (`PercentageBarTrack`, `PercentageAxisTicks`, `DivergingScaleAxis`) | `0-100-pct` \| `0-100-pp` \| `diverging-dynamic` | `light`, `dark`, `global-marker` | Aligns scale ticks (`unitSuffix` `%` or ` pp`), filled tracks, and Global markers inside one shared coordinate system. |
| `C-VIZ-MAP` | `WorldChoroplethMap` | `metricSelect` (`churn`, `aiTrend`, `training`), `mapView` vs `directoryTable` | `covered-hover`, `covered-selected`, `unprofiled-vl010` | Unprofiled territories carry diagonal pattern + neutral slate (`#E4E8EF`/`#182132`); full keyboard directory + `5` non-overlapping `computeMapBins` bins sit alongside SVG. |
| `C-VIZ-EVIDENCE` | `EvidenceDrawer` | `inline-panel`, `slide-over-sheet` | `collapsed`, `expanded`, `calc-trace`, `copy-confirmed` | Prioritizes human-readable metric headings (`formatHumanMetricName`), optional derived `metricSummary.calculationTrace`, distinct `Survey Population` vs `Metric Denominator / Base`, and collapsible `<details>` technical provenance while keeping `Escape` dismissal. |
| `C-EDU-LEVEL` | `ExplanationLevelSwitcher` | `header-pill`, `mobile-sticky-bar`, `block-override` | `eli5` (`Easy`), `simplified` (`Standard` default), `detailed`, `fallback-notice` | `role="radiogroup"` with arrow-key switching and permanent mobile `<768px` access in `SiteHeader.tsx`; updates prose and operators without mutating data. |
| `C-VIZ-COMPAT` | `CompatibilityGuardBanner` | `warning-blocked`, `truncation-info`, `partner-isolation` | `visible` | `role="status"` or `role="alert"` explaining exact mismatch (`VL-002`, `VL-009`, `VL-019`) whenever incompatible metrics are queried. |
| `C-FND-DIR` | `ExplorerDirectoryControls` | `cards` (`9`/`12` per page) \| `compact` list \| `view-all` | `paginated`, `reset-on-filter`, `empty` | `aria-live="polite"` range indicator (`1–12 of 158`), `aria-current="page"` controls, reusable across Stage 6, Stage 7A, and Stage 7B directories. |
| `C-GEO-DOSSIER` | `ProfileDossierView` (`ProfileDossierSections.tsx`) | `economy` \| `region` (Stage 7B-ready for `industry`, `cluster`) | `loading`, `not-found`, `exception-banner` | Shared 2-page Part II dossier rendering `Key findings` cards, `6` Headline Benchmark cards (`pp` delta + bars), `25` Macrotrends vs Global Diamond, Key Roles diverging bars, Core/Rising Skills, `100`-Worker Grid, AI Productivity `7`-bucket distribution, and Practices/Policies/Strategies. *(Deferred for Stage 7B/UX pass: larger headline numerals, explicit chart scale ticks, demoted `VL-*` codes, and compact hero density.)* |
| `C-GEO-COMPARE` | `GeoComparisonPanel` | `economy` \| `region` (`0`..`3` peers) | `empty-0`, `single-1`, `active-2-3`, `bars`, `table` | Persistent `?compare=` comparison enforcing `checkComparisonCompatibility` (`VL-019`), `[Visual Comparison \| All 7 Metrics Table]`, `0–100%` SVG comparison bars, Global reference lines, multi-profile `SourceCitation`, and preset links. *(Deferred: larger SVG track height + explicit numeric scale ticks.)* |
| `C-GEO-LINKS` | `EntityGeoAppearancesBox` | `macrotrend` \| `occupation` \| `skill` (`isSkill`) | `collapsed-10`, `expanded-all` | Renders exact unique Part II profile counts plus clickable covered Economy (`<= 55`) and Region (`<= 9`) profile links without preloading individual JSONs. |
| `C-AI-EXP` | `AiExplorerPage` feature suite (`AiJobsAndWorkplaceCharts`, `AiScenarioAndConcepts`, `AiSectorGeoStrategiesSection`) | `chart` \| `table` \| `eli5/simplified/detailed` | `ready`, `filtered-empty`, `table-view`, `drawer-open` | Separates derived KPIs (`79%`, `71% vs 51%`) from published shares (`60%`, `82%`), aligns `DivergingScaleAxis` / `PercentageAxisTicks` (`%` vs ` pp`), separates `Fig 5.12` across `3` outlook swimlanes, labels `WEF employer-reported roles` vs `ADP surveyed employees` cleanly, binds dynamic `Fig 3.6`/`3.3`/`3.10` skill citations, and enforces qualitative non-forecast framing. |
