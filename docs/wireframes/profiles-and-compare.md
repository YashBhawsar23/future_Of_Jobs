# Wireframes: Economies, Profiles & Comparison Centre (`07`–`10`)

---

## 07. Economy Explorer (`/economies`)
```text
DESKTOP (1280px)
+-----------------------------------------------------------------------+
| H1: Economy Explorer (55 Covered Economies)                           |
| [Toggle: Interactive World Map | Accessible 55-Economy Directory]     |
| [Metric: Churn | AI Adoption | AI Literacy | Upskilling] [Region v]   |
+-----------------------------------------------------------------------+
| SVG Natural Earth Choropleth Map                                      |
|  - Covered (55): 5-step blue ramp                                     |
|  - Uncovered (~140+): Diagonal hatch slate ("Not in WEF 2027, VL-010")|
|  - Hover Card: India | Churn 28% | AI 82% | Click -> Open Profile     |
+-----------------------------------------------------------------------+
| [Uncovered Country Checker]: "Looking for Norway or Sri Lanka?" ->    |
|  Explains >=20 threshold + links to parent Region Profile!            |
+-----------------------------------------------------------------------+

MOBILE (375px): Defaults to Searchable 55-Economy List + Quick Metric
Selector; "Show Map" tab renders pan/pinch SVG cleanly below header.
```

## 08. Economy Profile (`/economies/:economyId` — e.g., India `pp. 153–154`)
```text
DESKTOP (1280px)
+-----------------------------------------------------------------------+
| Home > Economies > India        [Compare India] [Save] [PDF pp.153-4] |
| H1: India     [Region: Southern Asia ->]  [Status: Visually Verified] |
| Denominator Pill: "Surveyed firms operating in India (>=100 staff)"   |
+-----------------------------------------------------------------------+
| Synthesized Highlights (Original plain summary of verified figures)   |
+-----------------------------------------------------------------------+
| [Toggle: Show Global Benchmark Diamond ◆]                             |
| LEFT COLUMN (50%)               | RIGHT COLUMN (50%)                  |
| 1. Top Macrotrends vs ◆ (25)    | 3. Core Skills Today (Top 5 + Note) |
| 2. Key Roles Barbell (6 roles)  | 4. Rising Skills (Top 5 + Note)     |
| 5. 100-Worker Upskilling Grid   | 6. Talent Mgmt & Public Policy (T5) |
|                                 | 7. AI Productivity (7-Bucket vs ◆)  |
+-----------------------------------------------------------------------+
| [EvidenceDrawer Footer: Calibration ±0.5pp | Prosed Checked 100%]     |
+-----------------------------------------------------------------------+
```

## 09. Industry Profile (`/industries/:industryId`)
```text
DESKTOP (1280px)
+-----------------------------------------------------------------------+
| Home > Industries > Aviation    [Parent Cluster: Travel & Supply (A1)]|
| [! Notice (VL-002): Sector employee headcounts unavailable in PDF]     |
| [! Note (VL-018): Aviation includes 2 sector-specific crew roles]     |
+-----------------------------------------------------------------------+
| Same calibrated 2-column Dossier Modules (Macrotrends, Key Roles,     |
| Top-5 Skills, 100-Worker Grid, Strategies, AI Productivity) + Link -> |
| [View Sector in Part I 34x28 Skill Heatmap (~ ±1-2 pp)]               |
+-----------------------------------------------------------------------+
```

## 10. Comparison Centre (`/compare`)
```text
DESKTOP (1280px)
+-----------------------------------------------------------------------+
| H1: Comparison Centre      [Mode: Economies | Regions | Ind | Jobs..] |
| [Slot 1: Choose] [Slot 2: Choose] [+ Add Entity (max 4)]              |
| [x] Overlay Global ◆   [Mode: Values vs Delta-from-Global]            |
| [Presets: Nigeria/Brazil/Germany | Care/Retail/Mfg | Egypt/India/SG]  |
+-----------------------------------------------------------------------+
| [CompatibilityGuardBanner if mismatched or Top-5 non-overlapping]     |
+-----------------------------------------------------------------------+
| METRIC BAND 1: Expected Labour Market Churn (%)                       |
|  Nigeria [=================== 38%]                                    |
|  Brazil  [=========== 22%]                                            |
|  Germany [=========== 22%]   (Global ◆ 23%)                           |
+-----------------------------------------------------------------------+
| METRIC BAND 2: 100-Worker Upskilling Outlook (Aligned 100% Bars)      |
| METRIC BAND 3: Macrotrend Citations | METRIC BAND 4: Top-5 Skill Union|
|  (Non-overlapping skills explicitly show "Outside Top 5 — Unreported")|
+-----------------------------------------------------------------------+

MOBILE (375px): Selector chips wrap cleanly; each Metric Band stacks 1-to-3
tightly labeled horizontal bars with shared X-scale + Data Table toggle.
```
