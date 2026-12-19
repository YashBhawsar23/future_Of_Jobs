# Forces of Change Implementation (`/trends` · `/trends/:trendId`) — FutureWork 2032

> **Stage:** Stage 6A Deliverable  
> **Routes:** `/trends` ([`TrendsPage.tsx`](file:///f:/Future%20of%20Work%202032/src/routes/TrendsPage.tsx)) · `/trends/:trendId` ([`TrendDetailPage.tsx`](file:///f:/Future%20of%20Work%202032/src/routes/TrendDetailPage.tsx))  
> **Adapter Module:** [`stage6TrendsAdapter.ts`](file:///f:/Future%20of%20Work%202032/src/lib/data/stage6TrendsAdapter.ts)

---

## 1. Validated Data Foundation & Integrity Safeguards

All metrics load lazily on route entry from `macrotrends.json` (`DS-MACRO`), `external-research.json` (`DS-PARTNERS` — `PARTNER-NVIDIA`), and on detail views `entity-relationships.json` (`DS-ENTITY-LINKS`), without loading any Part II individual profile JSONs:

1. **All 5 Macrotrend Families & 25 Individual Trends:**
   - Covers `Technological transformation`, `Demographic change and labour supply`, `Geopolitics and geoeconomics`, `Macroeconomic and market context`, and `Climate and energy`.
   - **Geopolitics Explicit `unavailable` Guard:** Because the report omits an aggregate "any geopolitics trend selected" percentage in Section 1.2 prose (p. 17), `fam.anyTrendSelectedPct.value === null` renders cleanly as **"Not reported"** rather than `"0%"` or a bare `"%"`.
2. **Strict Denominator Separation:**
   - **Employer Selection (`Fig 1.1`):** Share of all `1,568` surveyed large firms citing a driver.
   - **Net Business Expectation (`Fig 1.2`):** Net percentage-point balance among *employers selecting that driver* (not total employers).
   - **Attributed Formal Job Shifts (`Fig 2.5`):** Formal additions (`+`), displacements (`−`), and net balances (`M`), alongside explicit disclosure of **`116M` unattributed gross churn** (pp. 28–30).
   - Never confounds `"% of surveyed employers"` with `"% of workers displaced"`, and never sums overlapping family combinations (`Fig 1.4`).

---

## 2. Implemented Explorer Features (`/trends`)

* **Editorial Intro & `AdaptiveProse`:** Local + global `ELI5 / Simplified / Detailed` switching with persistent denominator warning and 4 KPI summary anchors (`25` macrotrends, `89%` tech family selection, `116M` unattributed churn, `89%` multi-force firms).
* **5 Interactive Family Cards (`#families`):** Toggle URL `?family=<id>` filtering with Lucide icons, family-level net job attribution, and clean `"Not reported"` state where unaggregated.
* **Interactive Multi-Metric Chart & Accessible `[Data Table]` (`#ranking-chart`):**
  - Searchable across all 25 trends (`?q=`), sortable by citation share, net impact (`pp`), net jobs (`M`), created jobs (`M`), or alphabetical order (`?sort=`, `?dir=asc|desc`), with URL-synced state and 1-click **Reset**.
  - `SegmentedControl` toggles **Employer Share (%)**, **Business Impact (pp)**, and **Attributed Jobs (M)** inside `ChartFrame`, preserving exact `PrecisionBadge` (`Published` vs. `~ Est.`) and `SourceCitation` evidence drawers.
* **Searchable Directory (`#directory`):** Direct links into every `/trends/:trendId` detail route.
* **How Trends Combine (`#combinations`):** Preserves `Fig 1.4` (`21` combinations) and simultaneous family count distribution (`89%` selecting `2–5` families) with explicit anti-summation caveats.
* **External Partner Spotlight (`#nvidia-spotlight`):** Isolates `NVIDIA Inception Box 1.1` (`pp. 15–16`) inside a clear `VL-009` sample-population banner.

---

## 3. Trend Detail Views (`/trends/:trendId`)

Each canonical trend route provides `BookmarkButton` (`category: 'trend'`), three-level plain-language `AdaptiveProse`, `Employer Selection & Impact Polarity` (`Figs 1.1–1.2`), `Attributed Formal Job Shifts` (`Fig 2.5`), cross-report entity linkage counts (`DS-ENTITY-LINKS`), an explicit notice explaining why job-by-trend or skill-by-trend regression tables are not fabricated, sibling family links, and graceful `EmptyState` for unknown slugs.
