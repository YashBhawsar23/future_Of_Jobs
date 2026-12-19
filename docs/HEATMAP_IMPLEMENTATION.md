# Calibrated Heatmap Architecture (`Figs 3.4, 3.8, 3.12`) — FutureWork 2032

> **Stage:** Stage 6C Deliverable  
> **Implementation:** [`SkillHeatmapMatrix`](file:///f:/Future%20of%20Work%202032/src/components/charts/SkillVisuals.tsx) · [`stage6SkillsAdapter.ts`](file:///f:/Future%20of%20Work%202032/src/lib/data/stage6SkillsAdapter.ts) · [`resolveHeatmapCellProvenance`](file:///f:/Future%20of%20Work%202032/src/lib/data/client.ts)

---

## 1. Matrix Coverage & Calibration Boundaries (`2,856` Cells)

Each heatmap in Chapter 3 encodes percentages across **34 canonical skills × 28 industries (`952` cells per figure; `2,856` total)**:

| Heatmap Key | Report Figure & Page | Scale & Unit | Calibration Residual & Uncertainty (`VL-003`) |
|---|---|---|---|
| `fig3_4_coreImportanceByIndustry` | `Figure 3.4` (`p. 40`) | `0–74` (`% of employers`) | Max RGB residual `6.2/255`; `~ ±1–2 pp` |
| `fig3_8_skillEvolutionByIndustry` | `Figure 3.8` (`p. 46`) | `-23 to 93` (`Net difference (%)`) | Max RGB residual `19.3/255`; `~ ±1–2 pp` (diverging) |
| `fig3_12_hardToHireByIndustry` | `Figure 3.12` (`p. 52`) | `0–73` (`% reporting skill hard to hire`) | Max RGB residual `6.4/255`; `~ ±1–2 pp` |

---

## 2. Deterministic O(1) Indexing & Cell Provenance (`VL-003`)

* **Matrix Indexing (`buildHeatmapIndex`):** Indexes all 952 cells in `O(1)` lookup by `${skillId}::${industryIndex}` while preserving active filter subsets from the parent Skills Explorer controls.
* **Compact Provenance Reconstruction (`resolveHeatmapCellProvenance`):** Rather than bloating `skills.json` with 2,856 duplicated metadata blocks, every selected or focused cell synthesizes its exact `ProvenanceRecord` on demand (`HEATMAP-{figureId}-{skillId}-IND{industryIndex}`), preserving `extractionMethod: "colour_interpolation"`, `precision: "colour_estimated"`, calibration tolerance note, and clickable `VL-003` ledger link inside `EvidenceDrawer`.

---

## 3. WCAG 2.2 AA Contrast & Keyboard Matrix Interaction

1. **Theme-Safe Color-Mix Gradient (`getHeatmapCellBg`):**
   - Sequential matrices (`Figs 3.4, 3.12`) scale `--accent-primary` saturation strictly between **`6%` and `40%`** mixed over `--bg-surface`.
   - Diverging evolution (`Fig 3.8`) scales positive cells between **`6%` and `38%`** `--data-growth` and negative cells between **`8%` and `38%`** `--data-decline`.
   - Keeping tint saturation `<= 40%` guarantees **`>= 4.5:1` automated contrast** (`axe-core` verified in both Light `#142033` text and Dark `#EDF2FA` text) across every single visible cell.
2. **Keyboard Operability (`<table role="grid">` Roving `tabIndex`):**
   - Arrow keys (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`), `Home`, and `End` move keyboard focus smoothly across grid `<button>` cells (`data-rc="${row}-${col}"`) and live-update the **Inspected Heatmap Cell** panel above the matrix.
3. **Mobile & Screen-Reader Parity:**
   - Below `lg`, a **Single-Industry Spotlight `<Select>`** lets mobile users inspect all skills for one chosen industry cleanly without pinch-zooming a 28-column grid.
   - `ChartFrame` provides a **Data Table** toggle showing exact `Min (~)`, `28-Industry Mean (~)`, and `Max (~)` summaries per skill.
