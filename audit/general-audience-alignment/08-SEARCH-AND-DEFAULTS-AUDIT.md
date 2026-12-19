# 08 — Search Engine, Placeholders, Prompts & Default Selections Audit

> **Audit Scope:** Complete live Playwright & code-level evaluation of [`SearchModal.tsx`](file:///f:/Future%20of%20Work%202032/src/components/navigation/SearchModal.tsx), [`DiscoverPage.tsx`](file:///f:/Future%20of%20Work%202032/src/routes/DiscoverPage.tsx), default tab selections, comparison presets, and featured previews.

---

## 1. Live Chromium Query Test Matrix (`SearchModal` Against Production `dist/`)

Executed against live `vite preview` after allowing all async indexes (`geoExplorerIndex`, `sectorExplorerIndex`, `glossary`, `macrotrends`, `occupations`, `skills`) to settle cleanly:

| Visitor Query | Expected Match | Actual Live Top Results Returned | Classification |
|---|---|---|---|
| `"Teacher"` | Education occupations | `Special education teachers`, `University and higher education teachers`, `Primary school...`, `Vocational education teachers` (`10` hits) | **Pass** |
| `"Nurse"` | Nurses & care cluster | `Nurses`, `Gardeners, horticultural and nursery workers` (`2` hits) | **Pass** (partial `'nursery'` noise) |
| `"Farmer"` | `Agricultural workers` (`#1` job creator `+12.0M`) | **`Entertainers and performers, sports and related workers`** (`1` hit — false fuzzy match on `'per-former'`) | **FAIL (`GA-004`)** |
| `"Retail worker"` | `Cashiers` (`-11.0M`), `Shop salespersons`, `Retail and Wholesale Trade` | `Agricultural workers`, `Postal workers`, `Sheet and structural metal workers` (`3` off-target hits) | **FAIL (`GA-004`)** |
| `"Electrician"` | `Electrical engineers`, `Electrical equipment...`, Power cluster | `Electricity` industry, `Electric power` cluster, `Electrical engineers` (`5` hits; misses direct trades synonyms if unmapped) | **Partial** |
| `"Driver"` | Truck / bus / delivery drivers | `Heavy truck and bus drivers`, `Light truck or delivery services drivers`, `Car, van and motorcycle drivers` (`6` hits) | **Pass** |
| `"Factory worker"` | Assembly/factory roles | `Assembly and factory workers` (`#1`), `Forestry workers`, `Cross-Industry Worker Openness` (`4` hits) | **Pass** |
| `"Accountant"` | Accountants & bookkeeping clerks | `Accountants and auditors`, `Accounting, bookkeeping and payroll clerks` (`5` hits) | **Pass** |
| `"Construction worker"` | Construction laborers & trades | `Construction laborers`, `Construction trades workers` (`4` hits) | **Pass** |
| **`"Software Developer"`** | `Software and applications developers` (`Developer` is in placeholder!) | **`No matching modules or glossary terms found for “Software Developer”.`** | **FAIL (`GA-004`)** |
| `"Will AI take my job?"` | `/ai`, `/jobs`, `/overview` | **`No matching modules or glossary terms found`** | **FAIL (`GA-004`)** |
| `"Which jobs are safest?"` | `/jobs`, `/transitions` | **`No matching modules or glossary terms found`** | **FAIL (`GA-004`)** |
| `"How can I prepare?"` | `/skills`, `/discover`, `/career-navigator` | **`No matching modules or glossary terms found`** | **FAIL (`GA-004`)** |
| `"Best skills to learn"` | `/skills` | **`No matching modules or glossary terms found`** | **FAIL (`GA-004`)** |
| `"India"` | `India` economy profile | `India` (`Southern Asia · 28% churn`), `Interactive Stories`, Glossary terms (`4` hits) | **Pass** |

### Root Causes in [`SearchModal.tsx`](file:///f:/Future%20of%20Work%202032/src/components/navigation/SearchModal.tsx)
1. **No `aliases` / everyday synonyms indexed for `occupations` (`L153-159`), `skills` (`L160-166`), or `macrotrends` (`L146-152`):** Unlike `RT-AI` (`L39-41`), `economies` (`L80`), and `industries` (`L112`), occupations are indexed strictly by formal ISCO/WEF names (`"Agricultural workers"`, `"Cashiers"`, `"Shop salespersons"`).
2. **Whole-string `includes(qLower)` + strict `Fuse` `threshold: 0.3` breaks natural multi-word phrasing:** Searching `"Software Developer"` fails against `"Software and applications developers"` (`threshold: 0.3` + `includes("software developer") == false`), and question phrases fail because neither stop-word stripping nor Q&A aliases exist on static routes (`L32-44`).
3. **Missing async loading indicator (`GA-011`):** Opening Search and typing immediately flashes `"No matching modules..."` (`L284-288`) before the lazy JSON chunks resolve.

---

## 2. Complete Inventory of Hardcoded Defaults, Placeholders & Starters

| File & Line | Hardcoded Default / Starter / Chip / Placeholder | Personalization / Skew Assessment |
|---|---|---|
| [`DiscoverPage.tsx:55,62,127`](file:///f:/Future%20of%20Work%202032/src/routes/DiscoverPage.tsx#L55) | `QUICK_SEARCH_CHIPS = ['AI', 'Jobs', 'Skills', 'India', 'Climate', 'Resilience/Reskilling']`; placeholder `"Try 'AI', 'India', ..."`; default goal `'track-student'` (`"I am a student or recent graduate"`). | Highlights **India** as sole economy & **Student/Graduate** as initial goal (`GA-002`). |
| [`SearchModal.tsx:39-41,246`](file:///f:/Future%20of%20Work%202032/src/components/navigation/SearchModal.tsx#L246) | Placeholder `"Try 'AI', 'Developer', 'Resilience', 'Climate', or 'India'..."`; `RT-AI` alone carries custom keyword aliases. | Highlights **Developer** & **India** (`GA-002`). |
| [`HomeSkillsTrainingAiSection.tsx:14-45`](file:///f:/Future%20of%20Work%202032/src/features/homepage/HomeSkillsTrainingAiSection.tsx#L14-L45) | `ILLUSTRATIVE_AI_ROLES`: `'support'` (**default**), `'developer'`, `'nurse'`. | 2 of 3 roles are tech/office; omits manual/trades/care balance planned cleanly across `SUPPORT/FINANCE/NURSE` (`GA-002`, `GA-003`). |
| [`HomeWorldStoriesFooterSections.tsx:8-26`](file:///f:/Future%20of%20Work%202032/src/features/homepage/HomeWorldStoriesFooterSections.tsx#L8-L26) | `FEATURED_PROFILE_PREVIEWS`: `India` first (`India`, `US`, `Germany`, `IT Services`, `Banking & Capital Markets`). | Omits Africa, LatAm, Healthcare/Manufacturing (`GA-002`, `GA-008`). |
| [`stage5Adapters.ts:181,227,233,273`](file:///f:/Future%20of%20Work%202032/src/lib/data/stage5Adapters.ts#L181) | Tags `['countries', 'india', ...]` and `"India 2032"` story highlight; `'track-student'` default goal copy. | Echoes `ST-10` India bias (`GA-002`, `GA-005`). |
| [`stage8aAiAdapter.ts:909-1225`](file:///f:/Future%20of%20Work%202032/src/lib/data/stage8aAiAdapter.ts#L909) | `ILLUSTRATIVE_AI_SCENARIOS`: `'software-developer'` **default**, `'customer-support'`, `'data-analyst'`, `'administrative-assistant'`, `'healthcare-professional'` (**broken `'nursing-professionals'` link `L1163`**), `'sales-manager'`. | 5 white-collar/office/tech + 1 broken nursing tab; 0 trades/agriculture/manufacturing/logistics (`GA-001`, `GA-002`, `GA-003`). |
| [`AiExplorerPage.tsx:376-381`](file:///f:/Future%20of%20Work%202032/src/routes/AiExplorerPage.tsx#L376-L381) | Bottom sector link goes only to `/industries/information-and-technology-services` (`IT Services` `#3`, behind `Telecommunications` & `Insurance`). | Hardcodes IT sector above #1 Telecoms (`GA-002`). |
| [`IndustryLandscapeScatter.tsx:123-128`](file:///f:/Future%20of%20Work%202032/src/components/charts/IndustryLandscapeScatter.tsx#L123-L128) | Scatter inspector pre-selects `'information-and-technology-services'`. | Arbitrary IT default (`GA-002`). |
| [`IndustryDetailPage.tsx:116-119`](file:///f:/Future%20of%20Work%202032/src/routes/IndustryDetailPage.tsx#L116-L119) / [`ClusterDetailPage.tsx:116-119`](file:///f:/Future%20of%20Work%202032/src/routes/ClusterDetailPage.tsx#L116-L119) | Fallback comparison anchor defaults to IT Services / Communication & Technology. | Hardcoded IT/Tech comparison anchor (`GA-002`). |
| [`WorldChoroplethMap.tsx:521-527`](file:///f:/Future%20of%20Work%202032/src/components/charts/WorldChoroplethMap.tsx#L521-L527) & [`GeoComparisonPanel.tsx:85-96`](file:///f:/Future%20of%20Work%202032/src/components/profiles/GeoComparisonPanel.tsx#L85-L96) | Spotlights: India, US, Germany, Japan, Singapore; Presets: `india,germany,united-states-of-america` & `southern-asia,europe,northern-america`. | Zero Sub-Saharan Africa / LatAm / MENA inclusion (`GA-008`). |
| [`OccupationDetailPage.tsx:134`](file:///f:/Future%20of%20Work%202032/src/routes/OccupationDetailPage.tsx#L134) | `?compare=${occ.id},agricultural-workers` | Produces duplicate self-comparison on `/jobs/agricultural-workers` (`GA-013`). |
