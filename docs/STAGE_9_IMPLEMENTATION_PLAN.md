# Stage 9 Implementation Plan — Interactive Stories & Data Storytelling

> **Stage:** `Stage 9` (Complete implementation, QA, remediation & closure; Stage 10–13 & UI-R1 remain unstarted)  
> **Routes:** `/stories` (`RT-STORIES`), `/stories/:storySlug` (`RT-STORY-DETAIL`)  
> **Baseline:** Commit `09531f5` — `198.51 kB` gz initial entry (`220 kB` cap), `21/21` Vitest (`114/114`), `38 passed / 1 skipped` Playwright, `129/129` checksums, `0` leaks.

---

## 1. Final Story Inventory (`14` Stories)

Preserves all `14` approved story IDs (`ST-01`–`ST-14`) from `data/design/stories.json` covering all `12` required thematic questions plus frontline (`ST-13`) and retail/manufacturing/green transition (`ST-14`) stories. Fixes `ST-08` canonical link (`/skills/analytical-and-systems-thinking`) and `ST-11` live CTA (`/workforce#training-100`).

**7 Overlapping Story Categories** (every category contains implemented stories):
1. `The changing world of work`
2. `Jobs and occupations`
3. `Skills and learning`
4. `Technology and AI`
5. `Industries and economies`
6. `Workers and employers`
7. `Preparing for change`

---

## 2. Route, Lazy-Loading & Performance Architecture

- **`src/app/router.tsx`:** Replace `PlaceholderPage` on `stories` and add `stories/:storySlug`, both lazy-loaded (`React.lazy()`).
- **Initial-entry budget target:** Keep growth `≤ 3 kB` gz (current `198.51 kB` gz vs `220 kB` cap). Only `storyCatalog.ts` metadata (`~3 kB` raw) is imported by `SearchModal` / nav; full prose (`storyContent.ts`) and visual renderer (`StoryVisualRenderer.tsx`) live strictly inside the lazy `StoriesPage` / `StoryDetailPage` chunks.
- **Lazy dataset loading:** `StoryDetailPage` fetches **only** the validated Part I JSONs and lightweight `geoExplorerIndex`/`sectorExplorerIndex` metadata required by the active story (`0` eager Part II individual profile JSON fetches!).

---

## 3. Component & Data Architecture

| File | Responsibility |
|---|---|
| `src/lib/stories/storyTypes.ts` | Typed discriminated unions for stories, categories, reading-level blocks, visual IDs, scenarios, misconceptions, takeaways |
| `src/lib/stories/storyCatalog.ts` | Lightweight metadata registry for all `14` stories, computed reading-time estimates, category definitions, guided sequence |
| `src/lib/stories/storyContent.ts` | Full `Easy` / `Standard` / `Detailed` prose across every beat, illustrative scenarios, misconceptions, limitations, takeaways |
| `src/lib/stories/storyVisualData.ts` | Pure functions computing live verified series & `ProvenanceRecord[]` from loaded Stage 2 datasets |
| `src/features/stories/StoryPreviewArtwork.tsx` | Lightweight token-driven geometric SVG artwork per story theme (zero unlicensed imagery) |
| `src/features/stories/StoryReadingProgress.tsx` | `rAF`-throttled lightweight reading progress indicator |
| `src/features/stories/StoryVisualRenderer.tsx` | `11` reusable interactive chart/visual patterns with `ChartFrame` + `ChartDataTable` + `SourceCitation` |
| `src/features/stories/StoryScrollySection.tsx` | Desktop sticky-visual scrollytelling (`IntersectionObserver`) + deterministic manual controls + mobile inline fallback + reduced-motion safety |
| `src/routes/StoriesPage.tsx` | Editorial landing hub: hero (no KPI bloat), featured `ST-01`, optional Guided Reading Path, category filter/search/reset/empty state, `14` cards |
| `src/routes/StoryDetailPage.tsx` | Interactive article: progress bar, bookmark, `Easy/Standard/Detailed` beats, scrollytelling chart, misconception reveal, scenario, limitations, takeaways, prev/next, related stories & explorers, invalid-slug not-found state |

---

## 4. Accessibility, Scrollytelling & Reading Levels

- **No scroll hijacking:** Normal document flow; `IntersectionObserver` highlights active step softly while deterministic `Previous / Next / Step` buttons control state cleanly. Fallback works identically if `IntersectionObserver` is absent or `prefers-reduced-motion: reduce` is active.
- **Mobile (`<lg`):** Inline chart + compact step controls; zero shrunk sticky panels or overflow across `320–1920px`.
- **Reading levels (`Easy / Standard / Detailed`):** Connected to global `usePreferencesStore`; transforms EVERY beat's prose, keeping numbers, denominators, source citations, and essential caveats intact across all three modes.
- **Bookmarks:** Reuses existing `BookmarkButton` and `usePreferencesStore` (`category: 'story'` already supported — zero storage schema break!).

---

## 5. Integration, Testing & Screenshot Strategy

- **Nav/Search/Cross-links:** Activate `/stories` in `SiteHeader`, `SiteFooter`, `SearchModal` (keep `/glossary`, `/compare`, `/career-navigator`, `/report`, `/methodology`, `/sources` marked `Upcoming`), `DiscoverPage` (`cat-stories` → `available`), `HomeWorldStoriesFooterSections`, and subtle story cross-links on relevant explorers. Extend `searchEvaluation.test.ts` with exact story title, everyday question, typo, and unrelated queries without outranking exact canonical entities.
- **Tests:**
  - `src/tests/unit/stage9Stories.test.ts` — registry uniqueness, canonical slugs/links, reading-time calc, category filtering, invalid slug, statistical invariants directly vs validated JSONs, reading-level parity.
  - `src/tests/component/stage9Routes.test.tsx` — `/stories` filter/reset/empty/bookmark, `/stories/:slug` scrolly controls, reading levels, misconception reveal, data-table toggle, evidence drawer, invalid slug not-found, zero eager Part II profile fetches.
  - `src/tests/e2e/stage9.spec.ts` — complete E2E journeys, `axe-core` Light/Dark, 9-viewport overflow (`320–1920px`), reduced motion, bookmark reload persistence, direct URL refresh, browser back/forward, `CAPTURE_STAGE9=1` screenshot capture into `audit/screenshots/stage9/`.
- **Final Verification:** `npm run typecheck`, `npm run lint`, `npx vitest run`, `npm run build`, separate `CAPTURE_STAGE9=1` capture + visual inspection + defect fixes, then clean `npx playwright test --workers=1` (NO capture flags!), `129/129` checksums, and `dist/` leak scan.
