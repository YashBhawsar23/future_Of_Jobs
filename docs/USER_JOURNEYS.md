# User Journeys — FutureWork 2032

> **Stage:** Stage 3A Deliverable  
> **Scope:** Ten canonical end-to-end journeys linking Discover, Explore, and Research modes to verified Stage 2A/2B datasets.

---

## Journey 1 — Understanding the Future of Jobs (`P-01`)
* **Entry Point:** `/` (Homepage hero) or `/discover`
* **User Intention:** Answer "Is total employment shrinking or growing by 2032?"
* **Navigation Sequence:** `/` Hero → Section 2 (`217M` created / `128M` displaced / `+89M` net waterfall) → `/overview` (1,480-unit waffle + macrotrend attribution) → `/stories/what-happens-to-jobs-2032`
* **Required Interactions:** Toggle between `Net Change (+89M)` and `Gross Churn (345M moves / 23.3%)`; switch reading level (`ELI5` ↔ `Simplified`); expand Evidence Drawer (`pp. 6, 22–23, 110`).
* **Relevant Datasets:** `DS-GLOBAL-EMP`, `DS-MACRO`, `DS-EDU-CONCEPTS` (`CONCEPT-2032-CHURN`).
* **Information Presented:** `1.48B` formal-worker baseline (`~48%` of global employment), `217M` expected creations, `128M` expected displacements, `+89M` net growth, and China scaling / formal-sector caveats (`VL-006`).
* **Potential Confusion Points:** Mistaking `128M` displaced positions for permanent unemployability; assuming informal workers or self-employed gig workers are included in `1.48B`.
* **Error / Empty States:** Zero-data states inapplicable (static global dataset); if chunk fails, inline retry banner with fallback summary stats from `DS-META`.
* **Mobile Behavior:** Horizontal waterfall bars stack cleanly vertically (`375px`); waffle reduces cell spacing while keeping `10×10` or `20×10` legible ratio tooltip.
* **Accessibility Considerations:** Full keyboard navigation through waterfall bars; screen-reader summary sentence announcing net arithmetic (`217M minus 128M equals +89M`).
* **Success Criteria:** User grasps simultaneous job creation and displacement plus the formal-sector employer-expectation scope caveat.

---

## Journey 2 — Understanding AI (`P-01`, `P-04`)
* **Entry Point:** `/` AI teaser or `/ai`
* **User Intention:** Understand whether AI replaces whole jobs or reshapes specific tasks.
* **Navigation Sequence:** `/ai` → Task vs. Role Deployment Interactive Sandbox → `Fig 5.11` / `Table 5.2` (Augmentation vs Autonomy models) → `Fig 5.12` (15-family AI depth strip) → `Table 5.1` (Emerging AI roles) → `/stories/will-ai-take-everyones-job`
* **Required Interactions:** Step through illustrative task-splitting simulator (labeled `Educational Simulation — Not Empirical Forecast`); hover/filter `33` labeled roles on `Fig 5.12`; view `ADP Box 5.3` employee comparison in isolated partner drawer.
* **Relevant Datasets:** `DS-AI`, `DS-MACRO` (`GenAI` + `Tech`), `DS-PARTNERS` (`ADP`, `NVIDIA`), `DS-JOBS`.
* **Information Presented:** `60%` employers citing AI transformation, `82%` rising AI literacy, `79%` roles associated with workplace AI deployment, `GenAI` near-balanced macrotrend (`18.65M` created vs `18.27M` displaced), plus `45` anonymous distribution dots rendered transparently without fabricated labels (`VL-004`).
* **Potential Confusion Points:** Interpreting `79%` AI deployment depth as `79%` layoffs; conflating the interactive task simulation with empirical WEF role predictions; assuming `45` unlabeled dots represent suppressed risks.
* **Error / Empty States:** Filter match `0` roles shows `"No labeled roles match this family filter; 45 anonymous background roles exist in the full sample (VL-004)"` + Reset Filters CTA.
* **Mobile Behavior:** Simulator inputs collapse to a single-column step accordion; 15-family strip flips to scrollable or per-family compact list + data table toggle.
* **Accessibility Considerations:** Simulator radio/toggle buttons follow `aria-pressed` / `radiogroup`; `Table` view exposes all `33` labeled roles + counts of unlabeled dots.
* **Success Criteria:** User separates *AI exposure/deployment* from *total job elimination* and clearly distinguishes simulation from report statistics.

---

## Journey 3 — Exploring a Career (`P-02`)
* **Entry Point:** `/` Jobs/Skills preview or `/jobs`
* **User Intention:** Discover growing occupations and durable complementary skills.
* **Navigation Sequence:** `/jobs` → Toggle `Fastest % Growth` vs `Most Jobs Added (Millions)` (`Fig 2.2` vs `Fig 2.3`) → Click role (e.g., `/jobs/ai-and-machine-learning-specialists` or `/jobs/farmworkers`) → Follow cross-links to `/skills` (`2032` Quadrant Portfolio)
* **Required Interactions:** Search `158` canonical roles; filter by `Growing`, `Declining`, `Fastest Top 15`, `Absolute Top 15`; sort by `Net %`, `Creation %`, `Displacement %`, `Absolute Net M`; toggle chart vs table.
* **Relevant Datasets:** `DS-JOBS` (`158` roles), `DS-SKILLS` (`34` skills), `DS-ENTITY-LINKS`.
* **Information Presented:** Side-by-side creation/displacement dumbbells, clear `geometry_estimated` badges on `Fig 2.2`/`Fig 2.3` bars, `null` explicit indicator where roles sit outside Top-15 absolute millions (`128` roles), and skill quadrant classification (`Core & Growing`, `Emerging Priority`, etc.).
* **Potential Confusion Points:** Thinking a `+80%` niche AI role hires more total people than `+5%` frontline roles; assuming missing absolute millions equals `0` jobs created.
* **Error / Empty States:** Unmatched search term renders `"No matching occupation in the 158 verified Part I roles"` + link to check Aviation crew notes (`VL-018`) or reset query.
* **Mobile Behavior:** Barbell rows switch to compact stacked metric pills (`Created`, `Displaced`, `Net`) above a 1-row mini bar; sticky filter drawer button at bottom/top.
* **Accessibility Considerations:** Distinct icon + color + signed text (`+` / `−`) for growth vs decline (never color-only); table toggle retains keyboard sorting.
* **Success Criteria:** User compares at least one percentage-fastest role with one high-volume role and views corresponding core/growing skills.

---

## Journey 4 — Exploring Covered Economies Across Regions (`P-03`, `P-01`)
* **Entry Point:** `/economies`, Search (`⌘K` → `"Nigeria"` or `"Brazil"` or `"India"`), or `/stories/workforce-shifts-across-regions-2032`
* **User Intention:** Understand a country's formal workforce outlook, top skills, and employer trends without guessing missing nations.
* **Navigation Sequence:** `/economies` (SVG map, quick spotlight across Africa/LatAm/MENA/Asia/Europe, or searchable directory) → Select any profiled economy (e.g. `Nigeria`, `Brazil`, `Germany`, `India`) → Explore 6 profile sections (Macrotrends, Key Roles, Skills, 100-Worker Upskilling, Strategies, AI Productivity)
* **Required Interactions:** Toggle `Show Global Diamond Benchmark` overlay; inspect *Notable trends* synthesis; compare with compatible peers.
* **Relevant Datasets:** `data/validated/part2/economies/*.json`, `DS-GEO-META`, `DS-PROFILE-REGISTRY`, `DS-BENCHMARKS`.
* **Information Presented:** Explicit denominator badge (`Employers operating in economy, >=100 local staff`), Top-5 truncation notice on Core/Rising skills (`non-Top-5 items are unreported, not 0%`), and human scope cautions in `Easy`/`Standard` mode (moving `VL-*` codes to provenance/Detailed).
* **Potential Confusion Points:** Assuming a `28%` or `38%` formal churn figure reflects informal/agricultural self-employment; assuming skills omitted from Top 5 are irrelevant (`0%`).
* **Error / Empty States:** If user navigates to an uncovered country (e.g., Sri Lanka or Nepal via map click or URL), display dedicated **Uncovered Economy Notice (`VL-010`)** and suggest its covered WEF regional profile cleanly.
* **Mobile Behavior:** 2-column print profile layout flows into single-column vertical sections with quick-jump section pills; charts resize cleanly down to `320px`.
* **Accessibility Considerations:** Map regions focusable via `Tab` + accessible directory table right beside/under map so screen-reader users never rely on SVG paths alone.
* **Success Criteria:** User reads multi-continent metrics with global diamond context and understands Top-5 truncation + formal-employer denominator limits.

---

## Journey 5 — Comparing Economies (`P-03`, `P-08`)
* **Entry Point:** `/compare` or `"Compare"` button on `/economies/:economyId`
* **User Intention:** Compare diverse economies side by side (e.g., `Nigeria`, `Brazil`, `Germany`) on compatible metrics.
* **Navigation Sequence:** `/compare` → Select Domain: `Economies` → Select up to `4` economies (`Nigeria`, `Brazil`, `Germany`, etc.) → Switch metric sections (`Labour Market Churn`, `Top Macrotrends`, `100-Worker Upskilling`, `AI Productivity Distribution`)
* **Required Interactions:** Multi-select economy picker; aligned synchronized bar groups; toggle `Absolute Values` vs `Difference from Global Benchmark (pp)`; attempt/inspect incompatible guardrail if user tries mixing `Region` directly into `Economy` view (`DS-COMPATIBILITY`).
* **Relevant Datasets:** `DS-COMPATIBILITY`, `DS-PROFILE-REGISTRY`, `economies/*.json`, `DS-BENCHMARKS`.
* **Information Presented:** Identically denominated `% of employers operating in economy` metrics side by side, matching precision tags (`~` on geometry bars, exact integers on published churn/upskilling), and explicit missing indicators if Top-5 skills differ across countries (skills not overlapping both Top-5 lists show `"Outside Top 5 (Unreported)"`).
* **Potential Confusion Points:** Comparing one country's `#1` Top-5 skill against a country where that skill was `#6` (unreported); attempting to average EU countries to build a "Europe region" score (`VL-019`).
* **Error / Empty States:** Selecting `<2` profiles prompts a neutral slot selector with diverse multi-region quick presets (`Nigeria vs Brazil vs Germany`, `Egypt vs India vs Singapore`); selecting incompatible domain triggers structured `CompatibilityGuardBanner` citing `DS-COMPATIBILITY` rule without showing fake merged charts.
* **Mobile Behavior:** Horizontal comparison table locks sticky first metric column (`min-width` scroll container) or switches to stacked per-metric mini bar cards (`1` metric = `3` compact bars).
* **Accessibility Considerations:** `aria-live` announcement when profiles are added/removed; full synchronized data table exposing exact uncertainty bounds (`±0.5 pp`).
* **Success Criteria:** User executes a valid 3-country comparison and observes explicit `"Outside Top 5"` handling where rankings diverge.

---

## Journey 6 — Comparing Industries (`P-09`)
* **Entry Point:** `/industries` or `/compare`
* **User Intention:** Compare *Care, Personal and Social Services* or *Consumer Goods, Retail and Wholesale* against *Industrial Manufacturing* or *Information Technology*.
* **Navigation Sequence:** `/industries` → Filter or click `Compare Industries` → `/compare?type=industry&ids=information-technology-and-digital-communications,financial-services-and-capital-markets` → Cross-check Part I `34×28` skill heatmap & `100-worker` ROI scatter (`DS-TRAINING`)
* **Required Interactions:** Side-by-side industry selector; inspect `workforceSizeOutlook`, `aiProductivity`, `coreSkillsToday`, and `keyRoles`; click `"View Sector in Skill Heatmap"` deep-link (`/skills?industry=...`).
* **Relevant Datasets:** `industries/*.json` (`28`), `DS-COMPATIBILITY`, `DS-SKILLS` (`Figs 3.4, 3.8, 3.12`), `DS-TRAINING` (`Figs 3.16, 3.18`), `DS-ENTITY-LINKS`.
* **Information Presented:** Industry-level strategy, upskilling, and AI distributions alongside explicit **`VL-002` Headcount Disclaimer** explaining why total employee headcounts per sector are omitted from the PDF (and never invented).
* **Potential Confusion Points:** Looking for "total number of IT jobs worldwide" (`VL-002`) or confusing a `28`-industry profile with a `17`-cluster rollup (`Table A1`).
* **Error / Empty States:** Attempting to sort industries by total sector employment shows disabled/unavailable state with explanatory tooltip (`VL-002`).
* **Mobile Behavior:** Side-by-side layout switches to tabbed or stacked per-metric comparison cards; links to Part I cluster parent (`Table A1`).
* **Accessibility Considerations:** Cluster vs Industry distinction clearly voiced in labels/badges; table views have proper `<th scope="row|col">`.
* **Success Criteria:** User compares sector workforce transformation cleanly while noticing the Part I heatmap precision (`±1–2 pp`) and missing sector headcounts (`VL-002`).

---

## Journey 7 — Exploring a Specific Skill (`P-02`, `P-05`, `P-07`)
* **Entry Point:** `/skills`, `⌘K` Search (`"AI and big data"` or `"Analytical thinking"`), or story link
* **User Intention:** Understand what a specific skill means in plain language, how fast demand is rising, which industries demand it, and where it is hard to hire.
* **Navigation Sequence:** `/skills` → Select skill card/dot → `/skills/ai-and-big-data` (or `/skills/analytical-thinking`) → View KPI strip (`Core 2027`, `Net Increase 2027–2032`, `Hard-to-hire`, `2032 Quadrant`) → Industry Heatmap Slice (`28` industries) → Regional Comparison (`9` regions)
* **Required Interactions:** Switch 3 explanation levels for the skill's plain-language definition & workplace example; toggle `Heatmap Strip` vs `Sorted 28-Industry Table`; inspect co-selected skills (`Fig 3.5`).
* **Relevant Datasets:** `DS-SKILLS` (`34` skills, `Figs 3.4, 3.8, 3.12`, `3.5`, `3.7`, `3.11`, `3.13`), `DS-GLOSSARY`, `DS-ENTITY-LINKS`.
* **Information Presented:** Exact published global/regional numbers paired with clearly marked `~ colour_estimated (±1–2 pp)` industry heatmap values (`VL-003`), plus practical workplace application examples.
* **Potential Confusion Points:** Confusing `% of employers rating hard-to-hire overall` (`Fig 3.10a`) with `% hard-to-hire among employers calling it a core skill` (`Fig 3.10b`); assuming heatmap figures are exact survey integers.
* **Error / Empty States:** Invalid `:skillId` URL falls back to `404 Entity Not Found` card with suggested closest skills and link back to `/skills`.
* **Mobile Behavior:** 28-industry heatmap strip pivots into sorted bar rows (`~54%` with `±1–2 pp` tag); co-selection tags wrap cleanly.
* **Accessibility Considerations:** Heatmap cells include full `aria-label` (`"IT & Digital Communications: ~78% core skill share, colour-estimated ±1–2 pp"`), plus sortable table button.
* **Success Criteria:** User explains both demand trend and industry variance accurately with clear recognition of `±1–2 pp` heatmap uncertainty.

---

## Journey 8 — Career Transition (`P-04`, `P-06`)
* **Entry Point:** `/transitions` or `"Explore Transitions"` CTA on `/jobs/:occupationId`
* **User Intention:** Explore realistic move pathways from a declining or exposed role into growing occupations.
* **Navigation Sequence:** `/transitions` → Pick origin role from `27` declining roles (`Fig 4.7`) or inspect `2027→2032` pathway convergence (`Fig 4.9`) → View `Clear (Very Close) / Stretch (Close) / Limited (Distant)` destination counts + `Bridging` vs `Unlocking` skills (`Fig 4.8`) → Click `/career-navigator`
* **Required Interactions:** Filter `27` declining roles; hover stacked pathway tier bar; toggle `2027 vs 2032` convergence slopegraph (`Fig 4.9`); inspect O*NET methodological limitations accordion (`VL-008`).
* **Relevant Datasets:** `DS-TRANSITIONS`, `DS-JOBS` (`27` linked roles), `DS-SKILLS`, `DS-GLOSSARY`.
* **Information Presented:** Viable transition volume tiers, skill similarity/distance logic, top bridging & unlocking skills, **explicit note that 5 emerging AI/green skills lacked O*NET scores (`119` modeled roles, `29` skills; `VL-008`)**, and transparent omission of unlabelled scatter identities (`VL-004`).
* **Potential Confusion Points:** Expecting guaranteed 1-to-1 individual salary/job offer matching (`"If I am a clerk, I immediately become a data analyst"`); misunderstanding why 5 AI skills aren't inside the O*NET transition model.
* **Error / Empty States:** Selecting one of the `131` Part I roles lacking Chapter 4 `Fig 4.7` pathway counts shows `"Individual O*NET pathway counts not tabulated in Fig 4.7; inspect job family macro outlook or launch Career Navigator"` instead of blank charts.
* **Mobile Behavior:** Slopegraph and grouped stacked bars stack by category; O*NET caveat stays collapsed after initial summary banner to save vertical space.
* **Accessibility Considerations:** `Clear / Stretch / Limited` tiers carry explicit text labels + patterns + keyboard-focusable bar segments.
* **Success Criteria:** User inspects realistic transition proximity tiers, sees key bridging skills, and understands O*NET model coverage boundaries.

---

## Journey 9 — Personalized Career Exploration (`P-02`, `P-06`)
* **Entry Point:** Header CTA `Career Navigator` (`/career-navigator`)
* **User Intention:** Enter current background and explore structured, non-misleading career preparation guidance.
* **Navigation Sequence:** `/career-navigator` → Optional 4-step local wizard (`Focus Country [optional]`, `Current Occupation / Family`, `Existing Skills`, `Interests & Weekly Learning Time`) → Results Canvas divided strictly into 4 provenance-labeled zones
* **Required Interactions:** Multi-select existing skills from the `34` New Economy Skills (plus optional skip); select target focus (`Tech/AI`, `Human/Leadership`, `Operations/Green`, or `Open`); reset/save locally in `localStorage`; export/print personal checklist.
* **Relevant Datasets:** `DS-JOBS`, `DS-SKILLS`, `DS-TRANSITIONS`, `DS-TRAINING`, `DS-PROFILE-REGISTRY` (optional chosen economy JSON), `DS-GLOSSARY`.
* **Information Presented:** Strict 4-zone split:
  1. **Directly Supported WEF Report Data** (e.g., chosen economy churn, role outlook, matching Chapter 3 skill gaps, Chapter 4 transition proximity if applicable).
  2. **Deterministic Educational Guidance** (gap checklist matching user's unselected high-growth/core skills against report benchmarks — **zero fabricated numeric compatibility/safety scores**).
  3. **Illustrative Learning Priorities** (time-paced heuristic study sequence tailored to selected weekly hours — explicitly marked `App Guidance, Not WEF Finding`).
  4. **External Research Required** (local salaries, accredited credentials, regional job postings — explicitly outside WEF report scope).
* **Potential Confusion Points:** Mistaking app-generated study suggestions for official WEF prescriptions; searching for fake "87% job security score".
* **Error / Empty States:** Skipping all optional fields generates a valid general exploration baseline (`Global Core & Rising Skills Baseline`); entering zero matching skills prompts broad transferable-skill checklist.
* **Mobile Behavior:** Single-column progressive stepper (`Step 1 of 4` sticky bar) with one primary button (`Next` / `Skip`) and bottom summary drawer.
* **Accessibility Considerations:** Zero network telemetry; clear screen-reader boundaries (`<h2>` per provenance zone); accessible multi-select combobox with keyboard backspace removal.
* **Success Criteria:** User obtains actionable, locally stored preparation insights with unmistakable separation between empirical report figures and educational suggestions.

---

## Journey 10 — Research Verification (`P-08`)
* **Entry Point:** `/methodology`, `/sources`, or clicking `"Inspect Source & Provenance"` inside any chart's Evidence Drawer
* **User Intention:** Audit exact data origin, extraction formula, tolerances, endnotes, and unresolved caveats for any statistic.
* **Navigation Sequence:** Chart `Evidence Drawer` (`Record ID`, `PDF Page`, `Extraction Method`, `Uncertainty`, `Ledger ID`) → Deep-link `/sources#VL-006` or `/methodology` → `/report` (Annex `pp. 107–113`, Endnotes `1–100`)
* **Required Interactions:** Filter Verification Ledger by status (`Open`, `Documented/Mitigated`, `Closed`) and category (`Source Authenticity`, `Licensing`, `Extraction Accuracy`, `Methodological Limitation`); search `100` endnotes; copy record citation block.
* **Relevant Datasets:** `DS-META`, `DS-METHODOLOGY`, `DS-CHAPTERS`, `data/metadata/*.json`, `data/verification/*.json`, `VERIFICATION_LEDGER` (`VL-001`–`VL-021`).
* **Information Presented:** SHA-256 PDF fingerprint (`cc11124e...`), survey design (`1,568` firms, `>=500` threshold, May–Sep 2026), Tier 1–4 extraction details (axis calibration, RGB interpolation formulas, residuals), full ledger (`VL-001`–`VL-021`), and explicit independent non-WEF disclaimer.
* **Potential Confusion Points:** Confusing automated Zod/math pass (`automatically_validated`) with manual visual confirmation (`visually_verified`), or conflating `2,148` profile-level visual checks with cell-level screenshots.
* **Error / Empty States:** Searching an unused ledger ID or invalid endnote shows clean empty table state + link to full ledger (`21` items) and endnotes (`100` items).
* **Mobile Behavior:** Verification tables collapse into structured definition cards (`Field: Value`) with expandable technical metadata.
* **Accessibility Considerations:** Clean `<table>` semantics, monospace tabular identifiers (`Record ID`, `SHA-256`), keyboard-accessible citation copy feedback (`aria-live="polite"`).
* **Success Criteria:** Researcher validates provenance down to PDF page number, method, uncertainty tolerance, and ledger caveat without dead ends.
