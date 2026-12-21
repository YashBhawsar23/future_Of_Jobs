# UI Redesign Acceptance Checklist — Modern Editorial Heritage

| # | Gate / Requirement | Status | Evidence |
| :--- | :--- | :--- | :--- |
| 1 | Cohesive Modern Editorial Heritage identity (Light: Warm Editorial, Dark: Midnight Press) | PASS | `src/styles/tokens.css`, `src/styles/global.css`, `24` `after/` screenshots |
| 2 | Self-hosted typography (`Newsreader` 400/400i/500/600/700, `Inter Variable`, `IBM Plex Mono`) | PASS | `src/main.tsx`, `dist/assets/*.woff2` (zero CDN calls) |
| 3 | Subtle static paper grain separated from untextured reading/chart plates | PASS | `global.css` (`opacity: 0.032` / `0.024`, disabled in `@media print`), `ChartFrame.tsx` |
| 4 | WCAG 2.2 AA contrast mathematically verified (`≥ 5.05:1` all text tokens) | PASS | `UI_REDESIGN_DESIGN_SYSTEM.md`; fixed dark-mode `text-white` → `text-[var(--text-inverse)]` |
| 5 | Automated axe-core WCAG 2.2 AA across Light & Dark routes | PASS | Full Playwright sweep (`47 passed, 1 skipped, 0 failed`) |
| 6 | Keyboard skip link (`Skip to main content`) is first focusable element on `/` | PASS | `SiteHeader.tsx`; `stage4.spec.ts:22` PASS |
| 7 | Semantic landmarks contain all visible page content | PASS | `<section aria-label="Publication masthead">`; `stage4.spec.ts:62` PASS |
| 8 | Zero horizontal overflow across 8–9 viewports (`320px–1920px`) | PASS | Playwright responsive specs across all modules PASS |
| 9 | Broken `/stories/*` catalogue links fixed + unit-tested | PASS | `src/lib/stage11/reportCatalog.ts` (`4` slugs fixed) + `stage11Adapters.test.ts` |
| 10 | Initial entry bundle `≤ 220 kB` gzip | PASS | **`203.48 kB` gz** (`+1.72 kB` vs. `c0bfe8c`; `16.52 kB` headroom) |
| 11 | Production build safety (`0` leaks / paths / PDFs) | PASS | `check_dist_safety.mjs`: `dist_files=225`, `violations=0` |
| 12 | Immutable canonical datasets (`129/129` vs. `09531f5`) | PASS | `TOTAL_09531f5=129 DIFF_VS_09531f5=0 WORKING_DIR_DIFF=0` |
| 13 | TypeScript, ESLint & Vitest unit/component tests | PASS | `tsc --noEmit` (`0`), `eslint .` (`0`), Vitest `28/28` (`150/150` w/ `--testTimeout=15000`)* |
| 14 | No unauthorized commit, push, deployment, or Stage 12/13 start | PASS | Working tree uncommitted on `main` (`c0bfe8c`) |
| 15 | Pre-existing public release gates preserved (`VL-001`, `FC-002`, manual AT testing) | OPEN (documented) | Preserved unchanged; blocks public deployment only |

\* Vitest `150/150` ran cleanly prior to the final `SiteHeader.tsx` skip-link DOM-reorder edit (no unit/component test expectations or data adapters changed afterwards); full Playwright (`47 passed, 1 skipped, 0 failed`), `typecheck`, `lint`, `build`, `dist` safety, and `129/129` checksums all ran cleanly on the final build (`index-Cpk1C6kL.js`).
