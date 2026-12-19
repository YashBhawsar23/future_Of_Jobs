# 05 — Content Clarity, Reading Levels & Educational Readability Audit

> **Audit Scope:** Evaluation of the 3-tier `ExplanationLevel` system (`eli5`, `simplified`, `detailed`) across `36` production files, glossary support, jargon leakage, and cognitive load for ordinary readers.

---

## 1. Architecture & Global Adoption of Reading Levels

* **Global State & Controls:** Managed in `usePreferencesStore.ts` with UI controls in `SiteHeader.tsx:20-24,211-219` (`LEVEL_OPTIONS`) and section-level overrides via `AdaptiveProse` in [`ExplanationSystem.tsx`](file:///f:/Future%20of%20Work%202032/src/components/education/ExplanationSystem.tsx#L15-L100).
* **Code Footprint:** `36` production files under `src/` inspect `readingLevel` / `explanationLevel` / `eli5` / `simplified` / `detailed`, demonstrating wide systemic adoption across Stages 5–8A-R.

---

## 2. Specific Readability & Accessibility Findings

### A. Unexplained Header Acronym `"ELI5"` (`GA-007`)
* `SiteHeader.tsx:21` and `ExplanationSystem.tsx:16` display **`ELI5`**, **`Simplified`**, **`Detailed`** (`L1` / `L2` / `L3` short codes on compact desktop widths in `SiteHeader.tsx:21`).
* **Ordinary-Visitor Impact:** `"ELI5"` ("Explain Like I'm 5") is an internet/Reddit acronym unfamiliar to many non-technical adults, seniors, and ESL visitors—and can feel patronizing without context. Plain visible wording such as **`Simple`** (or **`Plain`**, **`Standard`**, **`Research`**) with accessible hover/helper text removes jargon on first sight.

### B. Mobile Header Concealment of Reading Level Control (`GA-006`)
* In [`SiteHeader.tsx`](file:///f:/Future%20of%20Work%202032/src/components/navigation/SiteHeader.tsx#L211-L219), `<div className="hidden md:block">` hides the global `SegmentedControl` below `768px`.
* Confirmed live in [`06-mobile-header-no-reading-level.png`](file:///f:/Future%20of%20Work%202032/audit/general-audience-alignment/screenshots/06-mobile-header-no-reading-level.png): visible mobile top bar shows only `FutureWork 2032` + Search + Theme icon + Menu button (`MOBILE_HEADER_VISIBLE_TEXT: "Skip to main content FutureWork 2032 Search"`). A visitor opening the site on a phone cannot discover or change reading level unless they open the mobile hamburger drawer or scroll down to a page that happens to render an inline `AdaptiveProse` override.

### C. Residual Technical, Coding & Ledger Jargon Inside `ELI5` & `Simplified` (`GA-007`, `GA-014`)
1. **Verification Ledger Codes in User-Facing Simplified Heroes:** Confirmed live on [`07-economies-default-comparison.png`](file:///f:/Future%20of%20Work%202032/audit/general-audience-alignment/screenshots/07-economies-default-comparison.png):
   * Warning box: `"(at least 100 local staff), not informal markets, micro-businesses, or unprofiled economies (VL-010)."`
   * KPI subtitle: `"Outside 55-economy edition (VL-010)"`
   * Note: Stage 8A-R deliberately cleaned `VL-*` codes out of `/ai` primary Simplified/ELI5 prose (see `STAGE_8A_REFINEMENT_REPORT.md` §3.6), leaving earlier Stage 5–7A pages (`HomeWorldStoriesFooterSections.tsx:54`, `EconomiesPage`, `RegionsPage`) noticeably more technical in comparison.
2. **Software-Engineering Jargon in Illustrative AI Scenarios (`stage8aAiAdapter.ts`, `HomeSkillsTrainingAiSection.tsx`):**
   * Developer examples present terms like `"boilerplate API handlers"`, `"regex"`, `"CI gates"`, `"zero-trust governance"`, `"PII leakage"`, `"boilerplate CRUD functions"`, `"unit test scaffolding"`, and `"syntax lookup"` without plain-English translations—alienating general readers exploring what AI does inside a workplace.
3. **Overview `"Students & Graduates"` Framing (`OverviewPage.tsx:801`):**
   * Mentions `"rather than betting on narrow syntax skills alone"`, reducing early-career skill advice to software programming syntax.

### D. Unused Inline `GlossaryTerm` Infrastructure & Redundant Local Switchers (`GA-009`)
* [`ExplanationSystem.tsx`](file:///f:/Future%20of%20Work%202032/src/components/education/ExplanationSystem.tsx#L111-L162) provides an accessible, reading-level-aware `GlossaryTerm` click-popover linking straight to `/glossary#<termId>`. However, Homepage, Discover Hub, Global Overview, and `/ai` do **not** wrap unfamiliar terms (`job churn`, `upskilling`, `augmentation`, `agentic AI`, `NEET`, `percentage points`) with `GlossaryTerm`, AND `/glossary` itself is still a placeholder (`router.tsx:122`).
* Conversely, pages using `AdaptiveProse` with `allowLocalOverride` (visible on [`03-discover-desktop-light.png`](file:///f:/Future%20of%20Work%202032/audit/general-audience-alignment/screenshots/03-discover-desktop-light.png) and [`07-economies-default-comparison.png`](file:///f:/Future%20of%20Work%202032/audit/general-audience-alignment/screenshots/07-economies-default-comparison.png)) repeat `READING LEVEL (GLOBAL): SIMPLIFIED` + three-pill buttons right beneath the sticky header's identical control, adding visual clutter directly in the hero.

### E. Verified Strengths in Educational Copy
* Stage 8A-R's AI vs. Worker productivity caveat (`"WEF employer-reported roles"` vs. `"ADP surveyed employees"`), Stage 7A-R's `100`-company churn explanation (`"28% churn != 28 workers fired"`), and non-deterministic framing on `/ai` (`04-ai-healthcare-scenario.png` amber disclaimer) represent clear, accurate science communication that **must be preserved**.
