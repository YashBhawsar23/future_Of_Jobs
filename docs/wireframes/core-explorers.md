# Wireframes: Homepage, Overview, Jobs & Skills (`01`–`06`)

---

## 01. Homepage (`/`)
```text
DESKTOP (1280px)
+-----------------------------------------------------------------------+
| [Logo FutureWork 2032]  Discover  Explore v  Career Nav  Stories  Rep |
|                         [⌘K Search] [L2 Simpl v] [Bookmarks] [Theme]  |
+-----------------------------------------------------------------------+
|                  Understand the changing world of work.               |
|                     Discover where you belong in it.                  |
|      [Explore Future of Work]         [Find Your Path ->]             |
|   +217M Created   |   -128M Displaced   |   +89M Net (1.48B formal)   |
+-----------------------------------------------------------------------+
| SECTION 2: THE CHANGING WORLD OF WORK                                 |
| [Editorial Prose 45%]        | [HeadlineWaterfall + ChartFrame 55%]   |
| (Adaptive L1/L2/L3 copy)     | [Net | Churn]   [Chart | Data Table]   |
| Link -> /overview            | Footer: Fig 2.1 · pp.22 · [Evidence]   |
+-----------------------------------------------------------------------+
| SECTION 3..7: Macrotrends Band -> Jobs % vs M -> 40% Skills ->        |
|               AI Task Demo -> 100 Workers Grid (36/31/19/14)          |
+-----------------------------------------------------------------------+
| SECTION 8..11: World Preview -> Featured Stories -> Navigator -> Trust|
+-----------------------------------------------------------------------+

MOBILE (375px)
+-------------------------------+
| [FW2032]   [Search] [L2] [≡]  |
+-------------------------------+
| Headline Display (36px)       |
| [217M] [-128M] [+89M]         |
| [Explore] [Find Your Path]    |
+-------------------------------+
| Section 2 Prose (66ch auto)   |
| [ChartFrame: Waterfall]       |
| [Chart | Table]  [Evidence v] |
+-------------------------------+
```

## 02. Global Overview (`/overview`)
```text
DESKTOP (1280px)
+-----------------------------------------------------------------------+
| Breadcrumb: Home > Explore > Global Overview                          |
| H1: Global Employment Outlook 2027–2032        [Scope: 1.48B Formal]  |
+-----------------------------------------------------------------------+
| [KPI: 217M Created] [KPI: 128M Displaced] [KPI: +89M Net] [23.3% Churn]|
+-----------------------------------------------------------------------+
| [ChartFrame: Interactive 1,480M Formal Waffle & Waterfall]            |
+-----------------------------------------------------------------------+
| [Macrotrend Attribution (Fig 2.6)] | [ILO Observed Context Card]      |
| (Employer expectations 2027–2032)  | (Youth unemp, informal sector)   |
+-----------------------------------------------------------------------+
| [Methodological Limitations & VL-006 China-Multiplier Note]           |
+-----------------------------------------------------------------------+
```

## 03. Jobs Explorer (`/jobs`)
```text
DESKTOP (1280px)
+-----------------------------------------------------------------------+
| H1: Jobs Explorer (158 Canonical Occupations)                         |
| [! Caution Banner: Percentage Growth Rate != Total Millions Created]  |
+-----------------------------------------------------------------------+
| [Search roles...] [Outlook: All v] [Metric: % Rate | Abs M] [Sort v]  |
+-----------------------------------------------------------------------+
| Sidebar/Facets (240px) | Main ChartFrame (1020px)                     |
| - Fastest Top 15       | [OccupationBarbell Zero-Centered]            |
| - Has Fig 2.3 Millions |  AI/ML Specialists   [---|===== +80%~]       |
| - Job Family           |  Farmworkers         [===|====== +35M~]      |
| - Reset Filters        |  Cashiers/Clerks     [====|- -- -14M~]       |
|  (Note: Aviation VL-018| [Chart | Sortable Table]  [Evidence: Fig 2.2]|
+-----------------------------------------------------------------------+

MOBILE (375px): Filter bar becomes [Search] + [Filters (2) btn] modal;
each row renders Role Name -> [Created +X% | Displaced -Y% | Net +Z%] pill
```

## 04. Occupation Detail (`/jobs/:occupationId`)
```text
DESKTOP (1280px)
+-----------------------------------------------------------------------+
| Home > Explore > Jobs > AI and Machine Learning Specialists  [Save]   |
| H1: AI and Machine Learning Specialists  [Growing] [Tech & AI Family] |
+-----------------------------------------------------------------------+
| [Creation ~+XX%]  [Displacement ~-Y%]  [Net Growth ~+Z%]  [Abs M / —] |
+-----------------------------------------------------------------------+
| Role Churn Dumbbell vs Global | Transition Tiers (Ch.4) / Scope Note  |
+-----------------------------------------------------------------------+
| AI Deployment Depth (Ch.5)    | Part II Key Role Appearances (55 Econ)|
+-----------------------------------------------------------------------+
```

## 05 & 06. Skills Explorer (`/skills`) & Skill Detail (`/skills/:skillId`)
```text
SKILLS EXPLORER DESKTOP (1280px)
+-----------------------------------------------------------------------+
| H1: Skills Explorer (34 New Economy Skills)                           |
| [Category: All 5] [View: 2032 Quadrant | Evolution | Scarcity | Heat] |
+-----------------------------------------------------------------------+
| [ChartFrame: 4-Quadrant Bubble Scatter (Core 2027 vs Net Increase)]   |
+-----------------------------------------------------------------------+
| [ChartFrame: 34x28 Industry Heatmap Matrix]                           |
| [! Badge: ~ Colour-estimated (±1-2 pp, VL-003)] [Metric: Core/Rise/Sc]|
| Sticky Skill Col | Aerospace | Agri | Auto | Banking | IT | ... (28)  |
+-----------------------------------------------------------------------+
| [Isolated Partner Spotlights (VL-009): Coursera | BetterUp | Indeed]  |
+-----------------------------------------------------------------------+

SKILL DETAIL (`/skills/:skillId`)
+-----------------------------------------------------------------------+
| Breadcrumb > Analytical Thinking  | Plain Meaning + Example (L1/L2/L3)|
| [Core 2027 %] [Net Increase pp] [Hard-to-Hire %] [2032 Quadrant]      |
| [28-Industry Slice Bar/Heatmap (~ ±1-2 pp)] | [9-Region Bars]         |
| Co-selected Skills (Fig 3.5) | Career Navigator Deep Link             |
+-----------------------------------------------------------------------+
```
