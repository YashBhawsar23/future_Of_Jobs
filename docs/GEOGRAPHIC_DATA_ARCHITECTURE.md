# Geographic Data Architecture — Stage 7A (`DS-GEO-META` & `VIZ-GEO-MAP`)

> **Stage:** Stage 7A Deliverable  
> **Primary Modules:** `/economies`, `/economies/:economyId`, `/regions`, `/regions/:regionId`  
> **Map Decision Reference:** [`TECHNICAL_ARCHITECTURE.md`](file:///f:/Future%20of%20Work%202032/docs/TECHNICAL_ARCHITECTURE.md) Section 2.2 (`Natural Earth 110m Static SVG` vs. Tile/WebGL Engines)

---

## 1. Geospatial Licensing, Attribution & Boundary Policy

* **Boundary Geometry Source:** Natural Earth `1:110m` Cultural Vectors (`ne_110m_admin_0_countries`, **Public Domain / CC0**) consumed reproducibly via `world-atlas v2.0.2` (**ISC License**). Zero third-party tile servers, map API keys, tracking pixels, or WebGL shaders are required.
* **Projection & Preprocessing ([`build_world_map_geometry.mjs`](file:///f:/Future%20of%20Work%202032/scripts/transformation/build_world_map_geometry.mjs)):**
  * Uses `d3-geo`'s equal-area compromise **`geoNaturalEarth1`** fitted to `viewBox="0 0 960 480"` (`Antarctica` ISO `010` excluded to maximize populated territory legibility).
  * Pre-projects all `176` inhabited country polygons and rounds path coordinates to `0.1` SVG user units, yielding a static lazy asset (`src/data/worldMap110m.json`, `133,864` B raw / `42.90 KB` gzipped) with **zero runtime `d3-geo` bundle cost**.
* **Small Territory Coverage (`52` Polygons + `3` WGS84 Pins = `55` Covered Economies):**
  * At `1:110m` generalization, three surveyed economies (`Bahrain` ISO `048`, `Hong Kong SAR, China` ISO `344`, `Singapore` ISO `702`) are smaller than the scale cutoff and lack polygon paths in `countries-110m.json`.
  * The generator deterministically projects their exact WGS84 geographic coordinates through the identical `geoNaturalEarth1` projection as interactive circular pins (`pointOnly: true`) and adds optional pin hints (`smallAreaPin: true`) for compact European/MENA jurisdictions so all `55` economies remain tappable and keyboard-focusable.
* **Uncovered Nations Policy (`VL-010`):** ~140+ nations outside the `55`-economy edition fell below the WEF survey threshold (`>=20` local firm responses with `>=100` in-country staff). They render with a diagonal slate hatch (`<pattern>`) labeled **Unavailable — never 0%** and are searchable inside the inline `"Check uncovered countries"` inspector.

---

## 2. Derived Slim Directory & Map Index (`geoExplorerIndex.json`)

To uphold Tier 2 lazy loading (zero eager downloads of 64 full `15–22 KB` Part II JSONs on `/economies` or `/regions`), [`build_geo_explorer_index.py`](file:///f:/Future%20of%20Work%202032/scripts/transformation/build_geo_explorer_index.py) compiles [`src/data/geoExplorerIndex.json`](file:///f:/Future%20of%20Work%202032/src/data/geoExplorerIndex.json) (`15.54 KB` gzipped):

| Field Group | Authoritative Inputs | Derived Formulas / Notes |
|---|---|---|
| Identity & Geography | `profile-registry.json`, `geographic-metadata.json` | Exact `slug`, `reportEconomyName`, `canonicalName`, `isoAlpha2/3/Numeric`, `reportRegion`, `hasSpecialNamingNote`, plus search aliases (`USA`, `UK`, `Korea`, `Turkey`, `UAE`). |
| 5 Single-Source Indicators | Individual `economies/*.json` & `regions/*.json` | Exact provenance IDs preserved (`labourChurnPct`, `skillDisruptionPct`, `workforceIncreasePct`, `hcConstraintsPct` [explicit int]; `aiMacrotrendPct` [geometry ±0.5 pp]). |
| `upskillingPlannedPct` | `workforceUpskillingOutlook` buckets 2 & 3 | `Upskilled in current role + Upskilled then re-deployed` (`derived`, `±1 pp` rounded-bucket uncertainty; Global = `31 + 19 = 50%`). |
| `productivityIncreaseSharePct` | `workforceProductivity` buckets `Increase by 1–5%`, `5–10%`, `>10%` | Sum of the 3 positive gain buckets (`derived`, `±0.9 pp`; Global = `~71.2%`). |
| Region `coveredEconomySlugs` | `geographic-metadata.json` -> `reportRegion` exact match | Navigational grouping ONLY; regional statistics are loaded directly from WEF `regions/*.json` and **never** averaged from economy arrays (`VL-019`). |

---

## 3. Denominator & Classification Guardrails (`VL-019`)

1. **Economies vs. Regions:** Economies survey firms **operating locally** (`>=100` staff locally, `>=20` responses); Regions survey firms **headquartered in that region**. Cross-type comparisons are blocked in [`compatibility.ts`](file:///f:/Future%20of%20Work%202032/src/lib/data/compatibility.ts).
2. **Geography Edge Cases Surfaced Explicitly:**
   * **`India` (`Southern Asia`):** Sole covered economy under `Southern Asia` in this edition (`relatedEconomies` transparently notes this rather than inventing peer countries).
   * **`Kazakhstan` (`Central Asia`):** Sole covered economy under `Central Asia`.
   * **`Australia` (`Oceania`):** No Oceania regional profile exists in Part II; tagged explicitly `"Oceania (not among 9 WEF profiled regions)"`.
   * **`Israel` & `Türkiye`:** Placed under `Middle East and Northern Africa` per UN M49 Western Asia / transcontinental metadata (`namingNote` displayed on inspector and dossier header).
