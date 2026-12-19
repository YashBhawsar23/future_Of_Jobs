# 04 — Audience Representation Audit

> **Audit Scope:** Representation across occupation families, education tiers, economies/regions, sectors, and driving macrotrends across both validated WEF datasets (`data/validated/`) and curated UI surfaces (`src/`).

---

## 1. Workforce Spectrum Coverage in Validated Data vs. Curated UI

In `data/validated/part1/occupations.json` (`158` canonical occupations):
* **Top 5 Net Job Creators by Volume (Millions):**
  1. `Agricultural workers` (`+12.0M`, `Farming, Fishing, and Forestry`)
  2. `Construction trades workers` (`+9.69M`, `Construction and Extraction`)
  3. `Nurses` (`+8.4M`)
  4. `Gardeners, horticultural and nursery workers` (`+8.0M`)
  5. `Food and beverage serving workers` (`+6.7M`, `Hospitality and Food Related`)
* **Top 5 Net Job Displacements by Volume (Millions):** `Cashiers` (`-11.0M`), `Material-recording and stock-keeping clerks` (`-5.2M`), `Administrative assistants` (`-5.1M`), `Customer service workers` (`-2.6M`), `Accounting, bookkeeping and payroll clerks` (`-2.0M`).
* **Top 5 Fastest-Growing by % (`Fig 2.1/2.2`):** `Security management specialists` (`+43.96%`), `Process automation specialists` (`+43.08%`), `AI and machine learning specialists` (`+37.79%`), `Internet of things specialists` (`+35.28%`), `Data warehousing specialists` (`+35.07%`).
* **Job Family Mapping Density:** `33` occupations map to `15` named `Fig 5.12` families (`Office and Administrative: 3`, `Sales: 3`, `Manufacturing and Production: 3`, `Computer and Mathematical: 3`, `Management: 3`, `Business and Financial Operations: 3`, `Architecture and Engineering: 3`, `Construction and Extraction: 2`, `Education and Training: 2`, `Transportation and Logistics: 2`, `Legal: 2`, `Farming, Fishing, and Forestry: 1`, `Hospitality and Food Related: 1`, `Arts, Design, Entertainment, Sports and Media: 1`, `Community, Social Service and Protective Services: 1`), while `125` occupations carry `Unknown` (`null`) `jobFamily` due to the WEF `VL-004` scatter omission.

### Representation Gap Analysis

| Workforce Segment | Validated Explorers (`/jobs`, `/economies`, `/industries`) | Curated Examples, Scenarios & Presets | Verdict |
|---|---|---|---|
| **Software, Data & Tech Professionals** | Full coverage (`Software and applications developers`, `#3` AI sector `70.7%`). | Represented in Homepage (`developer`), `/ai` (#1 default `software-developer`, plus `data-analyst`), Search placeholder (`'Developer'`), `ST-07`, scatter default, IT comparison fallbacks, and Overview graduate card. | **Over-represented in curation (`GA-002`)** |
| **Office, Admin & Customer Support** | Full coverage (`Customer service workers`, `Administrative assistants`). | Represented on Homepage default (`support`) and `/ai` (`customer-support`, `administrative-assistant`, `sales-manager`). | **Well-represented** |
| **Healthcare & Care Workers** | Full coverage (`Nurses` `+8.4M`, `Care services` cluster). | `Nurse` on Homepage; `/ai` includes `healthcare-professional` **whose link points to broken `/jobs/nursing-professionals` (`GA-001`)**. | **Broken in AI Explorer (`GA-001`)** |
| **Trades, Construction & Skilled Manual** | Top-2 net absolute creator (`Construction trades workers` `+9.69M`). | **0** Homepage or `/ai` interactive scenarios; `'electrician'` yields 0 matching occupation records (`GA-003`, `GA-004`). | **Under-represented (`GA-003`)** |
| **Manufacturing, Factory & Assembly** | Covered (`Assembly and factory workers`, `Manufacturing` cluster). | **0** interactive scenario tabs across Homepage and `/ai`. | **Under-represented (`GA-003`)** |
| **Logistics, Transport & Delivery Drivers** | Covered (`Heavy truck and bus drivers`, `Light truck or delivery services drivers`). | **0** interactive scenario tabs; `'Driver'` appears only when typed explicitly in Search. | **Under-represented (`GA-003`)** |
| **Agriculture & Food Systems** | **#1** net absolute job creator (`+12.0M`). | **0** scenarios; typing `'Farmer'` in global search returns `Entertainers and performers...` (`GA-004`). | **Severely under-discoverable (`GA-003`, `GA-004`)** |
| **Retail & Frontline Hospitality** | Largest net displacement (`Cashiers` `-11.0M`), #5 growth (`Food & beverage` `+6.7M`). | **0** scenarios; typing `'Retail worker'` misses `Cashiers`, `Shop salespersons`, and `Retail and Wholesale Trade` (`GA-004`). | **Under-discoverable (`GA-003`, `GA-004`)** |
| **Teachers & Educators** | 5 canonical teacher categories (`Special education` `#22`, `University` `#61`, `Primary` `#71`, `Vocational` `#83`, `Secondary`). | Mentioned in Overview educator card; **0** interactive scenarios across Homepage and `/ai`. | **Moderately under-represented** |

---

## 2. Regional & Economic Representation Audit

* **Default Sort Integrity (`EconomiesPage`, `RegionsPage`, `IndustriesPage`):** Sorting is strictly metric-driven—for example, default `labourChurnPct` places `Niger` (`38%`), `Nigeria` (`38%`), `Singapore` (`33%`), `Bahrain` (`32%`), and `India`/`Kenya` (`28%`) at the top cleanly.
* **Preset & Spotlight Exclusion (`GA-008`):** Manual spotlights (`WorldChoroplethMap.tsx:521-527`: India, United States, Germany, Japan, Singapore), comparison presets (`GeoComparisonPanel.tsx:85-96`: `india,germany,united-states-of-america` and `southern-asia,europe,northern-america`), and Homepage featured pills (`HomeWorldStoriesFooterSections.tsx:8-26`) **exclude Sub-Saharan Africa, Latin America & the Caribbean, and the Middle East & North Africa**—even though Sub-Saharan Africa (`Niger`, `Nigeria`) exhibits the highest headline churn in the dataset.
* **Informal-Economy Caution Disclosure (`EconomiesPage`, `HomeWorldStoriesFooterSections`):** Accurately and transparently discloses that WEF economy profiles reflect surveyed formal firms (`>=100` staff locally, `>=20` responses), protecting against mistaking formal employer surveys for informal agricultural/street economies—though internal `VL-010` codes need relocation out of plain-language hero cards (`GA-007`).

---

## 3. Non-AI Macrotrend Representation Balance

* Checked `/trends` and Homepage macrotrend integration: All **5 families** (`Technological transformation` `89%`, `Geopolitical/Geoeconomic shifts`, `Demographic shifts`, `Macroeconomic conditions`, `Climate & green transition`) retain proportional visibility via the interactive 5-family explorer tabs, `DiscoverPage` chips (`Climate`, `Reskilling`, `Jobs`, `Skills`, `AI`), and 12 planned `stories.json` themes. Unlike occupational scenarios, **macrotrend diversity is genuinely balanced**.
