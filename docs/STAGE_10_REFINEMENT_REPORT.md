# Stage 10-R Refinement Report — Career Navigator & Comparison Centre

> **Date:** 2026-12-21  
> **Scope:** Targeted resolution of `ST10-001` through `ST10-007` plus defects discovered during internal review  
> **Outcome:** **Outcome A — Ready for Final Approval** (`VL-001` and Stage 12 manual AT testing remain open)

---

## 1. Finding-Level Dispositions (`ST10-001`–`ST10-007`)

| Finding | Classification | Root Cause / Verification Outcome | Changes Made | Evidence | Status |
|---|---|---|---|---|---|
| **ST10-001** | Confirmed defect | `occupations.json` is pre-ordered by `rankByNetGrowthPct` descending (`#1` Security management specialists … `#18` Renewable energy engineers, all growing tech/engineering roles). Both routes sliced the first `18` records with no sort control or pagination. | Added shared `sortOccupations()` + `OCCUPATION_SORT_OPTIONS` in [`navigatorAdapter.ts`](file:///f:/Future%20of%20Work%202032/src/lib/stage10/navigatorAdapter.ts); switched default unrestricted browsing on both routes to **alphabetical (A–Z)**; added compact sort control (`Alphabetical`, `Largest projected % growth`, `Largest projected % decline`, `Largest net additions (M)`, `Largest net losses (M)`); missing `absNetMillions` strictly sorts last (never `0M`); added `Showing X of Y` count plus `Show 18 more` / `Show all (158)` buttons; preserved search relevance when typing queries. | `01-navigator-landing-light.png`, `05-compare-landing-light.png`, `15-compare-sort-decline-light.png`; `stage10Adapters.test.ts` | **Resolved** |
| **ST10-002** | Confirmed defect (plus bonus fix) | Hardcoded **`p. 94`** in `navigatorAdapter.ts:139` and `metricRegistry.ts:128`; canonical `occupations.json` (`33/33`), `report-structure.json` (`FIG-5.12`), `glossary.json:290`, and `AiExplorerPage.tsx` all confirm **`Figure 5.12 · p. 97`**. Audit also caught `skill_hard_to_hire_pct` erroneously referencing `Figure 3.7 (p. 44)` instead of canonical **`Figure 3.10 (p. 50)`**, and tightened `FIG-2.2` (`pp. 22–24`), `FIG-2.3` (`p. 26`), `FIG-4.7` (`pp. 72, 77`). | Updated `metricRegistry.ts`, `navigatorAdapter.ts`, `compareAdapter.ts`, and `CareerNavigatorPage.tsx` to match canonical provenance exactly. Zero canonical JSON edits (`129/129` unchanged). | `03-navigator-cashiers-transitions-light.png`, `04-navigator-dark.png`; `stage10Adapters.test.ts` | **Resolved** |
| **ST10-003** | Usability improvement | On mobile viewports, users scrolled past the 18-card picker before seeing their selected occupation or comparison results. | Added accessible **`View selected occupation`** bar + **`↑ Back to list`** on `/career-navigator` and **`View comparison results`** + **`↑ Back to picker`** on `/compare` (`≥2` items only), respecting `prefers-reduced-motion`, sticky-header `scroll-mt-24`, focus transfer (`tabIndex={-1}`), and zero unexpected auto-scroll or URL hash side effects. | `03-navigator-cashiers-transitions-light.png`, `06-compare-occupations-millions-light.png`, `11-navigator-mobile-390.png`, `12-compare-mobile-390.png` | **Resolved** |
| **ST10-004** | Editorial & reading-level polish | Research/implementation terms (`Canonical role`, `Net M`, `HQ-weighted`, `VL-004`/`VL-008` in Easy/Standard copy, `Evidence availability across report figures`) appeared prominently. | Refined copy across `CareerNavigatorPage.tsx`, `ComparePage.tsx`, `navigatorAdapter.ts`, `compareAdapter.ts`, and `metricRegistry.ts` with clear `Easy` / `Standard` / `Detailed` differentiation (`Occupation`, `Net jobs added or lost (millions)`, `Weighted by company headquarters`, `What information is available for this job?`, `Potential career transitions in model`); `VL-*` codes now restricted to `Detailed` mode & `EvidenceDrawer`. Preserved all statistical distinctions. | `03-navigator-cashiers-transitions-light.png`, `14-navigator-easy-mode-light.png`, `05-compare-landing-light.png` | **Resolved** |
| **ST10-005** | Hierarchy improvement | `"Skills worth exploring"` appeared beneath occupation details and risked implying occupation-specific skill recommendations. | Renamed to **`Explore skills employers value globally`** with explicit `Global survey context · Not occupation-specific` pill and copy clarifying that the 34 skills represent all surveyed large employers globally—never recommendations for the selected occupation or changed by optional economy filters; zero proficiency or skills-gap scoring. | `13-navigator-global-skills-light.png`, `01-navigator-landing-light.png`, `04-navigator-dark.png` | **Resolved** |
| **ST10-006** | Confirmed precision gap | Individual occupation KPI cards and `/compare` rows lacked non-hover precision labels; `occ_net_millions` was tagged `mixed` even though all `30/30` records in `occupations.json` are `geometry_estimated`; derived differences lacked approximation markers. | Reclassified `occ_net_millions` to `geometry_estimated` in `metricRegistry.ts` (and `occ_net_pct` to `mixed`: `19` corroborated + `139` geometry-estimated); added per-value precision lines under Career Navigator KPIs (`Cross-checked (printed -16%)`, `Chart estimate`, `Outside Top-15 chart — never 0M`), `~` prefixes + per-row precision pills on `/compare` chart rows, a **`Precision`** column in `Data Table`, and **`approx. calculated difference`** wording in `buildComparisonObservations`. | `03-navigator-cashiers-transitions-light.png`, `06-compare-occupations-millions-light.png`, `07-compare-table-light.png`; `stage10Adapters.test.ts` | **Resolved** |
| **ST10-007** | Verification gap | Several edge cases lacked explicit automated test assertions or 1-click retry recovery on failed profile loads. | Strengthened `stage10Adapters.test.ts` (`5 → 8` tests) and `stage10Routes.test.tsx` (`4 → 6` tests) covering neutral A–Z ordering, missing-value tail sorting, `p. 97`/`p. 50` provenance, corrupted/obsolete `localStorage`, invalid URL params, reading-level preservation, domain switching across incompatible selections, and single-profile HTTP 500 failure + **`Retry loading profiles`** button in `ComparePage.tsx`. Hardened `readNavigatorLocalState` mode validation and 8-skill cap. | `stage10Adapters.test.ts`, `stage10Routes.test.tsx`, `stage10.spec.ts` | **Resolved** |

---

## 2. Internal Defects Discovered & Fixed During Stage 10-R
1. **WCAG 1.3.1 `definition-list` Axe Violation (`CareerNavigatorPage.tsx`):** Per-value precision notes were initially added as `<p>` elements inside `<dl><div>`. Converted both to semantic `<dd>` elements; Dark-theme `axe-core` now passes with `0` violations.
2. **Duplicate Subtitle When `jobFamily` Is Null (`ComparePage.tsx`):** The occupation picker rendered `declining · declining` / `growing · growing` for roles without a `jobFamily`. Fixed to `${o.jobFamily ? `${o.jobFamily} · ` : ''}${outlookLabel}${metricSuffix}`.
3. **Hardcoded `Figure 3.7 (p. 44)` on `skill_hard_to_hire_pct` (`metricRegistry.ts` & `compareAdapter.ts`):** Canonical `skills.json` provenance establishes **`Figure 3.10 (p. 50)`**. Fixed both files.
4. **In-Memory Cache Masking Simulated HTTP 500 Retry (`stage10Routes.test.tsx`):** Cleared dataset cache via `clearDatasetCacheForTests()` before stubbing `brazil.json` to `500` so the real retry path is exercised.

---

## 3. Final Verification Summary (Single Uninterrupted Sweep)
- `npm run typecheck`: **`0` errors**
- `npm run lint`: **`0` errors, `0` warnings**
- `npx vitest run`: **`25 passed (25)` files, `138 passed (138)` tests** (`161.87s`)
- `npm run build`: **Succeeded** — Initial entry **`200.02 kB` gz** (`+0.20 kB` vs Stage 10 `199.82 kB`; `19.98 kB` under `220 kB` cap); w/ `vendor-fuse` preload **`209.74 kB` gz** (`+0.20 kB`); lazy `CareerNavigatorPage` **`8.95 kB` gz**, `ComparePage` **`11.77 kB` gz**, shared `navigatorAdapter` **`2.85 kB` gz**
- `npx playwright test --workers=1` *(no `CAPTURE_*` flags)*: **`44 passed, 1 skipped` (`SHOWCASE_MODE=1`), `0 failed`** (`8.9m`)
- Checksums vs `09531f5`: **`129 ok, 0 mismatch`**
- `dist/` leak scan: **`214` files (`37,076,799` bytes), `0` leaks**
- Viewports verified: **`320`, `360`, `390`, `480`, `768`, `1024`, `1280`, `1440`, `1920px`** (`0` horizontal overflow)
- Automated Light/Dark `axe-core`: **`0` violations**
- Screenshots visually inspected: **`15`** PNGs under [`audit/screenshots/stage10/`](file:///f:/Future%20of%20Work%202032/audit/screenshots/stage10/) (`12` original/recaptured + `3` new: `13-navigator-global-skills-light.png`, `14-navigator-easy-mode-light.png`, `15-compare-sort-decline-light.png`)

---

## 4. Remaining Open Gates
- **`VL-001`:** WEF copyright / public deployment permission gate (open).
- **Manual Assistive Technology Testing:** `NVDA`, `JAWS`, and `VoiceOver` walkthroughs scheduled for Stage 12.
- **Deferred Scope:** Stage 11 (`/report`, `/methodology`, `/sources`), `/glossary`, and UI-R1 redesign remain unstarted.
