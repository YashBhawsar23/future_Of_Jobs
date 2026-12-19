# Accessibility Architecture (WCAG 2.2 AA Spec) — FutureWork 2032

> **Stage:** Stage 3B Deliverable  
> **Scope:** Design-time accessibility requirements verified pre-release in Stage 12 via `axe-core`, keyboard-only walkthroughs, and screen-reader testing (NVDA / VoiceOver). Notice: Stage 3 establishes the contract; runtime compliance is verified post-implementation.

---

## 1. Non-Negotiable Accessibility Commitments

1. **Contrast Guarantees (Audited in `COLOR_SYSTEM.md`):**
   * All body text, badges, captions, and links satisfy `>= 4.5:1` (`#925B0A` Caution, `#076E4E` Growth, `#B6353A` Decline in Light mode; `#45D6A0`, `#F08080`, `#F0BE65`, `#8BAAFF` in Dark mode).
   * Large display headings (`>= 24px` or `19px bold`) and chart bars/UI borders satisfy `>= 3.0:1`.
2. **Every Visualization Has a Non-Visual & Tabular Equivalent:**
   * `ChartFrame` embeds a concise `aria-label` summary + hidden `sr-only` takeaway sentence + 1-click **"View Data Table"** toggle rendering clean semantic `<table>`, `<thead>`, `<th scope="col|row">`, and `tabular-nums` cells.
3. **Accessible Geographic Alternative (`/economies`):**
   * Screen-reader and keyboard users are never trapped inside SVG country polygons; a searchable, sortable **55-Economy Directory Table** (including an `"Uncovered Countries"` explanatory lookup) sits seamlessly beside the map toggle.
4. **Never Color-Only Semantics:**
   * Growth (`▲ +`), Decline (`▼ −`), Estimated (`~`), and Missing (`45° hatch + "Unavailable"`) use shape + typographic symbols + text labels across charts, badges, and tooltips.
5. **Keyboard Operability & Focus Management:**
   * Persistent `"Skip to main content"` link as first focusable DOM node.
   * High-contrast `:focus-visible` outline (`2px solid var(--focus-ring)` with `2px` offset) preserved everywhere.
   * Focus trapping + `Escape` return-focus inside `SearchModal` (`⌘K`), `MobileDrawer`, and `EvidenceDrawer`.
   * Keyboard step controls (`ArrowLeft`/`ArrowRight` or `Previous`/`Next`) on interactive charts, story scrollytelling steps, and heatmaps.
6. **Minimum Target Sizes & Text Reflow:**
   * Touch/click targets maintain `>= 44×44px` spacing on mobile (`>= 24×24px` minimum WCAG 2.2 `2.5.8` on dense desktop pills).
   * Zero horizontal scrolling at `320px` width or `200%` browser text zoom (wide matrices use labeled internal scroll containers with `tabIndex={0}` and arrow/swipe hints).
7. **Cognitive Accessibility:**
   * Default reading level is **Simplified (Level 2)** with 1-click **ELI5 (Level 1)** fallback; interactive sandboxes visibly label simulations vs empirical findings to avoid anxiety or misconception.

---

## 2. Stage 4 Automated & Manual Verification Outcomes

* **Automated `axe-core` WCAG 2.2 AA Scans (Playwright):**
  * Scanned `/` (Light & Dark), `/about`, and `/dev/design-system` (`1440px` Light & Dark with real ECharts/Waffle charts) — **0 violations** after resolving one WCAG 2.5.3 `label-content-name-mismatch` alert on the header Search button.
* **Manual & Playwright Keyboard Verification:**
  * Verified `"Skip to main content"` first-Tab focus, `Explore` mega-menu `Escape` closure with focus return, `Dialog` / `Drawer` focus trapping & `Escape` dismissal, and arrow-key `radiogroup` navigation on `SegmentedControl`.
  * Caught and fixed a CSS containing-block clipping bug (`backdrop-blur-sm` on `<header>` trapping the mobile `Drawer`) by rendering `Dialog` and `Drawer` through React `createPortal(..., document.body)`.
* **Deferred Feature-Specific Accessibility Audits (Stages 5–12):** Full screen-reader walkthroughs (NVDA/VoiceOver) across `34×28` skill heatmaps, `WorldChoroplethMap` + directory table, `SankeyTransitionFlow`, and `Career Navigator` remain scheduled alongside Stages 6–12 feature builds.

---

## 3. Stage 5 Accessibility Verification Outcomes (`/`, `/discover`, `/overview`)

* **Automated `@axe-core/playwright` Scans (`1440px`, Light & Dark):** `0` WCAG 2.2 AA violations across `/`, `/discover`, and `/overview` in both Light and Dark modes (verified by `src/tests/e2e/stage5.spec.ts`).
* **Responsive Viewport & Text Layout Verification:** Zero unintended horizontal page overflow across all `8` viewports (`320px`, `375px`, `390px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`) on `/`, `/discover`, and `/overview`.
* **Visual & Reduced-Motion Checks:** Visual inspection of `20` rendered screenshots in `audit/screenshots/stage5/` caught and resolved stalled `IntersectionObserver` rendering on un-scrolled below-the-fold sections via idle post-paint hydration (`useProgressiveVisible.ts`), and confirmed reduced-motion simulator renders cleanly (`overview-simulator-1440.png`).
* **Honest Scope Boundary:** Automated `axe-core` and Playwright keyboard/focus tests do not establish full manual WCAG 2.2 AA compliance; dedicated assistive-technology walkthroughs (NVDA/VoiceOver) and upcoming Stage 6–11 module audits remain scheduled through Stage 12.

---

## 4. Stage 6 Accessibility Verification Outcomes (`/trends`, `/jobs`, `/skills` & Detail Routes)

* **Fixes Driven Directly by Automated `axe-core` Audit:**
  * Inserted semantic `<h2>` headings above `#jobs-ranking` and `#skills-ranking` `ChartFrame` `<h3>` blocks (`JobsPage.tsx`, `SkillsPage.tsx`) and corrected `<h4> -> <h3>` inside `SkillQuadrantScatterSvg` to enforce strict `h1 -> h2 -> h3` hierarchy.
  * Changed `SkillQuadrantScatterSvg` `<svg>` from `role="img"` to `role="group"` so focusable `<circle role="button">` scatter bubbles never violate `nested-interactive`.
  * Capped heatmap cell `color-mix` tint saturation at `<= 40%` (`stage6SkillsAdapter.ts`) so Light (`#142033`) and Dark (`#EDF2FA`) text preserve `>= 4.5:1` contrast across all `2,856` cells.
  * Replaced raw `overflow-auto` HTML `<table>` on `/skills/:skillId` (`SkillDetailPage.tsx`) with sortable `<ChartDataTable>`, giving keyboard focus controls and eliminating `scrollable-region-focusable`.
* **Verified Coverage (`stage6.spec.ts`):** Zero automated `axe-core` violations across `/trends`, `/jobs`, `/skills`, `/trends/:trendId`, `/jobs/:occupationId`, and `/skills/:skillId` in both Light and Dark themes, plus zero horizontal page overflow across all `8` viewports (`320px–1920px`). Manual assistive-technology testing (NVDA/VoiceOver) remains scheduled through Stage 12.

---

## 5. Stage 6E Accessibility Enhancements & Verification (`stage6e.spec.ts`)

* **Synchronous React 19 Control Accessibility:** Eliminated effect-based reading-level and pagination synchronization in `ExplanationSystem.tsx` and `ExplorerDirectoryControls.tsx`, preserving instant `aria-checked`, `aria-current="page"`, and `aria-live="polite"` result announcements (`"Showing 1–12 of 158 job roles"` / `"Showing 1–28 of 952 underlying cells"`).
* **All-Cell Heatmap Parity & Keyboard Focus:** Added **Focused Explorer** (`1 Industry → All Skills` & `1 Skill → 28 Industries`) and paginated **All `952` Cells (Table)** exposing every underlying cell in semantic `<table>` HTML (`<caption class="sr-only">`, `<th scope="col">`, `PrecisionBadge`). Verified `0` automated `axe-core` WCAG 2.2 AA violations in both Light and Dark modes inside Focused Explorer and clean `320px` `EvidenceDrawer` wrapping (`break-all` record IDs). *(Automated Chromium `axe-core` scans do not replace manual NVDA/VoiceOver screen-reader certification scheduled through Stage 12.)*

---

## 6. Stage 7A Geographic & Dossier Accessibility Verification (`stage7a.spec.ts`)

* **Fixes Driven Directly by Automated `axe-core` & Focus Inspection:**
  * Set `role="group"` on `WorldChoroplethMap` `<svg>` so focusable `<path role="button">` and `<circle role="button">` territory markers pass `nested-interactive`.
  * Added explicit `<h2>` headings above `ChartFrame` sections in `ProfileDossierSections.tsx` and `RegionsPage.tsx` preserving strict `h1 -> h2 -> h3 -> h4` heading order.
  * Resolved a WCAG 2.5.3 `label-content-name-mismatch` alert on the `/economies` sort-direction button by removing an overriding `aria-label` that omitted the visible `"High → Low"` / `"Low → High"` label text.
  * Fixed focus retention inside `Disclosure.tsx` (`Dialog` and `Drawer`) using `onCloseRef` (`useEffect` depends solely on `[open]`), eliminating a bug where typing in `SearchModal` stole focus to the Close button after the first character.
* **Non-Map Parity, Reading-Level Semantics & Stage 7A-R Coverage (`stage7a.spec.ts`, `stage7a-refinement.spec.ts`):** Verified `Data Table` toggle on `/economies` (all `55` economies sortable without SVG interaction), keyboard-selectable `52` polygons + `3` small-territory pins (`Bahrain`, `Hong Kong SAR, China`, `Singapore`), `"Check unprofiled territories"` lookup (`VL-010`), `[Visual Comparison | All 7 Metrics Table]` aria-pressed controls, collapsed `<details>` geographic naming disclosures, readable phrasing (`at least 20`, `at least 100` replacing raw `>=`), `0` `axe-core` violations across Light and Dark modes, and `0` horizontal overflow across `320px–1920px`. Manual NVDA/VoiceOver assistive-technology audits remain deferred through Stage 12.

---

## 7. Stage 8A AI & Automation Explorer Accessibility Verification (`stage8a.spec.ts`)

* **Contrast & Stacked-Bar Readability Fix:** Automated Light/Dark `@axe-core/playwright` scans caught `WCAG 1.4.3` contrast failures (`3.64:1`) on `text-white` overlays over `--data-warning-graphic` (`#b7791f` Light / `#f0be65` Dark) and `--border-strong` (`#7a879b` Light) inside `Fig 5.11` and `Fig 5.14` stacked bars. Replaced overlay text with opaque `--bg-surface` / `--text-primary` surface-pill badges plus outside semantic summaries (`>= 4.5:1` in Light and Dark modes).
* **Axis Alignment, Keyboard Parity & Stage 8A-R Refinement Verification:** Aligned `Table 5.1`, `Fig 2.6` (`DivergingScaleAxis`), sector, geo, strategy, and skills percentage/`pp` axes within `<= 2.5px` DOM bounding tolerance; added active-section `aria-current="location"` sticky `SectionJumpNav` with `scroll-mt-32 lg:scroll-mt-36` anchor clearance; improved `EvidenceDrawer` heading hierarchy (`h4` human metric titles + collapsible `<details>` technical metadata) with verified `Escape` dismissal; separated overlapping `Fig 5.12` scatter dots across three outlook swimlanes (`Growing net`, `Stable net`, `Declining net`); verified `0` automated `axe-core` violations across Light & Dark themes (`1440px`), and `0px` horizontal overflow across `9` viewports (`320px–1920px`). Automated checks do not replace manual NVDA/VoiceOver certification scheduled in Stage 12.

---

## 8. Stage 8A-GA-R General Audience & Mobile Accessibility Enhancements

* **Persistent Sticky Mobile Reading-Level Strip (`<768px`):** Moved global reading-level selection (`Easy` / `Std` / `Detail`, preserved internal IDs `eli5` / `simplified` / `detailed`) into a sticky single-line bar inside [`SiteHeader.tsx`](file:///f:/Future%20of%20Work%202032/src/components/navigation/SiteHeader.tsx) visible down to `320px` without opening collapsed drawers (`GA-006`).
* **Plain Labels & Terminology:** Replaced unexplained `'ELI5'` acronym with **`Easy`** (`Easy — Explain simply`), **`Standard`** (`Standard — Everyday explanation`), and **`Detailed`** (`Detailed — Research and methodology`), removed duplicate hero toggles on Discover/Economies/Regions, and relocated `VL-*` verification codes out of `Easy`/`Standard` hero cards and `MissingValueBlock` into provenance drawers/`Detailed` view (`GA-007`, `GA-009`).
* **Keyboard Focus Trap, Touch Tooltips & Scenario Parity (`GA-012`):** Implemented `Tab`/`Shift+Tab` keyboard focus cycling inside `Drawer` (`Disclosure.tsx`), non-mouse touch/pen tap-to-toggle support on `Tooltip` (`PrecisionBadge`), and arrow-key navigation across expanded `11`-sector AI task scenario cards (`AiScenarioAndConcepts.tsx`).
* **Honest Scope Boundary:** Automated Light/Dark `@axe-core/playwright` scans and Playwright `8`-viewport responsive overflow assertions (`320px–1920px`) do not claim manual assistive-technology (NVDA/VoiceOver) certification, which remains scheduled in Stage 12 alongside Overview range-slider stepper polish.
