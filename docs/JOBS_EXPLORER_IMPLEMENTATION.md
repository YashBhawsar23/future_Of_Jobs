# Jobs Explorer Implementation (`/jobs` · `/jobs/:occupationId`) — FutureWork 2032

> **Stage:** Stage 6B Deliverable  
> **Routes:** `/jobs` ([`JobsPage.tsx`](file:///f:/Future%20of%20Work%202032/src/routes/JobsPage.tsx)) · `/jobs/:occupationId` ([`OccupationDetailPage.tsx`](file:///f:/Future%20of%20Work%202032/src/routes/OccupationDetailPage.tsx))  
> **Adapter Module:** [`stage6JobsAdapter.ts`](file:///f:/Future%20of%20Work%202032/src/lib/data/stage6JobsAdapter.ts)

---

## 1. Verified Occupation Scope (`158` Canonical + `2` Aviation Roles)

1. **Canonical Part I Set (`occupations.json`):** Accounts for all **158 canonical occupations** (`128` growing, `4` steady/neutral, `26` declining per Stage 2A `VL-011` correction from preliminary `169` rows).
2. **Strict Separation of Relative Rates (`%`, `Fig 2.2`) vs. Headcount Volume (`Millions`, `Fig 2.3 Top 15`):**
   - All 158 occupations carry relative creation/displacement/net growth `%` rates (`geometry_estimated` at `±0.5 pp` vector calibration, `VL-005`).
   - Only **30 roles** (`15` largest additions + `15` largest displacements) carry headcount estimates in **Millions** (`Fig 2.3`). Switching to `Absolute Volume (M)` scopes transparently to those `30` reported roles; the remaining `128` retain `abs* === null` (`"Not in Top 15"` / `unavailable`) and are never coerced to `0`.
3. **Isolated Sector Aviation Roles (`VL-018`):** *Commercial pilots* and *Flight attendants* appear strictly in a dedicated `VL-018` Part II notice section via `entity-relationships.json`, keeping them separate from Part I global canonical rankings.

---

## 2. Implemented Explorer Features (`/jobs`)

* **Editorial Overview & KPI Strip:** Surfaces total `158` canonical roles, `128` growing, `26` declining, and `Fig 2.3` headcount leaders (`+81M / −31M` reported in Top 15 subset).
* **Filter, Search & Result-Limit Bar (`#jobs-ranking`):**
  - Supports keyword search (`?q=`), outlook subset (`all`, `growing`, `declining`, `stable`), sort order (`netDesc`, `netAsc`, `createdDesc`, `displacedDesc`, `name`), job family subset (`getUniqueJobFamilies`), and result limit (`Top 5 / 10 / 20 / 50 / All`), synced to URL search params with 1-click **Reset**.
  - Accessible `ChartFrame` (`#FIG-JOBS-RANKING`) with SVG diverging barbells (`OccupationBarbellList`) and sortable `[Data Table]` parity (`Creation`, `Displacement`, `Net`, plus precision & `SourceCitation`).
* **Focused Role Comparison (`#jobs-compare`):**
  - Allows selecting up to **3** canonical occupations via `"Compare"` buttons for side-by-side unit-verified review (`checkOccupationsComparable` helper enforcing uniform `%` denominator vs. explicit `"Not in Top 15"` null display in Millions).
  - Never synthesizes unsupported employability scores, local wage estimates, or AI takeover probabilities.
* **Complete Occupation Directory & Empty States (`#jobs-directory`):** Accessible card grid with growth/decline badges, `%` and optional Top-15 `M` summary, comparison toggle, and clean reset on unmatched queries.

---

## 3. Occupation Detail Routes (`/jobs/:occupationId`)

Displays `BookmarkButton` (`category: 'occupation'`), canonical rank and job family pill, three-level plain-language `AdaptiveProse` (`getOccupationPlainExplanation`), dual cards contrasting **Relative Rate (`Fig 2.2`)** vs. **Total Worker Volume (`Fig 2.3` / `MissingValueBlock`)**, matched Chapter 4 pathway tier summaries (`decliningRolesPathways`) where available without inventing unmapped transitions (`VL-008`), explicit notice of missing per-occupation wage/skill lists, related canonical occupations, and helpful `EmptyState` for non-canonical slugs (explaining `VL-018`).
