# Stage 8B Acceptance Checklist — Career Transitions Explorer (`/transitions`)

> **Stage:** `Stage 8B` — Final Verification & Closure  
> **Companion Documents:** [`STAGE_8B_SOURCE_COVERAGE.md`](file:///f:/Future%20of%20Work%202032/docs/STAGE_8B_SOURCE_COVERAGE.md) · [`STAGE_8B_COMPLETION_REPORT.md`](file:///f:/Future%20of%20Work%202032/docs/STAGE_8B_COMPLETION_REPORT.md) · [`STAGE_8B_FINAL_ACCEPTANCE_REPORT.md`](file:///f:/Future%20of%20Work%202032/docs/STAGE_8B_FINAL_ACCEPTANCE_REPORT.md)

---

## Functional, Data & Source-Integrity Criteria
- [x] Lazy-loaded `/transitions` route registered cleanly in `router.tsx` (`TransitionsPage` `23.28 kB` gz; zero Part II profile preloads).
- [x] All `27` Chapter 4 declining roles (`11` Clear, `10` Stretch, `6` Limited) resolve to verified canonical `occupations.json` IDs (including all 3 `Fig 4.7` shorthands and `Fig 4.5` long-form sales string).
- [x] All `34/34` skills referenced in Chapter 4 resolve cleanly to canonical `skills.json` IDs.
- [x] Omitted `Fig 4.9` rows (`Insurance underwriters`, `Title examiners, abstractors, and searchers`, `Handicraft workers`) remain explicit `null` (`"Not published"`), never `0`.
- [x] Anonymous scatter clouds (`280` Fig 4.2, `12` Fig 4.3, `22` Fig 4.4, `125` Fig 4.5) disclosed explicitly per `VL-004` with zero guessed labels.
- [x] `5` O*NET-excluded AI & energy skills disclosed and cross-linked per `VL-008`.
- [x] LinkedIn Box 4.1 (`14` sectors, 4-country `US, India, UK, Brazil`, `2025`) isolated strictly per `VL-009`.
- [x] `Figure 4.9` cites `Figure 4.9 · p. 75` accurately; `Figure 4.10` formats zero counts cleanly without `−0`/`+0`.
- [x] All `129/129` Stage 2 JSON datasets match `audit/stage7b-dataset-checksums.json` (`0` mismatches).
- [x] Zero source PDF or checksum-manifest leaks in `dist/`.

## General Audience, Search & UX Criteria
- [x] Neutral initial state (`All (27)`, no preselected user occupation, country, degree, tech role, or customer-support role).
- [x] `7` diverse `GA-015` illustrative walkthroughs (*Cashiers*, *Material-recording and stock clerks*, *Sheet and structural metal workers*, *Handicraft workers*, *Shop salespersons*, *Administrative assistants*, *Web developers* — `1/7` tech).
- [x] Clear non-forecast disclosure banner on walkthroughs; zero invented salaries (`$`), job-safety scores, or transition probabilities.
- [x] Synchronized with global `Easy` / `Standard` / `Detailed` header & `<768px` mobile reading-level strip (zero duplicate hero toggle).
- [x] Raw `VL-*` codes hidden in `Easy`/`Standard` primary prose and preserved in `Detailed` / Evidence Drawers.
- [x] Live `/transitions` transition questions integrated into `searchVocabulary.ts` & `SearchModal.tsx` (`51`-query evaluation suite).
- [x] Shared `compareParams.ts` (`buildCompareHref`, `pickFallbackCompareSlug`) prevents self-comparisons and duplicate IDs.
- [x] `Upcoming` badges removed for `/transitions` while preserved on `/workforce` (Stage 8C), `/compare`, `/career-navigator`, `/stories`, and `/report`.
- [x] `GA-015` accurately preserved as **Partially resolved** in `remediation-status.json` (Stage 8C remains pending).

## Accessibility, Responsive & Performance Criteria
- [x] Zero `axe-core` WCAG 2.2 AA violations in Light and Dark themes on `/transitions` (`stage8b.spec.ts`).
- [x] Zero horizontal overflow across `320px–1920px` (8 viewports verified).
- [x] Initial entry CSS + JS stays below `220 kB` gz hard cap (`197.94 kB` gz; `22.06 kB` headroom).
- [x] `ChartDataTable` parity provided on every data-backed visualization.
- [ ] **Open External Gate (Not Claimed):** Manual assistive-technology certification (`NVDA`/`JAWS`/`VoiceOver`) and empirical general-public usability study remain scheduled outside automated Chromium checks.
- [ ] **Open Legal Gate (Not Claimed):** `VL-001` WEF copyright/reuse clearance remains required before any public deployment.
