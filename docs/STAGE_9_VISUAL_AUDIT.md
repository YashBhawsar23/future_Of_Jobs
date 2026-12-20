# Stage 9 Visual Audit — Interactive Stories (`/stories`, `/stories/:storySlug`)

> **Capture Run:** `CAPTURE_STAGE9=1 npx playwright test src/tests/e2e/stage9.spec.ts --workers=1`  
> **Directory:** [`audit/screenshots/stage9/`](file:///f:/Future%20of%20Work%202032/audit/screenshots/stage9/) (`14` PNGs)  
> **Automated Accessibility:** `0` `axe-core` violations (Light & Dark on `/stories` and `/stories/workforce-of-100-people`)  
> **Horizontal Overflow:** `0` px across all `8` tested widths (`320, 390, 480, 768, 1024, 1280, 1440, 1920`)

---

## 1. Screenshot Inventory

| File | Route | Viewport | Theme / Level | Key Inspection Outcome |
|---|---|---|---|---|
| `01-stories-hub-desktop-light.png` | `/stories` | 1440×900 (full) | Light / Standard | Clean editorial hero, `Stories` nav pill active with no `Soon` badge, featured `ST-01`, 7-step guided path, 7 categories + search, 14 cards, accurate footer. |
| `02-stories-hub-filtered-light.png` | `/stories` | 1440×900 | Light / Standard | `Technology and AI` filter returns exactly `2` stories (`ST-02`, `ST-07`) with `Reset filters` visible. |
| `03-stories-hub-desktop-dark.png` | `/stories` | 1440×900 (full) | Dark / Standard | Settled Dark surfaces, crisp header alignment, legible SVG motifs and card typography. |
| `04-st01-detail-desktop-light.png` | `/stories/what-will-happen-to-jobs-2032` | 1440×900 (full) | Light / Standard | 5 narrative beats, scaled waterfall bars (`1,480M` reference vs `0–400M` flows), misconception, dashed non-forecast example, supported/prohibited cards, prev/next nav. |
| `05-st01-detailed-light.png` | `/stories/what-will-happen-to-jobs-2032` | 1440×900 | Light / Detailed | Genuine research-grade prose (`China global-structure multiplier`, unrounded ratios, `≥500` staff scope). |
| `06-st01-easy-light.png` | `/stories/what-will-happen-to-jobs-2032` | 1440×900 | Light / Easy | Plain-language everyday wording preserving core caveats. |
| `07-st05-100workers-light.png` | `/stories/workforce-of-100-people` | 1440×900 (full) | Light / Easy | 100-dot grid highlights `14` red unmet dots clearly; explicit denominator distinction (`14%` of `100` vs `21.9%` of `64`). |
| `08-st05-table-light.png` | `/stories/workforce-of-100-people` | 1440×900 | Light / Easy | `Data Table` toggle exposes clean tabular equivalent with denominator notes. |
| `09-st05-desktop-dark.png` | `/stories/workforce-of-100-people` | 1440×900 | Dark / Easy | Settled Dark mode verified with zero white-flash transition artifacts and high contrast on active beat and header. |
| `10-st12-predict-millions-light.png` | `/stories/fastest-percent-vs-most-jobs` | 1440×900 (full) | Light / Easy | Optional Predict-and-Reveal feedback (`+12M` farming, `+9.69M` construction, `+8.4M` nursing), mixed-precision badge, `VL-005` note. |
| `11-st10-global-economies-light.png` | `/stories/workforce-shifts-across-regions-2032` | 1440×900 | Light / Easy | 5-economy contrast framing (`Nigeria`/`Niger` `38%` vs `Germany` `20%`) and non-profiled caveating. |
| `12-st11-adp-ranks-light.png` | `/stories/job-creation-does-not-equal-security` | 1440×900 | Light / Easy | Isolated `ADP Box 5.2` priority rank framing (`#1` vs `#4` wages). |
| `13-stories-hub-mobile-390.png` | `/stories` | 390×844 (full) | Light / Standard | Clean single-column card stack, mobile sticky reading-level bar, zero overflow. |
| `14-st05-detail-mobile-390.png` | `/stories/workforce-of-100-people` | 390×844 (full) | Light / Standard | Inline 100-dot grid, readable wrapping controls, zero clipping or overflow. |

---

## 2. Defects Found & Remediated During Visual + Accessibility Review

1. **Header `Stories Soon` badge (`SiteHeader.tsx`):** Hardcoded `Soon` pill and `"Upcoming visual stories module preview"` tooltip remained even after `UPCOMING_HREFS` update. **Fixed** and verified in recaptured `01`/`03`/`07`/`09`/`10`.
2. **Duplicate `Breadcrumb` landmark (`StoryDetailPage.tsx`):** `AppShell` already renders `<nav aria-label="Breadcrumb">`. **Removed** redundant inner nav landmark.
3. **WCAG 2.5.3 `label-content-name-mismatch` (`StoryScrollySection.tsx` & `SiteHeader.tsx`):** Fixed Prev/Next step buttons to keep visible text inside accessible name (`Prev<span className="sr-only">ious story step</span>` / `Next <span className="sr-only">story step</span>`) and replaced `aria-label="Saved bookmarks (N)"` override in `SiteHeader.tsx` with an `sr-only` prefix so the visible badge participates naturally.
4. **Heading order (`StoryScrollySection.tsx`):** Promoted beat headings from `<h3>` to `<h2>` for valid `h1 → h2 → h3` order.
5. **Mid-transition Dark capture artifact & sticky-header full-page offset (`stage9.spec.ts`):** Added `scrollTo(0, 0)` before `fullPage: true` captures and `animations: 'disabled'`; re-inspection of `09-st05-desktop-dark.png` confirmed true settled Dark contrast.
6. **StoryPreviewArtwork height class collision (`StoryPreviewArtwork.tsx`):** Replaced appended `className="h-44 sm:h-52"` override with explicit `heightClass` prop.
7. **Duplicate `Reset filters` button on empty search state (`StoriesPage.tsx`):** Hid toolbar reset link when `<EmptyState>` already exposes `Reset filters`.
8. **Invalid CSS token names caught pre-build:** Replaced `--bg-page` → `--bg-canvas`, `--accent-primary-ink` → `--text-inverse`, `--data-decline-text` → `--data-decline` (`20/20` tokens verified present in CSS).
9. **Targeted Final Acceptance Recaptures (`ST9-001`–`ST9-008`):** Recaptured and visually re-inspected only the `6` affected screenshots (`01`, `04`, `06`, `07`, `10`, `11`): live footer **`Global Search`** without `Upcoming`, **`ST-13` net job additions** title, **`ST-01` `1,568` surveyed employers vs `1.48B` scaled baseline**, **`ST-05` independent chart filter banner + `Reset to Step 1` + `Sync chart to this step` + neutral training-access note**, **`ST-12` projected net additions** wording, and **`ST-10` `Five economies in view`** across four continents.
