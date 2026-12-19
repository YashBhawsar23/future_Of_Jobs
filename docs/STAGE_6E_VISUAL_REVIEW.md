# Stage 6E Visual Review — Audit of All 28 Stage 6 Screenshots

> **Project:** FutureWork 2032  
> **Audited Set:** `audit/screenshots/stage6/` (`28` PNGs covering `/trends`, `/jobs`, `/skills`, `/trends/:trendId`, `/jobs/:occupationId`, `/skills/:skillId`, Light/Dark, `320px–1440px`, interactive & empty states)  
> **Output Set:** `audit/screenshots/stage6e/` (targeted viewport, Light/Dark, mobile & interaction verification screenshots)

---

## 1. Visual & UX Weaknesses Observed Across the 28 Original Stage 6 Screenshots

1. **Uninterrupted 158-Card Mobile Scroll Wall (`jobs-390-light.png`, `jobs-390-dark.png`):**
   - **Observation:** Rendering all `158` occupation cards simultaneously produced a `390×34401px` vertical document exceeding Chromium/decoder practical preview dimensions (`>32,768px`) and forcing mobile users through dozens of screens before reaching the footer or `VL-018` Aviation callout.
   - **Stage 6E Fix:** Added `useDirectoryPagination` (`12` cards/page on `/jobs` & `/skills`, `9`/page on `/trends`) + **Compact list** table toggle + `View all` option. Mobile `390px` captures now verify viewport & compact rendering cleanly.
2. **Low Visual Differentiation in `SegmentedControl` Active Pills (`jobs-millions-mode-1440.png`):**
   - **Observation:** Inside white `ChartFrame` cards, active `#FFFFFF` pills over `#EEF1F6` recessed tracks lacked a crisp active border or accent text contrast, making the active option ambiguous at a glance.
   - **Stage 6E Fix:** Strengthened active segmented pill styling (`border-[var(--border-strong)] text-[var(--accent-primary)] font-semibold`) in [Controls.tsx](file:///f:/Future%20of%20Work%202032/src/components/ui/Controls.tsx).
3. **Confusing `"Comparison Ready"` Banner & Single-Role Default (`jobs-comparison-1440.png`):**
   - **Observation:** A stale slug (`farmworkers-labourers-and-other-agricultural-workers`) left only `1` occupation selected by default while displaying `"Comparison Ready"` even though side-by-side comparison requires at least `2` roles.
   - **Stage 6E Fix:** Fixed default canonical pair (`security-management-specialists`, `agricultural-workers`), added `?compare=` URL initialization from detail pages, and replaced `"Comparison Ready"` with explicit `0`- and `1`-role instructional titles.
4. **Static Citation Links & Wrong Uncertainty Units (`jobs-millions-mode-1440.png`, `skills-heatmap-inspect-1440.png`):**
   - **Observation:** `/jobs` Figure 2.3 Millions mode linked to `Figure 2.2 · p. 24` with `±0.5 pp`, `/skills` Heatmap `ChartFrame` linked to `Figure 3.3 · p. 37`, and `OccupationBarbellList` showed red/green `0` for unreported opposite Figure 2.3 components.
   - **Stage 6E Fix:** Bound `provenanceRecords`, figure labels, and `±0.2M` / `±1–2 pp` uncertainty dynamically to the active metric/heatmap across Stage 5 and Stage 6; replaced missing Figure 2.3 opposite-side zeros with `"—"` and net-shift labeling.
5. **Skill Appearance Inflation & Jargon in Public UI (`skill-detail-1440-light.png`, `trend-detail-1440-light.png`, `skills-320-light.png`):**
   - **Observation:** `AI literacy` reported ranking across `"204 economy, region, industry, and cluster profiles"` (conflating section appearances across Core Today + Rising Skills with the `109` unique profiles), trend details exposed `"unlock in Stage 7"` and `` `match: alias` `` strings, and non-macOS browsers still showed `"⌘K"` instead of `"Ctrl+K"`.
   - **Stage 6E Fix:** Generated exact unique-profile vs. occurrence counts ([part2EntityProfileCounts.json](file:///f:/Future%20of%20Work%202032/src/data/part2EntityProfileCounts.json)), rewrote ELI5/Simplified/Detailed prose into warm everyday language, removed internal stage strings, added Focus/All-Cells heatmap modes, and implemented platform-aware `Ctrl+K` / `⌘K` badges.
