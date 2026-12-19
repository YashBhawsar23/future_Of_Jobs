# Component Implementation Guide — FutureWork 2032

> **Stage:** Stage 4 Deliverable  
> **Reference Spec:** [`COMPONENT_CATALOG.md`](file:///f:/Future%20of%20Work%202032/docs/COMPONENT_CATALOG.md) & [`components.json`](file:///f:/Future%20of%20Work%202032/data/design/components.json)

---

## 1. Implemented Component Modules (`src/components/`)

| Category | Module File | Implemented Exports | Accessibility & Theme Highlights |
|---|---|---|---|
| **Layout** | `layout/Container.tsx` | `Container` (`editorial \| story \| explorer \| wide`), `SectionBand`, `SplitStage`, `ResponsiveGrid` | Responsive margins (`320px–1920px`), `66ch` editorial line-width control, hairline dividers replacing heavy cards. |
| **App Shell** | `layout/AppShell.tsx` | `AppShell`, `RouteErrorBoundary` | `<MotionConfig reducedMotion="user">`, skip-link target `#main-content`, `<Suspense>` fallback, automatic route title/meta updates. |
| **Navigation** | `navigation/SiteHeader.tsx`, `BreadcrumbTrail.tsx`, `SiteFooter.tsx`, `SearchModal.tsx` | 5-item desktop header, 3-col `ExploreMegaMenu`, Portaled `MobileNavDrawer`, `BreadcrumbTrail`, `SiteFooter`, `SearchModal` (`⌘K` + lazy glossary `Fuse.js`) | `Search` button satisfies WCAG 2.5.3 `label-content-name-mismatch`; Portaled mobile drawer avoids `backdrop-blur-sm` containing-block clipping. |
| **UI Controls** | `ui/Button.tsx`, `ui/Controls.tsx`, `ui/Disclosure.tsx` | `Button`, `IconButton`, `Input`, `SearchInput`, `Select`, `Checkbox`, `SegmentedControl`, `Tabs`, `Slider`, `FilterChip`, `Tooltip`, `Dialog`, `Drawer`, `Accordion` | Arrow-key `radiogroup` on `SegmentedControl`; React Portal focus-trap & `Escape` return-focus on `Dialog` & `Drawer`. |
| **Feedback** | `feedback/FeedbackStates.tsx` | `LoadingSpinner`, `SkeletonBlock`, `EmptyState`, `ErrorFallback`, `StatusBanner` | `role="status"` / `role="alert"` semantics; fixed-height skeletons prevent `CLS`. |
| **Precision & Source** | `data/PrecisionBadge.tsx`, `data/SourceReference.tsx` | `PrecisionBadge`, `TabularStat`, `MissingValueBlock`, `SourceCitation`, `EvidenceDrawer` | Semantic color + text + icon badges (`~`, `✓`, `◆`); expandable `EvidenceDrawer` separating `automatically_validated` vs `visually_verified` + `/sources#VL-*` deep links. |
| **3-Level Education** | `education/ExplanationSystem.tsx` | `AdaptiveProse`, `GlossaryTerm` | Global preference (`ELI5 / Simplified / Detailed`) + local block override + graceful fallback + invariant methodological warnings across all levels. |
| **Visualization Infra** | `charts/ChartFrame.tsx`, `charts/ChartDataTable.tsx`, `charts/primitives/*` | `ChartFrame`, `ChartDataTable`, `EChartCanvas`, `HorizontalBarChart`, `DivergingBarChart`, `StackedBarChart`, `LineTrendChart`, `HeatmapGridChart`, `Waffle100Chart` | Modular lazy `echarts/core` Canvas engine + interactive SVG `Waffle100Chart`; sortable accessible `Data Table` toggle + `sr-only` chart summaries. |

---

## 2. Development Showcase & Integration Preview

Implemented cleanly in [`DevDesignShowcasePage.tsx`](file:///f:/Future%20of%20Work%202032/src/routes/DevDesignShowcasePage.tsx) at `/dev/design-system` (active only in `vite dev` or `VITE_ENABLE_SHOWCASE=true`). Demonstrates live Zod-validated loading of `global-employment.json`, `occupations.json` (`Fig 2.2` diverging slice), `training-and-roi.json` (`Fig 3.15` 100-worker grid + `Fig 3.1` + `Fig 3.17`), `skills.json` (`Fig 3.4` colour-estimated heatmap slice), `glossary.json`, `educational-concepts.json`, and single-profile on-demand loading of `economies/india.json`.

---

## 3. Stage 6 Explorer Visual & Bookmark Primitives

* **[`BookmarkButton.tsx`](file:///f:/Future%20of%20Work%202032/src/components/ui/BookmarkButton.tsx):** Persistent localStorage toggle across macrotrends (`trend`), occupations (`occupation`), and skills (`skill`) with `aria-pressed` feedback and optional `compact` icon mode.
* **[`ExplorerDirectoryControls.tsx`](file:///f:/Future%20of%20Work%202032/src/components/data/ExplorerDirectoryControls.tsx):** Exports `useDirectoryPagination`, `ExplorerDirectoryToolbar`, and `ExplorerDirectoryPagination` (`9`/page Trends, `12`/page Jobs & Skills, compact list toggle, `View all`, and synchronous filter reset — ready for Stage 7A `55` economies & `9` regions).
* **[`SkillVisuals.tsx`](file:///f:/Future of Work 2032/src/components/charts/SkillVisuals.tsx):** Houses `SkillQuadrantScatterSvg` (`Fig 3.13` 4-quadrant interactive D3 bubble explorer with `<svg role="group">` focusable `<circle role="button">` items and live detail card) and `SkillHeatmapMatrix` providing Full 34×28 Grid, Focused Explorer (`1 Industry → All Skills` or `1 Skill → 28 Industries` across desktop & mobile), and Paginated `All 952 Cells (Table)` (`28`/page with Skill/Industry filters & `PrecisionBadge`).
