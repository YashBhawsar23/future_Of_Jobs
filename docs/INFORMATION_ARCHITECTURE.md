# Information Architecture — FutureWork 2032

> **Stage:** Stage 3A Deliverable  
> **Machine-Readable Counterpart:** [`data/design/navigation.json`](file:///f:/Future%20of%20Work%202032/data/design/navigation.json)  
> **Core Principle:** Organize 345 pages and 129 validated JSON files behind a clean 5-slot primary header (`Discover`, `Explore`, `Stories`, `Career Navigator`, `Report`) so users never confront a cluttered 30-link admin sidebar.

---

## 1. Three-Mode Structural Backbone

| Experience Mode | Audience Focus | Header Entry | Core Modules Included |
|---|---|---|---|
| **Mode A — Discover** | Ordinary readers, students, educators | `Discover` (`/discover`), `Stories` (`/stories`), `/` | Homepage narrative, Discover hub, 12 interactive scrollytelling stories, *100 Workers* & *AI Task* demos |
| **Mode B — Explore** | Job seekers, workers, managers, learners | `Explore` mega-menu, `Career Navigator` | Global Overview, Forces of Change (`25` trends), Jobs (`158`), Skills (`34` + heatmaps), AI & Automation, Career Transitions, Economies (`55`), Regions (`9`), Industries (`28`), Clusters (`17`), Workforce Strategies, Comparison Centre |
| **Mode C — Research** | Economists, analysts, fact-checkers | `Report` (`/report`) + Footer Utility Links | Full 345-page Report Library hierarchy, Methodology & Endnotes (`100`), Sources & Verification Ledger (`VL-001`–`VL-021`), Glossary (`48+`), About & Permissions |

---

## 2. Primary Navigation & Global Controls

### Desktop Header (`>= 1024px`, single 64px sticky row)
* **Left — Brand Lockup:** Minimal geometric emblem + `FutureWork 2032` wordmark (`/`), subtle `"Independent Research Edition"` micro-badge on wider viewports.
* **Center — 5 Primary Nav Items:**
  1. `Discover` → `/discover`
  2. `Explore` → Opens structured 3-column **Explore Mega-Menu** (grouped semantically, never an undifferentiated 12-item vertical dump):
     * *Macro & Labour Markets:* Global Employment Overview (`/overview`), Forces of Change (`/trends`), Workforce Strategies (`/workforce`)
     * *Jobs, Skills & AI:* Jobs Explorer (`/jobs`), Skills Explorer (`/skills`), AI & Automation (`/ai`), Career Transitions (`/transitions`)
     * *Geographies & Sectors:* Economies (`55`) (`/economies`), Regions (`9`) (`/regions`), Industries (`28`) (`/industries`), Industry Clusters (`17`) (`/clusters`), Comparison Centre (`/compare`)
  3. `Career Navigator` → `/career-navigator`
  4. `Stories` → `/stories`
  5. `Report` → `/report`
* **Right — Persistent Utility Controls (max 4 compact controls):**
  1. **Search Trigger (`⌘K` / `/search`):** Instant command palette indexing all report entities.
  2. **Explanation Level Switcher Pill:** Segmented or compact dropdown (`ELI5` | `Simplified` | `Detailed`), persisted in `localStorage`.
  3. **Bookmarks Badge (`/bookmarks`):** Saved charts, profiles, stories, and library sections (`localStorage` count badge when `>0`).
  4. **Theme Toggle:** Sun/Moon segmented icon button (`Light: Editorial Intelligence` ↔ `Dark: Midnight Intelligence`).

### Why This Header Structure Works Better Than a Flat Top Bar
* Keeping top-level links at **5** stops visual overload for first-time citizens while keeping every single Explore module **1 click away** inside the grouped mega-menu.
* Putting `Career Navigator` at top level honors the platform tagline (*"Discover where you belong in it"*).
* Keeping `Glossary`, `Methodology`, `Sources`, and `About` in the Footer + `/report` sub-navigation avoids academic intimidation on first arrival while preserving 1-click transparency from every chart's `Evidence Drawer`.

---

## 3. Sitemap Hierarchy

```text
/ (Homepage — Interactive Documentary Entry)
├── /discover (Mode A Curated Learning Pathways)
├── /stories (Interactive Stories Hub)
│   └── /stories/:storyId (12 Scroll-Driven Stories)
├── /career-navigator (Local-Only 4-Zone Career Guide)
├── /overview (Global Employment Overview 2027–2032)
├── /trends (Forces of Change — 5 Families, 25 Macrotrends)
│   └── /trends/:trendId
├── /jobs (Jobs Explorer — 158 Occupations)
│   └── /jobs/:occupationId
├── /skills (Skills Explorer — 34 Skills + 34×28 Heatmaps)
│   └── /skills/:skillId
├── /ai (AI & Automation Explorer + Illustrative Task Simulator)
├── /transitions (Career Transitions & O*NET Pathways)
├── /economies (55 Economies Directory + SVG World Map)
│   └── /economies/:economyId
├── /regions (9 Regional Profiles)
│   └── /regions/:regionId
├── /industries (28 Industry Profiles)
│   └── /industries/:industryId
├── /clusters (17 Industry Cluster Profiles + Table A1 Map)
│   └── /clusters/:clusterId
├── /workforce (Workforce Strategies & Employer Priorities)
├── /compare (Side-by-Side Compatible Comparison Centre)
├── /report (Complete 345-Page Report Library)
│   └── /report/:chapterId (10 Divisions/Chapters)
│       └── /report/:chapterId/:sectionId (Subsections & Artifacts)
├── /glossary (48+ Terms with Level 1–3 Definitions)
├── /methodology (Survey Design, Equations, Sampling & Caveats)
├── /sources (Attribution, Provenance Audit & Verification Ledger VL-001–VL-021)
├── /about (Project Mission, Independent Status & Permissions Notice)
├── /search (Dedicated Full-Page Search Results + Deep Filters)
└── /bookmarks (Saved Insights, Profiles & Reading Progress)
```

---

## 4. Breadcrumb, Cross-Linking & Related Content Strategy

### Breadcrumbs
* Shown on **detail pages** (`/jobs/:id`, `/skills/:id`, `/economies/:id`, `/report/:ch/:sec`, `/stories/:id`, `/trends/:id`, `/industries/:id`, `/clusters/:id`, `/regions/:id`) and **Mode B/C explorer pages**; **omitted** on `/`.
* Pattern: `Home > Explore > Economies > India` (max 4 levels; truncates middle segments on `< 480px` mobile screens with back-link to parent hub).

### Contextual Cross-Linking ("Lateral Intelligence Bridges")
Every detail page includes a structured **Connected Intelligence** band (max 3–4 links, never sprawling tag clouds) backed by [`entity-relationships.json`](file:///f:/Future%20of%20Work%202032/data/validated/part2/entity-relationships.json):
* **Economy Detail →** Parent Region (`/regions/:id`), Compare CTA (`/compare?type=economy&ids=...`), Top matching Part I occupations (`/jobs/:id`), Relevant story (e.g., India story).
* **Occupation Detail →** Linked macrotrends (`/trends/:id`), Transition pathways (`/transitions?role=...`), AI depth context (`/ai?family=...`), Top Part II appearances (which economies/industries list it in Key Roles).
* **Skill Detail →** Industry heatmap slice + Top 5 countries/industries listing it in Core or Rising Skills, Career Navigator prefill link.
* **Industry Detail →** Parent Cluster (`/clusters/:id` via `Table A1`), Skill heatmap filter (`/skills?industry=...`), Compare Industries CTA.

---

## 5. Global Search Architecture (`/search` & `⌘K` Command Modal)

* **Engine:** Client-side `Fuse.js` using a pre-built lightweight index (`search-index.json` generated at build time, lazy-fetched on first `⌘K` open or focus—zero impact on initial Homepage bundle).
* **Indexed Entity Groups (Ranked & Badged):**
  1. `Occupations` (`158` canonical + `2` Aviation crew roles tagged `VL-018`)
  2. `Skills` (`34` skills + `5` New Economy families)
  3. `Economies` (`55` covered + explicit lookup notice for ~140+ uncovered countries pointing to `VL-010`)
  4. `Industries` (`28`) & `Industry Clusters` (`17`) & `Regions` (`9`)
  5. `Macrotrends` (`25` trends + `5` families)
  6. `Stories` (`12`) & `Report Sections` (`10` divisions + `71` Part I artifacts)
  7. `Glossary & Concepts` (`48+` terms + `8` concepts)
* **Disambiguation:** Searching `"AI"` groups results cleanly across *Skills (`AI and big data`, `AI literacy`)*, *Module (`/ai`)*, *Macrotrend (`Technological transformation`)*, and *Stories (`Will AI take everyone's job?`)*.

---

## 6. Mobile Navigation & Footer Architecture

### Mobile Navigation (`< 1024px`)
* **Top Bar (`56px`):** Brand mark (`FutureWork 2032`), compact Search icon, Level badge (`L2`), Menu hamburger button.
* **Slide-Over Navigation Drawer (`100vh`):**
  * Top row: Theme Switcher + 3-Level Explanation selector (`ELI5 / Simplified / Detailed`).
  * Primary section tabs: `Discover`, `Career Navigator`, `Stories`, `Report Library`.
  * Collapsible `Explore` accordions matching the 3 desktop groups (`Macro & Labour`, `Jobs, Skills & AI`, `Geographies & Sectors`) + `Bookmarks`.
  * Persistent footer reminder inside drawer: `"Independent educational project — not an official WEF site."`

### Footer Architecture (4 Balanced Columns + Attribution Bar)
* **Col 1 — Platform:** `Home`, `Discover`, `Interactive Stories`, `Career Navigator`, `Search`, `Bookmarks`.
* **Col 2 — Explorers:** `Global Overview`, `Forces of Change`, `Jobs (158)`, `Skills (34)`, `AI & Automation`, `Transitions`, `Workforce Strategies`, `Comparison Centre`.
* **Col 3 — Profiles:** `Economies (55)`, `Regions (9)`, `Industries (28)`, `Industry Clusters (17)`.
* **Col 4 — Research & Transparency:** `Report Library (345 pp.)`, `Glossary`, `Methodology`, `Sources & Verification Ledger`, `About & Permissions`.
* **Bottom Attribution Bar:** Explicitly displays:
  > *"FutureWork 2032 is an independent educational data-journalism project interpreting findings from the World Economic Forum Future of Jobs Report 2027 (December 2026). It is not affiliated with, endorsed by, or an official publication of the World Economic Forum. Public release subject to source copyright/data-reuse clearance (`VL-001`)."*
