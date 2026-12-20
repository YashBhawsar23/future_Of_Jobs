# Stage 10 Acceptance Checklist — Career Navigator & Comparison Centre

> **Date:** 2026-12-21 (updated for **Stage 10-R**)  
> **Routes:** `/career-navigator` (`RT-NAVIGATOR`), `/compare` (`RT-COMPARE`)  
> **Status:** All automated, screenshot, and `ST10-001`–`ST10-007` checks passed; `VL-001` and manual assistive-technology testing remain open.

| # | Requirement | Evidence | Status |
|---|---|---|---|
| 1 | `/career-navigator` neutral landing & **alphabetical A–Z default** (`ST10-001`) | `01-navigator-landing-light.png`; `stage10Adapters.test.ts` | PASS |
| 2 | Sort control (`% growth`, `% decline`, `net additions M`, `net losses M`) + missing last | `15-compare-sort-decline-light.png`; `sortOccupations()` | PASS |
| 3 | All `158` occupations discoverable (`Showing X of Y`, `Show 18 more`, `Show all (158)`) | `01-navigator-landing-light.png`, `05-compare-landing-light.png` | PASS |
| 4 | Canonical `Figure 5.12 · p. 97` & `Figure 3.10 · p. 50` provenance verified (`ST10-002`) | `03-navigator-cashiers-transitions-light.png`, `stage10Adapters.test.ts` | PASS |
| 5 | Mobile results navigation (`View selected occupation` / `View comparison results`, `ST10-003`) | `11-navigator-mobile-390.png`, `12-compare-mobile-390.png`, `06-compare-occupations-millions-light.png` | PASS |
| 6 | Plain-language `Easy` / `Standard` / `Detailed` terminology (`VL-*` gated to `Detailed`, `ST10-004`) | `14-navigator-easy-mode-light.png`, `03-navigator-cashiers-transitions-light.png` | PASS |
| 7 | Global skills separated (`Explore skills employers value globally`, `ST10-005`) | `13-navigator-global-skills-light.png`, `04-navigator-dark.png` | PASS |
| 8 | Individual metric precision (`~`, `Cross-checked`, `Estimate (~)`, `Data Table` column, `approx. calculated difference`, `ST10-006`) | `03-navigator-cashiers-transitions-light.png`, `06-compare-occupations-millions-light.png`, `07-compare-table-light.png` | PASS |
| 9 | Edge cases verified: URL/invalid params, domain switching, HTTP 500 + Retry, corrupt `localStorage`, reading-level persistence (`ST10-007`) | `stage10Adapters.test.ts` (`8`), `stage10Routes.test.tsx` (`6`) | PASS |
| 10 | Light & Dark `axe-core` `0` violations (incl. fixed `<dl>`/`<dd>` WCAG 1.3.1) | `stage10.spec.ts` (`0` violations) | PASS |
| 11 | Responsive zero horizontal overflow across `9` viewports (`320`, `360`, `390`, `480`, `768`, `1024`, `1280`, `1440`, `1920px`) | `stage10.spec.ts` | PASS |
| 12 | Dataset immutability (`129/129` vs `09531f5`) & `0` `dist/` leaks | `CHECKSUMS: 129 ok, 0 mismatch`; `214` files, `0` leaks | PASS |
| 13 | Initial entry bundle `≤ 220 kB` gz | `200.02 kB` gz (`209.74 kB` gz w/ `vendor-fuse` preload) | PASS |
| 14 | Uninterrupted final regression sweep (`typecheck`, `lint`, `vitest`, `build`, `playwright`) | `0`, `0`, `25/25` (`138/138`), `0`, `44 passed / 1 skipped / 0 failed` | PASS |
| 15 | WEF copyright / public deployment gate (`VL-001`) | Intentionally remains OPEN | OPEN |
| 16 | Manual screen-reader AT walkthrough (`NVDA` / `JAWS` / `VoiceOver`) | Scheduled for Stage 12 | OPEN |
