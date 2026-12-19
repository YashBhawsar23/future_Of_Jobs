# 01 — Executive Summary: Stage 8A-GA General Audience Alignment Audit

> **Audit Scope:** Independent read-only audit of **FutureWork 2032** across implemented Stages `1–8A-R`, all `129` validated datasets, and planned blueprints for `Stages 8B–13`.  
> **Overall Alignment Verdict:** **Strong Architectural & Research Foundation with Localized Authoring Skew — Outcome B Recommended (Complete Small Group A Fixes Before Stage 8B).**

---

## 1. Core Independent Conclusion

FutureWork 2032 **is not structurally built as a personal owner career app or developer portal**. Across its core engine:
* **Prompt Provenance Verified:** Inspection of all `25` non-system user prompt turns (`step_index 0–4405` across `4,411` transcript lines) confirmed zero user bio instructions favoring India, Software Developers, or Customer Support. The sole owner-local artifact in the repo is the Windows input PDF path in `scripts/extraction/config.json:3`.
* **Dataset & Sorting Neutrality Verified:** All `129` validated JSON files (`29,265` combined datapoints; `0` SHA-256 mismatches) and default metric sorts treat global sectors and economies evenly—surfacing `Agricultural workers` (`+12.0M`, `#1` volume growth), `Construction trades workers` (`+9.69M`, `#2`), `Nurses` (`+8.4M`, `#3`), `Cashiers` (`-11.0M` net displacement), `Niger` & `Nigeria` (`38%` `#1` economy churn), and `Telecommunications` (`79.7%` `#1` AI citations).

However, **authoring bias entered unintentionally through curated defaults, scenario examples, search placeholders, storybooks, and future wireframes**, alongside a **confirmed broken link** and **discoverability/mobile usability gaps**:

1. **Broken Healthcare Scenario Link (`GA-001`, High):** Selecting `"Registered Nurse / Healthcare Worker"` on `/ai` (`stage8aAiAdapter.ts:1163`) links to `/jobs/nursing-professionals`, whereas the canonical slug in `occupations.json` is `'nurses'`. Live browser testing confirmed that clicking `Explore this occupation →` displays `"Canonical occupation not found"`.
2. **4-Axis Curated Clustering (`GA-002`, High):** Unsorted starter selections across Discover (`India` chip/placeholder, `'track-student'`), Search (`'Developer'`, `'India'`), Homepage (`support`, `developer`, `India` preview #1), AI Explorer (`software-developer` default tab, `IT Services` CTA), scatter/fallback peers (`IT Services`), and comparison defaults (`India / Germany / USA`) skew disproportionately toward **India**, **Software Developer / IT**, **Customer Support**, and **Students & Graduates**.
3. **Under-Representation & Poor Discoverability of Everyday Frontline Roles (`GA-003`, `GA-004`, High):** Interactive role walkthroughs contain zero agriculture, construction/trades, factory, retail, or delivery examples. Simultaneously, live `SearchModal` testing against `dist/` returned **`Entertainers and performers`** for `"Farmer"`, missed cashiers/retail for `"Retail worker"`, returned **empty** for `"Software Developer"`, and returned **empty** for all four natural visitor questions (`"Will AI take my job?"`, `"Which jobs are safest?"`, `"How can I prepare?"`, `"Best skills to learn"`).
4. **Future Stage Blueprint Skew (`GA-005`, High):** While Stages 8B (`/transitions`), 8C (`/workforce`), and 11–13 specs are unbiased structurally, Stage 9 includes only one country story (`ST-10` *India*) and one occupation story (`ST-07` *Software Development*), and Stage 10 wireframes default Career Navigator to `[India v]` + `[Software Developers v]` and Comparison Centre presets to `India vs Germany vs USA` / `IT vs Finance`.
5. **Readability, Mobile & Interaction Polish (`GA-006`–`GA-014`, Medium/Low):** Global reading-level toggle (`ELI5` / `Simplified` / `Detailed`) is hidden below `768px` (`SiteHeader.tsx:211`), `'ELI5'` is an insider acronym, Simplified economy surfaces retain `(VL-010)` ledger IDs, software scenario bullets retain developer jargon (`"boilerplate API handlers"`, `"regex"`, `"CI gates"`), `Drawer` lacks a full `Tab` focus trap, and `13` pending route patterns remain top-nav/footer `PlaceholderPage` links prior to Stages 8B–11.

---

## 2. Severity Summary (`GA-001`–`GA-016`)

| Severity | Count | Key Finding IDs |
|---|---|---|
| **Critical** | `0` | — |
| **High** | `5` | `GA-001`, `GA-002`, `GA-003`, `GA-004`, `GA-005` |
| **Medium** | `7` | `GA-006`, `GA-007`, `GA-008`, `GA-009`, `GA-010`, `GA-011`, `GA-012` |
| **Low** | `2` | `GA-013`, `GA-014` |
| **Enhancement** | `1` | `GA-015` |
| **Verified Strengths (`No Issue`)** | `1` | `GA-016` |

---

## 3. Baseline Verification & Integrity Results (Post-Audit Read-Only Check)

* **`npm run typecheck` (`tsc --noEmit`):** `0` errors.
* **`npm run lint` (`eslint .`):** `0` errors.
* **`npm test` (`vitest run`):** `14` test files passed, `94/94` tests passed (`78.14s`).
* **`npm run build` (`vite build`):** `3,341` modules (`16.13s`), `189.87 kB` initial homepage gzipped CSS+JS (`index.css + vendor-motion + index.js + vendor-react`), `197` files in `dist/` (`36,520,976` bytes), `0` source leaks.
* **`npx playwright test --workers=1`:** `31 passed, 1 skipped` (`stage4.spec.ts:105` `SHOWCASE_MODE=1` gated showcase test), `0 failures` (`6.6m`).
* **Immutable Dataset Integrity:** `129/129` Stage 2 JSON datasets verified against [`audit/stage7b-dataset-checksums.json`](file:///f:/Future%20of%20Work%202032/audit/stage7b-dataset-checksums.json) (`0` mismatches).
* **Audit Footprint:** Strictly read-only on `src/`, `data/`, existing `docs/` reports, and `package.json`.

---

## 4. Recommended Decision

Proceed via **Outcome B** documented in [`13-ACCEPTANCE-AND-PROGRESSION-GATE.md`](file:///f:/Future%20of%20Work%202032/audit/general-audience-alignment/13-ACCEPTANCE-AND-PROGRESSION-GATE.md): authorize the lightweight **Group A** pre-Stage-8B fixes (`GA-001`, `GA-002`, `GA-003`, `GA-004`, `GA-008`, `GA-013`), proceed cleanly into **Stage 8B (`/transitions`)**, execute **Group B** readability/mobile/accessibility polish cleanly, and apply **Group C** (`GA-005`) storyboard/wireframe balancing before implementing **Stages 9 & 10**.
