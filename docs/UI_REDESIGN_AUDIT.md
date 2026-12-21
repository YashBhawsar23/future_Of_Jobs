# UI Redesign Audit — Modern Editorial Heritage

**Baseline commit:** `c0bfe8c` (`Complete functional development of FutureWork 2032`)  
**Scope:** Pre-redesign visual, typographic, colour, texture, layout, and link audit prior to editing production UI code.

## 1. Existing Visual & Structural Strengths Preserved
- Semantic token architecture already centralized in `src/styles/tokens.css` and mapped cleanly through Tailwind v4 `@theme inline` in `src/styles/global.css`.
- Self-hosted font pipeline via `@fontsource/newsreader`, `@fontsource-variable/inter`, and `@fontsource/ibm-plex-mono` (zero external CDN requests).
- Only two files in `src/` contained hardcoded data hex colours (`WorldChoroplethMap.tsx` and `TransitionsEvidenceSections.tsx:596`).
- Mature chart frame, provenance drawer, reading-level control (`Easy | Standard | Detailed`), accessibility primitives, and lazy-loading architecture.

## 2. Pre-Redesign Visual Weaknesses Identified (`before/` Captures)
Inspected 10 baseline captures under `audit/screenshots/ui-redesign/before/`:
1. **Flat cool-neutral appearance:** Cool off-white/slate surfaces read closer to a generic SaaS/dashboard template than an interactive data-journalism publication.
2. **Under-used editorial serif weights:** `Newsreader` lacked regular (`400`), italic (`400-italic`), and bold (`700`) self-hosted cuts in `src/main.tsx`, limiting headline punch and pull-quote/deck contrast.
3. **Weak front-page identity on `/`:** Homepage jumped straight into hero copy without a newspaper-inspired masthead, double editorial rules, or structured `Inside This Edition` index rhythm.
4. **Hardcoded map/chart hexes:** `WorldChoroplethMap.tsx` used cool blue/slate hex ramps and `TransitionsEvidenceSections.tsx:596` hardcoded `#925b0a` instead of semantic CSS variables.
5. **Broken story routes (functional bug caught visually):** `before/05b-story-detail-light.png` rendered `Story not found` on `/stories/more-than-ai`, revealing **4 invalid story slugs** inside `src/lib/stage11/reportCatalog.ts`:
   - `/stories/more-than-ai` → `/stories/why-new-jobs-are-emerging`
   - `/stories/ai-jobs-balance` → `/stories/will-ai-take-everyones-job`
   - `/stories/100-workers-training` → `/stories/workforce-of-100-people`
   - `/stories/career-pathways-limits` → `/stories/moving-from-declining-to-growing-jobs`
6. **Minor responsive wrap defects:** On `before/08-home-mobile-390.png`, `"Jump ↓"` wrapped onto two lines inside the edition index rail.

## 3. Immutable Constraints Recorded
- Zero changes to `data/validated/` (`129/129` canonical JSON files vs. `09531f5`).
- Initial entry compressed JS + CSS hard cap: **`≤ 220 kB` gzip** (`c0bfe8c` baseline: **`201.76 kB` gz**; `211.48 kB` gz with `vendor-fuse`).
- Zero `dist/` safety violations (`scripts/audit/check_dist_safety.mjs`).
- Preserve all open gates/disclosures (`VL-001`, `FC-002`, manual AT verification, and permanent report limits).
