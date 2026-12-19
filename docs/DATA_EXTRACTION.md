# Data Extraction Strategy & Preliminary Dataset Inventory — FutureWork 2032

> **Stage:** Stage 1 Deliverable (Items 9, 11, 14)  
> **Source Document:** `WEF_Future_of_Jobs_Report_2027.pdf` (345 pages, December 2026)

---

## 1. Preliminary Dataset Inventory

Every dataset extracted in Stage 2 will be stored as versioned, Zod-validated JSON under `src/data/` (or `data/validated/`), strictly separated from presentation components and enriched with full provenance metadata (`sourcePage`, `figureOrTableId`, `unit`, `timePeriod`, `denominator`, `extractionMethod`, `verificationStatus`).

| Dataset ID | File Name (Planned) | Entities / Records | Primary Source Pages & Figures | Key Fields & Metrics |
|---|---|---:|---|---|
| `DS-META` | `report-metadata.json` | 1 report, 100 endnotes, 8 partners | pp. 1–8, 103–117, 340–345 | Title, edition, survey period (May–Sep 2026), sample (`1,568` responses, `>24M` workers, `55` economies, `28` industries, `17` clusters), citations, rights notice |
| `DS-CHAPTERS` | `report-structure.json` | 8 parts/chapters, 32+ sections, 12 boxes, 6 tables | pp. 3–117 | Chapter/section hierarchy, original educational summaries (Levels 1–3), key takeaways, cross-links |
| `DS-MACRO` | `macrotrends.json` | 5 families, 25 trends, 20 trend combinations | Ch. 1 (pp. 12–21; Figs 1.1–1.4, B1.1); Ch. 2 (pp. 28–33; Figs 2.5–2.10) | Employer citation share (%), net positive/negative impact (%), income-group splits, trend co-selection shares, attributed jobs created/displaced/net/churn (millions) |
| `DS-JOBS` | `occupations.json` | 169 occupations + global headline totals | Ch. 2 (pp. 22–27; Figs 2.1–2.4); Ch. 4–5 (Figs 4.1–4.9, 5.12) | Occupation name, job family, projected creation (%), displacement (%), net growth (%), top-15 absolute job creation/displacement (millions), O*NET skill bundle & pathway tier, AI deployment depth |
| `DS-GLOBAL-EMP` | `global-employment.json` | Headline outlook + ILO context | Intro (pp. 10–11), Sec 2.2 (p. 27; Fig 2.4), Annex (pp. 109–110) | Covered formal base (`1.48B`, ~48% of ILO global), created (`217M`, 15%), displaced (`128M`, 9%), net (`+89M`, 6%), churn (`23%`), IMF/ILO baselines |
| `DS-SKILLS` | `skills.json` | 34 core skills, 5 New Economy Skill categories | Ch. 3 (pp. 34–63; Box 3.1, Figs 3.1–3.18, B3.1–B3.5) | Core share 2027 (%), rising/stable/decreasing/net share 2027–2032 (%), hard-to-hire share (%), 9-region matrices (Figs 3.7, 3.11), 28-industry heatmaps (Figs 3.4, 3.8, 3.12), skill co-selection, Coursera & Workhuman metrics |
| `DS-TRAINING` | `training-and-roi.json` | Global + 28 industries + partner series | Sec 3.1 & 3.6 (pp. 35–36, 57–63; Figs 3.1–3.2, 3.14–3.18, B3.4–B3.5) | Historical skill disruption (2016–2027), training completion (%), 100-worker upskilling breakdown (36/31/19/14), ROI timeframes, Indeed AI-exposure training offers, BetterUp odds ratios |
| `DS-TRANSITIONS` | `job-transitions.json` | 120 growing vs 28 declining O*NET bundles, 164+ pathways, 27 declining role maps | Ch. 4 (pp. 64–78; Tables 4.1–4.3, Figs 4.1–4.10, B4.1, Box 4.1) | Skill importance gaps, net expansion in growing vs declining jobs, pathway tiers (Clear/Stretch/Limited), 2027 vs 2032 viable pathway counts, bridging/unlocking/essential skills, LinkedIn cross-industry openness |
| `DS-STRATEGIES` | `workforce-strategies.json` | Global + 28-industry strategies, talent pools, policies | Sec 5.1–5.2 (pp. 79–90; Figs 5.1–5.9, B5.1–B5.2) | Workforce size outlook, human capital constraints, deployment priorities, talent location drivers, 16 talent management practices (vs ADP employee ranks), 11 strategic talent pools, 8 assessment methods, 11 public policies |
| `DS-AI` | `ai-transformation.json` | Productivity, emerging tasks, deployment models, risk gaps | Sec 5.3 (pp. 91–100; Tables 5.1–5.2, Figs 5.10–5.15, B5.3–B5.4) | AI productivity distribution (employer vs ADP employee), 14 emerging task categories in 5 groups (Table 5.1), Handshake grad capabilities, 5 deployment models (Table 5.2, Fig 5.11–5.12), 9 productivity strategies, 4 AI risks & industry action gaps |
| `DS-ECONOMIES` | `economies.json` | 55 economies (each 2 pages) | Part II (pp. 119–228) | Notable trends narrative, 25 ranked trends (share %, net diff, global diff), churn %, 6 key roles (creation/displacement/net/global), skill disruption %, top 5 core & rising skills (+ global), 4 upskilling buckets, size outlook %, constraints %, top 5 talent/policy practices, top 3 workforce/AI strategies, 7-bucket productivity bar |
| `DS-REGIONS` | `regions.json` | 9 regions (each 2 pages) | Part II (pp. 230–247) | Same 15 standardized profile modules as `DS-ECONOMIES` + Ch. 3 regional skill matrices |
| `DS-INDUSTRIES` | `industries.json` | 28 industries (each 2 pages) + archetypes | Part II (pp. 249–304) + Fig 3.9 (pp. 47–48) | Same 15 standardized profile modules + cluster membership (Table A1) + skill evolution archetype (Fig 3.9) |
| `DS-CLUSTERS` | `industry-clusters.json` | 17 clusters (each 2 pages) | Part II (pp. 306–339) + Table A1 (pp. 108–109) | Same 15 standardized profile modules + constituent industry IDs |
| `DS-GLOSSARY` | `glossary.json` | ~45–60 core terms | Annex, User Guide, Boxes 3.1, Tables 4.1–4.3, 5.1–5.2 | Plain-language, simplified, and technical definitions with exact report page citations |

---

## 2. Data Extraction Strategy

Stage 1 inspection of the PDF internals (`PyMuPDF` text blocks, font metadata, vector drawings via `page.get_drawings()`, and 150 DPI page renders) revealed four distinct data encoding modalities across the 345 pages. Our Stage 2 extraction pipeline will apply a tailored deterministic parser to each modality rather than relying on fragile OCR or manual transcription:

### Tier 1 — Direct Text & Tabular Extraction
* **Applies to:** Narrative text, Endnotes (`pp. 103–106`), Annex (`pp. 107–113`), User Guide (`pp. 115–117`), Tables (`4.1–4.3`, `5.1–5.2`, `A1`), and **text-explicit figures** (`1.1`, `1.2`, `B1.1`, `1.3`, `1.4`, `2.4–2.10`, `3.1`, `3.3`, `3.5`, `B3.2`, `3.6`, `3.7`, `3.9`, `3.10`, `3.11`, `B3.5`, `3.14–3.17`, `4.1`, `4.6`, `B4.1`, `4.8`, `5.1–5.6`, `B5.2`, `5.8–5.11`, `B5.3`, `B5.4`, `5.13`, `5.14`).
* **Method:** Extract word/span bounding boxes (`page.get_text("dict")`), normalize Unicode ligatures (`\ufb01` → `fi`, `\ufb02` → `fl`), and associate labels with numeric values via spatial row/column clustering (`y0`, `x0` alignment).

### Tier 2 — Deterministic Vector Geometry Extraction
* **Applies to:** Part I charts where numeric values are encoded as bar widths, dot positions, or circle radii without printed cell/bar numbers (`2.1`, `2.2`, `2.3`, `3.2`, `B3.1`, `3.13`, `B3.3`, `3.18`, `4.2`, `4.3`, `4.4`, `4.5`, `4.7`, `4.9`, `4.10`, `B5.1`, `5.7`, `5.12`, `5.15`), and **all 109 Part II profiles** (`pp. 119–339`).
* **Stage 1 Proof-of-Concept Result:** Probing `page 154` (India 2/2) showed background tracks span `x0 = 143.15` to `x1 = 344.97` (`width = 201.82 pt` = `100%`), yielding `72.30%` for India `AI literacy` and `53.40%` for global diamond — matching India's printed Notable Trends prose (`"72%, compared to 53% globally"`) to `< 0.4 pp`. Similarly, `page 24` (`Figure 2.2`) encodes all 169 occupations with crisp `5 pt` creation/displacement rectangles and `0%` baseline alignment.
* **Method:** Calibrate axis tick coordinates (`x_min`, `x_max`, `y_min`, `y_max`) directly from axis text bboxes on each page, extract bar/dot/diamond bboxes from `page.get_drawings()`, invert linear coordinate transforms, and tag every recovered datum with `extractionMethod: "vector_geometry"` and expected precision tolerance.

### Tier 3 — Color-Scale Inverse Mapping for Heatmaps
* **Applies to:** The three 34 × 28 skill-by-industry heatmaps: `Figure 3.4` (p. 40, `0%–74%`), `Figure 3.8` (p. 46, `−23%–+93%`), and `Figure 3.12` (p. 52, `0%–57%`).
* **Method:** Sample the continuous RGB gradient legend bar vector/raster stops on each page, map each of the `34 × 28 = 952` cell rectangle fill RGB triples `(r, g, b)` to the nearest point along the calibrated color ramp, and cross-check against all explicit percentages quoted in the surrounding text (e.g., p. 45 quotes Telecommunications `+93` and `+90`, Aerospace `−21`; p. 49 quotes Telecommunications `54%` / `46%`, Mining `46%` / `57%`). Tag values with `extractionMethod: "color_interpolated"` and document precision bounds (`±1–2 pp`).

### Tier 4 — Standardized Dual-Page Profile Parser (109 Profiles)
* **Applies to:** All 55 Economy profiles (`pp. 119–228`), 9 Region profiles (`pp. 230–247`), 28 Industry profiles (`pp. 249–304`), and 17 Industry Cluster profiles (`pp. 306–339`).
* **Stage 1 Audit Result:** Structural audit of all 109 profiles confirmed `0` layout anomalies — every profile uses identical section headers, track geometry, and legend colors.
* **Method:** A single unified parser extracts both printed text metrics (`Notable trends`, `Net dif.`, `GLO dif.`, `Churn %`, `Key roles Net & Global`, `Skill disruption %`, 4 `Upskilling` buckets, `Workforce size %`, `Human-capital constraints %`) and vector-geometry bar/diamond/stacked-segment metrics across all 15 panels per profile.

---

## 3. Potential Extraction Challenges

| Challenge ID | Affected Pages / Figures | Nature of Challenge | Mitigation Strategy |
|---|---|---|---|
| `CH-01` | `Fig 2.2` (p. 24), `Fig 2.3` (p. 26), `Part II` bars (`pp. 119–339`) | Bar lengths and dot/diamond centers encode values without per-bar printed labels | Calibrate axis scale per page; cross-check against every prose/Notable-Trends number; record `±0.5–1.0 pp` vector rounding tolerance |
| `CH-02` | `Fig 3.4` (p. 40), `Fig 3.8` (p. 46), `Fig 3.12` (p. 52) | 34 × 28 heatmaps encode values solely via fill RGB colors | Sample legend gradient stops directly from PDF drawings; validate against prose-cited extreme cells; tag as `color_interpolated` |
| `CH-03` | `Fig 3.13` (p. 53), `Fig B3.3` (pp. 55–56), `Fig 4.2` (p. 66), `Fig 4.3` (p. 67), `Fig 4.4` (p. 68), `Fig 4.5` (p. 70), `Fig 5.12` (p. 97), `Fig 5.15` (p. 100) | Multi-point scatter/bubble plots only label a subset of dots (e.g., top 10, extreme outliers, or 12–20 selected items); unlabeled dots cannot be unambiguously mapped to occupation/industry names without risking fabrication | Extract **all labeled points** with exact labels & coordinates; extract unlabeled points only as anonymous distribution clouds (`label: null`) and explicitly mark unmapped entities in the Verification Ledger rather than guessing identities |
| `CH-04` | `Fig 3.9` (pp. 47–48) | Text extraction outputs duplicated label runs (`51.9` printed 3× per bar stack) | Deduplicate via exact spatial bounding-box grouping or vector bar pairing |
| `CH-05` | Multi-column & wrapped labels (`Fig 2.2`, `Fig 3.8`, `Part II` trends 6/13/19) | Long occupation/trend names wrap across 2–3 lines, risking row-to-bar misalignment | Cluster text lines by vertical gap threshold (`dy < 9 pt`) before pairing each label block to its horizontal bar/dot `y_center` |
| `CH-06` | Font ligatures & spaced uppercase headings | PDF uses `\ufb01`/`\ufb02` ligatures and letter-spaced labels (`F I G U R E  1 . 1`, `B O X  3 . 1`) | Normalize ligatures and collapse single-letter spacing before regex matching |
| `CH-07` | Partner-contributed boxes (`B1.1`, `B3.1–B3.5`, `B4.1`, `B5.1–B5.4`) | Different methodologies, universes, and time periods (e.g., US Indeed postings, US Handshake grads, 37-country ADP workers, Coursera learners) | Store separate `denominator` and `methodologyScope` metadata fields; forbid direct mixing with WEF employer survey metrics in Comparison Centre |
| `CH-08` | `Fig 5.1` (p. 80) & `Fig 3.16` (p. 59) & `Fig 3.6` (p. 43) | Stacked bar segments may sum to 99%–101% due to integer rounding in the source PDF | Preserve exact printed values without silently adjusting totals; allow `±2 pp` rounding tolerance in validation rules |


---

## 4. Stage 2A Implemented Pipeline & Reproducibility Instructions

### 4.1 Implemented Part I Datasets (`data/validated/part1/`)
Stage 2A materialized **14 Zod-validated JSON datasets** covering all Part I domains (isolating External Partners into `DS-PARTNERS` and deferring Part II profiles `DS-ECONOMIES`, `DS-REGIONS`, `DS-INDUSTRIES`, `DS-CLUSTERS` to Stage 2B):
* `report-metadata.json` (`DS-META`), `report-structure.json` (`DS-CHAPTERS`), `global-employment.json` (`DS-GLOBAL-EMP`), `macrotrends.json` (`DS-MACRO`), `occupations.json` (`DS-JOBS` — **158 verified Figure 2.2 occupations**, correcting Stage 1's preliminary `169` probe count; see `VL-011`), `skills.json` (`DS-SKILLS`), `training-and-roi.json` (`DS-TRAINING`), `job-transitions.json` (`DS-TRANSITIONS`), `workforce-strategies.json` (`DS-STRATEGIES`), `ai-transformation.json` (`DS-AI`), `external-research.json` (`DS-PARTNERS`), `glossary.json` (`DS-GLOSSARY`), `educational-concepts.json` (`DS-EDU-CONCEPTS`), and `methodology.json` (`DS-METHODOLOGY`).

### 4.2 Reproducible Execution Order
1. **Verify Source PDF Integrity:** `python scripts/audit/verify_source_pdf.py` (enforces filename, `11066468` bytes, `345` pages, SHA-256 `cc11124e453ed6ef215d3e1376d0ee8539d908fa96c9243361a1ec2c2ff117d4`, ISBN `978-2-940631-52-0`).
2. **Cache Raw Page Text:** `python scripts/extraction/extract_pages.py` (writes 345 normalized text files to `data/raw/pages_text/`).
3. **Run Part I Modular Extractors:**
   * `python scripts/extraction/extract_part1_meta_macro.py`
   * `python scripts/extraction/extract_part1_jobs.py`
   * `python scripts/extraction/extract_part1_skills_heatmaps.py`
   * `python scripts/extraction/extract_part1_transitions.py`
   * `python scripts/extraction/extract_part1_strategies_ai.py`
   * `python scripts/extraction/extract_part1_partners_glossary.py`
4. **Run Cross-Entity Enrichment & Transformation:** `python scripts/transformation/enrich_part1.py`
5. **Run Validation & Manifest Audits:**
   * `npm run typecheck`
   * `npm run validate:data` (`21/21` Zod + mathematical + headline Vitest specs)
   * `python scripts/validation/audit_part1.py` (generates `data/metadata/*.json` and `data/verification/*.json`)
   * `python scripts/audit/render_part1_samples.py` (caches 20 high-risk Gate 4 PNGs in `data/raw/renders/`)


---

## 5. Stage 2B Implemented Part II Pipeline & Reproducibility Instructions

Stage 2B materializes all **109 Part II profiles (`pp. 118–339`)** + **6 shared cross-profile integration datasets** under `data/validated/part2/`:
* **Individual Profiles (`109` files):** `economies/*.json` (`55`), `regions/*.json` (`9`), `industries/*.json` (`28`), `clusters/*.json` (`17`).
* **Shared Registries:** `profile-registry.json`, `metric-registry.json`, `geographic-metadata.json`, `global-benchmarks.json`, `comparison-compatibility.json`, and `entity-relationships.json`.

### Reproducible Execution Sequence (Stage 2B)
1. `python scripts/extraction/extract_part2_profiles.py` — Unified engine parsing all `109` profile spreads dynamically (`"Net"` anchor + grey-track span calibration + RGB legend colour matching).
2. `python scripts/transformation/integrate_part2.py` — Builds `DS-GEO-META`, verifies all `105` global benchmark series (`0` outliers), builds `DS-COMPATIBILITY` & `DS-ENTITY-LINKS` (`115` entity links + `17` clusters), and emits `profile_completeness_report.json`.
3. `python scripts/audit/render_part2_samples.py` — Caches `20` stratified high-risk PNGs in `data/raw/renders/`.
4. `python scripts/validation/audit_consolidated.py` — Consolidated Stage 2A + 2B deduplicated metrics audit generating `profile_extraction_manifest.json`, consolidated `dataset_manifest.json`, `source_reference_index.json`, `verification_summary.json`, and `coverage_summary.json`.
5. `npm run typecheck && npm run validate:data` — Runs TypeScript strict mode (`0` errors) + `25/25` Vitest specs across Part I (`14` files) and Part II (`115` files).
