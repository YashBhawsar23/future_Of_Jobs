# 12 — Prioritized Remediation Plan (Groups A–D)

> **Important Read-Only Notice:** Per Stage 8A-GA rules, **none** of the fixes below have been applied during this audit. Implementation waits for explicit user authorization.

---

## Group A — Immediate Pre-Stage-8B Correctness & Neutralization Fixes (Low Risk, High Impact)

1. **Fix Broken Healthcare Scenario Link (`GA-001`):**
   * **File:** [`src/lib/data/stage8aAiAdapter.ts`](file:///f:/Future%20of%20Work%202032/src/lib/data/stage8aAiAdapter.ts#L1163)
   * **Fix:** Change `linkedOccupationId: 'nursing-professionals'` to canonical `'nurses'`, and add a cross-dataset unit test verifying that every `ILLUSTRATIVE_AI_SCENARIOS` `linkedOccupationId` resolves cleanly in `data/validated/part1/occupations.json`.
2. **Eliminate Self-Compare Duplicate on `agricultural-workers` (`GA-013`):**
   * **File:** [`src/routes/OccupationDetailPage.tsx`](file:///f:/Future%20of%20Work%202032/src/routes/OccupationDetailPage.tsx#L134)
   * **Fix:** Pick a distinct fallback peer (e.g., if `occ.id === 'agricultural-workers'`, pair with `'construction-trades-workers'` or `'cashiers'`).
3. **Neutralize Single-Country / Tech-Heavy Starters & Add Frontline Scenarios (`GA-002`, `GA-003`, `GA-008`):**
   * **Discover Chips & Placeholder ([`DiscoverPage.tsx:55,62,127`](file:///f:/Future%20of%20Work%202032/src/routes/DiscoverPage.tsx#L55)):** Replace `'India'`-only chip and `'track-student'` default with balanced public topics (`['AI', 'Healthcare', 'Climate', 'Global Shift', 'Reskilling', 'Manufacturing']`), neutral placeholder (`"Try 'Healthcare', 'Climate', 'Drivers', or 'Skills'..."`), and an optional non-preselected or `"Curious Citizen / All"` starter track.
   * **Search Placeholder ([`SearchModal.tsx:246`](file:///f:/Future%20of%20Work%202032/src/components/navigation/SearchModal.tsx#L246)):** Update to balanced multi-domain examples (e.g., `"Try 'Nurses', 'AI', 'Agriculture', 'Nigeria', or 'Climate'..."`).
   * **Homepage AI Task Simulator ([`HomeSkillsTrainingAiSection.tsx:14-45`](file:///f:/Future%20of%20Work%202032/src/features/homepage/HomeSkillsTrainingAiSection.tsx#L14-L45)):** Rebalance the 3 illustrative roles across physical/frontline + office + technical work (e.g., `Registered Nurse`, `Customer Service Specialist`, `Retail / Construction / Office` or rotating neutral first tab instead of coding jargon).
   * **AI Explorer Scenarios ([`stage8aAiAdapter.ts:909-1225`](file:///f:/Future%20of%20Work%202032/src/lib/data/stage8aAiAdapter.ts#L909-L1225)):** Add frontline non-office examples (e.g., `Logistics / Delivery Driver`, `Construction / Skilled Trades`, `Retail / Hospitality` alongside `Nurses`, `Customer Service`, `Software Developer`), rewrite software bullets in plain language across ELI5/Simplified (`GA-007`), and remove `'software-developer'` as the biased default/only IT CTA in [`AiExplorerPage.tsx:376`](file:///f:/Future%20of%20Work%202032/src/routes/AiExplorerPage.tsx#L376) (e.g., link to top-ranked `Telecommunications` & `/industries` directory).
   * **Geographic Spotlights & Presets ([`HomeWorldStoriesFooterSections.tsx:8-26`](file:///f:/Future%20of%20Work%202032/src/features/homepage/HomeWorldStoriesFooterSections.tsx#L8-L26), [`WorldChoroplethMap.tsx:521-527`](file:///f:/Future%20of%20Work%202032/src/components/charts/WorldChoroplethMap.tsx#L521-L527), [`GeoComparisonPanel.tsx:85-96`](file:///f:/Future%20of%20Work%202032/src/components/profiles/GeoComparisonPanel.tsx#L85-L96), [`IndustryLandscapeScatter.tsx:123`](file:///f:/Future%20of%20Work%202032/src/components/charts/IndustryLandscapeScatter.tsx#L123)):** Include Sub-Saharan Africa (`Nigeria`/`Niger`), Latin America (`Brazil`), Europe (`Germany`), North America (`US`), and Asia (`Singapore`/`India`) symmetrically across spotlights and add Africa/LatAm/MENA quick comparison presets; select scatter/fallback industry anchors dynamically from dataset leaders (`telecommunications` or user selection) rather than hardcoded IT.
4. **Upgrade Global Search Synonyms & Multi-Word Matching (`GA-004`, `GA-011`):**
   * **File:** [`src/components/navigation/SearchModal.tsx`](file:///f:/Future%20of%20Work%202032/src/components/navigation/SearchModal.tsx)
   * **Fix:** Add everyday occupational alias mappings (`farmer -> agricultural-workers`, `retail/store/shop/clerk -> cashiers, shop-salespersons, retail-and-wholesale-trade`, `electrician/plumber/mechanic -> electrical-engineers, construction-trades-workers`, `coding/programmer -> software-and-applications-developers`), add static route Q&A aliases (`"Will AI take my job?"`, `"safest jobs"`, `"best skills"`, `"career change"`), enable tokenized multi-word matching so `"Software Developer"` finds `"Software and applications developers"`, and display an accessible loading indicator while background JSON fetches run (`GA-011`).

---

## Group B — Dedicated General-Audience Readability, Mobile & Accessibility Refinement (Targeted UI Polish)

1. **Mobile Reading-Level Visibility & Plain Terminology (`GA-006`, `GA-007`):**
   * Expose a compact visible reading-level pill/button directly in mobile header or sticky utility ribbon (`SiteHeader.tsx`), and replace `'ELI5'` acronym label with plain-English `'Simple'` (`Plain` / `Standard` / `Detailed`) with clear accessible labeling.
2. **Scrub Residual Technical & Ledger Jargon from Primary `ELI5`/`Simplified` Copy (`GA-007`, `GA-009`, `GA-014`):**
   * Relocate `(VL-010)` codes out of Stage 5–7A primary hero/KPI labels into collapsible provenance details (matching Stage 8A-R's clean pattern), soften `"narrow syntax skills"` (`OverviewPage.tsx:801`) to cross-sector skills, reduce duplicate inline hero `Reading level (Global)` bars where the header switcher already sits visibly above (`GA-009`), and update footer ledger label (`VL-001–VL-023`, `GA-013`).
3. **Wire Inline `GlossaryTerm` Tooltips & Interaction Parity (`GA-009`, `GA-012`):**
   * Wrap key terms (`churn`, `augmentation`, `agentic AI`, `percentage points`) in `GlossaryTerm`, implement full `Tab` focus trapping inside `Disclosure.tsx` `Drawer`, tap-to-toggle support on `PrecisionBadge` tooltips, `+/-` steppers on `OverviewPage` range sliders, and Left/Right keyboard arrows on `role="tablist"`.

---

## Group C — Future Stage Spec & Architecture Alignment (Before Stages 9 & 10)

1. **Rebalance Stage 9 `stories.json` (`ST-07`, `ST-10`) (`GA-005`):**
   * Update `ST-07` and `ST-10` in [`data/design/stories.json`](file:///f:/Future%20of%20Work%202032/data/design/stories.json) and [`docs/STORYBOARDS.md`](file:///f:/Future%20of%20Work%202032/docs/STORYBOARDS.md) so the 12-story editorial catalog covers broad everyday roles (care, trades, retail, green transition, office) and multi-regional contrasts rather than dedicating its only occupational story to software engineering and its only geographic story to India.
2. **Neutralize Stage 10 Wireframe Defaults (`GA-005`) & Guide Stage 8B Frontline Pathways (`GA-015`):**
   * Update [`docs/wireframes/stories-navigator-library.md:38`](file:///f:/Future%20of%20Work%202032/docs/wireframes/stories-navigator-library.md#L38), [`docs/COMPARISON_UX.md:31`](file:///f:/Future%20of%20Work%202032/docs/COMPARISON_UX.md#L31), and [`docs/wireframes/profiles-and-compare.md:68`](file:///f:/Future%20of%20Work%202032/docs/wireframes/profiles-and-compare.md#L68) so Career Navigator opens neutral with diverse sample chips across industries/regions and Comparison Centre presets span Africa/LatAm/Asia/Europe/North America plus non-IT pairs (`Care vs Manufacturing`).

---

## Group D — Public Launch Hygiene (Stage 12 / 13)

1. Clear placeholder labeling (`GA-010`) during intermediate builds and ensure zero `PlaceholderPage` destinations remain anywhere in top nav or footer before final production deployment.
