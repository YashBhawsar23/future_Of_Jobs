# Feature-to-Data Traceability Matrix — FutureWork 2032

> **Stage:** Stage 3D Deliverable  
> **Machine-Readable Counterpart:** [`data/design/feature-data-traceability.json`](file:///f:/Future%20of%20Work%202032/data/design/feature-data-traceability.json)  
> **Verification Rule:** Every planned feature maps deterministically to validated Stage 2 files on disk, exact PDF pages, precision boundaries, and open `VL-*` caveats—or is explicitly marked as *Educational App Heuristic* / *Deferred / Blocked*.

---

## Traceability Overview (`19` Core Feature Surfaces)

| Feature / Route | Validated Datasets | Source Pages | Dominant Precision | Governing Caveats | Support Status | Target Stage |
|---|---|---|---|---|---|---|
| **Homepage Narrative** (`/`) | `DS-META`, `DS-GLOBAL-EMP`, `DS-MACRO`, `DS-JOBS`, `DS-SKILLS`, `DS-TRAINING`, `DS-AI` | `pp. 6–8, 12–58, 91–97` | `explicitly_published`, `geometry_estimated` | `VL-005`, `VL-006` | Fully Supported (Data Layer Ready) | Stage 5 |
| **Discover Hub** (`/discover`) | `DS-EDU-CONCEPTS`, `DS-GLOBAL-EMP`, `DS-GLOSSARY` | `pp. 6–100` | `explicitly_published`, `derived` | `VL-006` | Supported (needs `18` more L1–L3 concept blocks at Stage 5) | Stage 5 |
| **Global Overview** (`/overview`) | `DS-GLOBAL-EMP`, `DS-MACRO`, `DS-TRAINING` (`Fig 3.15`) | `pp. 6–8, 12–13, 22–23, 27, 58, 110` | `explicitly_published`, `derived` | `VL-006` | Fully Supported | Stage 5 |
| **Forces of Change** (`/trends`, `/trends/:id`) | `DS-MACRO`, `DS-PARTNERS` (`NVIDIA B1.1`), `DS-ENTITY-LINKS` | `pp. 12–21, 28–33` | `explicitly_published`, `geometry_estimated` (`Fig 2.6`) | `VL-005`, `VL-009` | Fully Supported | Stage 6 |
| **Jobs Explorer & Detail** (`/jobs`, `/jobs/:id`) | `DS-JOBS` (`158`), `DS-TRANSITIONS`, `DS-AI`, `DS-ENTITY-LINKS` | `pp. 24–27, 72, 97` | `geometry_estimated` (`<=0.2 pp`), `unavailable` (`128` outside Top-15 M) | `VL-005`, `VL-011`, `VL-018` | Fully Supported (`158` canonical + `2` Aviation link) | Stage 6 |
| **Skills Explorer & Heatmaps** (`/skills`, `/skills/:id`) | `DS-SKILLS` (`34`), `DS-PARTNERS` (`Coursera/BetterUp/Indeed`), `DS-GLOSSARY` | `pp. 34–53` | `explicitly_published` + `2,856` `colour_estimated` (`±1–2 pp`) | `VL-003`, `VL-005`, `VL-009` | Fully Supported (O(1) cell lookup documented) | Stage 6 |
| **AI Explorer & Task Sim** (`/ai`) | `DS-AI`, `DS-MACRO`, `DS-JOBS`, `DS-SKILLS`, `DS-PARTNERS` (`ADP`, `Handshake`, `NVIDIA`), `sectorExplorerIndex`, `geoExplorerIndex` | `pp. 13, 29–30, 37, 43, 50, 91–100`, `B1.1`, `B5.3–5.4`, Part II | `explicitly_published` (`60%`, `82%`, Ch. 3 skills), `derived` (`79%`, `71% vs 51%`), `geometry_estimated` (`Fig 2.6` gross `±0.2M`, `Fig 5.12`, Part II `±0.5 pp`) | `VL-002`, `VL-004`, `VL-007`, `VL-008`, `VL-009`, `VL-013`, `VL-019` | **Complete & Refined (Stage 8A-R)** — Derived calculation traces, `pp` vs `%` dynamic axes, swimlane strip scatter, and structured non-forecast scenarios ([`STAGE_8A_REFINEMENT_REPORT.md`](file:///f:/Future%20of%20Work%202032/docs/STAGE_8A_REFINEMENT_REPORT.md)) | Stage 8A-R |
| **Career Transitions** (`/transitions`) | `DS-TRANSITIONS`, `DS-JOBS` (`158` / `27` mapped), `DS-SKILLS` (`34`), `DS-PARTNERS` (`LinkedIn B4.1`), `DS-TRAINING` (`Fig 3.15`), `DS-STRATEGIES` (`Fig 5.3`) | `pp. 58, 64–78, 83, 106, 112–113` | `explicitly_published`, `geometry_estimated` | `VL-004`, `VL-008` (`5` skills excluded), `VL-009` | **Complete & Verified (Stage 8B)** — Lazy `TransitionsPage` (`23.28 kB` gz), neutral initial state, `7` illustrative walkthroughs, `51`-query search integration ([`STAGE_8B_COMPLETION_REPORT.md`](file:///f:/Future%20of%20Work%202032/docs/STAGE_8B_COMPLETION_REPORT.md)) | Stage 8B |
| **Economy Map & Profiles** (`/economies`, `/economies/:id`) | `DS-PROFILE-REGISTRY`, `DS-GEO-META`, `DS-BENCHMARKS`, `economies/*.json` (`55`) | `pp. 119–228` | `explicitly_published` (`4,290`), `geometry_estimated` (`7,700`) | `VL-006`, `VL-010` (uncovered), `VL-016`, `VL-017` | Fully Supported (India `pp. 153–154` visually verified) | Stage 7A |
| **Region Explorer & Profiles** (`/regions`, `/regions/:id`) | `DS-PROFILE-REGISTRY`, `DS-BENCHMARKS`, `regions/*.json` (`9`) | `pp. 229–246` | `explicitly_published` (`702`), `geometry_estimated` (`1,260`) | `VL-019` (`headquartered` denominator isolation) | Fully Supported | Stage 7A |
| **Industry Explorer & Profiles** (`/industries`, `/industries/:id`) | `DS-PROFILE-REGISTRY`, `DS-SKILLS` (`Fig 3.9`), `DS-TRAINING` (`3.16, 3.18`), `industries/*.json` (`28`) | `pp. 247–304` | `explicitly_published` (`2,172`), `geometry_estimated` (`3,898`), `unavailable` (`2`) | `VL-002` (no headcounts), `VL-017`, `VL-018` (`Aviation`) | Fully Supported | Stage 7B |
| **Cluster Explorer & Profiles** (`/clusters`, `/clusters/:id`) | `DS-PROFILE-REGISTRY`, `DS-ENTITY-LINKS` (`Table A1`), `clusters/*.json` (`17`) | `pp. 109, 305–339` | `explicitly_published` (`1,326`), `geometry_estimated` (`2,380`) | `VL-017`, `VL-020` | Fully Supported | Stage 7B |
| **Workforce Strategies** (`/workforce`) | `DS-STRATEGIES`, `DS-TRAINING`, `DS-PARTNERS` (`Workhuman/ADP/Handshake`) | `pp. 57–62, 79–90` | `explicitly_published`, `geometry_estimated` | `VL-004` (`Fig 5.7` gaps), `VL-009`, `VL-015` | Fully Supported | Stage 8 |
| **Comparison Centre** (`/compare`) | `DS-COMPATIBILITY`, `DS-BENCHMARKS`, lazy JSONs | Cross-report | Mixed (`~` preserved side-by-side) | `VL-002`, `VL-009`, `VL-019`, Top-5 gaps | Fully Supported via `DS-COMPATIBILITY` rules | Stage 10 |
| **Career Navigator** (`/career-navigator`) | `DS-JOBS`, `DS-SKILLS`, `DS-TRANSITIONS`, `economies/*.json` | `Ch. 2–4 + Part II` | Mixed + Deterministic Guidance | `VL-008`, zero fake scores | Zones 1–2 Data-Backed; Zones 3–4 Deterministic Guidance / External | Stage 10 |
| **Interactive Stories** (`/stories`, `/stories/:id`) | `data/design/stories.json` + Part I/II slices | Cross-report | Mixed | `VL-001`–`VL-009` per story | Storyboards Specified (`12`); authored in Stage 9 | Stage 9 |
| **Report Library** (`/report/*`) | `DS-CHAPTERS`, `DS-META`, `DS-PROFILE-REGISTRY` | `pp. 1–345` | `explicitly_published` + structural metadata | `VL-001` (original prose synthesis, no verbatim copying) | Fully Indexed (`345` pages accounted) | Stage 11 |
| **Glossary** (`/glossary`) | `DS-GLOSSARY` (`48`), `DS-EDU-CONCEPTS` (`8`) | Cross-report | `explicitly_published` + original definitions | `Stage 3` identified `+24` terms to author | `48` Ready; `+24` Authored Stage 9 | Stage 9 |
| **Methodology, Sources, About** (`/methodology`, `/sources`, `/about`) | `DS-METHODOLOGY`, `DS-META`, `data/verification/*`, `data/metadata/*` | `pp. 1–11, 103–117, 340–345` | `explicitly_published` | `VL-001` public deployment gate | Fully Supported | Stage 4 / 11 |

---

## Stage 5 Verified Runtime Binding Status (`stage5Adapters.ts` & Route Components)

| Route | Component(s) | Exact JSON Files Fetched at Runtime | ECharts Loaded | Part II Profiles Loaded | Notes |
|---|---|---|---|---|---|
| `/` | `HomePage`, `HomeMacroAndJobsSection`, `HomeSkillsTrainingAiSections`, `HomeWorldStoriesFooterSections` | `report-metadata.json`, `global-employment.json`, `macrotrends.json`, `educational-concepts.json`, `occupations.json`, `skills.json`, `training-and-roi.json`, `ai-transformation.json` | **No (`0 KB`)** | **Zero** (`registry` counts static; `0` profile JSONs) | Below-the-fold Part I fetches hydrate lazily via `useProgressiveVisible` (`IntersectionObserver` + idle callback) |
| `/discover` | `DiscoverPage` | `educational-concepts.json`, `global-employment.json` | **No (`0 KB`)** | **Zero** | Static 11-domain `DISCOVER_CATEGORIES` & 4 `GUIDED_TRACKS` surface Stage 5 & Stage 6 live routes cleanly vs. Stage 7–11 upcoming modules |
| `/overview` | `OverviewPage` | `global-employment.json`, `macrotrends.json`, `occupations.json`, `training-and-roi.json`, `methodology.json` | **No (`0 KB`)** | **Zero** | Interactive math sliders use pure arithmetic `computeEmploymentScenario` inside an explicit non-forecast disclaimer |

---

## Stage 6 Verified Runtime Binding Status (`Trends`, `Jobs`, `Skills` & Detail Routes)

| Route | Component(s) | Exact JSON Files Fetched at Runtime | ECharts Loaded | D3 Scale / Part II Profiles Loaded | Notes |
|---|---|---|---|---|---|
| `/trends` | `TrendsPage` | `macrotrends.json`, `external-research.json` (`PARTNER-NVIDIA`) | **No (`0 KB`)** | **0 KB D3 · Zero Part II Profiles** | Paginated `9`/page directory + compact table; dynamic `Fig 1.1 / 1.2 / 2.6` sources & `"Not reported"` geopolitics guard |
| `/trends/:trendId` | `TrendDetailPage` | `macrotrends.json`, `entity-relationships.json` + [`part2EntityProfileCounts.json`](file:///f:/Future%20of%20Work%202032/src/data/part2EntityProfileCounts.json) | **No (`0 KB`)** | **0 KB D3 · Zero Individual Profiles** | Shows `Figs 1.1–1.2`, `Fig 2.6` (`p. 30`), real-world educational example, unique (`<=109`) vs. occurrence profile counts, sibling links |
| `/jobs` | `JobsPage` | `occupations.json`, `entity-relationships.json` | **No (`0 KB`)** | **0 KB D3 · Zero Individual Profiles** | Paginated `12`/page directory + compact table; dynamic `Fig 2.2` (`±0.5 pp`) vs. `Fig 2.3` (`±0.2M`) provenance & `30`-role Outlook counts |
| `/jobs/:occupationId` | `OccupationDetailPage` | `occupations.json`, `job-transitions.json`, `entity-relationships.json` + [`part2EntityProfileCounts.json`](file:///f:/Future%20of%20Work%202032/src/data/part2EntityProfileCounts.json) | **No (`0 KB`)** | **0 KB D3 · Zero Individual Profiles** | Direct `?compare=` link, educational rate-vs-volume card, `MissingValueBlock` outside Fig 2.3 Top 15, unique vs. occurrence counts, Ch. 4 tier (`VL-008`) |
| `/skills` | `SkillsPage`, `SkillVisuals` | `skills.json`, `training-and-roi.json`, `external-research.json` (`PARTNER-COURSERA`) | **No (`0 KB`)** | **Lazy `vendor-d3` (`9.93 kB` gz) · Zero Profiles** | Paginated `12`/page directory, dynamic ranking & `Fig 3.4/3.8/3.12` citations, Full Grid / Focused Explorer / Paginated `952`-Cell Table |
| `/skills/:skillId` | `SkillDetailPage` | `skills.json`, `entity-relationships.json` + [`part2EntityProfileCounts.json`](file:///f:/Future%20of%20Work%202032/src/data/part2EntityProfileCounts.json) | **No (`0 KB`)** | **0 KB D3 · Zero Individual Profiles** | Separates exact unique profiles (`108/109`) from `204` total section appearances; sortable 28-industry `ChartDataTable` (`Figs 3.4, 3.8, 3.12`) |
