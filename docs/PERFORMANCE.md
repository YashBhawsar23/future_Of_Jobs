# Performance Architecture & Targets — FutureWork 2032

> **Stage:** Stage 3D Design Specification  
> **Clarification:** Metrics listed below represent **target Web Vitals & bundle budgets** enforced and measured during Stages 4–12 implementation/QA (`Lighthouse`, `rollup-plugin-visualizer`), not measurements of an implemented frontend.

---

## 1. Core Web Vitals & Payload Targets

| Metric | Target Gate (Stage 12) | Architectural Enablers |
|---|---|---|
| **LCP (Largest Contentful Paint)** | `<= 2.5 s` (4G throttled) | Instant hero text render (`opacity: 1`), `<= 110 KB` self-hosted `.woff2` font subset, zero blocking JS chunks for Part II profiles or `34×28` heatmaps on `/`. |
| **INP (Interaction to Next Paint)** | `<= 200 ms` | Tree-shaken modular ECharts Canvas rendering for `952`-cell heatmaps & scatter plots; debounced `120ms` filter search over `158` jobs; zero synchronous JSON parsing on initial scroll. |
| **CLS (Cumulative Layout Shift)** | `<= 0.1` | Fixed-height `ChartFrame` containers + matching loading skeletons during lazy chunk/profile fetches; `font-display: swap` paired with matched metric fallbacks (`tabular-nums`). |
| **Initial JS + CSS + Hero JSON** | `<= 220 KB` gzipped | Route-level `React.lazy()`, slim Homepage data slices, lazy `Fuse.js` search index (`~95 KB` gz only on `⌘K` open). |
| **Lazy Part II Profile Chunk** | `<= 8 KB` gz per profile | Fetch strictly `/data/part2/{type}/{slug}.json` for opened profile (`~3 KB` gz each) + in-memory `Map` caching. |

---

## 2. Rendering Optimization Guardrails

1. **No Huge ECharts Full Bundle:** Import strictly required charts (`BarChart`, `ScatterChart`, `HeatmapChart`, `CustomChart`) via `echarts/core` + `CanvasRenderer`.
2. **SVG Map Budget:** Natural Earth `110m` static GeoJSON/TopoJSON optimized down to `< 50 KB` gzipped (`55` highlighted polygons + simplified background landmasses).
3. **Zero Memory Leaks:** Dispose ECharts instances cleanly on component unmount via unified `useChartInstance` hook.

---

## 3. Stage 4 Measured Production Build Metrics (`npm run build`)

Measured on actual Vite `6.4.6` clean production output (`dist/`, excluding dev-only `/dev/design-system` showcase):
* **Build Duration:** `12.07s` (`tsc --noEmit && vite build`)
* **`dist/index.html`:** `1.05 KB` (`0.53 KB` gzip)
* **CSS (`dist/assets/index-*.css`):** `40.72 KB` (`8.53 KB` gzip)
* **Initial Entry JS (`index-*.js` + `vendor-react` + `vendor-fuse` + `vendor-motion`):** `148.23 + 317.02 + 26.90 + 0.69 = 492.84 KB` raw (**`150.87 KB` gzipped**) — total initial JS+CSS = **`159.40 KB` gzipped** (under `220 KB` target).
* **Visualization Chunk (`vendor-echarts`):** **`0.00 KB` (`0.02 KB` gzip)** in clean production build because `/dev/design-system` is tree-shaken; when showcase charts are explicitly enabled (`VITE_ENABLE_SHOWCASE=true`), modular ECharts splits cleanly into its own lazy chunk (`1,094.15 KB` raw / `366.09 KB` gzip, loaded only on chart routes).
* **Lazy Route Chunks:** `AboutPage` (`1.97 KB` / `0.98 KB` gz), `BookmarksPage` (`2.16 KB` / `1.05 KB` gz).
* **Self-Hosted Latin Fonts (`.woff2`):** `Inter Variable` (`48.37 KB`), `Newsreader 500/600` (`47.50 KB`), `IBM Plex Mono 400` (`14.65 KB`) = `110.52 KB` Latin primary subsets.
* **Note:** Real-user Core Web Vitals (`LCP`, `INP`, `CLS`) and full Lighthouse scoring on data-rich feature routes are deferred to Stages 5–12 once the Homepage and Explorers are built.

---

## 4. Stage 5 Measured Production Build & Lazy-Loading Audit (`dist/`)

Measured directly on clean Vite `6.4.6` output (`npm run build` after final Stage 5 code edit):
* **Initial Entry JS (`index-*.js` + `vendor-react` + `vendor-fuse` + `vendor-motion`):** `226.10 + 317.02 + 26.90 + 0.69 = 570.71 KB` raw (**`170.80 KB` gzipped**).
* **CSS (`dist/assets/index-*.css`):** `43.45 KB` (**`8.91 KB` gzipped**).
* **Combined Initial Entry JS + CSS:** **`179.71 KB` gzipped** (cleanly under `220 KB` gzipped initial budget).
* **Lazy Route Chunks:** `DiscoverPage` (`8.48 KB` / `2.98 KB` gz), `OverviewPage` (`22.00 KB` / `7.13 KB` gz), `AboutPage` (`1.97 KB` / `0.98 KB` gz), `BookmarksPage` (`2.16 KB` / `1.05 KB` gz).
* **Visualization Chunk (`vendor-echarts`):** **`0.00 KB` (`0.02 KB` gzip)** loaded on `/`, `/discover`, or `/overview` because Stage 5 routes use lightweight SVG/CSS charts (`EditorialVisuals.tsx`, `Waffle100Chart.tsx`) rather than importing ECharts eagerly.
* **Part II Network Lazy-Loading Verification:** Both Vitest integration (`stage5Routes.test.tsx`) and Playwright network monitoring (`stage5.spec.ts`) confirm **`0` Part II `/economies/`, `/regions/`, `/industries/`, or `/clusters/` JSON fetches** occur on `/` or `/overview`.
* **Deferred Metric Boundary:** Static build sizes do not measure real-device `LCP`, `INP`, `CLS`, or Lighthouse scores; runtime Web Vitals profiling executes once full chart/map explorers land in Stages 6–12.

---

## 5. Stage 6 Measured Production Build & Lazy-Splitting Audit (`dist/`)

Measured directly on clean Vite `6.4.6` output (`npm run build` after final Stage 6 edit):
* **Build Duration:** `30.09s` (`tsc --noEmit && vite build`, `3,315` modules)
* **Initial Entry JS (`index-BBaypo0w.js` + `vendor-react-CEpbbAJJ.js` + `vendor-fuse-t_7AcMTv.js` + `vendor-motion-DAXwcGci.js`):** `245.06 + 317.88 + 26.90 + 0.69 = 590.53 KB` raw (**`175.75 KB` gzipped**).
* **CSS (`dist/assets/index-k9tqeJEU.css`):** `48.81 KB` (**`9.85 KB` gzipped**).
* **Combined Initial Entry JS + CSS:** **`185.60 KB` gzipped** (`+2.02 KB` / `+1.1%` over Stage 5E's `183.58 KB`, staying cleanly under the `220 KB` gzipped initial budget).
* **Lazy Visualization & Explorer Chunks:**
  * `vendor-d3`: `24.71 KB` (`9.93 KB` gz) — loaded exclusively on `/skills` (`SkillQuadrantScatterSvg`)
  * `vendor-echarts`: `0.00 KB` (`0.02 KB` gz)
  * `TrendsPage` (`6.42 KB` gz) + `stage6TrendsAdapter` (`2.16 KB` gz) + `TrendDetailPage` (`2.82 KB` gz)
  * `JobsPage` (`6.71 KB` gz) + `stage6JobsAdapter` (`1.61 KB` gz) + `OccupationDetailPage` (`3.49 KB` gz)
  * `SkillsPage` (`9.63 KB` gz) + `stage6SkillsAdapter` (`2.33 KB` gz) + `SkillDetailPage` (`3.42 KB` gz)
* **Part II Profile & Asset Hygiene Audit:** Inspected `dist/` (`175` files, `35,368,650` bytes total): **`0` leaks** (`0` `.pdf`, `0` `pages_text`, `0` `renders`, `0` `scripts`, `0` `DevDesignShowcase`). Playwright confirms **`0` individual Part II `/economies|regions|industries|clusters/*.json` fetches** on Stage 6 explorers. Real-device Core Web Vitals (`LCP`, `INP`, `CLS`) and Lighthouse profiling remain scheduled in Stage 12.

---

## 6. Stage 6E Measured Production Build Comparison (`dist/`)

Measured directly on clean Vite `6.4.6` output (`npm run build` after final Stage 6E edit):
* **Build Duration:** `23.60s` (`tsc --noEmit && vite build`, `3,318` modules)
* **Initial Entry JS (`index-C_yf5w4d.js` + `vendor-react-CEpbbAJJ.js` + `vendor-fuse-t_7AcMTv.js` + `vendor-motion-DAXwcGci.js`):** `246.12 + 317.88 + 26.90 + 0.69 = 591.59 KB` raw (**`176.11 KB` gzipped**).
* **CSS (`dist/assets/index-pRLzC-Qy.css`):** `50.56 KB` (**`10.01 KB` gzipped**).
* **Combined Initial Entry JS + CSS:** **`186.12 KB` gzipped** (**`+0.52 KB` / `+0.28%`** over Stage 6's `185.60 KB`, staying `33.88 KB` below the `220 KB` gzipped initial cap).
* **Stage 6E Lazy Chunks:** `ExplorerDirectoryControls` (`1.75 KB` gz), `entityCountsLookup` (`4.51 KB` gz, loaded solely on `:detail` routes), `vendor-d3` (`9.93 KB` gz, loaded exclusively on `/skills`), `vendor-echarts` (`0.02 KB` gz).
* **Production `dist/` Asset Hygiene:** **`177` files**, **`35,435,649` bytes**, **`0` leaks** (`0` `.pdf`, `0` `pages_text`, `0` `renders`, `0` `scripts`, `0` `DevDesignShowcase`), and **`0` individual Part II profile JSON fetches**.

---

## 7. Stage 7A Measured Production Build & Geospatial Asset Audit (`dist/`)

Measured directly on clean Vite `6.4.6` output (`npm run build` after final Stage 7A code edit):
* **Build Duration:** `32.08s` (`tsc --noEmit && vite build`, `3,328` modules)
* **Initial Entry JS (`index-B-a5Hfsu.js` + `vendor-react-CEpbbAJJ.js` + `vendor-fuse-t_7AcMTv.js` + `vendor-motion-DAXwcGci.js`):** `264.48 + 317.88 + 26.90 + 0.69 = 609.95 KB` raw (**`181.20 KB` gzipped**).
* **CSS (`dist/assets/index-BhOp_Xol.css`):** `51.83 KB` (**`10.18 KB` gzipped**).
* **Combined Initial Entry JS + CSS:** **`191.38 KB` gzipped** (`+5.26 KB` vs Stage 6E's `186.12 KB` due to shared `SearchModal` geo integration hooks and `Disclosure` ref stability; **`28.62 KB` under** the `220 KB` gzipped cap).
* **Stage 7A Lazy Chunks & On-Demand Assets:**
  * `EconomiesPage`: `32.38 KB` raw (**`9.02 KB` gz**)
  * `RegionsPage`: `14.16 KB` raw (**`4.91 KB` gz**)
  * `EconomyDetailPage`: `2.17 KB` raw (**`1.02 KB` gz**)
  * `RegionDetailPage`: `2.49 KB` raw (**`1.19 KB` gz**)
  * `ProfileDossierSections`: `40.61 KB` raw (**`9.96 KB` gz** — reusable for Stage 7B)
  * `GeoComparisonPanel`: `7.82 KB` raw (**`2.69 KB` gz**)
  * `data/metadata/worldMap110m.json` (`/data/meta/metadata/worldMap110m.json`): `133,864` B raw (**`42.90 KB` gz**, fetched solely on `/economies`)
  * `data/metadata/geoExplorerIndex.json` (`/data/meta/metadata/geoExplorerIndex.json`): `256,419` B raw (**`15.54 KB` gz**, fetched lazily on `/economies`, `/regions`, `:detail` cross-links, or `SearchModal` open)
* **Stage 7A-R Production Bundle & Asset Hygiene Verification:** Initial gzipped JS+CSS measured **`185.03 KB`** (`73.18 KB` `index` + `101.19 KB` `vendor-react` + `0.42 KB` `vendor-motion` + `10.24 KB` `index.css`), staying well within the `220 KB` cap; `dist/` contains **`0` `.pdf` or `validated/` leaks**, and `/economies` triggers **`0` individual Part II `/economies/*.json` or `/regions/*.json` preloads** before comparison/detail navigation. Real-device Core Web Vitals (`LCP`, `INP`, `CLS`) and Lighthouse profiling remain scheduled for Stage 12.

---

## 8. Stage 8A AI & Automation Explorer Measured Production Build (`dist/`)

Measured directly on clean Vite `6.4.6` output (`npm run build`, `3,341` modules transformed in `27.60s`):
* **Initial Entry JS (`index-DPKZNlVy.js` + `vendor-react-CEpbbAJJ.js` + `vendor-motion-DAXwcGci.js`):** `288.84 + 317.88 + 0.69 = 607.41 kB` raw (**`177.90 kB` gzipped**).
* **CSS (`dist/assets/index-BVF2KA4_.css`):** `57.03 kB` raw (**`10.84 kB` gzipped**).
* **Combined Initial Entry CSS + JS:** **`188.74 kB` gzipped** (**`+0.80 kB`** over Stage 7B-R's `187.94 kB`; **`31.26 kB` under** the `220 kB` cap; note `vendor-fuse` `9.72 kB` gz remains lazy-loaded inside `SearchModal` only upon opening global search).
* **Incremental `/ai` Lazy Chunks:** `AiExplorerPage-UbnND3fy.js` `115.71 kB` raw (**`31.72 kB` gzipped**), plus shared lazy primitives (`HorizontalScaleTrack` `1.23 kB` gz, `ExplorerDirectoryControls` `1.75 kB` gz); `vendor-echarts` remains `0.00 kB` (`0.02 kB` gz).
* **Stage 8A Measured Build Baseline:** Initial entry CSS+JS `188.74 kB` gzipped (`AiExplorerPage` lazy chunk `31.72 kB` gzipped; `197` `dist/` files, `0` leaks, `0` Part II JSON preloads).
* **Stage 8A-R Final Closure Production Build (`dist/`):** Measured on clean Vite `6.4.6` output (`npm run build`, `3,341` modules in `16.11s`):
  * **Initial Entry JS (`index-ve6g3bPl.js` + `vendor-react-CEpbbAJJ.js` + `vendor-motion-DAXwcGci.js`):** `292.98 + 317.88 + 0.69 = 611.55 kB` raw (**`178.85 kB` gzipped**).
  * **CSS (`dist/assets/index-CkGw_Pef.css`):** `57.91 kB` raw (**`11.02 kB` gzipped**).
  * **Combined Initial Entry CSS + JS:** **`189.87 kB` gzipped** (`+1.13 kB` vs Stage 8A baseline `188.74 kB` from `EvidenceDrawer` calculation traces & sticky `SectionJumpNav`; **`30.13 kB` below** the `220 kB` cap).
  * **Incremental `/ai` Lazy Chunks:** `AiExplorerPage-BCCOmtmx.js` `127.34 kB` raw (**`34.75 kB` gzipped**; `+3.03 kB` gz from `calcTrace` & structured misconception copy); `vendor-echarts` remains `0.00 kB` (`0.02 kB` gz).
  * **Asset Hygiene & Lazy Profiles:** `197` files in `dist/` (`36,520,976` bytes), **`0` source leaks**, and **`0` individual Part II JSON preloads** on `/ai`. Core Web Vitals & Lighthouse remain scheduled for Stage 12.

### Stage 8A-GA-R Measurement (General Audience Remediation & Search Engine)

Measured from `npm run build` (`vite v6.4.6` production build, after `SiteFooter`, `SearchEngine`, `SearchVocabulary`, `11` balanced AI scenarios, and mobile reading-level strip changes):

* **Initial Entry Bundle Breakdown (Gzipped):**
  * `index-CW4egAtI.css`: `58.60 kB` raw (**`11.12 kB` gzipped**)
  * `vendor-motion-DAXwcGci.js`: `0.69 kB` raw (**`0.42 kB` gzipped**)
  * `vendor-react-CEpbbAJJ.js`: `317.88 kB` raw (**`101.19 kB` gzipped**)
  * `index-CGXzbib5.js`: `318.41 kB` raw (**`84.55 kB` gzipped**)
  * **Combined Initial Entry CSS + JS:** **`197.28 kB` gzipped** (`+7.41 kB` vs Stage 8A-R `189.87 kB` from `searchVocabulary.ts` curated alias table, `searchEngine.ts` controlled multi-tier scorer, and `SiteHeader` persistent mobile reading-level utility strip; **`22.72 kB` below** the `220 kB` hard cap).
* **Incremental `/ai` & Search Lazy Chunks:** `AiExplorerPage-CrU8ikyN.js` `146.90 kB` raw (**`40.99 kB` gzipped** across `11` balanced qualitative occupation scenarios + sector category filter + search), `vendor-fuse` `26.90 kB` raw (`9.72 kB` gz), `compareParams` `0.58 kB` raw (`0.35 kB` gz), `vendor-echarts` `0.00 kB` (`0.02 kB` gz).
* **Asset Hygiene & Dataset Verification:** `198` files in `dist/` (`36,569,631` bytes), **`0` source PDF or checksum-manifest leaks**, and `129/129` Stage 2 JSON SHA-256 checksums matching baseline (`0` mismatches).

### Stage 8B Measurement (Career Transitions Explorer `/transitions`)

Measured from `npm run build` (`vite v6.4.6`, `3,349` modules):

* **Initial Entry Bundle Breakdown (Gzipped):**
  * `index-B5t4OISy.css`: `59.49 kB` raw (**`11.27 kB` gzipped**)
  * `vendor-motion-DAXwcGci.js`: `0.69 kB` raw (**`0.42 kB` gzipped**)
  * `vendor-react-CEpbbAJJ.js`: `317.88 kB` raw (**`101.19 kB` gzipped**)
  * `index-Sz9jrUej.js`: `320.27 kB` raw (**`85.06 kB` gzipped**)
  * **Combined Initial Entry CSS + JS:** **`197.94 kB` gzipped** (`+0.66 kB` vs Stage 8A-GA-R `197.28 kB`; **`22.06 kB` below** the `220 kB` hard cap).
* **Incremental `/transitions` Lazy Chunk:** `TransitionsPage-D6SvhxlB.js` `96.97 kB` raw (**`23.28 kB` gzipped**); `AiExplorerPage` `40.99 kB` gz; `vendor-echarts` `0.02 kB` gz.
* **Asset Hygiene & Dataset Verification:** `199` files in `dist/` (`36,669,940` bytes), **`0` source leaks**, and **`129/129`** Stage 2 JSON SHA-256 checksums matching baseline (`0` mismatches).

### Stage 8C Measurement (Workforce Training & Strategies Explorer `/workforce`)

Measured from `npm run build` (`vite v6.4.6`, `3,355` modules transformed in `13.81s`):

* **Initial Entry Bundle Breakdown (Gzipped):**
  * `index-BHFOQRuj.css`: `60.06 kB` raw (**`11.38 kB` gzipped**)
  * `vendor-motion-DAXwcGci.js`: `0.69 kB` raw (**`0.42 kB` gzipped**)
  * `vendor-react-CEpbbAJJ.js`: `317.88 kB` raw (**`101.19 kB` gzipped**)
  * `index-dCDZbyEh.js`: `322.06 kB` raw (**`85.52 kB` gzipped**)
  * **Combined Initial Entry CSS + JS:** **`198.51 kB` gzipped** (`+0.57 kB` vs Stage 8B `197.94 kB`; **`21.49 kB` below** the `220 kB` hard cap).
* **Incremental `/workforce` Lazy Chunk:** `WorkforcePage-C36rJbdG.js` `114.36 kB` raw (**`28.92 kB` gzipped**); `TransitionsPage` `24.11 kB` gz; `AiExplorerPage` `41.05 kB` gz; `vendor-echarts` `0.02 kB` gz.
* **Asset Hygiene & Dataset Verification:** `202` files in `dist/` (`36,791,902` bytes), **`0` source leaks**, **`0` eager Part II profile JSON fetches** on `/workforce`, and **`129/129`** Stage 2 JSON SHA-256 checksums matching baseline (`0` mismatches).
