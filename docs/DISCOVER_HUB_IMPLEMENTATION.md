# Discover Hub Implementation (`/discover`) — FutureWork 2032

> **Stage:** Stage 5B Deliverable  
> **Primary Route:** `/discover` ([`DiscoverPage.tsx`](file:///f:/Future%20of%20Work%202032/src/routes/DiscoverPage.tsx))  
> **Adapter & Domain Registry:** [`stage5Adapters.ts`](file:///f:/Future%20of%20Work%202032/src/lib/data/stage5Adapters.ts)

---

## 1. Purpose & Information Design

The Discover Hub converts report navigation from chapter-and-annex indexing into **question-led exploration** tailored for students, career changers, professionals, and first-time readers:

1. **Question-Led Entry (`7.1`):** Plain-language introduction using `AdaptiveProse` (`ELI5` / `Simplified` / `Detailed`) explaining what is live in Stage 5 vs. scheduled in Stages 6–11.
2. **Guided Starting Points (`#guided-tracks`):** Interactive `tablist` offering four directional pathways (`GUIDED_TRACKS` in `stage5Adapters.ts`):
   - *I am a student or recent graduate*
   - *I am exploring a career transition*
   - *I want to understand AI without hype*
   - *I want to inspect my country or sector*
   - Explicitly labeled as **directional navigation prompts** rather than empirical user profiling or career scoring.
3. **11 Exploration Topic Cards (`#topic-explorer`):**
   - Covers every domain mapped in [`DISCOVER_CATEGORIES`](file:///f:/Future%20of%20Work%202032/src/lib/data/stage5Adapters.ts): Global Employment Outlook (`Available Now · Stage 5`), Forces of Change (`Roadmap · Stage 6`), Jobs Explorer (`Roadmap · Stage 6`), Skills Explorer (`Roadmap · Stage 6`), Countries & Regions (`Roadmap · Stage 7A`), Industries & Clusters (`Roadmap · Stage 7B`), AI & Automation Lab (`Roadmap · Stage 8`), Career Transitions & Workforce Strategies (`Roadmap · Stage 8`), Interactive Stories (`Roadmap · Stage 9`), Career Navigator & Comparison Centre (`Roadmap · Stage 10`), and Methodology, Sources & Verification Ledger (`Roadmap · Stage 11`).
   - Supports instant keyword filtering (`SearchInput`), availability toggle (`All (11)` / `Available Now` / `Upcoming (Stages 6–11)`), and accessible reset when empty.
4. **Verified Core Insights (`#core-insights`):**
   - Surfaces real concepts from `educational-concepts.json` (`DS-EDU-CONCEPTS`) with per-card `ELI5 / Simplified / Detailed` overrides, everyday examples, methodology warnings, and clickable `SourceCitation` evidence drawers.
5. **Module Scope Transparency:** Clearly discloses that `/discover` filters the 11 platform domains and verified educational concepts rather than preloading all `158` occupations, `34` skills, and `109` profiles on initial load.
