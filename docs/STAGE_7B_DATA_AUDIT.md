# Stage 7B Data Audit & Integrity Baseline — Industries & Clusters

**Date:** 2026-12-15  
**Scope:** Pre-implementation verification across all `28` Part II Industry Profiles (`pp. 249–304`), `17` Part II Industry Cluster Profiles (`pp. 306–339`), `profile-registry.json`, `metric-registry.json`, `comparison-compatibility.json`, `entity-relationships.json`, and `VERIFICATION_LEDGER.md` (`VL-001`–`VL-023`).  
**Checksum Manifest:** [`audit/stage7b-dataset-checksums.json`](file:///f:/Future%20of%20Work%202032/audit/stage7b-dataset-checksums.json) (`129` files SHA-256 hashed; Stage 2 validation `25/25` passed cleanly).

---

## 1. Profile Inventory Summary (`45` Sector Profiles)

* **28 Individual Industry Profiles (`pp. 249–304`):** Complete headline metrics (`0` null values across `labourMarketChurn`, `skillDisruption`, `workforceSizeOutlook`, `humanCapitalConstraints`, `aiMacrotrendPct`, `upskillingPlannedPct`, `productivityIncreaseSharePct`).
  * **Churn range:** `12%` (*Aviation*) to `34%` (*Care, personal and social services*) vs. `23%` Global benchmark.
  * **Skill disruption range:** `34%` (*Institutional and private investors*, *Water and waste management*) to `48%` (*Media, entertainment and sport*) vs. `40%` Global benchmark.
  * **Workforce expansion range:** `35%` (*Oil and gas*) to `66%` (*Care, personal and social services*) vs. `49%` Global benchmark.
  * **Talent availability constraints:** `52%` (*Media, entertainment and sport*) to `82%` (*Aerospace and defense*) vs. `71%` Global benchmark (`VL-021`).
* **17 Industry Cluster Profiles (`pp. 306–339`):** Table A1 ecosystems (`0` null headline values across all `17` clusters).

---

## 2. Verified Industry-to-Cluster Relationships (`1:N` Strict Partition)

Programmatic audit of `profile-registry.json` (`relatedIndustryIds` / `relatedClusterIds`) confirms:
- **Exact Partition:** Every one of the `28` industries links cleanly to **1** constituent cluster (`0` orphans, `0` multi-cluster duplicates).
- **Cluster Grouping Distribution (`17` clusters → `28` industries):**
  - `8` single-industry Table A1 clusters (`1` constituent industry each): *Chemicals and advanced materials*, *Fuels and conventional energy*, *Government, public sector and nonprofit organizations*, *Media and entertainment*, *Mining and metals*, *Professional services*, *Talent*, *Travel and tourism*.
  - `7` two-industry clusters (`2` industries each): *Built environment*, *Communication and technology*, *Electric power*, *Financial services*, *Healthcare*, *Investors*, *Transport*.
  - `2` three-industry clusters (`3` industries each): *Advanced industrials* (`Aerospace & defense`, `Automotive`, `Industrial solutions & manufacturing`), *Consumers* (`Agriculture, food & beverage`, `Consumer goods, retail & wholesale`, `Electronics`).
- **Statistical Boundary:** Clusters are Table A1 WEF survey aggregations (not geographic hubs or arithmetic averages of individual industries). Numerical industry-vs-cluster pooling remains blocked by `comparison-compatibility.json` while bidirectional navigation is explicitly verified.

---

## 3. Verified Ledger Exceptions & Data Limitations Across the `45` Profiles

| Ledger ID | Observed Impact in Stage 7B Datasets | Presentation & Adapter Rule |
|---|---|---|
| **`VL-002`** | **All `28` industries** list `sector_headcount_estimates` in `missingMetricGroups` (`0` million employee counts published on `pp. 249–304` despite Annex `p. 110`). | Scatter plot points use equal uniform radius (`r = 6`). Zero sector job totals or weighted aggregates permitted; explicit disclosure rendered on `/industries` & dossiers. |
| **`VL-017`** | **`institutional-and-private-investors`** (`p. 283`, **`4`** Key Roles) and **`water-and-waste-management`** (`p. 303`, **`3`** Key Roles) fall below standard `6` roles. All other `43` Stage 7B profiles publish `6` Key Roles. | Preserve exact `3`/`4`-role lists with phrasing `"Among the roles reported for this industry"`; never pad or impute missing roles. |
| **`VL-018`** | **`aviation`** (`p. 255`) key roles **Commercial pilots** (`+22%`) and **Flight attendants** (`+22%`) have `globalNetGrowthPrintedPp.value === null` (`missingReason: "not_reported"`) and `occupationId: null`. | Preserve `"Not reported"` badge/label rather than zero; exclude `Commercial pilots` / `Flight attendants` from Part I canonical links. |
| **`VL-020`** | **`3` industries** omit zero-width productivity bars and preserve explicit `0.0%` (`aerospace-and-defense`: *Decrease 1–5%*; `electronics`: *Decrease >5%*; `media-entertainment-and-sport`: *Decrease >5%*). `0` clusters affected. | Surface reading-level-aware `About this data` / `VL-020` note explaining `0.0%` represents zero-width chart bucket rather than missing data. |
| **`VL-013` / Rounding** | `12` unique industry/cluster profiles have `workforceUpskillingOutlook` integer percentages summing to `99%` or `101%` (`±1 pp` rounding). | Display exact published values verbatim without silent normalization; document `99–101%` rounding in tooltips & disclosures. |
| **`VL-021`** | All `45` profiles benchmark talent availability constraints against Global `71%` (vs. Part I Fig 5.2 rounded sum `72%`). | Preserve `71%` Part II benchmark + document discrepancy in technical `Detailed` disclosures. |
| **`VL-023`** | Industry & cluster JSONs set `population` to surveyed employers (`≥20` responses per industry; Table A1 cluster employers) and `denominator: null` on role/skill/workforce records. | Enforce separated **Survey Population** vs. **Metric Denominator / Base** across `GEO/SECTOR` adapters and `EvidenceDrawer`. |

---

## 4. Compatibility Decision Matrix (`DS-COMPATIBILITY`)

* `industry` ↔ `industry`: **Allowed** (`COMP-IND-IND`). Note multi-sector firms can span up to `3` industries (Annex `p. 109`), and incomplete role lists (`3` / `4` roles) are flagged cleanly.
* `industry_cluster` ↔ `industry_cluster`: **Allowed** (`COMP-CLUST-CLUST`). Note Table A1 ecosystem stratification.
* `industry` ↔ `industry_cluster`: **Prohibited numerically** (`checkComparisonCompatibility` returns `compatible: false`). Bidirectional cross-links allow instant navigation between constituent industries and clusters without merging their axes.
