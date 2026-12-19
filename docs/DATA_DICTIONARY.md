# Data Dictionary — FutureWork 2032 (Stage 2A Part I)

> **Dataset Version:** `2027.1.0-part1`  
> **Schema Contracts:** [`data/schemas/provenance.ts`](file:///f:/Future%20of%20Work%202032/data/schemas/provenance.ts), [`data/schemas/datasets.ts`](file:///f:/Future%20of%20Work%202032/data/schemas/datasets.ts)

---

## 1. Universal Provenance Contract (`ProvenanceRecord`)

Every numerical finding in Part I datasets embeds a validated `ProvenanceRecord` carrying independent provenance, precision, and verification classifications:

| Field | Type | Description & Allowed Values |
|---|---|---|
| `recordId` | `string` | Globally unique stable identifier (e.g., `REC-GLOBAL-CREATED-217M`) |
| `datasetId` | `string` | Parent dataset code (`DS-META`, `DS-GLOBAL-EMP`, `DS-MACRO`, `DS-JOBS`, `DS-SKILLS`, `DS-TRAINING`, `DS-TRANSITIONS`, `DS-STRATEGIES`, `DS-AI`, `DS-PARTNERS`, etc.) |
| `metricId` | `string` | Normalized metric key |
| `value` | `number \| string \| null` | Extracted numeric/categorical value (`null` ONLY with explicit `missingReason`) |
| `originalDisplayedValue` | `string \| null` | Verbatim printed token from the PDF (e.g., `"217M"`, `"40%"`, `"$66"`) |
| `unit` | `string` | Unit of measurement (`percent`, `percentage points`, `millions of jobs`, `USD`, `odds ratio per SD`, `count of pathways`, etc.) |
| `timePeriod` | `string` | Forecast/survey horizon (`2027`, `2027-2032`, `2020-2025`, etc.) |
| `geography` | `string \| null` | `Global`, region name, economy, or partner sample geography |
| `industry` / `occupation` / `skill` | `string \| null` | Entity dimension where applicable |
| `population` / `denominator` | `string \| null` | Explicit reference universe (e.g., `"1.48 billion covered formal workers"`, `"Employers selecting the trend"`) |
| `sourcePage` | `number \| number[]` | Exact PDF page(s) `[1..345]` |
| `sourceFigure` / `sourceTable` / `sourceBox` | `string \| null` | Exact artifact label (e.g., `"Figure 2.2"`, `"Table 5.2"`, `"Box 3.3"`) |
| `sourceSection` | `string` | Chapter/subsection reference |
| `originalPublisher` | `string` | `"World Economic Forum"` or specific partner source (`"Coursera"`, `"ADP Research"`, etc.) |
| `extractionMethod` | `enum` | `explicit_text`, `table_value`, `chart_label`, `vector_geometry`, `colour_interpolation`, `derived_calculation`, `manual_transcription` |
| `precision` | `enum` | `explicitly_published`, `independently_corroborated`, `geometry_estimated`, `colour_estimated`, `derived`, `unavailable` |
| `estimatedUncertainty` | `string \| null` | Documented calibration bound (e.g., `"±0.5 pp"`, `"±1-2 pp"`) |
| `verificationStatus` | `enum` | `extracted`, `automatically_validated`, `visually_verified`, `partially_extracted`, `requires_manual_verification`, `blocked` |
| `missingReason` | `enum \| null` | `not_reported`, `not_applicable`, `unavailable`, `suppressed`, `unlabelled`, `extraction_failed`, `requires_manual_verification`, `conflicting_source_values` |
| `ledgerIds` | `string[]` | References to open/resolved entries in [`VERIFICATION_LEDGER.md`](file:///f:/Future%20of%20Work%202032/docs/VERIFICATION_LEDGER.md) |

---

## 2. Part I Validated Datasets (`data/validated/part1/`)

| Dataset ID | File | Key Structures & Counts | Source Scope |
|---|---|---|---|
| `DS-META` | `report-metadata.json` | Report publication metadata, SHA-256 `cc11124e...`, survey criteria (`55` economies, `9` regions, `28` industries, `17` clusters, `8` partners), `100` Endnotes | pp. 1–11, 103–117, 340–345 |
| `DS-CHAPTERS` | `report-structure.json` | `10` major report sections + `71` Part I artifact status entries (`52` auto, `12` visual, `7` partial) | pp. 1–345 |
| `DS-GLOBAL-EMP` | `global-employment.json` | `22` macro/labour metrics (`macroContextIndicators`, `headlineProjections`) + `waffleSummary` (`1,480M` formal base, `217M` created, `128M` displaced, `89M` net, `23%` churn) | pp. 6–8, 12–13, 22–23, 27, 110 |
| `DS-MACRO` | `macrotrends.json` | `5` macrotrend families, `25` individual trends (citation %, positive/negative/net impact pp, absolute jobs created/displaced/net M), `21` family combinations (`Fig 1.4`) | pp. 12–21, 28–33 |
| `DS-JOBS` | `occupations.json` | `158` verified roles (`79` left + `79` right in `Fig 2.2`; `VL-011`) with creation %, displacement %, net growth %, top-15 absolute millions (`Fig 2.3`), and nullable cross-links (`27` transitionTier, `33` aiDepth & jobFamily) | pp. 24–27, 72, 97 |
| `DS-SKILLS` | `skills.json` | `34` skills across `5` New Economy groups (`coreShare2027Pct`, `increasingUsePct`, `stableUsePct`, `decreasingUsePct`, `netIncrease2027to2032Pp`, `hardToHire2027Pct`, `hardToHireAmongCorePct`, `quadrant2032`), `30` co-selections (`Fig 3.5`), `2×306` regional entries, `28` archetypes (`Fig 3.9`), `3×952 = 2,856` calibrated RGB heatmap cells (`Figs 3.4, 3.8, 3.12`) | pp. 34–53 |
| `DS-TRAINING` | `training-and-roi.json` | Historical disruption `2016–2027`, adaptability regression (`Fig 3.2`), `29` industry completion rows (`Fig 3.14`), global 100-worker breakdown (`36/31/19/14`, `Fig 3.15`), `28` industry 100-worker rows (`Fig 3.16`), ROI timeframes (`Fig 3.17`), `28` ROI vs training dots (`Fig 3.18`) | pp. 35–36, 57–62 |
| `DS-TRANSITIONS` | `job-transitions.json` | O*NET rules (`29` skills, `119` roles, `5` excluded skills), skill bundles (`Fig 4.1`), labeled scatter points + anonymous counts (`Figs 4.2, 4.3, 4.4, 4.5`), destination growth by closeness (`Fig 4.6`), `27` declining roles pathway counts (`Fig 4.7`), `24` 2027→2032 viable counts (`Fig 4.9`), `25` skill gap drivers (`Fig 4.10`) | pp. 64–78, 112–113 |
| `DS-STRATEGIES` | `workforce-strategies.json` | `29` workforce size industry/global rows (`Fig 5.1`), human capital constraints (`Fig 5.2`), strategies (`Fig 5.3`), location factors (`Fig 5.4`), `132` trend-by-factor records (`Fig 5.5`), management practices (`Fig 5.6`), `11` talent pools (`Fig 5.7`), assessment methods (`Fig 5.8`), public policies (`Fig 5.9`) | pp. 79–90 |
| `DS-AI` | `ai-transformation.json` | Expected AI productivity by outlook (`Fig 5.10`), `10` emerging AI tasks (`Table 5.1`), `5` deployment operational models (`Table 5.2`), deployment depth shares (`Fig 5.11`), `33` labeled role depth scores + `45` anonymous (`Fig 5.12`), `9` productivity strategies (`Fig 5.13`), AI risks (`Fig 5.14–5.15`) | pp. 91–100 |
| `DS-PARTNERS` | `external-research.json` | Isolated partner container (`388` metrics): NVIDIA (`119`), Coursera (`46`), Workhuman (`23`), Indeed (`8`), BetterUp (`117`), LinkedIn (`14`), ADP (`42`), Handshake (`19`) | Boxes `1.1, 3.2–3.6, 4.1, 5.1–5.4` |
| `DS-GLOSSARY` | `glossary.json` | `48` standardized domain terms with `level1Eli5`, `level2Simplified`, `level3Detailed`, page refs, and `relatedTermIds` | Cross-report |
| `DS-EDU-CONCEPTS` | `educational-concepts.json` | `8` structured multi-level storytelling concepts with misconceptions, everyday analogies, methodological caveats, and `supportingRecordIds` | Cross-report |
| `DS-METHODOLOGY` | `methodology.json` | `5` survey parts, sample criteria (`>=500` firm size, `>=20` responses), O*NET exclusions, derivation equations, Part II User Guide metric mappings | pp. 107–117 |


---

## 3. Part II Validated Datasets (`data/validated/part2/`) — Stage 2B

| Dataset ID | File(s) | Counts & Coverage | Notes & Constraints |
|---|---|---|---|
| `DS-PROFILE-REGISTRY` | `profile-registry.json` | `109` profiles (`55` econ, `9` reg, `28` ind, `17` clust) | Canonical source pages, exception counts, verification statuses |
| `DS-METRIC-REGISTRY` | `metric-registry.json` | `15` metric group entries + `VL-002` absence entry | Denominators, 3-level educational descriptions, limitations |
| `DS-P2-ECONOMY` | `economies/<slug>.json` (`55`) | `11,990` provenance records (`4,290` explicit / `7,700` geom) | Employers operating locally (`>=100` local staff) |
| `DS-P2-REGION` | `regions/<slug>.json` (`9`) | `1,962` provenance records (`702` explicit / `1,260` geom) | Employers headquartered in region (`VL-019` isolation) |
| `DS-P2-INDUSTRY` | `industries/<slug>.json` (`28`) | `6,072` provenance records (`2,172` explicit / `3,898` geom / `2` unavail) | `VL-002` sector headcounts unavailable; `VL-017`/`VL-018` |
| `DS-P2-INDUSTRY_CLUSTER` | `clusters/<slug>.json` (`17`) | `3,706` provenance records (`1,326` explicit / `2,380` geom) | Mapped deterministically via Table A1 (`p. 109`) |
| `DS-BENCHMARKS` | `global-benchmarks.json` | `105` benchmark series cross-checked (`0` outliers) | Cross-profile & Part I corroboration |
| `DS-GEO-META` | `geographic-metadata.json` | `55` economies (`ISO 3166-1 alpha-2/3`, numeric, UN M49 region) | Strict non-imputation policy for uncovered jurisdictions (`VL-010`) |
| `DS-COMPATIBILITY` | `comparison-compatibility.json` | `6` rules + `5` prohibited comparison guards | Blocks economy-to-region averaging & partner pooling |
| `DS-ENTITY-LINKS` | `entity-relationships.json` | `115` entity links + `17` Table A1 cluster maps | Matches `25/25` macrotrends, `34/34` skills, `652/654` role occurrences |
