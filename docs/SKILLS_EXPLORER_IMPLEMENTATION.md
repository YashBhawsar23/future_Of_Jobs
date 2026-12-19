# Skills Explorer Implementation (`/skills` · `/skills/:skillId`) — FutureWork 2032

> **Stage:** Stage 6C Deliverable  
> **Routes:** `/skills` ([`SkillsPage.tsx`](file:///f:/Future%20of%20Work%202032/src/routes/SkillsPage.tsx)) · `/skills/:skillId` ([`SkillDetailPage.tsx`](file:///f:/Future%20of%20Work%202032/src/routes/SkillDetailPage.tsx))  
> **Adapter & Visual Modules:** [`stage6SkillsAdapter.ts`](file:///f:/Future%20of%20Work%202032/src/lib/data/stage6SkillsAdapter.ts) · [`SkillVisuals.tsx`](file:///f:/Future%20of%20Work%202032/src/components/charts/SkillVisuals.tsx)

---

## 1. Validated Data Foundation & Scope

Loads lazily from `skills.json` (`DS-SKILLS`), `training-and-roi.json` (`DS-TRAINING` `Fig 3.15`), `external-research.json` (`DS-PARTNERS` `Coursera Box 3.4`), and on detail pages `entity-relationships.json` (`DS-ENTITY-LINKS`), with zero Part II individual profile JSON preloading:

* **All `34` Canonical Skills** organized across **5 skill categories** and **4 2032 portfolio quadrants** (`Core skills 2032`, `Emerging Skills`, `Steady skills`, `Out of focus skills`).
* **`40%` Core Skill Disruption (`Fig 3.1`, p. 35)** visualized above the fold via `SkillCore40Strip` alongside `AdaptiveProse` clarifying **upskilling** vs. **reskilling**.
* **Calibrated Industry Heatmaps (`Figs 3.4, 3.8, 3.12`):** Full `2,856`-cell exploration detailed in [`HEATMAP_IMPLEMENTATION.md`](file:///f:/Future%20of%20Work%202032/docs/HEATMAP_IMPLEMENTATION.md).
* **Mandatory Caveats (`VL-003`, `VL-008`, `VL-009`):** Surface `±1–2 pp` heatmap interpolation tolerance, Chapter 4 O*NET taxonomy exclusion for 5 emerging AI/energy skills (`VL-008`), and Coursera sample population isolation (`Box 3.4`).

---

## 2. Interactive Explorations (`/skills`)

1. **Multi-Metric Skill Ranking (`#skills-ranking`):**
   - Search across all 34 skills (`?q=`), filter by category (`?category=`) and 2032 quadrant (`?quadrant=`), flip High ↔ Low direction (`?dir=`), and toggle 5 metrics (`Net Rise (pp)`, `Core 2027 (%)`, `Rising (%)`, `Declining (%)`, `Hard-to-Hire (%)`).
   - Renders clean accessible horizontal bar ranking inside `ChartFrame` (`#FIG-SKILLS-RANK`) with full sortable `[Data Table]` view (`Core %`, `Rising %`, `Stable %`, `Decreasing %`, `Net pp`, `Hard-to-Hire %`).
2. **2032 Quadrant Portfolio Scatter (`#skills-quadrant` · `Fig 3.13`):**
   - [`SkillQuadrantScatterSvg`](file:///f:/Future%20of%20Work%202032/src/components/charts/SkillVisuals.tsx) leverages lazy `d3-scale` (`scaleLinear`, `scaleSqrt`) and `d3-array` (`median`) — split into `vendor-d3` (`9.93 kB` gz, zero homepage cost).
   - Uses `<svg role="group">` containing keyboard-focusable `<circle role="button">` bubbles paired with a live side inspector displaying Core 2027 %, Net Rise (`pp`), Global H2H %, and Core H2H Bubble Size (`±2 pp` note) plus direct profile link.
3. **34×28 Industry Heatmaps (`#skills-heatmaps`):** Seamless toggle across `Fig 3.4`, `Fig 3.8`, and `Fig 3.12` with active-cell `SourceCitation` drawer (`VL-003`).
4. **Reskilling & Coursera Context (`#training-partners`):** Embeds the interactive `Fig 3.15` `100-Worker` waffle beside an isolated `Coursera Box 3.4` (`VL-009`) panel.
5. **All 34 Skill Cards (`#skills-directory`):** Accessible directory linking directly to `/skills/:skillId`.

---

## 3. Skill Detail Routes (`/skills/:skillId`)

Each skill detail route includes:
* Plain-language explanation & labeled **"Everyday Practical Example (Educational Illustration — Not a Survey Finding)"** (`getSkillEducationalCopy`, `getSkillThreeLevelProse`).
* `BookmarkButton` (`category: 'skill'`), `PrecisionBadge`, global `SourceCitation`, and explicit `VL-008` callout when viewing any of the 5 O*NET-excluded AI/energy skills.
* 4-stat snapshot (`Core 2027`, `Net Change`, `Hard-to-Hire Overall`, `~Hard-to-Hire Among Core`).
* Sortable `ChartDataTable` across **all 28 industries** combining `Fig 3.4`, `Fig 3.8`, and `Fig 3.12` with `~` uncertainty prefix and `resolveHeatmapCellProvenance` citation modal.
* Regional Net Evolution Spread (`Fig 3.7`, 9 regions) and Part II occurrence summary (`entity-relationships.json`), plus an explicit notice rejecting fabricated study-hour or salary claims.
