# 13 — Acceptance Criteria & Progression Gate Decision

---

## 1. Objective Acceptance Criteria for General-Audience Alignment

Before declaring FutureWork 2032 ready for broad general-audience release (and before proceeding cleanly through Stages 8B–13), the following measurable criteria apply:

1. **Zero Broken Curated Links:** Every curated occupation, skill, economy, industry, or cluster card/scenario link across `/`, `/discover`, `/overview`, `/ai`, `/economies`, and `/industries` resolves to a valid entity route (fixing `GA-001` `/jobs/nursing-professionals` -> `/jobs/nurses` and `GA-013` self-compare).
2. **Balanced Occupational & Geographic Starter Representation:** No single country (`India`), single sector (`IT Services`), or narrow role (`Software Developer` / `Customer Support`) dominates unsorted search placeholders, default interactive tabs, comparison presets, map spotlights, storybooks (`ST-07`, `ST-10`), or Career Navigator starter state (`GA-002`, `GA-003`, `GA-005`, `GA-008`).
3. **Everyday Search Success:** Live Search modal returns helpful direct results for everyday occupational nouns (`Teacher`, `Nurse`, `Farmer`, `Driver`, `Electrician`, `Factory worker`, `Retail worker`, `Accountant`, `Construction worker`, `Software Developer`) and plain visitor questions (`Will AI take my job?`, `Best skills to learn`, `How can I prepare?`), with visible loading feedback (`GA-004`, `GA-011`).
4. **Mobile & Plain-Language Clarity:** Reading-level toggle is accessible directly on mobile viewports without hamburger-menu discovery barriers, `ELI5` carries accessible plain labeling, and Simplified/Plain prose avoids raw `VL-*` codes and software-engineering jargon (`GA-006`, `GA-007`, `GA-009`).
5. **Strict Data & Transparency Preservation:** All `129` Stage 2 JSON datasets remain byte-for-byte identical, all sort rankings preserve genuine WEF extremes (`Agricultural workers +12.0M`, `Niger/Nigeria 38%`, `Telecommunications 79.7%`), and all uncertainty/unavailable safeguards stay intact (`GA-016`).

---

## 2. Explicit Progression Gate Recommendation

**Decision: Outcome B — Complete Targeted Pre-Stage-8B Neutralization & Correctness Fixes (Group A) Before Stage 8B, Then Proceed to Stage 8B While Scheduling Groups B–D Cleanly.**

### Justification Against Alternatives
* **Why NOT Outcome A *(Approve Stage 8B immediately without changes)*:** Allowing Stage 8B to proceed immediately leaves a verified broken live link on `/ai` (`GA-001` Healthcare -> `Canonical occupation not found`), broken everyday search queries (`"Farmer"` -> `Entertainers`, `"Software Developer"` -> empty, `GA-004`), and obvious India/Developer starter defaults across Home/Discover/Search/Geo presets (`GA-002`, `GA-003`, `GA-008`). Group A items are small, surgical fixes directly inside existing Stage 5–8A adapters/components that take minimal effort and prevent compounding defaults as Stage 8B builds transition pathways on top.
* **Why NOT Outcome C *(Full dedicated UI/UX Stage 8A-E rewrite before Stage 8B)*:** Visual captures (`01`, `03`, `04`, `07`) and data audits confirm that the editorial design system, Light/Dark themes, core data tables, and statistical ranking algorithms are fundamentally unbiased and production-grade (`GA-016`). Rewriting the shell/explorers prior to Stage 8B would delay Stage 8B–11 (`13` core report pages still in placeholder state) unnecessarily when mobile reading-level placement and accessibility polish (`Group B`) can run as a clean focused follow-up or bundled refinement pass alongside Stage 9/10 spec cleanup (`Group C`).
* **Why NOT Outcome D *(Architectural redesign)*:** Zero justification exists; `129` datasets, Zod/TypeScript contracts, lazy bundles (`<= 220 kB`), and `94/94` unit tests demonstrate sound engineering.

---

## 3. Recommended Sequencing After User Approval

1. **Immediate Mini-Pass (Authorizes Group A Fixes):** Apply fixes for `GA-001`, `GA-002`, `GA-003`, `GA-004`, `GA-008`, and `GA-013` + search regression tests -> **fast-follow Group B readability/accessibility polish** (`GA-006`, `GA-007`, `GA-009`, `GA-011`, `GA-012`, `GA-014`).
2. **Proceed to Stage 8B (`/transitions`):** With clean defaults and everyday job aliases active in `/jobs` and Search.
3. **Apply Group C Spec Updates (`GA-005`) Before Stage 9 & Stage 10:** Broaden `stories.json` (`ST-07`, `ST-10`) and neutralize Stage 10 wireframe starter defaults prior to building `/stories`, `/career-navigator`, and `/compare`.
