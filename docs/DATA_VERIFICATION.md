# Source Verification Strategy — FutureWork 2032

> **Stage:** Stage 1 Deliverable (Item 12)  
> **Purpose:** Ensure 100% traceability, zero fabricated values, and transparent handling of precision and ambiguity across all extracted datasets.

---

## 1. Core Verification Principles

1. **Zero Fabrication:** Missing, unlabeled, or suppressed values remain `null` with an explicit `missingReason` rather than being interpolated or guessed.
2. **Unit & Denominator Strictness:** Every metric preserves its exact unit (`% of employers surveyed`, `% of respondents selecting trend`, `percentage points (pp)`, `millions of jobs`, `USD award`, `odds ratio`, `O*NET rank`), time period (`2027`, `2027–2032`, `2018–2026`, etc.), and reference population.
3. **Expectations vs. Facts:** Employer survey metrics are labeled as *projected expectations* (May–September 2026 survey), never as guaranteed future outcomes.
4. **Cross-Source Isolation:** Partner metrics (ADP, BetterUp, Coursera, Handshake, Indeed, LinkedIn, NVIDIA, Workhuman) and macro benchmarks (IMF, ILO, IEA) carry distinct source badges and cannot be merged into single charts with incompatible denominators.

---

## 2. Multi-Layer Verification Pipeline (Stage 2)

Every extracted dataset must pass four sequential verification gates before being marked `verified`:

### Gate A — Schema & Structural Validation (Zod)
* Every JSON dataset is validated against a strict TypeScript + Zod schema enforcing required provenance fields (`sourcePage`, `figureOrTableId`, `unit`, `timePeriod`, `extractionMethod`, `verificationStatus`).
* Rejects `NaN`, implicit `0` replacements for missing data, duplicate entity IDs, and broken foreign keys (e.g., cluster → industry IDs in `Table A1`).

### Gate B — Mathematical Invariant Checks
* **Net vs. Gross Consistency:** For job and skill datasets, verify `net ≈ creation − displacement` (or `increasing − decreasing`) within published rounding bounds (`±1 pp` or `±0.5M`).
* **Stacked Sum Bounds:** Verify 100% stacked distributions (e.g., `Figure 3.15` = `36 + 31 + 19 + 14 = 100`, `Figure 3.6`, `Figure 5.1`, `Figure 5.10`, `Figure 5.11`, and all 109 profiles' 4 upskilling buckets and 7 productivity buckets) sum to `100 ± 2` (accounting for published integer rounding).
* **Global Benchmark Consistency:** Across all 109 Part II profiles, the `Global share` diamond / `GLO dif.` / `Global net growth` values must match the global figures in Part I (`Figure 1.2`, `Figure 2.2`, `Figure 3.3`, `Figure 3.6`, `Figure 3.15`, `Figure 5.1`, `Figure 5.2`, `Figure 5.3`, `Figure 5.6`, `Figure 5.9`, `Figure 5.10`, `Figure 5.13`) within vector rounding bounds! That provides an **automatic 109-way cross-check** of vector geometry calibration!

### Gate C — Text-to-Geometry Cross-Validation
* Every profile page 1 contains a **"Notable trends"** paragraph with exact integer percentages (e.g., India p. 153: `28%` churn, `82%` AI, `50%` cloud, `72%` AI literacy, `69%` resilience, `64%` progression, `45%` business purpose).
* Automated verification scripts compare every statistic quoted in Part I prose and Part II "Notable trends" paragraphs against the vector-extracted numbers. Any discrepancy `> 1.0 pp` triggers a manual visual audit of the rendered PNG and an entry in `docs/VERIFICATION_LEDGER.md`.

### Gate D — Visual Spot-Check Audit
* Render high-DPI PNGs (`150–200 DPI`) of all 68 Part I charts and a stratified sample of Part II profiles (at least 3 Economies, 2 Regions, 3 Industries, 2 Clusters, plus any profile flagged by Gates B/C) and inspect them visually side-by-side with extracted JSON tables.

---

## 3. Verification Status Taxonomy

Each data record carries one of four statuses:
* `verified_exact`: Directly printed text/table value cross-checked against prose/totals.
* `verified_vector`: Recovered from PDF vector geometry and cross-checked against axis ticks, global diamonds, and/or narrative citations (documented tolerance `±0.5–1.0 pp`).
* `verified_color_approx`: Recovered from heatmap RGB color ramp interpolation (`Figures 3.4, 3.8, 3.12`); labeled as approximate (`±1–2 pp`) in UI tooltips and tables.
* `requires_verification`: Ambiguous, partially labeled (e.g., unlabeled scatter dots), or conflicting with another section of the report — logged in `docs/VERIFICATION_LEDGER.md` and never presented as exact.


---

## 4. Stage 2A Implemented Verification Taxonomy & Execution Summary

In implementation (`data/schemas/provenance.ts`), provenance cleanly decouples three independent axes rather than conflating precision with verification:
* **`extractionMethod`:** `explicit_text`, `table_value`, `chart_label`, `vector_geometry`, `colour_interpolation`, `derived_calculation`, `manual_transcription`.
* **`precision`:** `explicitly_published`, `independently_corroborated`, `geometry_estimated`, `colour_estimated`, `derived`, `unavailable`.
* **`verificationStatus`:** `extracted`, `automatically_validated`, `visually_verified`, `partially_extracted`, `requires_manual_verification`, `blocked`.

### Stage 2A Verification Execution Outcomes
* **Gate 1 (Zod Schema Validation):** `14/14` Part I datasets passed strict Zod schema validation (`npm run validate:data`, `tsc --noEmit` 0 errors).
* **Gate 2 (Mathematical Consistency):** Verified `217M - 128M = 89M`, all `158` occupations net residuals `<= 0.200 pp`, all `34` skills stacked evolution sum `<= 1.0 pp` and net increase reconciliation `<= 1.0 pp`, all `3 × 34 × 28 = 2,856` heatmap dimensions, 28 industry 100-worker sums (`<= 2 pp`), workforce size sums (`<= 2 pp`), ADP B5.3 stacked bars (`= 100%`), and `0` duplicate `recordId`s across `2,679` provenance records.
* **Gate 3 (Cross-Source & Headline Verification):** Verified all Section 11 critical benchmarks (`217M`, `128M`, `89M`, `40%`, `64/31/19/14`, `60%`, `82%`, `79%`) against extracted prose/table records.
* **Gate 4 (Targeted Visual Verification):** Rendered 20 high-risk PNGs (`data/raw/renders/`) and visually inspected `pages 16, 21, 23, 24, 26, 27, 36, 40, 43, 46, 47, 48, 52, 55, 70, 72, 78, 87, 92, 97` (`page_016` inspection recovered 3 vector-outlined NVIDIA industry labels; `page_043` inspection caught & fixed Fig 3.6 segment ordering; `page_097` corroborated Fig 5.12 axis span `2.0–4.0`). Full results stored in `data/verification/validation_results.json` and `data/verification/verification_summary.json`.


---

## 5. Stage 2B & Consolidated Verification Outcomes

* **Gate 1 (Zod Schema Validation):** All `14` Part I datasets + `6` shared Part II datasets + all `109` individual profile JSONs (`129` files total) validated strictly under [`part2.ts`](file:///f:/Future%20of%20Work%202032/data/schemas/part2.ts) & [`datasets.ts`](file:///f:/Future%20of%20Work%202032/data/schemas/datasets.ts) (`npm run validate:data` — `25/25` tests passing; `tsc --noEmit` — `0` errors).
* **Gate 2 (Mathematical & Calibration Consistency):** Across all `109` profiles (`23,730` Part II provenance records):
  * `649/649` Key Roles reconcile `jobCreationPct - jobDisplacementPct ≈ netGrowthPrintedPp` and `netGrowthPct ≈ netGrowthPrintedPp` within `<= 0.50 pp` (`0` outliers `> 1.2 pp`).
  * `109/109` upskilling 4-bucket totals reconcile `100 ± 1 pp`.
  * `109/109` AI productivity 7-bucket sums (entity and global) reconcile `100.0 ± 0.1 pp`.
  * `26,409` unique `recordId`s across Stage 2A + 2B (`0` duplicate IDs).
* **Gate 3 (Cross-Profile Benchmark Verification):** All `105` global benchmark series checked across `109` profiles and against Part I benchmarks passed with `0` tolerance outliers (`benchmark_verification_report.json`); mandatory India (`pp. 153–154`) metrics match printed *Notable trends* prose 100%.
* **Gate 4 (Stratified High-Risk Visual Verification):** Rendered and visually inspected `20` stratified Part II pages covering all 4 profile types (`Estonia 141–142`, `India 153–154`, `Thailand 215–216`, `Central Asia 230–231`, `Aerospace 249–250`, `Aviation 255–256`, `Institutional Investors 283–284`, `Water & Waste 303–304`, `Advanced Industrials 306–307`, `Travel & Tourism 338–339`), representing `10` profiles (`2,148` provenance records) marked `visually_verified`.

---

## 6. Stage 3 Pre-Design Reconciliations & Verification Clarifications

Before designing the Stage 3 product architecture, six data-layer reconciliation rules are formalized and locked:

1. **Canonical Occupations (`158`) vs. Aviation Crew Exceptions (`2`):** `DS-JOBS` (`occupations.json`) contains exactly `158` canonical Part I occupation rows (`79` left + `79` right in `Figure 2.2`, resolving preliminary Stage 1 `169`-row text splits per `VL-011`). The `2` Aviation-only Key Roles on `p. 255` (`Commercial pilots`, `Flight attendants`) appear strictly inside [`aviation.json`](file:///f:/Future%20of%20Work%202032/data/validated/part2/industries/aviation.json) and are tracked with `matchStatus: "unmatched_profile_specific"` in [`entity-relationships.json`](file:///f:/Future%20of%20Work%202032/data/validated/part2/entity-relationships.json) (`VL-018`) rather than inflating `DS-JOBS` to `160`.
2. **Retained Render Inventory (`40` PNGs):** `data/raw/renders/` preserves exactly `40` rendered PDF pages (`20` Part I PNGs: `pp. 16, 24, 26, 29, 36, 40, 43, 46, 52, 53, 62, 66, 68, 70, 72, 85, 87, 91, 92, 97`; plus `20` Part II PNGs covering `10` stratified profiles: `pp. 141–142, 153–154, 215–216, 230–231, 249–250, 255–256, 283–284, 303–304, 306–307, 338–339`). Any references to transient uncached page checks represent earlier interactive spot-checks; persisted evidence files equal these `40` renders.
3. **Profile-Level vs. Record-Level Visual Verification:** The `2,148` Part II records marked `visually_verified` represent **profile-level stratified visual inspection** across the `10` rendered 2-page profiles (`20` PNGs inspecting chart orientation, bar/track calibration, benchmark markers, and printed *Notable trends* prose), rather than `2,148` isolated manual screenshots. All `23,730` Part II records pass automated Gates 1–3; `21,582` records on the remaining `99` unrendered profiles retain `automatically_validated` status.
4. **Deterministic Heatmap Cell Provenance (`2,856` Cells):** Rather than duplicating `2,856` verbose metadata JSON objects inside [`skills.json`](file:///f:/Future%20of%20Work%202032/data/validated/part1/skills.json), each cell in `Figures 3.4` (`p. 40`), `3.8` (`p. 47`), and `3.12` (`p. 52`) resolves deterministically via `(figureId, skillId, industryIndex)` to source page, figure legend, extracted RGB triplet, linear ramp calibration formula, `colour_estimated` precision, `±1–2 pp` uncertainty, and `VL-003`.
5. **Automated Validation vs. Independent Verification:** Passing `Zod` schema validation (`Gate 1`), vector/math residuals (`Gate 2`), and cross-profile benchmark alignment (`Gate 3`) confirms internal mathematical consistency and schema integrity; it never upgrades `geometry_estimated` or `colour_estimated` records to `explicitly_published`.
6. **Preserved Ledger Entries (`VL-001`–`VL-021`):** All `21` verification ledger items remain intact without silent alteration (`VL-001` WEF publication/reuse gate remains `open` prior to public launch).
