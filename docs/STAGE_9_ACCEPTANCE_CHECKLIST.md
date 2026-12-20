# Stage 9 Acceptance Checklist — Interactive Stories

| Criterion | Status | Evidence |
|---|---|---|
| `/stories` hub route live with hero, featured `ST-01`, optional guided path (7 stories), 7 category filters, search, reset & empty state | **Pass** | `StoriesPage.tsx`, `stage9Routes.test.tsx`, `stage9.spec.ts`, `01`/`02`/`03`/`13` PNGs |
| All `14` approved stories (`ST-01`–`ST-14`) implemented with unique IDs/slugs and live data | **Pass** | `storyCatalog.ts`, `storyContent.ts`, `stage9Stories.test.ts` (`14/14`) |
| `/stories/:storySlug` dynamic route with reading progress bar, bookmarks (`category: 'story'`), prev/next & related links, invalid-slug state | **Pass** | `StoryDetailPage.tsx`, `stage9.spec.ts` reload persistence + not-found test |
| Full `Easy` / `Standard` / `Detailed` prose across ALL beats, misconceptions, scenarios & limitations | **Pass** | `stage9Stories.test.ts` asserts distinct text on every beat of all 14 stories; `05`/`06` PNGs |
| Accessible scrollytelling (`IntersectionObserver` desktop sticky + deterministic Prev/Next/Step pills + mobile inline + reduced-motion safe) | **Pass** | `StoryScrollySection.tsx`, `stage9Routes.test.tsx`, `stage9.spec.ts` |
| `11` interactive live-data visualizations reading dynamically from validated JSONs (`ChartFrame` + `Data Table` + `SourceCitation`) | **Pass** | `StoryVisualRenderer.tsx`, `storyVisualData.ts` (zero Part II individual profile loads) |
| Partner isolation (`VL-009`: `ADP Box 5.2`/`5.3`, `Indeed Box 3.5`, `Coursera Box 3.3`), `VL-005` missing volume bars, `VL-008` zero-modeled note, `VL-010` missing economies | **Pass** | `StoryVisualRenderer.tsx`, `storyContent.ts` |
| `ST-12` Predict-and-Reveal + `%` vs `M`; `ST-05` 100-worker grouped controls (`14/100` vs `21.9%` of `64`) | **Pass** | `07`/`08`/`10` PNGs, `stage9Stories.test.ts` |
| `SearchModal` lazy `storyCatalog` indexing + extended `searchEvaluation.test.ts` (`62` queries, `0` canonical outranking regressions) | **Pass** | `SearchModal.tsx`, `searchEvaluation.test.ts` (`2/2` passed) |
| Cross-module links (`SiteHeader`, `SiteFooter`, `DiscoverPage`, `HomeWorldStoriesFooterSections`, `8` explorer pages via `RelatedStoryCallout`) | **Pass** | Header has zero `Soon` badge on `Stories`; `Career Navigator`/`Report`/`Glossary` stay `Upcoming` |
| Initial-entry compressed growth `≤ 3 kB` gz and `< 220 kB` hard cap | **Pass** | **`199.32 kB` gz** (`+0.81 kB` gz vs Stage 8C `198.51 kB`; `209.04 kB` incl. `vendor-fuse` modulepreload) |
| Automated WCAG `axe-core` Light & Dark (`0` violations) & `8`-viewport overflow (`320`–`1920`) | **Pass** | `stage9.spec.ts` (`0` violations, `0` overflow across `320`–`1920`) |
| `129/129` Stage 2 validated JSON files immutable | **Pass** | `git hash-object` blob verification vs HEAD `09531f5`: **`129 ok, 0 mismatch`** |
| Clean unbroken regression sweep (`typecheck`, `lint`, `vitest`, `build`, `playwright --workers=1`) | **Pass** | `0` TS / ESLint, `23/23` files (`124/124` tests), `41 passed, 1 skipped, 0 failed` (`9.2m`) |
| `dist/` leak scan | **Pass** | `209` files (`36,990,390` bytes), **`0` leaks** |
| Targeted final acceptance corrections (`ST9-001`–`ST9-008`) & Section 2 evidence (all 14 route smoke + error/retry) | **Pass** | Recorded in `STAGE_9_FINAL_ACCEPTANCE_REPORT.md`; `6` affected PNGs recaptured & visually verified |
| Manual assistive-technology testing (`NVDA`/`JAWS`/`VoiceOver`) | **Open** | Scheduled for Stage 12/13 (automated Chromium `axe-core` does not substitute) |
| WEF copyright / public deployment permission (`VL-001`) | **Open** | Repository stays private / local only; no public deployment |
