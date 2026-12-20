# Stage 8C Implementation Plan — Workforce Training & Strategies Explorer (`/workforce`)

> **Stage:** `Stage 8C` (Stops at Stage 8C approval gate; Stage 9–11 & UI-R1 redesign remain deferred)  
> **Primary Route:** `/workforce` (`RT-WORKFORCE`)  
> **Design System:** Existing approved FutureWork 2032 design tokens, Light/Dark themes, and editorial typography unchanged.

---

## 1. Architecture & Performance Strategy

- **Lazy Route:** `WorkforcePage` loaded via `React.lazy()` in `src/app/router.tsx` (zero impact on initial homepage bundle beyond route/nav metadata; stays comfortably below `220 kB` gzipped hard cap).
- **Data Loading (Zero Eager Part II Profile Preloads):**
  - On mount: `loadPart1Dataset('training-and-roi')`, `loadPart1Dataset('workforce-strategies')`, `loadPart1Dataset('external-research')`, `loadGeoExplorerIndex()`, `loadSectorExplorerIndex()`.
  - Strictly on user selection (max `3` economies **OR** `3` industries — never mixed): `loadPart2Profile(type, slug)` via `compareParams.ts`.
- **Separation of Concerns:**
  - `src/lib/data/stage8cWorkforceAdapter.ts` — pure typed transforms, derived arithmetic (`64`, `50`, `14`, conditional `14/64 ≈ 21.9%`), `Fig 5.5` matrix indexing (nulls preserved), `Fig 5.8` multi-edition pivot (`null` preserved for 2023/2025 certs), isolated partner slices (`Indeed B3.5`, `Workhuman B5.1`, `ADP B5.2`), canonical `compareParams` checks, and `8` balanced GA-015 illustrative everyday workforce scenarios.
  - `src/features/workforce/WorkforceTrainingSections.tsx` — Hero-adjacent **Interactive 100-Worker Pictogram Unit Chart** (grouped keyboard controls, zero 100-tab-stop bloat, derived arithmetic panel, `ChartDataTable`), `Fig 3.1` skill-disruption history context, and Upskilling / Reskilling / Redeployment / Continuous Learning / Transferable Skills guide.
  - `src/features/workforce/WorkforceStrategiesAndBarriers.tsx` — `Fig 5.3` Employer Strategy Explorer (filter/sort/multi-select disclosure), `Fig 5.1` Workforce Size Evolution (`98%–101%` unnormalized), `Fig 5.2` Human-Capital Constraints (`VL-021` rounding note), `Workhuman Box 5.1` isolated work-strain card, `Fig 5.4` Talent Location Factors & `Fig 5.5` trend filter, `Fig 5.6` Talent Management Practices, and isolated **`ADP Box 5.2` Employee vs. Employer Rank Dumbbell Chart**.
  - `src/features/workforce/WorkforceDeliveryAndComparisons.tsx` — `Fig 3.14` training completion by industry, `Fig 3.16` 28-industry 100-worker stacked bars, `Fig 3.17` ROI timeframe, `Fig 3.18` ROI>1yr vs training scatter (`±0.5 pp` estimated badge + distinct X/Y denominator notice), isolated `Indeed Box 3.5` US postings card, `Fig 5.8` Skills Assessment evolution (`2023→2025→2027`, preserving `null`s), and **Neutral Lazy Industry / Economy Comparison Panel** (separate mode toggle, `0` preselected entities, max `3`, lazy JSON fetch).
  - `src/features/workforce/WorkforcePolicyScenariosAndMyths.tsx` — `Fig 5.9` Public Policy Preferences (non-partisan employer-preference framing), `Fig 5.7` Workforce Inclusion & Strategic Talent Pools (respectful non-stereotyping framing), **`8` Balanced Everyday Workforce Scenarios** (`Agriculture`, `Manufacturing`, `Construction & Skilled Trades`, `Healthcare`, `Education`, `Retail`, `Transport & Logistics`, `Administration & Technology` — each covering all 8 required explanation points with explicit non-forecast disclaimer), `7` Misconceptions Q&A accordion, and cross-links to `/ai`, `/skills`, `/transitions`, `/economies`, `/industries`.
  - `src/routes/WorkforcePage.tsx` — Editorial hero, `4` verified headline KPI cards (`64/100`, `50/100`, `14/100`, `59%`), `StatusBanner` expectation-vs-guarantee framing, sticky `SectionJumpNav`, and clean lazy orchestration.

---

## 2. Reading-Level Behavior (`Easy` / `Standard` / `Detailed`)

- Preserves global `usePreferencesStore((s) => s.explanationLevel)` and sticky header/mobile controls.
- **`Easy`:** Short plain sentences, zero unexplained acronyms or raw `VL-*` codes, everyday comparisons.
- **`Standard`:** Balanced context, exact counts/shares, clear expectation vs. guarantee language.
- **`Detailed`:** Sample populations, denominators, rounding tolerances (`98%–101%`), `±0.5 pp` vector precision notes, and ledger codes (`VL-002`, `VL-006`, `VL-009`, `VL-010`, `VL-013`, `VL-014`, `VL-015`, `VL-019`, `VL-021`, `VL-023`).
- Core cautions (employer expectations ≠ guarantees, multi-select ≠ 100%, isolated partner populations) stay visible across ALL three levels.

---

## 3. General Audience & `GA-015` Plan

- **Zero personalization bias:** Neutral initial state across all filters, comparisons, and tabs (`0` preselected country/industry).
- **Balanced `8` scenarios:** `Agriculture`, `Manufacturing`, `Construction & Skilled Trades`, `Healthcare`, `Education`, `Retail`, `Transport & Logistics`, `Office Admin / Technology` (only `1/8` tech-centric).
- **`GA-015` Disposition:** Resolve the Stage 8C portion (balanced workforce strategy & training examples across frontline, care, trade, logistics, retail, office, and tech sectors), while accurately noting what remains dependent on later stages or editorial audits.

---

## 4. Navigation, Search & Cross-Module Integration

- Activate `/workforce` in `src/app/router.tsx` (replace placeholder with lazy `WorkforcePage`).
- Remove `/workforce` / `RT-WORKFORCE` from `UPCOMING_HREFS` / `UPCOMING_ROUTE_IDS` in `SiteHeader.tsx`, `SiteFooter.tsx`, `SearchModal.tsx`, and `stage5Adapters.ts` (mark live).
- Keep all Stage 9–11 routes strictly labeled `Upcoming`.
- Add 8 everyday question intents in `src/lib/search/searchVocabulary.ts` mapped to `/workforce` anchors and extend `src/tests/unit/searchEvaluation.test.ts`.
- Add cross-links on `AiExplorerPage.tsx`, `TransitionsPage.tsx` (check existing links), `OccupationDetailPage.tsx`, and `SkillDetailPage.tsx`.

---

## 5. Accessibility, Responsive & Verification Plan

- **Keyboard & AT:** `100`-worker unit chart uses a `5`-button grouped control (`All`, `No training needed (36)`, `Upskilled in role (31)`, `Reskilled & redeployed (19)`, `Unlikely to receive (14)`) with `aria-pressed`, polite live summary, and full `ChartDataTable` parity — **never 100 individual tab stops**.
- **Themes & Viewports:** Light/Dark `axe-core` `0` violations; zero horizontal overflow across `320`, `360`, `390`, `430`, `768`, `1024`, `1280`, `1440`, `1920` px.
- **Tests:**
  - `src/tests/unit/stage8cWorkforceAdapter.test.ts` — counts, derived arithmetic (`64`, `50`, `14`, `14/64`), unnormalized sums, `null` preservation (`Fig 5.8`, `Fig 5.5`), canonical scenario links, isolated partner scopes, non-comparative neutral copy.
  - `src/tests/component/stage8cRoutes.test.tsx` — lazy load (0 eager Part II profile fetches), 100-worker interactive selection & table toggle, strategy filters, ADP dumbbell, neutral economy/industry comparison lazy fetch, reading levels, scenario switcher, misconceptions.
  - `src/tests/e2e/stage8c.spec.ts` — E2E flow, Light/Dark `axe-core`, 9-viewport overflow sweep, `CAPTURE_STAGE8C=1` screenshot capture into `audit/screenshots/stage8c/`.
  - Extended `src/tests/unit/searchEvaluation.test.ts` and `src/tests/unit/gaIntegrity.test.ts`.
- **Final Revision Gate:** Full `typecheck`, `lint`, `vitest run`, `build`, `playwright test --workers=1`, `129/129` SHA-256 checksums, `dist/` leak scan, visual inspection of all captured PNGs.
