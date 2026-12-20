# Stage 10 Visual Audit — Career Navigator & Comparison Centre

> **Date:** 2026-12-21 (updated for **Stage 10-R**)  
> **Directory:** [`audit/screenshots/stage10/`](file:///f:/Future%20of%20Work%202032/audit/screenshots/stage10/) (`15` PNG screenshots, captured via `CAPTURE_STAGE10=1 npx playwright test src/tests/e2e/stage10.spec.ts --workers=1`)

## 1. Screenshot Inventory & Inspection Results

| File | Route / View | Viewport / Theme | Inspection Outcome |
|---|---|---|---|
| `01-navigator-landing-light.png` | `/career-navigator` neutral landing | `1440×900` full-page Light | Crisp editorial serif heading, 6 balanced entry cards, neutral economy dropdown, 9 diverse quick-start pills (1/9 tech), optional 34-skill filter, 100-worker context card, clean footer. |
| `02-navigator-nurses-light.png` | `/career-navigator` (`Nurses`) | `1440×900` full-page Light | Clear 4-card Evidence Availability Strip (`Available in report` / `Available (estimate)` / `Not covered by this figure`), `+32.7%` / `+8.4M`, honest Fig 5.12 & Fig 4.7 non-coverage notes, "What the report cannot tell you". |
| `03-navigator-cashiers-transitions-light.png` | `/career-navigator` (`Cashiers`) | `1440×900` viewport Light | Scrolled directly to dossier (no sticky-header overlap); `−15.54%`, `−11M`, `2.28 / 5` AI deployment depth estimate with disclaimer and Fig 5.12 citation. |
| `04-navigator-dark.png` | `/career-navigator` (`Cashiers`) | `1440×900` full-page Dark | Strong contrast across all cards, badges, and borders; Cashiers shows `0 (2027) → 0 (2032)` with explicit "Zero modeled pathways never means zero real-world opportunities (US O*NET model, VL-008)". |
| `05-compare-landing-light.png` | `/compare` neutral landing | `1440×900` full-page Light | 6 domain tabs, 4 cross-sector presets, `Selected (0/4)` neutral state, searchable directory picker, crisp EmptyState prompt. |
| `06-compare-occupations-millions-light.png` | `/compare` (Nurses, Agricultural workers, Construction trades workers) | `1440×900` full-page Light | Clean centered-zero diverging horizontal bars (`+8.4M`, `+12M`, `+9.69M`), duplicate takeaway removed, descriptive difference (`+3.6M`), denominator + Fig 2.3 citation + `Mixed: Pub. & ~Est.` badge. |
| `07-compare-table-light.png` | `/compare` `Data Table` mode | `1440×900` viewport Light | Clean accessible table matching chart values (`+8.4M`, `+12M`, `+9.69M`) and secondary `Fig 2.2 net rate` context. |
| `08-compare-missing-value-light.png` | `/compare` missing `Fig 2.3` (`Security management specialists` vs `Agricultural workers`) | `1440×900` viewport Light | Dashed missing-value box (`Not published in Figure 2.3 Top-15 volume rankings (never 0M).` / `Not available`) clearly separated from `+12M` bar; explicit omission note. |
| `09-compare-economies-light.png` | `/compare` (Nigeria, Brazil, Germany) | `1440×900` full-page Light | Reused `GeoComparisonPanel` renders `38%`, `22%`, `20%` vs `23%` dashed global benchmark, exact `pp` deltas, shared Top-5/Top-6 lists, and comparison reminder. |
| `10-compare-dark.png` | `/compare` (Nigeria, Brazil, Germany) | `1440×900` viewport Dark | High-contrast dark theme bars, crisp white dashed benchmark marker (`23%`), readable shared-item cards and reminder note. |
| `11-navigator-mobile-390.png` | `/career-navigator?role=nurses` | `390×844` full-page Light | Clean single-column stacking, sticky reading-level bar (`Easy`/`Std`/`Detail`), zero clipping or horizontal overflow. |
| `12-compare-mobile-390.png` | `/compare` (Nurses, Agricultural workers, Cashiers) | `390×844` full-page Light | Diverging red-left (`Cashiers −11M`) and green-right (`Agricultural workers +12M`, `Nurses +8.4M`) bars render cleanly at 390px with `+23M` derived difference and zero overflow. |

## 2. Defects Found & Remediated During Visual & Automated Audit

1. **320px Horizontal Overflow on `/compare`:** Caught by `stage10.spec.ts` (`Overflow on /compare at 320px`). Root cause: CSS grid picker `<button>` elements lacked `min-w-0 w-full overflow-hidden`. Fixed in [`ComparePage.tsx`](file:///f:/Future%20of%20Work%202032/src/routes/ComparePage.tsx); all 8 viewports (`320px`–`1920px`) now pass with zero overflow.
2. **Duplicate Derived-Difference Copy on `/compare`:** `ChartFrame` `takeaway` duplicated `Descriptive observations` bullet #1 (`Highest reported value...`). Replaced `takeaway` with concise scale-framing summary.
3. **Data Table Sign Consistency on `/compare`:** Added `+` prefix for positive signed `%` metrics in `Data Table` mode so chart and table formatting match identically.
4. **Fragile Fuzzy Match in `occ_transition_viable` (`compareAdapter.ts`):** Replaced substring heuristic with explicit `FIG47_EXACT_NAME_ALIASES` covering the 3 exact title differences between `occupations.json` and `job-transitions.json` (`Title examiners...`, `Street and door-to-door sales workers***`, `Material-recording and stock-keeping clerks`).
5. **Screenshot Scroll Framing (`03`, `08`, `10`):** Added `scrollIntoViewIfNeeded()` calls in `stage10.spec.ts` so viewport captures frame the Cashiers dossier, missing-value chart, and dark-mode economy comparison cleanly.

## 3. Stage 10-R Additional Visual Evidence & Fixes (`15` PNGs Total)

| New File | Route / View | Purpose | Inspection Outcome |
|---|---|---|---|
| `13-navigator-global-skills-light.png` | `/career-navigator` (`Cashiers`) | `ST10-005` global skills separation | Shows `Global survey context · Not occupation-specific` pill and `Explore skills employers value globally` heading explicitly stating global ratings are not recommendations for Cashiers. |
| `14-navigator-easy-mode-light.png` | `/career-navigator` (`Cashiers`, `Easy` mode) | `ST10-004` plain-language copy | Zero `VL-*` codes in primary content; plain labels (`WHAT INFORMATION IS AVAILABLE FOR THIS JOB?`, `Projected net job change (%)`, `Net jobs added or lost (millions)`, `Potential career transitions identified by the model`), `Figure 5.12 (p. 97)` matching citation. |
| `15-compare-sort-decline-light.png` | `/compare` (`Largest projected % decline`) | `ST10-001` sort control & clean subtitles | Shows `Postal workers · Declining · -29.85%`, `Data entry clerks · Declining · -25.51%`, `Material-recording and stock-keeping clerks · Declining · -24.63%` with duplicate `declining · declining` subtitle removed. |

Recaptured `01`, `03`, `04`, `05`, `06`, `07`, `11`, and `12` confirm neutral alphabetical A–Z browsing (`Show 18 more` / `Show all (158)`), `View selected occupation` / `View comparison results` jump buttons, per-value `<dd>` precision notes (WCAG 1.3.1 `definition-list` fix), `Estimate (~)` pills + `Precision` table column, and clean `390px` mobile stacking across all `9` tested widths (`320`, `360`, `390`, `480`, `768`, `1024`, `1280`, `1440`, `1920px`).
