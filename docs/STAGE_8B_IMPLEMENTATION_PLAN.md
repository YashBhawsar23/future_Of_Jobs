# Stage 8B Implementation Plan & Chapter 4 Feasibility Audit — Career Transitions Explorer

> **Stage:** `Stage 8B` — Career Transitions Explorer (`/transitions`)  
> **Governance:** [`GENERAL_AUDIENCE_EDITORIAL_STANDARD.md`](file:///f:/Future%20of%20Work%202032/docs/GENERAL_AUDIENCE_EDITORIAL_STANDARD.md) · [`GENERAL_AUDIENCE_ACCEPTANCE_CHECKLIST.md`](file:///f:/Future%20of%20Work%202032/docs/GENERAL_AUDIENCE_ACCEPTANCE_CHECKLIST.md) · Stage 8B Post-GA-R Mandatory Addendum  
> **Scope Boundary:** Implement `/transitions` only. Do **not** begin Stage 8C (`/workforce`) or modify any of the `129` validated Stage 2 JSON datasets.

---

## 1. Chapter 4 Artifact Inventory & Feasibility Matrix (`pp. 64–78`)

| Artifact ID | Source Pages | Title / Content | Dataset / Count | Extraction & Precision | Feature Feasibility Classification |
|---|---|---|---|---|---|
| `TBL-4.1` | pp. 69, 71, 75 | Closeness tiers (`Very close ≤5`, `Close 6–10`, `Distant >10`), declining role archetypes (`Clear` / `Stretch` / `Limited`), and `2027→2032` convergence rules | `DS-TRANSITIONS.methodologyRules` (`9.2%` median threshold, `119` roles, `29` skills) | `explicitly_published` | **1. Fully supported by validated data** — Interactive methodology cards |
| `FIG-4.1` | p. 65 | Skill bundle shares in growing (`N=120`) vs. declining (`N=28`) jobs | `DS-TRANSITIONS.skillBundles` (`9` bundles, `18` records) | `explicitly_published` | **1. Fully supported by validated data** — Paired comparison bars + table |
| `FIG-4.2` | p. 66 | Skill breadth (important skills count) and depth (`≥4` proficiency level) | `summaryMedians` (`2` medians) + `14` labeled records; **`280` unlabeled dots** | `partially_extracted` (`geometry_estimated` ±0.3 units; `VL-004`) | **2. Supported with disclosed limitations** — Summary medians + labeled extremes only; anonymous point count disclosed explicitly |
| `FIG-4.3` | p. 67 | Current skill importance gaps (growing % − declining %) + `7` cross-cutting skills | `10` labeled skills (`±1.5 pp`) + `7` cross-cutting; **`12` unlabeled dots** | `geometry_estimated` (`VL-004`) | **2. Supported with disclosed limitations** — Diverging gap bars + clickable canonical cross-cutting skill chips |
| `FIG-4.4` | p. 68 | Expected skill expansion in growing vs. declining roles + `8` expected-to-grow-in-both skills | `12` labeled skills (`±2 pp`) + `8` grow-in-both; **`22` unlabeled dots** | `partially_extracted` (`geometry_estimated`; `VL-004`) | **2. Supported with disclosed limitations** — Paired scatter/bars for labeled points + explicit unlabeled disclosure |
| `FIG-4.5` | p. 70 | Origin role net growth vs. average net growth of close destination roles | `27` labeled declining roles (`±1 pp`); **`125` unlabeled points** | `partially_extracted` (`geometry_estimated`; `VL-004`) | **2. Supported with disclosed limitations** — Interactive SVG scatter of `27` labeled roles only; anonymous cloud count disclosed |
| `FIG-4.6` | p. 71 | Destination role outlook shares by origin type × closeness (`Declining` / `Growing <9.2%` / `Growing ≥9.2%`) | `DS-TRANSITIONS.destinationGrowthByCloseness` (`18` records) | `explicitly_published` | **1. Fully supported by validated data** — Stacked 100% horizontal bars |
| `FIG-4.7` | p. 72 | All `27` declining roles × `9` destination buckets (`Very close` / `Close` / `Distant` × outlook) | `DS-TRANSITIONS.decliningRolesPathways` (`27` roles) | `visually_verified` integers | **1. Fully supported by validated data** — Searchable/filterable 27-role pathway matrix & dossier |
| `FIG-4.8` | p. 76 | Future pathway convergence vs. divergence shares (`Converging` / `Stable` / `Diverging` / `No survey data`) | `DS-TRANSITIONS.futurePathwayOutcomes` (`36` records) | `explicitly_published` | **1. Fully supported by validated data** — Flow-pair switched 100% stacked bars |
| `FIG-4.9` | p. 75 | Viable pathways in `2027` vs. `2032` for `24` declining roles (`3` omitted as `null`) | `decliningRolesPathways` (`viable2027`, `viable2032`) | `automatically_validated` integers | **2. Supported with disclosed limitations** — Dumbbell slope chart for `24` roles + explicit `null` note for *Insurance underwriters*, *Title examiners*, and *Handicraft workers* |
| `FIG-4.10` | p. 78 | `25` skills driving pathway narrowing vs. widening (`Declining→Growing` & `Growing→Growing`) | `DS-TRANSITIONS.pathwaySkillGapDrivers` (`25` skills) | `automatically_validated` integers | **1. Fully supported by validated data** — Interactive diverging bar chart with category & flow toggles |
| `BOX-4.1` / `FIG-B4.1` | pp. 73–74 | LinkedIn Pulse Reallocation Radar cross-industry hires (`2025`, `4` economies) | `DS-PARTNERS` (`PARTNER-LINKEDIN`, `14` sectors) | `explicitly_published` (`VL-009` isolated) | **2. Supported with disclosed limitations** — Isolated partner card strictly separated from 55-economy WEF survey |
| `VL-008` Exclusion | pp. 106, 112 | Five AI & energy skills excluded from O*NET modeling | `onetExcludedSkills` (`5` skills) | Verified methodological gap | **1. Fully supported disclosure** — Dedicated notice + canonical `/skills/:id` links |
| Supporting Context | pp. 58, 83 | Employer reskilling/redeployment (`Fig 3.15`: `19/100`; `Fig 5.3`: `50%` transition staff, `59%` restructure) | `DS-TRAINING`, `DS-STRATEGIES` | `explicitly_published` | **1. Fully supported supporting context** — Summary strip linking to `/overview` |
| Individual role-pair lists | — | Named `Origin → Destination` job pairs, salaries, O*NET numeric scores, transition probabilities | Not published in PDF | Unavailable | **4. Unsupported by available evidence** — Explicitly NOT fabricated or implied |
| Transfer-thinking examples | — | Qualitative skills-transfer walkthroughs across `7` diverse occupations anchored to Fig 4.3/4.7/4.10 | Anchored to verified roles/skills | Qualitative educational copy | **3. Educational illustration only** — Prominently labeled non-forecast |

---

## 2. Verified Shorthand → Canonical Occupation Slug Mapping (`GA-001` Compliance)

All `27` declining roles in `DS-TRANSITIONS.decliningRolesPathways` resolve cleanly to verified canonical slugs in `data/validated/part1/occupations.json` (verified by automated test in `stage8bTransitionsAdapter.test.ts`):
- `Material-recording and stock clerks` → `material-recording-and-stock-keeping-clerks`
- `Title examiners and searchers` → `title-examiners-abstractors-and-searchers`
- `Door-to-door sales and street vendors` → `street-and-door-to-door-sales-workers`
- Remaining `24` roles match canonical `occupations.json` names case-insensitively.
- All `34/34` skills referenced across `Fig 4.3`, `Fig 4.4`, `Fig 4.10`, `crossCuttingSkills`, and `onetExcludedSkills` match canonical `skills.json` IDs verbatim.

---

## 3. General Audience & GA-015 Alignment Strategy

- **Neutral Initial State:** Page opens with `All (27)` declining roles (`11` Clear, `10` Stretch, `6` Limited) and no preselected user role, country, degree, or industry assumption. Deep-links (`?role=<slug>`) only preselect when explicitly navigated by the visitor (e.g., from `/jobs/:occupationId`).
- **Diverse Qualitative Walkthroughs (`GA-015`):** `7` balanced roles spanning **Retail** (`Cashiers`), **Logistics/Inventory** (`Material-recording and stock clerks`), **Trades/Manufacturing** (`Sheet and structural metal workers`), **Craft** (`Handicraft workers`), **Sales** (`Shop salespersons`), **Office Admin** (`Administrative assistants`), and **Technology** (`Web developers`) — explicitly badged as educational illustrations, zero fabricated salaries or transition probabilities.
- **Reading Levels:** Synchronized with global `Easy` / `Standard` / `Detailed` header and mobile utility strip (`no` duplicated hero toggle); internal `VL-*` codes hidden in `Easy`/`Standard` primary surfaces and exposed inside `Detailed` / `EvidenceDrawer`.
- **Search Integration:** Marks `RT-TRANSITIONS` live in `SearchModal`, `SiteHeader`, `SiteFooter`, and `DiscoverPage`; updates `intent-career-change` and adds everyday transition questions (`"What are transferable skills?"`, `"Can I move into another type of work?"`, `"Do I need to start from zero when changing jobs?"`, `"How can workers prepare for changing occupations?"`) in `searchVocabulary.ts`.
- **Performance Guardrail:** Route (`TransitionsPage`), adapter (`stage8bTransitionsAdapter`), and feature components remain 100% lazy-loaded so the initial homepage CSS+JS bundle stays near `197.28 kB` gzipped (`<= 220 kB` hard cap).

---

## 4. Planned Modules & Verification

- **Adapter:** `src/lib/data/stage8bTransitionsAdapter.ts`
- **Feature Components:** `src/features/transitions/TransitionsEvidenceSections.tsx` (`Fig 4.1–4.4`, `Fig 4.6`, `Fig 4.5` scatter), `src/features/transitions/TransitionsPathwayExplorer.tsx` (`Fig 4.7` 27-role matrix + `Fig 4.9` 24-role dumbbell + `Fig 4.8`), `src/features/transitions/TransitionsSkillsAndWalkthroughs.tsx` (`Fig 4.10`, `VL-008`, `Box 4.1` LinkedIn, `GA-015` walkthroughs, `Fig 3.15`/`5.3` employer support).
- **Route:** `src/routes/TransitionsPage.tsx` (lazy-loaded at `/transitions`).
- **Tests:** `stage8bTransitionsAdapter.test.ts` (unit), `stage8bRoutes.test.tsx` (component), `stage8b.spec.ts` (E2E + Light/Dark `axe-core` + `320px–1920px` overflow + screenshots in `audit/screenshots/stage8b/`), plus extended `searchEvaluation.test.ts` (`50+` queries).
