# User Personas — FutureWork 2032

> **Stage:** Stage 3A Deliverable  
> **Methodological Disclosure:** These 9 personas are **proposed product-design archetypes** synthesized from the target audience defined in the product brief and the informational structure of the *WEF Future of Jobs Report 2027*. They are **not** derived from empirical user interviews or demographic survey panels.

---

## 1. Persona Matrix Overview

| ID | Persona Archetype | Primary Mode | Default Level | Primary Entry Route | Core Question |
|---|---|---|---|---|---|
| `P-01` | Curious Everyday Citizen (*Aarav, 34*) | Mode A: Discover | Level 1 / 2 | `/` → `/stories` | "Is AI going to wipe out jobs, or what is actually changing?" |
| `P-02` | High School / College Student (*Maya, 19*) | Mode A → B | Level 2 | `/` → `/jobs`, `/skills` | "Which skills and roles are growing before I pick my major?" |
| `P-03` | Early-Career & Apprentice Job Seeker (*Samira, 22*) | Mode B: Explore | Level 2 | `/economies`, `/jobs` | "How do local hiring shifts across different regions compare to global trends?" |
| `P-04` | Mid-Career Ops Professional (*Elena, 41*) | Mode B: Explore | Level 2 | `/ai`, `/transitions` | "My daily workflow uses spreadsheets and reports — how exposed am I?" |
| `P-05` | Software Developer (*Kenji, 28*) | Mode B → C | Level 2 → 3 | `/skills`, `/ai`, `/jobs` | "Which AI and agentic skills are rising vs. commoditizing?" |
| `P-06` | Displaced / Transitioning Worker (*Marcus, 46*) | Mode B: Explore | Level 1 / 2 | `/transitions`, `/career-navigator` | "If administrative roles shrink, what adjacent paths actually share my skills?" |
| `P-07` | High School / University Educator (*Prof. Ananya, 52*) | Mode A → C | Level 2 → 3 | `/stories`, `/report`, `/glossary` | "How can I teach labor disruption clearly without alarming students?" |
| `P-08` | Labour Market Researcher (*Dr. Henrik, 39*) | Mode C: Research | Level 3 | `/methodology`, `/report`, `/compare` | "What are the denominators, extraction bounds, and O*NET caveats behind 217M?" |
| `P-09` | Strategy / HR Director (*Claire, 45*) | Mode B → C | Level 3 | `/industries`, `/workforce`, `/compare` | "How are peer employers handling reskilling ROI lags and AI governance?" |

---

## 2. Detailed Persona Specifications

### P-01 — Ordinary Citizen Curious About AI & Jobs ("Aarav", 34)
* **Background:** Works in municipal retail operations; reads general news headlines about AI but has no background in economics, statistics, or machine learning.
* **Existing Knowledge:** Familiar with consumer chatbots; unsure whether headlines about "millions of displaced jobs" mean massive net unemployment.
* **Primary Goals:** Understand what happens to overall job numbers by 2032 and whether AI replaces entire jobs or changes tasks.
* **Common Concerns:** Distrusts sensationalist tech hype; intimidated by dense academic charts and economic jargon (*churn*, *net differential*, *odds ratio*).
* **Information Requirements:** Clear visual metaphors (*100 Workers* grid), side-by-side comparison of `217M` created vs `128M` displaced (`+89M` net), and explicit clarification that survey numbers reflect large-employer expectations (`>=500` staff) rather than guaranteed layoffs.
* **Preferred Explanation Level:** **Level 1 (Explain Like I'm Five)** toggling to **Level 2 (Simplified)**.
* **Likely Entry Point & Journey:** Shared social link → `/` (Homepage narrative) → `/stories/will-ai-take-everyones-job` → `/stories/workforce-of-100-people`.
* **Accessibility Considerations:** Plain language, high visual contrast, glossary popovers for unavoidable terms, reduced-motion safety on scroll narratives.
* **Success Criteria:** Leaves able to explain why job creation and job displacement happen simultaneously without mistaking gross churn (`23.3%`) for net job loss.

### P-02 — School / College Student Exploring Future Careers ("Maya", 19)
* **Background:** Undergraduate exploring electives across data science, business, and sustainability.
* **Existing Knowledge:** Comfortable with digital tools; limited knowledge of formal industry taxonomies (`158` roles, `34` New Economy Skills).
* **Primary Goals:** Identify growing occupations alongside complementary human-centric skills that survive automation.
* **Common Concerns:** Picking a narrow technical credential that goes stale, or chasing "fastest % growth" titles with tiny real-world hiring volumes.
* **Information Requirements:** Explicit toggle between relative `%` growth (`Fig 2.2`) and absolute million job volume (`Fig 2.3`), plus Coursera/WEF evidence (`22.8%` co-enrolments) linking tech skills with analytical thinking and resilience.
* **Preferred Explanation Level:** **Level 2 (Simplified)**.
* **Likely Entry Point & Journey:** `/` → `/jobs` (Relative vs Absolute toggle) → `/skills` (2032 4-Quadrant Portfolio) → `/career-navigator`.
* **Accessibility Considerations:** Mobile-first card/table exploration (`375px`–`390px`), keyboard-navigable filter chips.
* **Success Criteria:** Discovers both fast-growing AI/green specialties and large-volume frontline growth roles, plus a balanced tech + human skill plan.

### P-03 — Early-Career & Apprentice Job Seeker ("Samira", 22)
* **Background:** Vocational, trade, or university job entrant evaluating real hiring volume across healthcare, green trades, finance, and regional employers across Asia, Africa, Europe, and the Americas.
* **Existing Knowledge:** Follows local job news; unsure how global headlines translate to specific covered economies (`55` profiled markets).
* **Primary Goals:** Examine diverse economy profiles (`Brazil`, `Nigeria`, `Germany`, `India`, `United States`), benchmark local formal expectations against global averages, and distinguish growth rates (`%`) from total jobs added (`Millions`).
* **Common Concerns:** Mistaking small-base percentages for mass hiring or conflating US partner statistics (`Box 5.4` Handshake) with formal local surveys in other nations.
* **Information Requirements:** Full `6`-section Economy Profiles (`pp. 119–228`), compatible global diamond benchmarks, and explicit denominator tags (`employers operating in economy`).
* **Preferred Explanation Level:** **Standard (`simplified`)** with **Detailed** popovers for denominator checks.
* **Likely Entry Point & Journey:** Global Search → `/economies` → `/economies/:economyId` → `/compare`.
* **Accessibility Considerations:** Clean data table alternatives for bar/bullet charts; fast load on mobile data networks.
* **Success Criteria:** Benchmarks multiple covered economies fairly without mixing incompatible partner statistics (`VL-009`) or assuming unprofiled neighbors equal zero (`VL-010`).

### P-04 — Working Professional Concerned About Automation ("Elena", 41)
* **Background:** Insurance claims & financial administration team lead with 15 years of domain experience.
* **Existing Knowledge:** Uses enterprise SaaS; sees generative AI pilots introduced at work.
* **Primary Goals:** Understand which job tasks face automation vs augmentation and how employers plan to upskill/redeploy current teams.
* **Common Concerns:** Fear of sudden redundancy; confusion over "79% of roles associated with AI deployment" and whether her role is structurally declining.
* **Information Requirements:** `Table 5.1` emerging AI tasks, `Table 5.2` operational deployment modes (augmentation vs autonomy), `Fig 5.12` AI depth by job family (with anonymous dots clearly labeled), and `Fig 3.15` 100-worker upskilling/redeployment odds.
* **Preferred Explanation Level:** **Level 2 (Simplified)**.
* **Likely Entry Point & Journey:** `/ai` (Task vs Job Simulator + `Fig 5.11–5.12`) → `/jobs` (`Financial` / `Clerical` filter) → `/workforce` (Internal mobility & job redesign).
* **Accessibility Considerations:** Screen-reader labels for interactive simulation steps; clear visual separation between illustrative simulator controls and empirical survey figures.
* **Success Criteria:** Distinguishes task-level augmentation from full automation and inspects employer reskilling vs redeployment benchmarks.

### P-05 — Software Developer Exploring Emerging Tech Skills ("Kenji", 28)
* **Background:** Full-stack developer evaluating shifts from traditional syntax coding toward agentic workflows, AI governance, and systems design.
* **Existing Knowledge:** High technical fluency in software and LLMs; curious about how non-tech industries adopt AI.
* **Primary Goals:** Inspect software/AI occupation trajectories, agentic AI adoption (`Chapter 5`), hard-to-hire skill shortages (`Fig 3.10`), and industry skill heatmaps (`Figs 3.4, 3.8, 3.12`).
* **Common Concerns:** Skeptical of fuzzy estimates; wants exact extraction precision (knowing heatmap cells are `±1–2 pp` colour estimates rather than raw survey decimals).
* **Information Requirements:** `DS-SKILLS` `34×28` heatmaps with `~` precision badges, `Fig 5.13` productivity strategies, `Table 5.1` (`92%/94%` LLM classification note `VL-007`), and `/stories/ai-software-development`.
* **Preferred Explanation Level:** **Level 2 (Simplified)** switching quickly to **Level 3 (Detailed)**.
* **Likely Entry Point & Journey:** `/skills` → `/ai` → `/stories/ai-software-development` → `/industries/information-technology-and-digital-communications`.
* **Accessibility Considerations:** Keyboard-accessible heatmap cell inspection + sortable matrix data table, dark theme default comfort (`Midnight Intelligence`).
* **Success Criteria:** Extracts exact skill gaps across industries while inspecting provenance precision tags effortlessly.

### P-06 — Career Changer Identifying Transferable Skills ("Marcus", 46)
* **Background:** Experienced administrative/logistics coordinator whose sector faces structural automation pressures.
* **Existing Knowledge:** Strong operational coordination, vendor communication, and scheduling background; unfamiliar with structured O*NET taxonomies.
* **Primary Goals:** Explore realistic moves from declining roles into growing adjacent occupations, understanding bridging vs unlocking skills and reskilling requirements.
* **Common Concerns:** Discouraged by "switch from cashier to AI engineer" tropes; wants honest, feasible stepping-stone pathways without fabricated "92% match!" scores.
* **Information Requirements:** Chapter 4 (`DS-TRANSITIONS`) `Very Close / Close / Distant` pathway distributions (`Fig 4.7`), `2027→2032` convergence counts (`Fig 4.9`), bridging vs unlocking skills (`Fig 4.8`), and explicit O*NET exclusion notice (`VL-008`: 5 AI/green skills excluded).
* **Preferred Explanation Level:** **Level 1 (ELI5)** / **Level 2 (Simplified)**.
* **Likely Entry Point & Journey:** `/transitions` → `/jobs/:occupationId` → `/career-navigator`.
* **Accessibility Considerations:** Clear high-contrast pathway labels, zero-score restraint, plain-language skill-gap summaries, and local browser privacy (no login/data upload).
* **Success Criteria:** Identifies realistic adjacent role families (`Clear` or `Stretch` moves) and concrete skill gaps clearly separated into report facts vs educational recommendations.

### P-07 — Educator Explaining Workforce Transformation ("Prof. Ananya", 52)
* **Background:** Economics & career-counseling lecturer designing curriculum modules for university workshops.
* **Existing Knowledge:** Understands labour-market concepts; needs accessible teaching materials and verified page citations.
* **Primary Goals:** Use visual stories, 3-level explanations, and glossary definitions to teach concepts across varying student reading levels.
* **Common Concerns:** Students quoting misunderstood percentages or mistaking WEF employer expectations for government census forecasts.
* **Information Requirements:** Bookmarkable charts with stable URLs, exportable/viewable data tables, Level 1–3 toggle for live projection in class, and direct `SourceCitation` page references (`pp. 1–345`).
* **Preferred Explanation Level:** Switches dynamically across **Level 1**, **Level 2**, and **Level 3**.
* **Likely Entry Point & Journey:** `/stories` → `/glossary` → `/report` → `/bookmarks`.
* **Accessibility Considerations:** Crisp typographic scaling for projector readability (`1280px`–`1440px`), keyboard shortcuts (`⌘K`), printable/clean layout spacing.
* **Success Criteria:** Curates a multi-story bookmark list and demonstrates headline concepts accurately in class with transparent source citations.

### P-08 — Researcher Exploring Detailed Labour-Market Data ("Dr. Henrik", 39)
* **Background:** Policy analyst and labour economist auditing projections and comparing methodological assumptions across reports.
* **Existing Knowledge:** Expert in ILO/O*NET/econometric datasets; deeply skeptical of unverified secondary summaries.
* **Primary Goals:** Inspect exact source pages, sample sizes (`1,568` firms, `>=500` staff, `>=20` threshold), extraction formulas (`vector_geometry`, `colour_interpolation`), and unresolved ledger caveats (`VL-001`–`VL-021`).
* **Common Concerns:** Hidden interpolation, pooling incompatible denominators (`operating in` economies vs `headquartered in` regions), or unmarked estimates.
* **Information Requirements:** Full Evidence Drawer per chart, `/methodology`, `/sources`, `/report` structural browser (`100` endnotes, Annex equations `pp. 107–113`), and `/compare` compatibility enforcement.
* **Preferred Explanation Level:** **Level 3 (Detailed)**.
* **Likely Entry Point & Journey:** `/methodology` → `/sources` → `/report` → `/compare`.
* **Accessibility Considerations:** Compact, information-dense tabular views with tabular numerals (`tnum`), exact uncertainty bounds (`±0.5 pp`, `±1–2 pp`), and non-truncated metric labels.
* **Success Criteria:** Traces any headline figure back to its PDF page, denominator, extraction method, and verification ledger entry in <=3 clicks.

### P-09 — Business Professional Comparing Industries & Strategies ("Claire", 45)
* **Background:** VP of People Strategy at a multinational manufacturing & services enterprise preparing 5-year workforce budgets.
* **Existing Knowledge:** Familiar with corporate HR benchmarks and L&D budgeting; needs executive clarity across sectors and regions.
* **Primary Goals:** Compare industry profiles, evaluate workforce strategies (`Fig 5.3`, `Fig 5.6`), examine training ROI lags (`54% >=6 months`), and inspect talent pool shifts (`Fig 5.7`) + ADP/Workhuman employee reality checks.
* **Common Concerns:** Executive optimism bias (`71%` employer vs `51%` ADP employee sentiment) and comparing industries without sector headcount traps (`VL-002`).
* **Information Requirements:** `/industries`, `/clusters` (`Table A1` groupings), `/workforce`, `/compare` (side-by-side industry benchmarking with `DS-COMPATIBILITY` guardrails), and isolated partner benchmarks (`VL-009`).
* **Preferred Explanation Level:** **Level 2 (Simplified)** → **Level 3 (Detailed)**.
* **Likely Entry Point & Journey:** `/industries` → `/compare` → `/workforce` → `/clusters`.
* **Accessibility Considerations:** Clear side-by-side layout on desktop (`1280px+`) collapsing into readable synced cards on tablet/mobile; explicit unit labels on every bar.
* **Success Criteria:** Compares 2–3 relevant industries legitimately, spots the employer-vs-employee AI perception gap, and captures policy/strategy benchmarks for leadership review.
