# Stage 8A-GA-R Visual Audit — General Audience Alignment, Search & Neutrality

- **Stage:** Stage 8A-GA-R (`General Audience Alignment, Search Reliability & Editorial Neutrality Remediation`)
- **Capture Command:** `$env:CAPTURE_GAREF="1"; npx playwright test src/tests/e2e/stage8a-ga-refinement.spec.ts --workers=1`
- **Screenshot Directory:** `audit/screenshots/stage8a-ga-refinement/` (16 screenshots inspected via `read_file`)
- **Themes & Viewports Covered:** Light & Dark modes across desktop (`1440×960` / `1440×900`) and mobile (`390×844` plus `320px–1920px` zero-overflow programmatic verification across 8 approved viewports).

---

## Screenshot Inspection Ledger (All 16 Captures Verified)

| # | Filename | Viewport & Theme | Inspected Surface & Outcome | Status |
|---|---|---|---|---|
| 1 | `01-home-featured-world-light.png` | `1440×960` · Light | Homepage Explore Your World & Sector section: displays **"Profile Coverage Snapshot (Loaded on Demand)"**, multi-region country/industry pills (`Nigeria`, `Brazil`, `Germany`, `Healthcare`, `Retail & Wholesale`, `India`), and top healthcare nursing spotlight instead of legacy developer-first copy. | **Pass** |
| 2 | `02-discover-neutral-light.png` | `1440×960` · Light | Discover Hub hero: displays neutral search prompt (`Try 'Healthcare', 'Countries', 'Skills', 'Reskilling', or 'Climate'...`), `Countries` quick topic pill replacing single-country `India`, and eliminates duplicated hero reading-level toggle while preserving global header control (`Easy` / `Standard` / `Detailed`). | **Pass** |
| 3 | `03-ai-scenario-selector-light.png` | `1440×960` · Light | AI & Automation Explorer interactive scenario walkthrough: `Registered Nurse / Healthcare Worker` selected by default; category filter pills display `All (11)`, `Care & Education (2)`, `Frontline & Trades (4)`, `Service & Operations (3)`, `Office & Tech (2)`; accessible 3-column card grid and 4 distinct task-vs-judgment blocks. | **Pass** |
| 4 | `04-ai-scenario-frontline-farm-light.png` | `1440×960` · Light | Frontline role selection (`Agricultural & Farm Worker` under `Frontline & Trades`): displays farm-specific assistive tools, physical fieldwork judgment, collaboration checklist, contextual farm-scale limit, and valid `Explore this occupation ->` link to `/jobs/agricultural-workers`. | **Pass** |
| 5 | `05-ai-scenario-tech-plain-light.png` | `1440×960` · Light | Technical role in plain language (`Software & Applications Developer`): written cleanly for general readers (`Draft repetitive starter code blocks and sample test cases quickly`) with jargon (`CI pipelines`, `unit tests`, `PRs`) gated cleanly to `Detailed` mode. | **Pass** |
| 6 | `06-search-farmer-light.png` | `1440×960` · Light | Global `SearchModal` query `"Farmer"`: returns `Agricultural workers` (`#1 volume growth, +12.0M`) with plain `Why shown` explanation and zero spurious typo matches (`Entertainers and performers` eliminated). | **Pass** |
| 7 | `07-search-retail-worker-light.png` | `1440×960` · Light | Global `SearchModal` query `"Retail worker"`: ranks `Cashiers`, `Shop salespersons`, and `Consumer goods, retail and wholesale` with transparent `Report tracks store work under...` reason copy. | **Pass** |
| 8 | `08-search-software-developer-light.png` | `1440×960` · Light | Global `SearchModal` query `"Software Developer"`: resolves `Software and applications developers` cleanly alongside related tech/QA roles. | **Pass** |
| 9 | `09-search-question-ai-light.png` | `1440×960` · Light | Global `SearchModal` question query `"Will AI take my job?"`: surfaces dedicated `Question Guide ->` route card (`Augmentation vs. displacement guide`) explaining aggregate survey evidence without individual predictions. | **Pass** |
| 10 | `10-search-loading-state-light.png` | `1440×960` · Light | Global `SearchModal` real async loading state (captured while holding `geoExplorerIndex.json`): explicitly announces `"Loading report occupations, skills, economies, and industries..."` instead of falsely displaying an empty-state message while indexes fetch. | **Pass** |
| 11 | `11-search-empty-state-light.png` | `1440×960` · Light | Global `SearchModal` unsupported query `"astrology reader xyz"`: displays clear `"No verified matches found"` state with diverse everyday suggestions (`"Farmer"`, `"Retail worker"`, `"Nurses"`, `"Driver"`, `"Nigeria"`, `"Will AI take my job?"`). | **Pass** |
| 12 | `12-corrected-nurses-detail-light.png` | `1440×960` · Light | Canonical occupation dossier `/jobs/nurses` (repaired from broken `nursing-professionals` link, GA-001): renders `+32.7%` net rate, `+8.4M` Fig 2.3 Top 15 volume shift, `Cross-checked figure` badge, and corrected `Compare role` link (`?compare=agricultural-workers,nurses#jobs-compare`). | **Pass** |
| 13 | `13-economies-geo-presets-light.png` | `1440×960` · Light | Economy Explorer geographic presets & spotlights: shows diverse multi-region spotlights (`Nigeria`, `Brazil`, `Egypt`, `Germany`, `Singapore`, `United States`, `India`) and comparison presets (`Nigeria, Brazil & Germany`; `Egypt, India & Singapore`). | **Pass** |
| 14 | `14-mobile-reading-level-390-light.png` | `390×844` · Light | Mobile viewport with sticky header utility strip below navbar: displays `Reading level` with `Easy | Std | Detail` buttons cleanly without wrapping overflow, clipping, or collision (`Easy` active). | **Pass** |
| 15 | `15-economies-simplified-no-vl-light.png` | `1440×960` · Light | Economy Explorer in `Standard` mode: zero internal `VL-010`/`VL-019` verification codes in visible primary copy, banners, or SVG tooltips; shows plain explanation (`"large surveyed formal employers (at least 100 local staff)—not informal work, small family businesses, or unlisted countries"`). | **Pass** |
| 16 | `16-ai-scenario-dark.png` | `1440×960` · Dark | AI scenario matrix in Dark theme: high-contrast `#0B111E` / slate surfaces, cobalt-blue selected card (`Registered Nurse / Healthcare Worker`) with dark inverse ink, crisp readable typography, and zero `axe-core` WCAG 2.2 AA contrast or `label-content-name-mismatch` violations. | **Pass** |

---

## Visual Observations & Minor Deferred Polish

- **Resolved During Visual Audit Pass:** Initial multi-viewport sweep caught a `2px` (`322px > 320px`) overflow on `SiteFooter` (`Methodology` + `Upcoming` pill) and a WCAG 2.5.3 `label-content-name-mismatch` axe-core violation on the 11 AI scenario `<button role="tab">` cards (`aria-label` omitting visible category subtitle). Both were fixed in `SiteFooter.tsx` and `AiScenarioAndConcepts.tsx` and verified clean in production builds and `axe-core`.
- **Minor Cosmetic Observation (Low Priority — Deferred):** In screenshots `06`–`11`, Chromium displays its built-in blue `<input type="search">` cancel icon alongside the accessible custom React clear button `<X />` on populated `SearchInput` controls. Both buttons function reliably; hiding `-webkit-search-cancel-button` can be polished during Stage 12 polish if desired.
- **Verification Scope Qualification:** Automated `axe-core` checks confirm programmatic WCAG 2.2 AA compliance across captured states in Chromium, **not** full manual assistive-technology testing with NVDA/JAWS/VoiceOver or external general-public user usability testing.
