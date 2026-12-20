# Route Registry — FutureWork 2032

> **Stage:** Stage 3A Deliverable  
> **Machine-Readable Counterpart:** [`data/design/routes.json`](file:///f:/Future%20of%20Work%202032/data/design/routes.json)  
> **Canonical Slugs & Redirects:** Stage 3 standardizes URLs cleanly (`/economies`, `/trends`, `/ai`, `/workforce`, `/report`). Legacy Stage 2A planning URLs (`/countries`, `/forces-of-change`, `/ai-automation`, `/strategies`, `/library`) are registered as permanent client-side aliases redirecting cleanly with `replace`.

---

## 1. Deterministic Slug & URL State Rules

1. **Slug Generation Rule:** Lowercase ASCII, strip diacritics, replace `&` with `and`, replace non-alphanumeric runs with `-`, trim leading/trailing `-`.
   * *Examples:* `Côte d'Ivoire` → `cote-divoire`; `AI and big data` → `ai-and-big-data`; `Information Technology and Digital Communications` → `information-technology-and-digital-communications`.
   * All `109` Part II slugs match the canonical `slug` field already persisted in [`profile-registry.json`](file:///f:/Future%20of%20Work%202032/data/validated/part2/profile-registry.json).
2. **URL Query Parameter Persistence:** Explorers persist filter/comparison selections in URL search params so every chart state, country comparison, or search query is shareable and bookmarkable (e.g., `/jobs?outlook=growing&metric=absolute&q=nurse`, `/compare?type=economy&ids=india,germany,united-states`, `/skills?quadrant=emerging&heatmap=core`).
3. **Deep Anchor Links:** Charts, verification ledger items, and report artifacts expose stable `#anchor` targets (e.g., `/jobs#FIG-2.2`, `/sources#VL-006`, `/methodology#annex-equations`).

---

## 2. Canonical Route Registry (`30` Routes Across `24` Route Families)

| Route ID | URL Pattern | Page Title Pattern | Mode | Primary Datasets | Planned Stage |
|---|---|---|---|---|---|
| `RT-HOME` | `/` | FutureWork 2032 — Understand the Changing World of Work | A | `DS-META`, `DS-GLOBAL-EMP`, `DS-MACRO`, `DS-EDU-CONCEPTS`, summary slices | Stage 5 |
| `RT-DISCOVER` | `/discover` | Discover — Guided Journeys Into 2032 | A | `DS-EDU-CONCEPTS`, `DS-GLOBAL-EMP`, `DS-GLOSSARY` | Stage 5 |
| `RT-OVERVIEW` | `/overview` | Global Employment Overview (2027–2032) | B | `DS-GLOBAL-EMP`, `DS-MACRO`, `DS-TRAINING` (`Fig 3.15`) | Stage 5 |
| `RT-TRENDS` | `/trends` | Forces of Change — 25 Macrotrends | B | `DS-MACRO`, `DS-PARTNERS` (`NVIDIA B1.1`) | Stage 6 |
| `RT-TREND-DETAIL` | `/trends/:trendId` | `:Trend` — Macrotrend Impact Profile | B | `DS-MACRO`, `DS-ENTITY-LINKS` | Stage 6 |
| `RT-JOBS` | `/jobs` | Jobs Explorer — 158 Occupations | B | `DS-JOBS`, `DS-MACRO` | Stage 6 |
| `RT-JOB-DETAIL` | `/jobs/:occupationId` | `:Occupation` — Role Outlook & Connections | B | `DS-JOBS`, `DS-TRANSITIONS`, `DS-AI`, `DS-ENTITY-LINKS` | Stage 6 |
| `RT-SKILLS` | `/skills` | Skills Explorer — 34 Skills & Industry Heatmaps | B | `DS-SKILLS`, `DS-PARTNERS` (`Coursera`, `BetterUp`, `Indeed`) | Stage 6 |
| `RT-SKILL-DETAIL` | `/skills/:skillId` | `:Skill` — Demand, Scarcity & Sector Heatmap | B | `DS-SKILLS`, `DS-ENTITY-LINKS`, `DS-GLOSSARY` | Stage 6 |
| `RT-AI` | `/ai` | AI & Automation Explorer | B | `DS-AI`, `DS-MACRO`, `DS-JOBS`, `DS-SKILLS`, `DS-PARTNERS` (`ADP`, `Handshake`, `NVIDIA`), `sectorExplorerIndex`, `geoExplorerIndex` | Stage 8A (Live) |
| `RT-TRANSITIONS` | `/transitions` | Career Transitions Explorer | B | `DS-TRANSITIONS`, `DS-JOBS`, `DS-PARTNERS` (`LinkedIn`) | Stage 8B (Live) |
| `RT-ECONOMIES` | `/economies` | Economy Explorer — 55 Covered Economies | B | `DS-GEO-META`, `DS-PROFILE-REGISTRY`, `DS-BENCHMARKS` | Stage 7A |
| `RT-ECONOMY-DETAIL` | `/economies/:economyId` | `:Economy` — 2027–2032 Workforce Profile | B | `economies/:slug.json`, `DS-GEO-META`, `DS-BENCHMARKS`, `DS-ENTITY-LINKS` | Stage 7A |
| `RT-REGIONS` | `/regions` | Region Explorer — 9 Global Regions | B | `DS-PROFILE-REGISTRY`, `regions/*.json`, `DS-BENCHMARKS` | Stage 7A |
| `RT-REGION-DETAIL` | `/regions/:regionId` | `:Region` — Regional Workforce Profile | B | `regions/:slug.json`, `DS-PROFILE-REGISTRY`, `DS-BENCHMARKS` | Stage 7A |
| `RT-INDUSTRIES` | `/industries` | Industry Explorer — 28 Sectors | B | `DS-PROFILE-REGISTRY`, `DS-TRAINING` (`Figs 3.16, 3.18`), `DS-SKILLS` (`Fig 3.9`) | Stage 7B |
| `RT-INDUSTRY-DETAIL` | `/industries/:industryId` | `:Industry` — Sector Workforce Profile | B | `industries/:slug.json`, `DS-ENTITY-LINKS`, `DS-BENCHMARKS` | Stage 7B |
| `RT-CLUSTERS` | `/clusters` | Industry Cluster Explorer — 17 Clusters | B | `DS-PROFILE-REGISTRY`, `DS-ENTITY-LINKS` (`Table A1`) | Stage 7B |
| `RT-CLUSTER-DETAIL` | `/clusters/:clusterId` | `:Cluster` — Cluster Workforce Profile | B | `clusters/:slug.json`, `DS-ENTITY-LINKS`, `DS-BENCHMARKS` | Stage 7B |
| `RT-WORKFORCE` | `/workforce` | Workforce Training & Strategies Explorer | B | `DS-STRATEGIES`, `DS-TRAINING`, `DS-PARTNERS` (`Indeed`, `Workhuman`, `ADP`), `geoExplorerIndex`, `sectorExplorerIndex`, lazy Part II profiles | Stage 8C (Live) |
| `RT-COMPARE` | `/compare` | Comparison Centre — Side-by-Side Explorer | B | `DS-COMPATIBILITY`, `DS-BENCHMARKS`, lazy-loaded selected JSONs | Stage 10 (Live) |
| `RT-NAVIGATOR` | `/career-navigator` | Career Navigator — Personal Exploration Guide | B | `DS-JOBS`, `DS-SKILLS`, `DS-TRANSITIONS`, `DS-TRAINING`, optional `economies/*.json` | Stage 10 (Live) |
| `RT-STORIES` | `/stories` | Interactive Stories — FutureWork 2032 | A | `storyCatalog.ts` (`14` visual essays) | Stage 9 (Live) |
| `RT-STORY-DETAIL` | `/stories/:storySlug` | `:StoryTitle` — FutureWork 2032 | A | `storyContent.ts` + lazy story-specific Part I / summary index slice | Stage 9 (Live) |
| `RT-REPORT` | `/report` | Report Library — 345-Page Coverage Map | C | `DS-CHAPTERS`, `DS-META`, `DS-PROFILE-REGISTRY` | Stage 11 (Live) |
| `RT-REPORT-CHAPTER` | `/report/:chapterId` | `:ChapterTitle` — Report Library | C | `DS-CHAPTERS`, chapter-matched validated slices | Stage 11 (Live) |
| `RT-REPORT-SECTION` | `/report/:chapterId/:sectionId` | `:SectionTitle` — Report Reference | C | `DS-CHAPTERS`, exact artifact & provenance index | Stage 11 (Live) |
| `RT-GLOSSARY` | `/glossary` | Glossary — Plain-Language & Technical Terms | C | `DS-GLOSSARY`, `DS-EDU-CONCEPTS` | Stage 11 (Live) |
| `RT-METHODOLOGY` | `/methodology` | Research Methodology & Data Equations | C | `DS-METHODOLOGY`, `DS-META` (`100` Endnotes) | Stage 11 (Live) |
| `RT-SOURCES` | `/sources` | Sources, Provenance & Verification Ledger | C | `data/verification/*`, `data/metadata/*`, `VERIFICATION_LEDGER` (`VL-001`–`VL-023`) | Stage 11 (Live) |
| `RT-ABOUT` | `/about` | About FutureWork 2032 & Permissions | C | `DS-META`, independent project & `VL-001` disclosure | Stage 4 |
| `RT-BOOKMARKS` | `/bookmarks` | Saved Insights & Reading Progress | All | `localStorage` bookmarks + entity title lookup | Stage 4 |
| `RT-SEARCH` | `/search` | Search FutureWork 2032 | All | `search-index.json` (lazy `Fuse.js` bundle) | Stage 4 |

---

## 3. Cross-Cutting Route Contracts

* **Loading Strategy:** Route-level `React.lazy()` code splitting plus dynamic `import()` / `fetch()` of individual Part II JSON files (`economies/*.json` ~18 KB each). Only `DS-META`, light navigation registries, and active route slices load on mount.
* **Empty / Unknown Entity States:** Any invalid `:slug` (`/economies/mars`, `/jobs/unknown`) renders a dedicated `EntityNotFoundState` preserving header/search and, for uncovered real countries (`Sri Lanka`, `Nepal`, etc.), displays the explicit `VL-010` coverage explanation rather than a generic 404.
* **Error Boundary Contract:** Every route wraps data fetching in a `DataErrorBoundary` displaying exact dataset ID failure, retry button, and link to `/sources`.
* **SEO & Canonical Metadata:** Route-aware `<title>` and `<meta name="description">` populated per route using template variables (`document.title` + optional React Helmet/Vite head plugin in Stage 4/13).
