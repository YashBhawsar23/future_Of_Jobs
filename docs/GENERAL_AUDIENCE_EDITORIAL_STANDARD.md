# General Audience Editorial Standard — FutureWork 2032

> **Status:** Authoritative Permanent Standard (`Stage 8A-GA-R` onward)  
> **Applies To:** All existing routes (`/`, `/discover`, `/overview`, `/trends`, `/jobs`, `/skills`, `/ai`, `/economies`, `/regions`, `/industries`, `/clusters`) and all upcoming stages (`Stage 8B–Stage 13`).

---

## 1. Authoritative Product Vision & Intended Audience

FutureWork 2032 is an **independent, globally accessible, public-facing educational platform** translating the *WEF Future of Jobs Report 2027* (`345` pages) into understandable, accurate, interactive visual experiences.

Its intended audience spans ordinary people across all occupations, sectors, educational backgrounds, ages, and countries—including manual and skilled-trade workers, retail and hospitality staff, healthcare and education professionals, transport drivers, agricultural workers, office and administrative staff, technology specialists, small employers, learners, and researchers.

**The platform must never assume its visitors:**
- Live in India (or any single country/region).
- Hold university degrees.
- Work in technology or understand computer programming.
- Are students or recent graduates.
- Are seeking software development or customer support jobs.
- Possess prior economics, HR, or statistical training.

Technology professionals remain a welcome part of the audience, **without unsupported preferential placement** over larger or equally relevant segments of the global workforce.

---

## 2. Audience-Neutral Default Policies

1. **Zero Personalization Bias in Defaults:** No module may preselect a specific country (`india`), sector (`information-and-technology-services`), occupation (`software-and-applications-developers`), or life stage (`recent-graduate`) as the unrequested default for all visitors.
2. **Sort-First Rankings:** Explorer tables and charts sort strictly by dataset metrics (`netGrowthPct`, `absNetMillions`, `labourChurnPct`, `aiMacrotrendPct`, etc.), never manually pinned examples.
3. **Optional Visitor-Controlled Personalization Only:** Upcoming tools (`/career-navigator`, `/compare`, `/stories`) must start neutral or offer clearly multi-domain presets until the visitor explicitly selects an occupation, skill set, country, or career stage. Data remains 100% browser-local with zero tracking.

---

## 3. Distinguishing Report-Driven Prominence from Editorial Bias

When inspecting prominent topics, always apply the two-part source test:
- **Legitimate Source-Driven Prominence *(Preserve)*:** Prominence directly caused by verified WEF statistics (e.g., *India* ranking `#1` on employer AI trend citations at `81.9%`; *Niger* & *Nigeria* tying `#1` on churn at `38%`; *Telecommunications* ranking `#1` industry on AI at `79.7%`; *Agricultural workers* ranking `#1` volume growth at `+12.0M`; *Technological transformation* ranking `#1` macrotrend family at `89%`).
- **Editorial Preference *(Prohibited Unless Explicitly Justified & Balanced)*:** Arbitrarily featuring one nation/role inside search placeholders, quick chips, starter tabs, spotlight links, single-country stories, or fallback comparators when multiple balanced examples exist.

---

## 4. Occupational & Geographic Selection Criteria

Any curated example set (`Homepage`, `Discover`, `AI Scenarios`, `Map Spotlights`, `Comparison Presets`, `Stories`, `Transitions`) must balance:
1. **Educational clarity** — illustrates the research mechanism plainly.
2. **Occupational diversity** — includes frontline, care/education, skilled trades, logistics/retail, office/service, AND technology work.
3. **Geographic diversity** — spans Sub-Saharan Africa, Latin America & the Caribbean, Middle East & North Africa, Asia (Southern, Eastern, South-Eastern), Europe, and Northern America where profiled in the `55`-economy dataset, without manufacturing missing jurisdictions (`VL-010`).
4. **Familiarity to ordinary readers** — uses relatable everyday names alongside canonical WEF labels.

---

## 5. Illustrative Scenarios & Non-Fabrication Boundaries

- Every qualitative scenario (`Homepage` task preview, `/ai` walkthroughs, future `/transitions` examples) **must carry an explicit disclosure** identifying it as an independent qualitative educational example—never a report forecast.
- **Strictly Prohibited Fabrication:** Never invent automation probabilities, job-safety scores, salary estimates, transition probabilities, or task-level numeric percentages.
- Every internal link to a report occupation, skill, economy, region, industry, or cluster **must resolve cleanly to its verified canonical identifier** (`GA-001` automated validation rule). Where no exact report match exists, state the relationship plainly rather than guessing or redirecting falsely.

---

## 6. Reading-Level, Search & Accessibility Standards

1. **Always-Discoverable Reading Levels:** Global controls (`Easy`, `Standard`, `Detailed`) must be reachable without opening collapsed drawers on both mobile (`320px+`) and desktop viewports.
2. **Plain Language First:** `Easy` and `Standard` copy must avoid unexplained acronyms (`ELI5`, `NEET`), developer jargon (`boilerplate API handlers`, `regex`, `CI gates`), and raw verification ledger codes (`VL-001`–`VL-023` belong in `EvidenceDrawer` / technical disclosures / `Detailed` views). Key domain terms (`job churn`, `augmentation`, `upskilling`, `reskilling`, `percentage points`) use plain everyday analogies.
3. **Everyday Search Synonyms & Safe Failure:** Client-side search must recognize everyday occupational terms (*farmer*, *retail worker*, *driver*, *nurse*, *teacher*, *electrician*, *construction worker*, *factory worker*, *software developer*) mapped cleanly to verified canonical entities, map common questions ONLY to completed live routes without making unsupported guarantees, reject noisy fuzzy matches, and never flash empty-result states while indexes load.
4. **Honest Module Status:** Planned/placeholder routes must always display clear `"Upcoming"` status badges rather than masquerading as completed tools.
5. **Research & Legal Gates Preserved:** Keep all `129` Stage 2 JSON datasets unchanged (`0` hash drift), never smooth over missing/unavailable nations (`VL-010`) or missing denominators (`VL-002`, `VL-023`), and keep public deployment explicitly gated on `VL-001` WEF copyright/data-reuse clearance.
