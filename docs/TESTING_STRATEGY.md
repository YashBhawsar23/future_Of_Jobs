# Testing Strategy & Results — FutureWork 2032

> **Stage:** Stage 4 Deliverable  
> **Runners:** Vitest `2.1.8` (`node` + `jsdom` globs) + Playwright `1.66` + `@axe-core/playwright` `4.14`

---

## 1. Multi-Layer Test Architecture

| Layer | Suite Path | Environment | Scope & Purpose |
|---|---|---|---|
| **Data Integrity Regression** | `scripts/validation/{datasets,part2}.test.ts` | Node | Validates all `129` Stage 2 JSON datasets (`26,409` provenance records, `2,856` heatmap cells, mathematical invariants, `109` Part II profiles) — `25` tests. |
| **Foundation Unit & Loader** | `src/tests/unit/foundation.test.ts` | JSDOM | Validates numeric/precision/missing formatters, route metadata & breadcrumbs, `checkComparisonCompatibility`, `resolveHeatmapCellProvenance`, Zustand persistence, and lazy single-profile Zod fetching — `9` tests. |
| **Component & Interaction** | `src/tests/component/uiAndData.test.tsx` | JSDOM | Validates UI controls (`Button`, `Input`, `Select`, `SegmentedControl`, `Tabs`, `Dialog`/`Drawer` Escape), `AdaptiveProse` level switching/fallback, `EvidenceDrawer`, `ChartFrame` table toggle, `Waffle100Chart`, and `AppShell` mega-menu/theme toggle — `6` tests. |
| **E2E, A11y & Responsive** | `src/tests/e2e/stage4.spec.ts` | Chromium (`127.0.0.1`) | Verifies production preview routes, theme reload persistence, Skip-to-content keyboard focus, Escape dismissal, legacy redirects (`/countries/india` → `/economies/india`), 404 route, `axe-core` WCAG 2.2 AA scans in Light & Dark, zero horizontal overflow across `320px–1920px`, plus showcase real-data rendering & screenshots (`SHOWCASE_MODE=1`) — `4` Playwright specs. |

---

## 2. Stage 4 Executed Verification Results

* `npm run typecheck` (`tsc --noEmit`): **0 errors**
* `npm run lint` (`eslint .` with `jsx-a11y`): **0 errors, 0 warnings**
* `npm test` (`vitest run`): **40 / 40 passed** (`25` data regression + `9` unit + `6` component/integration)
* `npm run test:e2e` (against production `dist/` on port `4179`): **3 / 3 active production tests passed** (`1` `SHOWCASE_MODE=1` test skipped in clean prod run)
* `SHOWCASE_MODE=1 npx playwright test -g "dev showcase"` (against `dist-showcase` preview on port `4185`): **1 / 1 passed**, zero `axe-core` violations in Light and Dark modes, lazy India profile fetch verified.

---

## 3. Stage 5 Executed Verification Results (`/`, `/discover`, `/overview`)

* **Unit & Adapter Tests (`src/tests/unit/stage5Adapters.test.ts`):** `3` tests verifying pure derived scenario arithmetic (`computeEmploymentScenario`), non-mixed `%` vs. `Millions` top-5 occupation highlights (`selectOccupationHighlights`), and Discover topic keyword/availability filtering (`filterDiscoverCategories`).
* **Real-Data Component Integration (`src/tests/component/stage5Routes.test.tsx`):** `3` tests mounting `/`, `/discover`, and `/overview` against real validated Stage 2 JSON datasets from disk, verifying 11-section Homepage interactions, `0` `economies/*.json` network requests, Discover search/empty-reset & track switching, and `/overview` mathematical simulator arithmetic + reset.
* **E2E, Automated `axe-core`, Responsive & Visual Verification (`src/tests/e2e/stage5.spec.ts`):** `3` tests running against production `vite preview`:
  * Captures all `12` primary full-page screenshots (`1440px` & `390px`, Light & Dark across `/`, `/discover`, `/overview`) with **`0` automated `axe-core` violations** in both Light and Dark themes.
  * Captures interactive, drawer-open, reduced-motion, mobile nav, and `320px` narrow captures (`20` PNGs total in `audit/screenshots/stage5/`), confirming zero Part II `/economies/` requests on `/` and `/overview`.
  * Confirms zero horizontal page overflow across all `8` approved viewports (`320px`, `375px`, `390px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`) on `/`, `/discover`, and `/overview`.
* **Combined Stage 5 Suite Summary:** `npm run typecheck` (`0` errors), `npm run lint` (`0` errors), `npm test` (**`46 / 46` passed** across `6` test files), `npm run test:e2e` (**`6` active tests passed, `1` gated `SHOWCASE_MODE=1` test skipped**).

---

## 4. Stage 6 Executed Verification Results (`/trends`, `/jobs`, `/skills` & Detail Routes)

* **Unit & Adapter Tests (`src/tests/unit/stage6Adapters.test.ts`):** `3` tests verifying completeness and ordering of all `25` macrotrends across `5` families, `158` canonical occupations (`128` null headcounts preserved vs. `30` non-null + `2` Aviation roles isolated via `VL-018`), and all `34` canonical skills + deterministic provenance resolution across all `2,856` calibrated heatmap cells (`Figs 3.4, 3.8, 3.12`).
* **Real-Data Component Integration (`src/tests/component/stage6Routes.test.tsx`):** `6` tests mounting `/trends`, `/trends/:trendId`, `/jobs`, `/jobs/:occupationId`, `/skills`, and `/skills/:skillId` against real Stage 2 JSON datasets from disk (verifying filtering, `%` vs `Millions` mode isolation, 3-role comparison, bookmarking, quadrant & `34×28` cell `EvidenceDrawer`, `VL-008` O*NET disclosures, invalid route fallback `EmptyState`s, and zero individual Part II profile JSON fetches).
* **E2E, Automated `axe-core`, Responsive & Visual Verification (`src/tests/e2e/stage6.spec.ts`):** `6` active tests running against production `vite preview`:
  * Captures Light & Dark desktop (`1440px`) + mobile (`390px`) full-page screenshots and confirms **`0` automated `axe-core` WCAG 2.2 AA violations** across `/trends`, `/jobs`, `/skills`, `/trends/:trendId`, `/jobs/:occupationId`, and `/skills/:skillId`.
  * Captures interactive filter/ELI5, `Millions` mode, 3-role comparison, empty state, `Fig 3.8` heatmap inspection, `VL-003` cell `EvidenceDrawer`, `Data Table` parity, and `320px` narrow screenshots while confirming **`0` Part II `/economies|regions|industries|clusters/*.json` fetches**.
  * Confirms zero unintended horizontal page overflow across all `8` viewports (`320px–1920px`) on `/trends`, `/jobs`, and `/skills`.
* **Combined Stage 6 Suite Summary:** `npm run typecheck` (`0` errors), `npm run lint` (`0` errors), `npm test` (**`55 / 55` passed** across `8` test files), `npm run test:e2e` (**`15` active tests passed across `stage4`–`stage6`, `1` gated `SHOWCASE_MODE=1` test skipped**).

---

## 5. Stage 6E Executed Refinement Verification Results

* **Unit & Semantic Integrity Tests (`src/tests/unit/stage6Adapters.test.ts` — `4` tests):** Verified `TOTAL_PART2_UNIQUE_PROFILES === 109`, exact separation of unique profiles vs. list occurrences (`AI literacy`: `108` unique = `96` Core Today + `108` Rising vs. `204` occurrences), `Figure 2.3` dynamic `absProvenance` (`±0.2M`), and missing `abs*` non-zero preservation across `128` occupations.
* **Component Integration Tests (`src/tests/component/stage6Routes.test.tsx` — `7` tests):** Verified dynamic chart citations (`Figure 2.3` + `±0.2M` on `/jobs`, `Figure 3.8 p. 46` on `/skills`), active Outlook counts (`All outlooks (30)` in Millions), full `0/1/2/3`-role comparison states & cross-filter persistence, synchronous global/local reading-level sync, `12`/page pagination + filter reset, Focused Explorer (`1 Industry ↔ 1 Skill`), All `952`-Cell Accessible Table pagination (`1–28 of 952`), and `108 of 109` vs `204` display on `/skills/ai-literacy`.
* **E2E, Shortcut, A11y & Viewport Screenshots (`src/tests/e2e/stage6e.spec.ts` — `2` tests):** Verified non-macOS `Ctrl+K` shortcut badge + real `Control+k` search modal activation, `9`/`12`-item directory pagination & compact list view, `3`-role comparison screenshot, `320px` narrow drawer fit, sticky-header `#` anchor visibility, Light/Dark zero `axe-core` violations inside Focused Heatmap Explorer, `0` horizontal overflow (`320–1920px`), `0` Part II individual profile fetches, and captured `14` PNGs under `audit/screenshots/stage6e/`.
* **Combined Stage 6E Suite Summary:** `npm run typecheck` (`0` errors), `npm run lint` (`0` errors), `npm test` (**`57 / 57` passed** across `8` test files), `npm run test:e2e` (**`17` active tests passed across `stage4`–`stage6e`, `1` gated `SHOWCASE_MODE=1` test skipped**).

---

## 6. Stage 7A Executed Verification Results (`/economies`, `/regions`, `:detail`)

* **Unit & Geo Adapter Tests (`src/tests/unit/stage7aGeoAdapter.test.ts` — `6` tests):** Verified `geoExplorerIndex` (`55` economies + `9` regions exact ISO 3166-1 parity with `geographic-metadata.json`), `worldMap110m.json` (`55` covered map features + `Natural Earth 1:110m` attribution), `checkComparisonCompatibility` (`VL-019` cross-type isolation), alias search (`"USA"`), regional filters, `computePercentagePointDelta` (`pp` vs `%`), `India` & `Australia` sole-group links, `Denmark` `VL-020` `0.0%` preservation, and `part2EntityProfileCounts.json` `economySlugs` / `regionSlugs`.
* **Real-Data Component Integration (`src/tests/component/stage7aRoutes.test.tsx` — `4` tests):** Verified `/economies` zero profile preloading on mount (`getLoadedDatasetCacheKeys() === []`), non-map `Data Table` parity, `"Check uncovered countries"` (`Pakistan` → `Unavailable`), dynamic metric switching (`40%`), `1–12` pagination + `2`-economy compare fetching strictly the `2` requested JSONs; verified `/economies/india`, `/economies/denmark` (`VL-020`), `/economies/australia` (`Oceania` note), invalid slug empty states, `ELI5` level switch, `/regions`, `/regions/southern-asia`, and `SearchModal` lazy `USA` alias indexing + `SkillDetailPage` cross-links.
* **E2E, Automated `axe-core`, Asset Parity & Screenshots (`src/tests/e2e/stage7a.spec.ts` — `3` tests):** Programmatically verified all `55` economy JSONs and `9` region JSONs return HTTP `200`; confirmed `0` Part II `/economies|regions/*.json` preloads on `/economies`, `176` map polygons, `0` automated `axe-core` WCAG 2.2 AA violations (Light & Dark), `0` overflow across `320–1920px`, and inspected all `19` captures under `audit/screenshots/stage7a/`.
* **Combined Stage 7A Baseline:** `typecheck` (`0`), `lint` (`0`), `vitest` (`67/67`), `playwright --workers=1` (`20` active passed, `1` skipped).
* **Combined Stage 7A-R Closure Verification:** `npm run typecheck` (`0` errors), `npm run lint` (`0` errors, `0` warnings), `npm test` (**`70/70` passed** across `10` test files covering separated Survey Population vs. Metric Denominator semantics across all `7` geographic metrics & `denominator: null` records, operator formatting, contiguous map binning, `ELI5` churn analogies, and `VL-020` plain disclosure), and `npx playwright test --workers=1` (**`22` active passed across `stage4`–`stage7a-refinement`, `1` gated `SHOWCASE_MODE=1` test skipped**) with sequential Chromium execution on Windows.
* **Stage 8A-GA-R Automated Verification (Post-Remediation):**
  * `npm run typecheck` (`0` errors) and `npm run lint` (`0` errors, `0` warnings).
  * `npx vitest run`: **`17/17` test files passed (`103/103` tests)**, including `47`-query `searchEvaluation.test.ts`, canonical entity/link/URL checks (`gaIntegrity.test.ts`), and `SearchModal` async loading/retry/mobile bar/focus-trap component tests (`gaRemediation.test.tsx`).
  * `npm run build` (`vite v6.4.6`): **`198` files** in `dist/` (`36,569,631` bytes), **`197.28 kB` gzipped** initial entry CSS + JS (`22.72 kB` under `220 kB` cap), `0` prohibited leaks, and **`129/129`** Stage 2 JSON SHA-256 checksums matching `audit/stage7b-dataset-checksums.json` (`0` mismatches).
  * `npx playwright test --workers=1`: **`34` active Playwright tests passed** across `stage4`, `stage5`, `stage5e`, `stage6`, `stage6e`, `stage7a`, `stage7a-refinement`, `stage7b`, `stage7b-refinement`, `stage8a`, and `stage8a-ga-refinement` (`1` intentionally gated `SHOWCASE_MODE=1` dev test skipped, **`0` failed**), verifying Light/Dark `axe-core`, `320px–1920px` zero horizontal overflow, sticky `<768px` reading-level persistence, search async/empty/everyday states, and `16` inspected visual screenshots in `audit/screenshots/stage8a-ga-refinement/`.
* **Stage 8B Automated Verification (Career Transitions Explorer `/transitions`):**
  * `npm run typecheck` (`0` errors) and `npm run lint` (`0` errors, `0` warnings).
  * `npx vitest run`: **`19/19` test files, `108/108` tests passed** (adds `stage8bTransitionsAdapter.test.ts` [`4`], `stage8bRoutes.test.tsx` [`1`], and expands `searchEvaluation.test.ts` to **`51` queries**).
  * `npm run build` (`vite v6.4.6`): **`199` files** (`36,669,940` bytes), **`197.94 kB` gz** initial entry CSS+JS (`22.06 kB` under `220 kB` cap), **`23.28 kB` gz** lazy `TransitionsPage`, `0` leaks, `129/129` Stage 2 checksums matched (`0` mismatches).
  * `npx playwright test --workers=1` *(single clean final sweep after deterministic readiness fix in `stage7b-refinement.spec.ts`)*: **`36` passed, `1` skipped (`SHOWCASE_MODE=1`), `0` failed** (`7.9m`); `stage8b.spec.ts` `2/2` passed with `9` inspected screenshots in `audit/screenshots/stage8b/`.
