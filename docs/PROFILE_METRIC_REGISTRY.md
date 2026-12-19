# Profile Metric Registry — FutureWork 2032 (Stage 2B)

> **Machine-Readable Dataset:** [`data/validated/part2/metric-registry.json`](file:///f:/Future%20of%20Work%202032/data/validated/part2/metric-registry.json) (`DS-METRIC-REGISTRY`)  
> **Source Authority:** *User Guide* (`pp. 115–117`) & *Annex: Report Methodology* (`pp. 107–113`)

---

## Canonical Profile Metric Groups (`15` Registry Entries)

| Metric ID | Profile Section | Unit & Scale | Benchmark | Extraction Mode | Applicable Profile Types |
|---|---|---|---|---|---|
| `profile_macrotrend_share_pct` | Page 1 — Business Transformation (`25` trends) | `% of employers surveyed` (`0–100`) | Global share diamond (`~`) | `vector_geometry` (`±0.5 pp`) | All 4 types |
| `profile_macrotrend_net_impact_pp` | Page 1 — Business Transformation (`Net dif.`) | `percentage points` (`-100..+100`) | `GLO dif.` integer | `explicit_text` | All 4 types |
| `structural_labour_market_churn_pct` | Page 1 — Jobs Outlook | `% of covered roles` | Global `23%` | `explicit_text` | All 4 types |
| `key_role_growth_components` | Page 1 — Key Roles (`1..6` roles) | `% of role employment` (`cr`, `dp`, `net`) | Global net integer + diamond | `vector_geometry` + `chart_label` | All 4 types |
| `core_skill_disruption_pct` | Page 2 — Skills Outlook | `% of core skills disrupted` | Global `40%` | `explicit_text` | All 4 types |
| `core_skills_today_top5` | Page 2 — Core Skills Today (Top `5` + color category) | `% of employers surveyed` (`0–100`) | Global share diamond | `vector_geometry` | All 4 types |
| `skills_on_the_rise_top5` | Page 2 — Skills on the Rise (Top `5` + color category) | `% of employers surveyed` (`0–100`) | Global share diamond | `vector_geometry` | All 4 types |
| `upskilling_100_workers` | Page 2 — Workforce Upskilling (`4` buckets) | `% of workforce` (`sum ≈ 100`) | Global `36% / 31% / 19% / 14%` | `explicit_text` | All 4 types |
| `workforce_size_outlook_pct` | Page 2 — Workforce Strategy (`Increase`) | `% of employers surveyed` | Global `49%` | `explicit_text` | All 4 types |
| `human_capital_constraints_pct` | Page 2 — Workforce Strategy (`High/Very high`) | `% of employers surveyed` | Global `71%` | `explicit_text` | All 4 types |
| `talent_management_practices_top5` | Page 2 — Talent Availability (Top `5`) | `% of employers surveyed` (`0–100`) | Global share diamond | `vector_geometry` | All 4 types |
| `public_policy_measures_top5` | Page 2 — Public Policies (Top `5`) | `% of employers surveyed` (`0–100`) | Global share diamond | `vector_geometry` | All 4 types |
| `workforce_strategy_priorities_top3` | Page 2 — Workforce Strategies (Top `3`, `3` groups) | `% of employers surveyed` (`0–100`) | Global share diamond | `vector_geometry` | All 4 types |
| `ai_productivity_strategy_priorities_top3` | Page 2 — AI Productivity Strategies (Top `3`, `4` groups) | `% of employers surveyed` (`0–100`) | Global share diamond | `vector_geometry` | All 4 types |
| `ai_workforce_productivity` | Page 2 — Workforce Productivity (`7` buckets) | `% of reported roles` (`weighted`) | Global `~3/4/12/18/23/30/10%` | `vector_geometry` (`±0.3 pp`) | All 4 types |
| `sector_headcount_estimates` | Industry Profiles (referenced in Annex p. 110) | `millions of employees` | Unavailable (`VL-002`) | `unavailable` (`null`) | Explicit absence (`industry`) |

Every registry entry includes multi-level plain-language definitions (`level1Eli5`, `level2Simplified`, `level3Detailed`), common misunderstandings, and methodological limitations directly inside [`metric-registry.json`](file:///f:/Future%20of%20Work%202032/data/validated/part2/metric-registry.json).
