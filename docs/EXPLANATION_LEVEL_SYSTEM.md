# Three-Level Explanation System — FutureWork 2032

> **Stage:** Stage 3C Deliverable  
> **Invariant Rule:** Changing reading level (`ELI5` ↔ `Simplified` ↔ `Detailed`) adapts vocabulary, sentence structure, analogies, and methodological depth while keeping **all underlying statistics, units, caveats, and source citations 100% invariant**.

---

## 1. Definition of the Three Reading Levels

| Level | Label in UI | Target Audience | Writing Mechanics & Content Scope |
|---|---|---|---|
| **Level 1** | `ELI5` (*Explain Like I'm Five*) | Everyday newcomers, younger students, stressed readers | Short active sentences (max ~15 words), concrete everyday metaphors (*chairs*, *electric bikes*, *school clubs*), zero unexplained acronyms (`churn` → *jobs opening and closing*). Keeps headline numbers rounded gently in prose with exact badges intact. |
| **Level 2** | `Simplified` *(Default)* | General readers, graduates, working professionals, business leads | Clear modern journalism (*Our World in Data* tone): explains **what is changing, why it matters, who is affected, and practical meaning** without assuming formal economics/ML training. |
| **Level 3** | `Detailed` | Researchers, economists, educators, policy analysts | Full technical taxonomy (`odds ratio`, `pp`, `net differential`, `O*NET exclusion`), exact sample populations (`1,568` firms `>=500` staff), extraction uncertainty bounds (`±0.5 pp`, `±1–2 pp`), and direct `Figure/Table` + `VL-*` references. |

---

## 2. UI Controls, Persistence & Override Behavior

1. **Global Switcher Location:** Persistent segmented pill in the top header (`ELI5 | Simplified | Detailed`, compact `L1 | L2 | L3` badge on `<640px` mobile opening selector sheet). Defaults on first visit to **Level 2 (`Simplified`)**.
2. **Persistence:** Saved immediately to `localStorage` (`fw2032_explanation_level`) and synced cleanly across tabs via Zustand middleware.
3. **Optional Block-Level Override:** Major educational sections (`ChartFrame` takeaways, `Story` concept boxes, `GlossaryTerm` entries) provide a subtle local toggle (`"Explain simpler / Go deeper for this block"`). Local overrides revert cleanly if the user toggles the global header switcher.
4. **Adaptive Chart Explanations & Glossary:**
   * Chart titles stay succinct; the 1-sentence takeaway subhead beneath `ChartFrame` swaps between L1/L2/L3 strings (`160ms` fade, `0ms` under reduced motion).
   * Hovering/clicking any `<GlossaryTerm>` automatically opens at the active level.
5. **Mandatory Methodological Warnings Remain Visible Across ALL Levels:**
   * Even in `ELI5`, key cautions (*"This comes from big companies' guesses, not a promise"* for `VL-006`; *"These map numbers are colour estimates"* for `VL-003`; *"No data for unlisted countries"* for `VL-010`) never vanish—they simplify into plain language rather than disappearing!
6. **Unavailable Level Fallback:** If a secondary component lacks a bespoke L1 string, render L2 (`Simplified`) transparently with zero broken text rather than showing an empty panel.

---

## 3. Content Expansion Beyond Baseline (`48` Glossary + `8` Concepts)

Stage 2A extracted `48` glossary terms (`DS-GLOSSARY`) and `8` structured multi-level concepts (`DS-EDU-CONCEPTS`). To achieve comprehensive 345-page coverage across Stages 5–11, **Stage 3 identifies `18` additional educational concept blocks** and **`24` supplementary plain-language glossary terms** required during implementation (authored strictly with provenance references to validated datasets, zero invented numbers):
* *New Concept Coverage Needed:* `Macrotrend Interaction Effects (Fig 1.4)`, `Hard-to-Hire vs Core Share (Fig 3.10)`, `Industry Archetypes (Fig 3.9)`, `Training ROI Time Lag (Fig 3.17–3.18)`, `Bridging vs Unlocking Skills (Fig 4.8)`, `Agentic vs Generative AI Deployment (Table 5.2)`, `Internal Redeployment vs Hiring (Fig 5.3)`, `Operating-In vs Headquartered-In Denominators (Part II User Guide)`, `Top-5 Ranking Truncation Meaning`, `Industry vs Cluster Mapping (Table A1)`, `Employee vs Employer AI Optimism Gap (ADP Box 5.3)`, `Early-Career AI Discontinuity (Handshake Box 5.4)`.
* *New Glossary Terms Needed:* `Percentage point (pp)`, `Absolute vs Relative growth`, `Structural job churn`, `Formal employment baseline`, `Taxonomy exclusion`, `Colour-ramp interpolation`, `Vector geometry calibration`, `Employer expectation survey`, `Skill co-enrolment`, `Task-level augmentation`, `Workflow-level orchestration`, `Human-in-the-loop oversight`, `Work strain`, `Global diamond benchmark`, `Top-N truncation`, `Cluster stratification`, `GDP weighting`, `Headquarters denominator`, `Bridging skill`, `Unlocking skill`, `Hard-to-hire share`, `Adaptability quotient`, `AI governance`, `Skill erosion`.
