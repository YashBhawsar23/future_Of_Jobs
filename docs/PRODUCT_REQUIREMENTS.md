# Product Requirements Document (PRD) — FutureWork 2032

> **Working Name:** FutureWork 2032  
> **Tagline:** *Understand the changing world of work. Discover where you belong in it.*  
> **Source Basis:** World Economic Forum *Future of Jobs Report 2027* (December 2026, `345` pages, `29,265` verified datapoints)  
> **Project Identity:** Independent educational data-journalism & career intelligence platform (explicitly **not** an official WEF website; public deployment gated on `VL-001` permissions).

---

## 1. Strategic Vision & Differentiators

FutureWork 2032 transforms a dense `345`-page institutional PDF into an **interactive digital documentary paired with a transparent research explorer**. It rejects boring administrative dashboard templates (uniform card grids, neon sci-fi tropes, or ungrounded charts) in favor of high-craft visual journalism (*Our World in Data*, *NYT Interactive*, *The Pudding*, *Bloomberg Graphics*).

### Three Complementary Experience Modes
All three modes read from the exact same `129` Zod-validated JSON files (`26,409` unique provenance records + `2,856` heatmap cells):

1. **Mode A — Discover (`/discover`, `/stories`, `/`):** Guided, narrative-first entry for ordinary visitors across all jobs, educational backgrounds, and regions. Interactive scrollytelling, plain analogies, interactive sandboxes (*100 Workers*, *11-Sector Task vs. Job AI Walkthrough*), and key takeaways — zero prior economics, programming, or AI knowledge assumed.
2. **Mode B — Explore (`/overview`, `/trends`, `/jobs`, `/skills`, `/ai`, `/transitions`, `/economies`, `/regions`, `/industries`, `/clusters`, `/workforce`, `/compare`, `/career-navigator`):** Self-directed visual analytics with dynamic filters, sorting, compatible benchmarking, interactive SVG world map + accessible list directory, and optional privacy-first local career guidance with zero owner-specific defaults.
3. **Mode C — Research (`/report`, `/glossary`, `/methodology`, `/sources`, `/about`, `/search`, `/bookmarks`):** Full 345-page structural library hierarchy, data tables, methodology equations (`Annex pp. 107–113`), `100` endnotes, `48+` glossary definitions, uncertainty badges, and the Verification Ledger (`VL-001`–`VL-023`).

---

## 2. Core Functional Capabilities

1. **Persistent Three-Level Explanation System:** Global reading-level control (`Easy [eli5]` / `Standard [simplified, Default]` / `Detailed`), always visible on mobile and desktop headers, with optional block-level override, `localStorage` persistence, and strict factual invariance across levels.
2. **Progressive Data Precision & Source Transparency UX:** Unobtrusive visual cues (`~` prefix for geometry/colour estimates, muted missing patterns for `unavailable`/`not_reported`), hover/tap tooltips with denominators/timeframes, and an expandable Evidence Drawer showing exact PDF page, figure/table ID, extraction method, uncertainty bound, and ledger warnings without cluttering `Easy`/`Standard` prose.
3. **Global Command Search (`Fuse.js` + Verified Alias & Question Registry):** Indexes `158` canonical Part I jobs + `2` Aviation crew roles, `34` skills, `25` macrotrends, `55` economies, `9` regions, `28` industries, `17` clusters, `14+` interactive stories, `10` report divisions/chapters, `48+` glossary definitions, everyday job synonyms (*Farmer*, *Retail worker*, *Nurse*, *Driver*, *Electrician*), and `11` educational question intents mapped strictly to live modules.
4. **General Audience Editorial Neutrality ([`GENERAL_AUDIENCE_EDITORIAL_STANDARD.md`](file:///f:/Future%20of%20Work%202032/docs/GENERAL_AUDIENCE_EDITORIAL_STANDARD.md)):** Prohibits unrequested geographic, academic-degree, graduate, or tech/coding defaults across explorers, scenarios, and presets.
4. **Comparison Compatibility Guardrails (`DS-COMPATIBILITY`):** Enforces compatible units, denominators (`operating in` vs `headquartered in`), and timeframes side-by-side while explaining prohibited pairings (no unweighted economy-to-region averages, no sector headcounts `VL-002`, no WEF+ADP pooling `VL-009`).
5. **Privacy-First Deterministic Career Navigator (`/career-navigator`):** Runs 100% client-side with zero backend PII collection or fabricated numeric compatibility scores; explicitly divides outputs into (1) report-supported findings, (2) deterministic educational guidance, (3) illustrative learning steps, and (4) external research required.

---

## 3. Non-Functional Targets (Post-Implementation Gate Targets, Stage 12)
* **Accessibility:** Design & build to WCAG 2.2 AA (keyboard operable charts, HTML data-table toggles, accessible country list alternative to map, `>= 4.5:1` / `>= 3:1` contrasts, `prefers-reduced-motion`).
* **Performance Targets:** Target LCP `<= 2.5s`, INP `<= 200ms`, CLS `<= 0.1` via route-level code splitting and on-demand loading of individual `economies/*.json`, `regions/*.json`, `industries/*.json`, and `clusters/*.json` files.
* **Responsive Widths:** Clean dedicated adaptations across `320px`, `375px`, `390px`, `768px`, `1024px`, `1280px`, `1440px`, and `1920px`.
* **Security & Privacy:** Static SPA, strict Zod boundary validation, zero secrets, CSP-ready headers, and local-only state storage.
