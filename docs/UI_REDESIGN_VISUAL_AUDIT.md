# UI Redesign Visual Audit — Before & After Comparison

All captures were taken against the production `dist/` bundle via `scratch/capture_redesign.mjs` (Playwright Chromium, zero mocking).

## 1. Screenshot Inventory
- **Before (`audit/screenshots/ui-redesign/before/`, 10 PNGs):** `01-home-light.png`, `01b-home-hero-light.png`, `02-home-dark.png`, `03-discover-light.png`, `04-jobs-light.png`, `05a-stories-hub-light.png`, `05b-story-detail-light.png`, `06-compare-light.png`, `07-economies-light.png`, `08-home-mobile-390.png`.
- **After (`audit/screenshots/ui-redesign/after/`, 24 PNGs):** Covers Light & Dark themes, Home desktop/tablet/mobile (`1440px`, `768px`, `390px`), Discover, Trends, Jobs (Light & Dark), Skills, AI, Transitions, Workforce, Economies, Career Navigator, Compare, Stories Hub, Story Detail (Light & Dark), Report Library, Glossary, Sources, Methodology, and Search Modal.

## 2. Visual Issues Found & Fixed During Redesign Review
| # | Capture | Issue | Fix Applied | Verified In |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `before/05b-story-detail-light.png` | `/stories/more-than-ai` rendered `Story not found` | Fixed 4 invalid story slugs in `src/lib/stage11/reportCatalog.ts` + regression test in `src/tests/unit/stage11Adapters.test.ts` | `after/05b-story-detail-light.png` (`/stories/workforce-of-100-people`) |
| 2 | `before/08-home-mobile-390.png` | `"Jump ↓"` wrapped onto 2 lines inside `Inside This Edition` | Added `whitespace-nowrap shrink-0` | `after/08-home-mobile-390.png`, `after/22-home-tablet-768.png` |
| 3 | `after/22-home-tablet-768.png` (initial pass) | `"EDITORIAL RESEARCH PUBLICATION"` subtitle wrapped at `768px`, masthead duplicated compact header at `768px`, and `▲ +217M` wrapped in `sm:grid-cols-4` | Set masthead to `lg:block`, subtitle `whitespace-nowrap lg:block` in `SiteHeader.tsx`; set headline KPI figures to `whitespace-nowrap text-2xl md:text-[1.65rem] lg:text-4xl` in `HomePage.tsx` | Recaptured `after/22-home-tablet-768.png` (all 3 clean) |

## 3. Final Visual Review Summary (Spot-Checked Across All Core Routes)
- **Light (`Warm Editorial`):** Paper grain is subtle and never competes with text or charts; `#FFFCF5` reading stock plates isolate `ChartFrame` visualizations cleanly; double/ink rules and Newsreader serif headlines deliver unmistakable print-inspired authority.
- **Dark (`Midnight Press`):** Inspected on `02-home-dark.png`, `19-story-dark.png`, and `20-jobs-dark.png` — warm charcoal `#191C1D` / `#242829` with paper-white `#EDE6D9` ink and muted semantic Forest Green / Terracotta / Steel Blue data tones remain crisp and glare-free.
- **Tablet & Mobile (`768px` / `390px`):** Single clean compact header at `768px`, zero KPI wrapping (`▲ +217M`, `▼ -128M`, `+89M`, `23%`), aligned `"Jump ↓"` links, and readable editorial measure.
- **Remaining Unverified Manual Checks:** Native screen-reader visual/speech passes (`NVDA` / `JAWS` / `VoiceOver`), cross-browser Safari/Firefox rendering, and physical print-preview output remain scheduled for Stage 12 pre-release manual QA.
