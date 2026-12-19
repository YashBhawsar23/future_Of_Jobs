# Career Navigator Design (`/career-navigator`) — FutureWork 2032

> **Stage:** Stage 3C Deliverable  
> **Non-Negotiables:** 100% client-side execution (zero PII transmitted or stored externally), **zero fabricated numeric compatibility or job-safety scores**, and strict visual separation of report evidence from educational guidance.

---

## 1. Guided 4-Step Progressive Input Flow (Neutral Unselected Defaults)

All fields default to **unselected / neutral** (never preselecting a country, technology role, university degree, or customer-service background) and remain **optional** so ordinary visitors can explore without barriers:

1. **Step 1 — Context (Optional, Unselected by Default):** Select optional *Economy* (dropdown of `55` covered economies + explicit notice if user selects an uncovered country pointing to regional/global baseline per `VL-010`) and optional *Background / Work Stage* (`Student / Apprentice`, `Early-Career Worker`, `Experienced Worker`, `Career Changer`, `Returning to Work / Unemployed`, or `Skip`). Zero university-degree assumption.
2. **Step 2 — Current Role / Industry Family (Optional, Neutral Starter):** Searchable combobox backed by `158` canonical `DS-JOBS` occupations using everyday aliases (`Farmer`, `Nurse`, `Retail worker`, `Driver`, `Electrician`, `Software Developer`, etc., plus Aviation crew note `VL-018`) or `15` job families, alongside diverse non-default quick-start examples (e.g., *Nurse*, *Construction Worker*, *Cashier*, *Delivery Driver*, *Administrative Coordinator*, *Software Developer*).
3. **Step 3 — Existing Skills & Interests:** Tag multi-select over the `34` New Economy Skills (`DS-SKILLS`) divided into `Operations/Green/Trades`, `Human/Cognitive`, `Leadership/Collaboration`, and `Tech/Data` (supports `"I'm starting from scratch"` shortcut and everyday craft/care strengths).
4. **Step 4 — Learning Pace & Preference:** Available weekly hours (`2 hrs`, `5 hrs`, `10+ hrs`) and learning format (`On-the-job / practical trade`, `Short workshops`, `Structured courses`) — stored strictly in `localStorage` (`fw2032_navigator_profile`) when the visitor clicks Save/Apply, with 1-click `"Clear my data"`.

---

## 2. Deterministic Rule Engine & Strict 4-Zone Output Canvas

Instead of black-box AI recommendations or fake match percentages (`"88% Career Match!"`), the engine applies transparent deterministic filters over `DS-JOBS`, `DS-SKILLS`, `DS-TRANSITIONS`, `DS-TRAINING`, and optional `economies/*.json`, rendering **four unmistakably distinct zones**:

### Zone 1 — Findings Directly Supported by the WEF 2027 Report *(Slate/Blue Source Border)*
* **Role & Churn Context:** Shows exact WEF outlook (`Creation %`, `Displacement %`, `Net %`, Top-15 millions if available) for the user's selected occupation/family, plus chosen economy churn & top trends (explicitly scoped to formal employers `>=100`/`>=500` staff).
* **Transition Proximity (`DS-TRANSITIONS`):** If selected role appears in `Fig 4.7` (`27` declining roles), displays exact `Clear / Stretch / Limited` pathway counts and bridging/unlocking skills, citing `VL-008` (`5` AI/green skills excluded from O*NET).

### Zone 2 — Deterministic Educational Guidance *(Soft Accent Callout — Badged `App-Generated Skill Gap Analysis`)*
* Computes set differences between the user's checked skills and high-momentum `DS-SKILLS` cohorts (`Quad 1: Core & Rising`, `Quad 2: Emerging Priority`, and `Core Skills` in chosen economy's Top 5).
* Categorizes gaps qualitatively: **Strong Alignment**, **Recommended Bridging Priority**, **Foundational Human Anchor** — **never numeric suitability scores**.

### Zone 3 — Illustrative Learning Priorities *(Badged `Illustrative Learning Sequence — Not a WEF Conclusion`)*
* Maps prioritized gaps to user-selected weekly study time (`e.g., 5 hrs/wk`) into suggested practical exploration habits tailored to the visitor's field (for example, pairing practical vocational/care/operations experience with digital literacy and resilience practice per Coursera `22.8%` co-skill finding).
* Links directly to relevant `/skills/:id`, `/stories/*`, and `/transitions` pages.

### Zone 4 — Information Requiring External Research *(Neutral Muted Checklist — Outside WEF Scope)*
* Explicitly warns users what this report **does not cover**: local salaries, city-level job openings, accredited university/bootcamp recognition, visa rules, and union/regulatory licensing—offering actionable search prompts the user can research locally.
