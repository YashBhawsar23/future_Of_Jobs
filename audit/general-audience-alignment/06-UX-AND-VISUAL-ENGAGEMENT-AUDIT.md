# 06 — UX, Visual Engagement & Navigational Clarity Audit

> **Audit Scope:** First-visit clarity, information hierarchy, visual pacing, interactive feedback, and placeholder navigation expectations across live routes (`/`..`/ai`, `/economies`, `/industries`) and placeholder routes (`Stage 8B–11`).

---

## 1. Visual & Editorial Quality Baseline

Visual inspection of live captures (`01` through `07`) confirms that **Stages 5E through 8A-R succeeded in shedding generic SaaS/admin dashboard tropes**:
* Clean editorial serif headings paired with tabular sans numbers, generous whitespace, high-contrast semantic colors (Emerald growth, Crimson displacement, Cobalt net), subtle bordered `SectionBand` transitions, and well-proportioned `1.48B` / `Waterfall` / `Waffle` visuals (`01-home-desktop-top.png`, `03-discover-desktop-light.png`).
* Stage 8A-R's sticky `SectionJumpNav` (`aria-current="location"`) and clear "Qualitative Role Walkthrough" callout (`04-ai-healthcare-scenario.png`) provide genuinely engaging, non-alarmist interactivity.

---

## 2. UX & Discovery Friction Points Observed

### A. Prominent Navigation Links Ending in `PlaceholderPage` (`GA-010`)
* Verified in [`src/app/router.tsx`](file:///f:/Future%20of%20Work%202032/src/app/router.tsx#L102-L127): **`13` canonical routes** currently render `<PlaceholderPage />` (`/transitions`, `/workforce`, `/compare`, `/career-navigator`, `/stories`, `/stories/:storyId`, `/report`, `/report/:chapterId`, `/report/:chapterId/:sectionId`, `/glossary`, `/methodology`, `/sources`, `/search`).
* Yet **top-level primary desktop navigation** (`01-home-desktop-top.png`: `Career Navigator`, `Stories`, `Report`) and the entire **Site Footer** (`05-nursing-professionals-404-state.png`) display them identically to completed live explorers (`Discover`, `Explore`).
* *Note:* Phased staging explicitly defers Stages 8B–11; however, for a public general-audience launch gate, unlabeled placeholders in primary chrome cause avoidable dead-ends unless clearly badged `"Planned / Stage X"` during development and fully implemented before final launch.

### B. Broken Interactive Link in AI Explorer Healthcare Tab (`GA-001`)
* Confirmed live (`04-ai-healthcare-scenario.png` -> `05-nursing-professionals-404-state.png`): clicking `Explore this occupation →` under **"Registered Nurse / Healthcare Worker"** takes visitors to `/jobs/nursing-professionals`, triggering **`Canonical occupation not found`** (`OccupationDetailPage.tsx:70-85`). All other 5 tabs link cleanly (`software-and-applications-developers`, `customer-service-workers`, `data-analysts-and-scientists`, `administrative-assistants`, `sales-account-and-relationship-managers`), leaving the single healthcare care-worker route broken.

### C. Self-Comparison Query Anomaly & Stale Footer Range (`GA-013`)
* `OccupationDetailPage.tsx:134` sets the peer comparison link to `/jobs?compare=${occ.id},agricultural-workers#jobs-compare`. When viewing **Agricultural workers** (`#1` absolute job creator), the link builds `?compare=agricultural-workers,agricultural-workers`.
* The footer visible in [`05-nursing-professionals-404-state.png`](file:///f:/Future%20of%20Work%202032/audit/general-audience-alignment/screenshots/05-nursing-professionals-404-state.png) displays `Sources & Ledger (VL-001–VL-021)` even though the project ledger extends through `VL-023` (Stages 7A–8A).

### D. Long-Page Academic Pacing & Hero Control Duplication (`GA-009`)
* As seen on [`03-discover-desktop-light.png`](file:///f:/Future%20of%20Work%202032/audit/general-audience-alignment/screenshots/03-discover-desktop-light.png) and [`07-economies-default-comparison.png`](file:///f:/Future%20of%20Work%202032/audit/general-audience-alignment/screenshots/07-economies-default-comparison.png), repeating `READING LEVEL (GLOBAL): SIMPLIFIED` + a full 3-pill toggle inside page heroes duplicates the sticky header's exact control directly `120px` above it, pushing primary maps/charts slightly lower on initial load.
* Overview (`/overview`) front-loads dense multi-paragraph explanations and academic methodology qualifiers alongside interactive sandbox sliders that work better with quick step buttons for touch/mouse precision.

### E. Silent Loading Flash in Global Search (`GA-011`)
* `SearchModal.tsx:70-187, 284-288` kicks off async imports of `geoExplorerIndex`, `sectorExplorerIndex`, `glossary`, `macrotrends`, `occupations`, and `skills` only when first opened—without an `isLoading` indicator. Visitors typing quickly see `"No matching modules or glossary terms found"` until chunks finish resolving.
