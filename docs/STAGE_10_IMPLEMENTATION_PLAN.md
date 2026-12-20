# Stage 10 Implementation Plan — Career Navigator & Comparison Centre

> **Routes:** `/career-navigator` (`RT-NAVIGATOR`) and `/compare` (`RT-COMPARE`)  
> **Starting Baseline:** Commit `7f8ebd2` (Stage 9 verified: `0` TS / ESLint, `23/23` Vitest files / `124/124` tests, `41 passed / 1 skipped / 0 failed` Playwright, `199.32 kB` gz initial entry, `209.04 kB` gz w/ Fuse preload, `129/129` validated JSON blobs intact).  
> **Scope Guard:** Stage 10 only. Stage 11 (`/report`, `/methodology`, `/sources`), `/glossary`, UI-R1 redesign, backend/auth/AI APIs remain unstarted.

---

## 1. Reused Infrastructure (Zero Duplicate Engines)

| Capability | Existing Module Reused | Stage 10 Extension |
|---|---|---|
| URL ID normalization & dedup | `src/lib/data/compareParams.ts` (`DEFAULT_MAX_COMPARE_ITEMS = 3`) | New `compareAdapter.ts` adds `MAX_COMPARE_CENTRE_ITEMS = 4` & `?type=&ids=&metric=&bench=` parsing without altering existing explorer links. |
| Cross-type compatibility | `src/lib/data/compatibility.ts` + `comparison-compatibility.json` | New centralized `metricRegistry.ts` extends domain checks with metric-level unit, population, denominator, and source restrictions. |
| Profile comparison matrix | `src/components/profiles/GeoComparisonPanel.tsx` | Reused directly inside `/compare` for `economy`, `region`, `industry`, and `industry_cluster`. |
| Part II lazy profile loading | `loadPart2Profile`, `loadGeoExplorerIndex`, `loadSectorExplorerIndex` | Fetches only selected `≤4` profiles on demand with stale-request guards. |
| Transitions & training context | `stage8bTransitionsAdapter.ts`, `stage8cWorkforceAdapter.ts` | Reused directly for the `27` Fig 4.7 roles and `100`-worker Fig 3.15 summary. |
| Everyday occupation aliases | `src/lib/search/searchVocabulary.ts` (`ENTITY_ALIAS_RULES`) | Reused inside Career Navigator occupation discovery (`exact` vs `alias` vs `related` matches). |
| Charts, tables, citations, bookmarks | `ChartFrame`, `HorizontalScaleTrack`, `SourceCitation`, `BookmarkButton` | Reused uniformly across both routes with `Easy`/`Standard`/`Detailed` prose. |

---

## 2. Key Architecture Decisions

1. **Flexible Non-Compulsory Navigator (`/career-navigator`):** Offers `6` entry points (`current_occupation`, `different_occupation`, `skills`, `transitions`, `context`, `unsure`) with neutral unselected defaults. Optional economy (`55` covered + `VL-010` notice) and optional skill interest tags (`34` canonical skills treated strictly as *exploration filters*, never personal assessments or numeric suitability scores).
2. **Explicit Evidence Availability Model:** Every one of the `158` canonical occupations surfaces exact availability across `Net %` (`158/158`), `Net Millions` (`30/158`), `AI Deployment Depth` (`33/158`), and `Transition Tier` (`27/158`) without coercing missing values to zero.
3. **Strict 6-Mode Comparison Centre (`/compare`):** Supports `occupation`, `skill`, `economy`, `region`, `industry`, and `industry_cluster` (`0–4` slots, neutral default). Separate `%` vs `M` axes on occupations; compatible denominators on skills; `CompatibilityGuardBanner` blocks mixed cross-type axes (`economy` vs `region` `VL-019`, `industry` headcounts `VL-002`, partner isolation `VL-009`).
4. **Performance & Bundle Budget:** Both routes, adapters, and metric registry are strictly lazy-loaded. Initial entry stays well under `220 kB` gz (`≤ 3 kB` growth target).
5. **Privacy & Storage Safety:** Zero PII transmitted; optional local persistence (`fw2032_navigator_state`) wraps `localStorage` in `try/catch` with strict schema validation and 1-click reset.
