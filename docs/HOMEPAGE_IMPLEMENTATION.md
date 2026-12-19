# Homepage Implementation (`/`) — FutureWork 2032

> **Stage:** Stage 5A Deliverable  
> **Primary Route:** `/` ([`HomePage.tsx`](file:///f:/Future%20of%20Work%202032/src/routes/HomePage.tsx))  
> **Supporting Feature Modules:** [`HomeMacroAndJobsSection.tsx`](file:///f:/Future%20of%20Work%202032/src/features/homepage/HomeMacroAndJobsSection.tsx), [`HomeSkillsTrainingAiSection.tsx`](file:///f:/Future%20of%20Work%202032/src/features/homepage/HomeSkillsTrainingAiSection.tsx), [`HomeWorldStoriesFooterSections.tsx`](file:///f:/Future%20of%20Work%202032/src/features/homepage/HomeWorldStoriesFooterSections.tsx)

---

## 1. Narrative Structure & Section Architecture (`11` Sections)

Following [`HOMEPAGE_BLUEPRINT.md`](file:///f:/Future%20of%20Work%202032/docs/HOMEPAGE_BLUEPRINT.md), the Homepage opens with immediate above-the-fold clarity and sequences 11 progressive storytelling bands without relying on ECharts or preloading any Part II profile JSONs:

1. **Editorial Hero & Credibility Strip (`#hero`):**
   - Headline: *"The future of work isn't waiting. Neither should you."*
   - Two clear actions: **Explore Discover Hub** (`/discover`) and **Global Employment Overview** (`/overview`).
   - Verified 4-metric headline equilibrium strip loaded from `DS-GLOBAL-EMP`: **+217M** expected jobs created (`15%`), **−128M** expected jobs displaced (`9%`), **+89M** projected net growth (`+6%`), and **23%** expected structural churn across the **1.48B** formal employment baseline (`Fig 2.4`, p. 27), accompanied by survey metadata from `DS-META` (`1,568` large employers, `≥500` employees, `24M+` workers represented, `55` economies, `9` regions, `28` industries / `17` clusters, fielded May–September 2026) and direct citation inspection via `SourceCitation`.
2. **Global Employment Transformation (`#global-shift`):**
   - Split-stage storytelling pairing `AdaptiveProse` (ELI5 / Simplified / Detailed) and scope caveats (`VL-006`) with the interactive `HeadlineWaterfallSvg` inside `ChartFrame`, switching cleanly between **Net Balance (+89M)** and **Gross Moves (345M)** and a full semantic `[Data Table]`.
3. **Forces Reshaping the World of Work (`#forces`):**
   - Interactive tab switcher across all 5 validated macrotrend families (`Technological transformation`, `Demographic change and labour supply`, `Geopolitics and geoeconomics`, `Macroeconomic and market context`, `Climate and energy`) showing % citing, net balance, attributed creation/displacement, and representative trend rows from `macrotrends.json`.
4. **Jobs of Tomorrow (`#jobs-preview`):**
   - Preview across `158` canonical occupations (`DS-JOBS`) with a prominent caution banner explaining why **Percentage Growth (`Fig 2.2`, %)** must never be mixed on the same axis as **Absolute Headcount (`Fig 2.3 Top 15`, Millions)**. Displays Top-5 growing vs. contracting roles via `OccupationBarbellList` with explicit `~ Est. (±0.5 pp vector calibration)` badges.
5. **The Changing Skills Landscape (`#skills-preview`):**
   - Highlights the `40%` core skill disruption metric (`Fig 3.1`, p. 35) alongside `SkillCore40Strip` (`40% Shifting` / `60% Stable Core`) and an interactive **Rising 2027–2032** vs. **Core Today 2027** top-6 list from `skills.json`.
6. **Imagine 100 Workers (`#workers-100`):**
   - Renders `Fig 3.15` (p. 58) inside an interactive 10×10 `Waffle100Chart` (`36` workers not requiring training, `31` upskilled in current role, `19` reskilled and redeployed, `14` requiring training but unlikely to receive it), with interactive legend filtering, keyboard controls, and `ChartDataTable` parity.
7. **AI & Human Work (`#ai-preview`):**
   - Pairs verified employer data (`60%` citing AI as driver, `82%` rising AI literacy, `79%` role deployment depth from `ai-transformation.json`) with an explicitly labeled **Illustrative Example — Educational Task Preview** across three occupations (*Customer Service Specialist*, *Software Developer*, *Registered Nurse*), avoiding false job-loss predictions or unsupported productivity guarantees (`VL-007`).
8. **Explore Your World (`#world-preview`):**
   - Showcases coverage across `55` economies, `9` regions, `28` industries, and `17` industry clusters using static registry totals—**fetching zero Part II profile JSONs on Homepage load**—and explicitly noting that `~140+` uncovered jurisdictions remain marked *Unavailable* (`VL-010`).
9. **Featured Interactive Storyboards (`#stories-preview`):**
   - Previews three Stage 9 storyboards (*What Will Happen to Jobs by 2032?*, *Will AI Take Everyone's Job?*, *Why Are Some Jobs Disappearing?*), clearly labeled as Planned Stage 9 modules.
10. **Prepare for Your Future (`#career-preview`):**
    - Previews the Stage 10 private local-only Career Navigator without inventing fake job-security or compatibility scores, routing ready users into live Guided Tracks on `/discover`.
11. **Research Transparency & Independent Identity (`#transparency`):**
    - Summarizes report coverage (`345` source pages accounted, `29,265` combined validated datapoints, `21` logged Verification Ledger items `VL-001`–`VL-021`) and affirms independent non-WEF educational attribution.

---

## 2. Progressive Hydration & Performance Discipline

* Initial paint renders Hero + Headline Equilibrium + Waterfall immediately using lightweight Part I JSON fetches (`report-metadata`, `global-employment`, `macrotrends`, `educational-concepts`).
* Below-the-fold sections use [`useProgressiveVisible.ts`](file:///f:/Future%20of%20Work%202032/src/hooks/useProgressiveVisible.ts), combining `IntersectionObserver` (`320px–350px` rootMargin) with a post-paint `requestIdleCallback` (`timeout: 250ms`, fallback `120ms`). This avoids blocking first paint while ensuring anchor jumps, print views, find-in-page, and full-page screenshot captures never display stalled empty boxes.
* Zero ECharts runtime (`0 kB` active ECharts chunk) is loaded on `/`.
