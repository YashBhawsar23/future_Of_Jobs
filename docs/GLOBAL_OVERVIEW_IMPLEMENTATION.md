# Global Employment Overview Implementation (`/overview`) — FutureWork 2032

> **Stage:** Stage 5C Deliverable  
> **Primary Route:** `/overview` ([`OverviewPage.tsx`](file:///f:/Future%20of%20Work%202032/src/routes/OverviewPage.tsx))  
> **Scenario Engine & Selectors:** [`stage5Adapters.ts`](file:///f:/Future%20of%20Work%202032/src/lib/data/stage5Adapters.ts)

---

## 1. Core Analytical Narrative

`/overview` delivers a complete deep dive into Chapter 2's global employment expectations (`2027–2032`) alongside third-party macroeconomic benchmarks, keeping employer expectations strictly separated from deterministic forecasts and observed labour-force data:

1. **Executive Equilibrium & Macro Context:**
   - Displays **+217M** jobs created (`15%`), **−128M** jobs displaced (`9%`), derived **+89M** net change (`+6%`), and **23%** structural churn (`345M` gross role creation + displacement across the `1.48B` formal employee baseline, `Fig 2.4`, p. 27) with a prominent `VL-006` formal-employer scope notice.
   - Displays a dedicated strip of external third-party benchmarks (`macroContextIndicators` from `global-employment.json`): IMF 2027 GDP growth (`3.4%`), IMF headline inflation (`4.1%`), ILO global unemployment (`4.8%`), ILO global jobs gap (`over 400 million`), ILO youth NEET share (`20.2%`), and IEA global energy employment (`76 million`), keeping external baselines distinct from WEF employer survey responses.
2. **Gross Churn vs. Net Change Bridge (`#churn-bridge`):**
   - Compares net employment gain (`+89M`) against total role moves (`345M`) and baseline roles remaining intact (`1,352M` derived from `1,480M − 128M`) via interactive `HeadlineWaterfallSvg` + `ChartDataTable`.
3. **Interactive Mathematical Employment Sandbox (`#simulator`):**
   - Purely arithmetic scenario sliders (*Illustrative Jobs Created*, `0–350M`; *Illustrative Jobs Displaced*, `0–250M`) powered by [`computeEmploymentScenario`](file:///f:/Future%20of%20Work%202032/src/lib/data/stage5Adapters.ts) with instant **Reset to WEF 2027 Reference (217M / 128M)**.
   - Protected by a persistent amber caution banner: *"This is an illustrative mathematical scenario, not an employment forecast."*
4. **Percentage Rate (`%`) vs. Headcount Volume (`Millions`) Comparison (`#jobs-dynamics`):**
   - Contrasts `Fig 2.2` fastest-growing vs. fastest-declining roles (`%`) against `Fig 2.3 Top-15` largest absolute gains vs. displacements (`Millions`) via `OccupationBarbellList`, paired with an isolated hypothetical **Club A vs. School B** math illustration explaining base-size effects without inventing labour-market statistics.
5. **Practical Group Takeaways & 100-Worker Reskilling (`#training-100`):**
   - Summarizes implications for Students, Working Professionals, Career Changers, Employers, and Education/Training Institutions alongside the interactive `Fig 3.15` `Waffle100Chart` (`36 / 31 / 19 / 14`).
6. **Methodological Scope & Limitations (`#methodology-limits`):**
   - Lists explicit Annex sampling rules (`≥500` employees globally, `>=20` economy/industry threshold, `1.48B` extrapolated benchmark, `~1.53B` unrepresented informal/SME workers under `VL-006`, `±0.5 pp` vector extraction uncertainty under `VL-005`).
