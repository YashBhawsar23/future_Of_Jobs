# Comparison Centre UX (`/compare`) — FutureWork 2032

> **Stage:** Stage 3C Deliverable  
> **Schema Authority:** [`comparison-compatibility.json`](file:///f:/Future%20of%20Work%202032/data/validated/part2/comparison-compatibility.json) & [`global-benchmarks.json`](file:///f:/Future%20of%20Work%202032/data/validated/part2/global-benchmarks.json)

---

## 1. Compatibility Matrix (6 Supported Modes, 5 Prohibited Pairings)

### Supported Side-by-Side Comparisons (`2` to `4` Entities, Plus Optional Global Benchmark Overlay)
| Mode ID | Entities Compared | Validated Compatible Metrics | Denominator / Horizon Alignment |
|---|---|---|---|
| `CMP-ECON` | Economy vs Economy (`55`) + Global Diamond | Macrotrends (`25`), Churn & Key Roles, 100-Worker Upskilling (`4`), AI Productivity (`7`), Top-5 Ranked Lists (overlap check) | `% of employers operating in economy (>=100 local staff)`, `2027–2032` |
| `CMP-REG` | Region vs Region (`9`) + Global Diamond | Same 6 metric groups across headquarters-based regions | `% of employers headquartered in region`, `2027–2032` |
| `CMP-IND` | Industry vs Industry (`28`) + Global Diamond | Part II 6 metric groups + Part I `34×28` Skill Heatmaps (`~ ±1–2 pp`) & `Fig 3.16` 100-Worker | `% of employers within industry` (`VL-002`: no sector headcounts) |
| `CMP-CLUST` | Cluster vs Cluster (`17`) + Global Diamond | Same 6 Part II metric groups across Table A1 clusters | Cluster survey strata (not simple sums of member sectors) |
| `CMP-JOBS` | Occupation vs Occupation (`158` canonical) | `Creation %`, `Displacement %`, `Net Growth %`; Top-15 `Absolute Millions` (when both belong to `Fig 2.3`, else explicit `"Outside Top 15"` note) | Formal global taxonomy (`1.48B` base), `2027–2032` |
| `CMP-SKILLS` | Skill vs Skill (`34` skills) | `Core Share 2027 %`, `Net Increase 2027–2032 pp`, `Hard-to-Hire %`, Regional spread (`9`), Industry slice (`28`) | `% of employers globally / by sector` |

### Prohibited / Guarded Pairings (`CompatibilityGuardBanner` Explains Why)
1. **Unweighted Economy Average → Region (`VL-019`):** Blocked; explains `operating in` vs `headquartered in` sampling bias.
2. **Sector Headcount Sorting/Comparison (`VL-002`):** Blocked; total employee headcounts per industry are absent from the PDF.
3. **WEF Employer % vs Partner Boxes (`VL-009`):** Never combined in one bar series; shown only in isolated contextual cards.
4. **Top-5 Truncated List Zero-Imputation:** If Economy A lists *Analytical thinking* in Top-5 and Economy B does not, Economy B renders `"Outside Top 5 (Not Reported)"` rather than `0%`.
5. **Part I % vs Part II Top-15 Millions Mixing:** Units (`%` vs `Millions`) never share one Y/X axis.

---

## 2. Layout & Responsive Comparison Choreography

* **Sticky Selection Header (`max 4` slots):** URL-synced (`?type=economy&ids=nigeria,brazil,germany&benchmark=true`), starting neutral or offering diverse opt-in presets (*"Nigeria vs Brazil vs Germany"*, *"Care Services vs Retail vs Manufacturing"*, *"Nurses vs Farmworkers vs Software Developers"*).
* **Visual Mode:** Synchronized grouped horizontal bar charts & diverging global-delta dot plots (`vs Global Benchmark` toggle) + **Metric Parity Summary Strip**.
* **Mobile (`320–767px`):** Multi-column matrix collapses into stacked per-metric mini bar blocks (e.g., *Upskilling Unlikely*: Economy A `12%`, Economy B `16%`, Economy C `15%`) with exact horizontal tabular comparison accessible via `Data Table` toggle.
