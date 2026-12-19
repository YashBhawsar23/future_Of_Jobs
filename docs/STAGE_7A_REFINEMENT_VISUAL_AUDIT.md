# Stage 7A-R Visual & Browser Audit — Geographic Explorers, Dossiers & Provenance

**Date:** 2026-12-14  
**Screenshot Directory:** [`audit/screenshots/stage7a-refinement/`](file:///f:/Future%20of%20Work%202032/audit/screenshots/stage7a-refinement/) (`19` rendered PNG captures inspected directly via `read_file`)  
**Browser Engine:** Playwright Chromium (`--workers=1`), Light & Dark themes, Desktop (`1440×960`) & Mobile (`390×844`, `320×760`)

---

## 1. Visual & Layout Audit Findings

1. **Above-the-Fold Mobile Hero & Quick Actions (`economies-320-mobile.png`, `economies-390-mobile.png`, `regions-390-mobile.png`, `india-390-mobile.png`):**
   - Tightened hero padding (`py-5 sm:py-9`), compact 2×2 KPI tiles on `/economies`, and added three high-contrast quick-action pills (`Explore World Map`, `Compare Economies`, `Browse 55 Profiles` on `/economies`; `Compare 9 Regions`, `Side-by-Side Tool`, `Browse 9 Dossiers` on `/regions`).
   - Initial E2E check flagged a `323px` horizontal overflow caused by `shrink-0` on the `0`-selected comparison preset button (`Quick preset: India, Germany & United States`) and flex `<Select>` intrinsic width at `320px`. Wrapping the preset CTA (`max-w-full leading-snug`) and hardening `Select` / `SourceCitation` (`min-w-0 max-w-full`) eliminated horizontal overflow completely across `320px–1920px` (`0` offending viewports across all `22` active Playwright specs).

2. **Reading-Level Adaptation Across Explorers & Dossiers (`economies-light-1440.png`, `economies-eli5-1440.png`, `economies-detailed-1440.png`, `india-detail-light-1440.png`, `india-detail-eli5-1440.png`):**
   - Verified clear progressive label transformation: `Global job-change benchmark` / `Unprofiled Territories` / `Key findings` / `Sources & data details` in `ELI5` and `Simplified` vs. `Global Churn Ref.` / `Verified Dossier Summary` / `Source & Provenance Evidence` in `Detailed`.
   - Initial visual inspection of `india-detail-light-1440.png` and `source-drawer-detailed-1440.png` surfaced raw `>=100` / `>=20` strings inherited verbatim from `profile.populationDefinition` in Part II JSONs. Applied a non-destructive presentation formatter rendering `at least 100` / `at least 20` in `ELI5`/`Simplified` and typographic `≥` in `Detailed`, then rebuilt (`dist/`), re-ran the full Playwright suite, and re-inspected the refreshed PNGs to confirm clean rendering.

3. **Non-Overlapping Map Legend Bins & Dynamic Provenance Scoping (`source-drawer-simplified-1440.png`, `economies-light-1440.png`):**
   - `WorldChoroplethMap` legend on `labourChurnPct` displays five strictly contiguous, non-overlapping bins (`10–15%`, `16–21%`, `22–27%`, `28–33%`, `34–38%`) alongside the hatched `"Not profiled in dataset (VL-010)"` swatch with zero `"~140+"` speculation.
   - Default map footer cites `World Economic Forum (Future of Jobs Report 2027) · 55 WEF Profiled Economies · Part II Profile Page 1 headline figure (explicit text) · pp. 119–228`. Selecting `India` updates the right inspector and `SourceCitation` dynamically to `India (p. 153)`.

4. **Visual Comparison Mode (`economies-compare-visual-1440.png`):**
   - `GeoComparisonPanel` defaults to **Visual Comparison** (`[Visual Comparison | All 7 Metrics Table]`) with an indicator `<Select>`, horizontal `0–100%` SVG comparison bars against the dashed Global benchmark marker (`23%`), `+5.0 pp` / `−3.0 pp` / `−2.0 pp` delta readouts, `pp` explanation, and multi-profile `<SourceCitation>` citing `India (pp. 153–154) · Germany (pp. 147–148) · United States of America (pp. 225–226)`.

5. **Warning De-Cluttering & `VL-020` / `VL-019` Clarity (`united-states-detail-1440.png`, `denmark-vl020-1440.png`, `regions-light-1440.png`, `regions-dark-1440.png`):**
   - `United States of America` naming-convention metadata sits collapsed inside `About naming & geographic scope` (`<details>`) in the header metadata strip, keeping key findings front and center.
   - `Denmark` renders the yellow notice under `"About this data"` in `Simplified` mode explaining why zero-width PDF bars appear as `0.0%` rather than a blank gap, switching cleanly to `"Data Extraction Exception Notice (VL-020)"` in `Detailed` mode.
   - `Region Explorer` distinguishes WEF’s 9 regional groupings (including `Oceania` omission and `Israel`/`Türkiye` grouping in WEF MENA) from official UN M49 classifications and Natural Earth map boundaries.

6. **Light & Dark Theme Parity (`economies-dark-1440.png`, `regions-dark-1440.png`):**
   - Contrast, chart bars, borders, caution/info banners, and SVG map shading maintain crisp legibility with `0` automated `axe-core` violations across both themes.

---

## 2. Screenshot Inventory (`19 / 19` Inspected)

| File | Viewport & Theme | Key Verified Visual Elements |
|---|---|---|
| `india-detail-detailed-1440.png` | `1440×960` Light (`Detailed`) | `(≥100 staff locally; ≥20 responses)` in header + Detailed summary, zero raw `>=` |
| `region-southern-asia-source-drawer-1440.png` | `1440×960` Light | `Sources & data details` drawer separating HQ survey cohort from covered-roles & core-skills denominators |
| `economies-light-1440.png` | `1440×960` Light | Compact hero, 3 quick-action CTAs, `"Unprofiled Territories"` KPI, `"Global job-change benchmark"`, zero `~140+` |
| `economies-dark-1440.png` | `1440×960` Dark | Dark Midnight tokens, crisp contrast, `0` `axe-core` violations |
| `economies-eli5-1440.png` | `1440×960` Light (`ELI5`) | Plain-English intro + `"Where do 55 profiled economies stand on expected job changes?"` |
| `economies-detailed-1440.png` | `1440×960` Light (`Detailed`) | `"Global Churn Ref."` / `"Global Skill Disruption"` / Annex citation wording restored cleanly |
| `economies-compare-visual-1440.png` | `1440×960` Light | `India / Germany / United States` visual bars, Global vertical dashed line, `pp` deltas, dynamic citation |
| `regions-light-1440.png` | `1440×960` Light | Hero quick nav, corrected WEF vs. UN M49 framing (`VL-019`), 9-region comparison header |
| `regions-dark-1440.png` | `1440×960` Dark | Dark theme regional banner & matrix legibility, `0` `axe-core` violations |
| `india-detail-light-1440.png` | `1440×960` Light | Clean `at least 100 / at least 20` Survey Population, `2×2` structured `Key findings` cards, `"Read full narrative synthesis"` toggle |
| `india-detail-eli5-1440.png` | `1440×960` Light (`ELI5`) | Simplified 4-box `"Jobs changing / Skills to learn / Biggest business force / Hiring & growing roles"` takeaways |
| `united-states-detail-1440.png` | `1440×960` Light | Collapsed `About naming & geographic scope` disclosure right of header source link |
| `denmark-vl020-1440.png` | `1440×960` Light | Plain-language `"About this data"` notice explaining `0.0%` zero-width chart bucket |
| `source-drawer-simplified-1440.png` | `1440×960` Light | `"Sources & data details"` drawer + non-overlapping map legend (`10–15%`, `16–21%`, `22–27%`) + separated fields & human method |
| `source-drawer-detailed-1440.png` | `1440×960` Light (`Detailed`) | `"Source & Provenance Evidence"` drawer + `(explicit_text)` internal tag + rounding disclosure |
| `economies-390-mobile.png` | `390×844` Light | Clean wrapping CTAs & `2×2` KPI cards with `0` horizontal overflow |
| `economies-320-mobile.png` | `320×760` Light | Narrow-screen hero stack with `0` horizontal overflow |
| `india-390-mobile.png` | `390×844` Light | Mobile India header + structured `Key findings` card flow with `0` overflow |
| `regions-390-mobile.png` | `390×844` Light | Mobile Region Explorer hero + quick buttons + `VL-019` distinction banner with `0` overflow |
