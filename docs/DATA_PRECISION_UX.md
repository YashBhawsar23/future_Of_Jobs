# Data Precision & Uncertainty UX — FutureWork 2032

> **Stage:** Stage 3C Deliverable  
> **Data Grounding:** Consolidated Stage 2A + 2B inventory = **`29,265` total datapoints** (`26,409` unique `ProvenanceRecord` items + `2,856` deterministic heatmap cells).  
> **Cardinal Rule:** Never disguise an estimated bar length or RGB colour reading as an exact published survey statistic—and never show `0` when data is missing.

---

## 1. Visual Taxonomy Across All 6 Consolidated Precision Categories

| Precision Category | Count | Source Examples | Numeric Format | Visual Indicator & Color | Tooltip / Evidence Disclosure |
|---|---|---|---|---|---|
| **`explicitly_published`** | `10,280` | Headline counts (`217M/128M/89M`), Part II churn & Top-5 labels, `DS-SKILLS` global/regional tables | Verbatim printed decimal/integer (`40%`, `217M`) | Clean figure; solid fill; crisp serif/sans indicator | `"Directly printed in report"` + exact page/table citation |
| **`independently_corroborated`** | `19` | Cross-checked Part II *Notable trends* matches (e.g., India prose + bars) & Fig 5.12 axis checks | Exact integer/decimal | Clean figure + subtle `"Corroborated"` check icon inside Evidence | Shows both PDF prose page & corroborated visual chart check |
| **`geometry_estimated`** | `16,080` | `Fig 2.2` (`158` roles), `Fig 2.3`, Part II `macrotrends_25` & `keyRoles` bar tracks | Leading **`~`** prefix (`~72%` / `~14.2%`), rounded to sensible 1-decimal or integer precision (`<= ±0.5 pp`) | Dotted underline or compact Amber `~ Est.` pill (`#925B0A` light / `#F0BE65` dark) | `"Recovered from PDF vector bar length (±0.5 pp calibration tolerance)"` |
| **`colour_estimated`** | `2,856` | `Figs 3.4, 3.8, 3.12` (`3 × 34 × 28` skill-by-industry heatmaps) | Leading **`~`** prefix (`~48%`) with **`±1–2 pp`** legend note | Distinct `~ ±1–2 pp` badge in `ChartFrame` header + soft dotted cell outline on focus | `"Estimated via calibrated RGB heatmap ramp interpolation (±1–2 pp uncertainty, VL-003)"` |
| **`derived`** | `25` | Reconciled net differentials (`net = created − displaced` checks) | Explicit signed delta (`+89M`, `+6.0 pp`) | `"Calculated"` subtle tag in Evidence Drawer | Shows exact arithmetic formula & component source IDs |
| **`unavailable` / `null`** | `5` (+ missing cells & ~140+ uncovered economies) | `VL-015` nulls, `VL-018` Aviation global diamonds, `128` roles outside `Fig 2.3` Top-15, uncovered countries (`VL-010`) | Literal **`—`** or **`Unavailable`** (never `0`) | Neutral slate `#5B697D`/`#94A3B8` + 45° SVG diagonal hatch pattern | Explains `missingReason` (`not_reported`, `unlabelled`, `<20 firms`, `not_applicable`) |

---

## 2. Designing Against Visual Panic & Clutter

1. **Calm Progressive Disclosure:** Do not plaster 50 bright warning badges beside every bar in a 158-row table! Instead:
   * Put **one clear chart-level Precision Chip** in the `ChartFrame` footer (`"Geometry-estimated ±0.5 pp"` or `"Colour-estimated ±1–2 pp"`),
   * Prefix estimated numbers cleanly with **`~`** (`~28%`), and
   * Reserve rich technical telemetry (bounding boxes, RGB triplets, residual math, `VL-*` IDs) for the on-demand hover tooltip and `EvidenceDrawer`.
2. **Rounding Honesty Policy:** Display `geometry_estimated` bars rounded consistently to `1` decimal place (`~14.2%`) or nearest integer (`~72%`) matching the source chart scale—never output false PDF float precision like `72.348912%`.
3. **Expectations vs Realized Facts Reminder:** Every WEF employer chart carries subtle horizon framing (`"2027–2032 employer expectations, surveyed May–Sep 2026"`), distinguishing future projections from historical ILO/ADP observations.
