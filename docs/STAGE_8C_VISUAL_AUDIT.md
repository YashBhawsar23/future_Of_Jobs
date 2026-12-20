# Stage 8C Visual Audit — Workforce Training & Strategies Explorer (`/workforce`)

> **Stage:** `Stage 8C`  
> **Directory:** `audit/screenshots/stage8c/` (`24` captured PNGs)  
> **Themes:** Light & Dark (`data-theme="dark"` live header toggle)  
> **Viewports Checked:** `320`, `360`, `390`, `430`, `768`, `1024`, `1280`, `1440`, `1920` px (`0` horizontal overflow)

---

## 1. Visual Defects Found & Fixed During Inspection

1. **100-Worker Pictogram Grid Height (`05` / `06`):** On initial inspection, `lg:col-span-7` rendered ~65px squares pushing rows 6–10 below the `1440×960` viewport fold. Tightened to `max-w-[390px]` (`gap-1 sm:gap-1.5`) inside `lg:col-span-6`, bringing all 4 color/shape cohorts (`○`, `●`, `◆`, `▲`) into view together above the fold and recaptured.
2. **Nested Parentheses in `Indeed Box 3.5` (`12`):** Cleaned `({indeed.timePeriod}; {indeed.methodologicalCaveat})` to `· {indeed.timePeriod}. {indeed.methodologicalCaveat}` and recaptured.
3. **ARIA Container Role (`aria-prohibited-attr` caught by `axe-core`):** Added `role="region"` to the 10×10 unit grid wrapper alongside the 5 keyboard-accessible grouped buttons (keeping touch/mouse square taps with zero 100-tab-stop bloat). Achieved `0` Light and `0` Dark `axe-core` violations.

---

## 2. Complete Screenshot Inventory (`24` Preserved PNGs)

| # | Filename | Dimensions | Bytes | Theme | Reading Level | Route & Captured State |
|---|---|---|---|---|---|---|
| 1 | `01-workforce-hero-light.png` | `1440×960` | `176,879` | Light | Standard | `/workforce` — Hero, 4 KPI cards & expectation banner |
| 2 | `02-workforce-hero-dark.png` | `1440×960` | `176,176` | Dark | Standard | `/workforce` — Hero in live Dark mode |
| 3 | `03-workforce-easy-light.png` | `1440×960` | `176,194` | Light | Easy | `/workforce` — Plain-language hero copy |
| 4 | `04-workforce-detailed-light.png` | `1440×960` | `198,489` | Light | Detailed | `/workforce` — Methodological hero & `VL-*` codes |
| 5 | `05-workforce-100-workers-light.png` | `1440×960` | `150,262` | Light | Standard | `#training-100` — Compact 10×10 grid + derived arithmetic |
| 6 | `06-workforce-100-selected-light.png` | `1440×960` | `149,832` | Light | Standard | `#training-100` — `Unlikely to receive (14)` highlighted |
| 7 | `07-workforce-100-table-light.png` | `1440×960` | `185,239` | Light | Standard | `#FIG-3.15-100-WORKERS` — Accessible Data Table toggle |
| 8 | `08-workforce-concepts-light.png` | `1440×960` | `179,888` | Light | Standard | `#concepts` — Upskilling/Reskilling/Redeployment guide |
| 9 | `09-workforce-strategies-light.png` | `1440×960` | `141,650` | Light | Standard | `#strategies` — `Fig 5.3` & `Fig 5.1` stacked bars |
| 10 | `10-workforce-barriers-light.png` | `1440×960` | `141,145` | Light | Standard | `#barriers` — `Fig 5.2` constraints & `Workhuman B5.1` |
| 11 | `11-workforce-adp-ranks-light.png` | `1440×960` | `173,711` | Light | Standard | `#BOX-5.2-ADP-RANKS` — Isolated ADP dumbbell rank chart |
| 12 | `12-workforce-delivery-roi-light.png` | `1440×960` | `152,619` | Light | Standard | `#delivery-roi` — `Fig 3.14`, `Fig 3.17`, `Indeed B3.5` |
| 13 | `13-workforce-industry-compare-light.png` | `1440×960` | `121,465` | Light | Standard | `#compare-profiles` — Lazy `Healthcare` profile loaded |
| 14 | `14-workforce-economy-compare-light.png` | `1440×960` | `122,071` | Light | Standard | `#compare-profiles` — Lazy `Brazil` profile loaded |
| 15 | `15-workforce-policy-light.png` | `1440×960` | `146,044` | Light | Standard | `#policy-inclusion` — `Fig 5.9` public policy preferences |
| 16 | `16-workforce-inclusion-light.png` | `1440×960` | `145,409` | Light | Standard | `#FIG-5.7-TALENT-POOLS` — `Fig 5.7` global bars |
| 17 | `17-workforce-scenario-agri-light.png` | `1440×960` | `158,412` | Light | Standard | `#scenarios-myths` — `Agriculture` scenario active |
| 18 | `18-workforce-scenario-health-light.png` | `1440×960` | `158,669` | Light | Standard | `#scenarios-myths` — `Healthcare` (`Nurses`) + Myths |
| 19 | `19-workforce-evidence-drawer-light.png` | `1440×960` | `256,887` | Light | Standard | Open `EvidenceDrawer` separating Population vs Denominator |
| 20 | `21-workforce-full-light.png` | `1440×16327` | `2,393,855` | Light | Standard | Full-page Light capture (`#20` intentionally omitted) |
| 21 | `22-workforce-full-dark.png` | `1440×16333` | `2,377,645` | Dark | Standard | Full-page Dark capture |
| 22 | `23-workforce-mobile-320-light.png` | `320×740` | `72,635` | Light | Standard | Mobile `320px` hero & sticky reading-level strip |
| 23 | `24-workforce-mobile-390-light.png` | `390×844` | `86,403` | Light | Standard | Mobile `390px` hero & KPI grid |
| 24 | `25-workforce-tablet-768-light.png` | `768×1024` | `142,599` | Light | Standard | Tablet `768px` responsive hero & jump nav |

**Note on Manual Gaps:** All automated captures (`01`–`25`, note filename numbering skips `20`) are complete for every implemented section; manual `NVDA`/`JAWS`/`VoiceOver` walkthroughs remain open before Stage 12 WCAG certification.
