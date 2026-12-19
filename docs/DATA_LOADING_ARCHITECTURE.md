# Data Loading & Bundle Splitting Architecture — FutureWork 2032

> **Stage:** Stage 3D Deliverable  
> **Goal:** Keep Homepage initial JS/JSON payload lean (`<= 180 KB` gzipped core data slice) while making all `129` validated JSON files (`~29,265` datapoints) seamlessly accessible on demand.

---

## 1. Tiered Data Loading Strategy

| Tier | Loaded When | Datasets Included | Strategy |
|---|---|---|---|
| **Tier 0 — App Shell Boot** | Initial mount (`/`) | `DS-META` slim header metadata, navigation/route manifests, user `localStorage` preferences | Bundled cleanly or inlined lightweight JSON (`<15 KB` gz) |
| **Tier 1 — Homepage Slice** | `/` route | Pre-sliced Homepage payload (`DS-GLOBAL-EMP` summary, Top-5 `DS-JOBS` `%` & `M`, Top-5 `DS-MACRO` + `DS-SKILLS` preview, `DS-TRAINING` `Fig 3.15` 100-worker array) | Avoids loading full `158` jobs or `2,856` heatmap cells on first arrival |
| **Tier 2 — Explorer Chunk** | Navigating to `/jobs`, `/skills`, `/trends`, `/ai`, `/transitions`, `/workforce`, `/economies` | Lazy Vite chunk importing exact Part I module JSON (`occupations.json`, `skills.json`, etc.) or `profile-registry.json` + `geographic-metadata.json` | React `Suspense` skeleton preserving `ChartFrame` geometry (`CLS <= 0.1`) |
| **Tier 3 — Dynamic Individual Profile** | Visiting `/economies/:slug`, `/regions/:slug`, `/industries/:slug`, `/clusters/:slug`, or adding entities in `/compare` | Fetches strictly the `1–4` requested profile JSON files from `/data/part2/{type}/{slug}.json` (~15–22 KB raw / ~3 KB gzipped each!) | Cached in lightweight `Map<profileId, ParsedProfile>` memory cache with Zod validation on ingress |
| **Tier 4 — Search Index** | Opening `⌘K` modal or visiting `/search` | Build-time compiled `search-index.json` (`<95 KB` gz) | Loaded once lazily and retained in memory |

---

## 2. Deterministic Runtime Validation & Asset Hygiene

* **Zero Build-Time Redundant Duplication:** Vite copies or imports validated JSONs directly from `data/validated/` (single canonical source—never maintain duplicate manual copies under `src/`!).
* **Boundary Safety:** Individual dynamically fetched Part II JSONs parse through `ProfileRecordSchema.parse()` (or strict typed guards) inside `fetchProfile(type, slug)` so corrupt/partial assets fail gracefully to `DataErrorBoundary` with exact `profileId` diagnostics.
## 3. Stage 4 Implemented Client & Vite Plugin Details

* **Client Implementation ([`src/lib/data/client.ts`](file:///f:/Future%20of%20Work%202032/src/lib/data/client.ts)):** Provides `loadPart1Dataset`, `loadPart2SharedDataset`, `loadPart2Profile`, and `resolveHeatmapCellProvenance` with concurrent in-flight Promise deduplication, in-memory `Map` caching, strict regex slug sanitization (`/^[a-z0-9-]+$/`), and runtime Zod parsing (`safeParse` → typed `DatasetLoadError`).
* **Build Isolation ([`vite.config.ts`](file:///f:/Future%20of%20Work%202032/vite.config.ts)):** Custom `fw2032-validated-data` plugin serves `/data/part1/*` & `/data/part2/*` cleanly in dev/preview and copies **only** `data/validated/{part1,part2}/**` plus 3 public metadata files into `dist/data/` (verified `0` PDFs, `0` `pages_text/`, `0` `renders/`, `0` `scripts/` in `dist/`).
* **Verified Lazy Behavior:** Unit and E2E checks confirm loading `global-employment.json` + `economies/india.json` caches strictly those 2 keys (`getLoadedDatasetCacheKeys()`) without eager loading of the 108 sibling profiles.
* **Stage 6 Lazy Isolation:** `/trends`, `/jobs`, and `/skills` load only their respective Part I JSONs (`macrotrends.json`, `occupations.json`, `skills.json`, `training-and-roi.json`, `external-research.json`) plus shared `entity-relationships.json` metadata (`52 KB` raw summary index) where needed—confirming zero individual Part II `/economies|regions|industries|clusters/*.json` fetches, while lazy `vendor-d3` (`9.93 kB` gz) loads exclusively on `/skills`.
* **Stage 7A Slim Geographic Assets (`data/metadata/`):** `/economies`, `/regions`, detail cross-links, and `SearchModal` fetch compact lazy metadata (`/data/meta/metadata/geoExplorerIndex.json`, `15.54 KB` gz for all `55` economies + `9` regions, and `/data/meta/metadata/worldMap110m.json`, `42.90 KB` gz for pre-projected Natural Earth boundaries) served via `vite.config.ts`. Individual Part II `/data/part2/{economies,regions}/{slug}.json` payloads fetch strictly on demand when opening a `:detail` route or selecting `2–3` peers in `GeoComparisonPanel` (`0` eager profile preloads on `/economies` or `/regions`).
