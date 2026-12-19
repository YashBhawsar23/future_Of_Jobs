# Source-Reference & Citation UX — FutureWork 2032

> **Stage:** Stage 3C Deliverable  
> **Goal:** Allow any reader—from student to econometrician—to trace any headline number or chart point back to its exact PDF page, figure/table, denominator, extraction method, and verification caveat in <=2 clicks without cluttering editorial reading.

---

## 1. Three-Tier Attribution Hierarchy

| Tier | Where Shown | What User Sees | Click Action |
|---|---|---|---|
| **Tier 1: Inline Micro-Attribution** | `ChartFrame` footer & inline stat superscripts | Compact muted metadata line: `WEF Future of Jobs 2027 · Fig 2.2, pp. 24–25 · ~ Geometry-estimated (±0.2 pp)` | Opens `EvidenceDrawer` directly in-page |
| **Tier 2: `EvidenceDrawer` (On-Demand Sheet)** | Slide-over / expandable drawer inside every visualization & profile section | Full `ProvenanceRecord` breakdown: `recordId`, exact `unit`, `timePeriod`, `population / denominator`, `extractionMethod`, `precision`, `estimatedUncertainty`, `verificationStatus` (`automatically_validated` vs `visually_verified`), linked `VL-*` caveats, plus **"Copy Citation"** button | Links directly to `/sources#VL-*`, `/methodology#annex-*`, or `/report#<section>` |
| **Tier 3: Dedicated Verification Hub (`/sources`, `/methodology`)** | Footer & Evidence deep-links | Complete `VL-001`–`VL-021` ledger segmented into `Source Authenticity`, `Licensing`, `Extraction Accuracy`, and `Methodological Limitations`, SHA-256 PDF fingerprint (`cc11124e...`), and coverage stats (`29,265` datapoints) | Filter, inspect audit files, export citation metadata |

---

## 2. Explicit Denominator & Copyright Guardrails

1. **Denominator First Rule:** Whenever a percentage renders (`60%`, `79%`, `82%`, `28%`), tooltips and `EvidenceDrawer` explicitly surface *"Percent of what?"* (e.g., `"1.48B covered formal roles"` vs `"55 economies: firms operating locally >=100 staff"` vs `"9 regions: firms headquartered in region"`).
2. **External Partner Isolation (`VL-009`):** `Box 1.1` (NVIDIA), `Box 3.3` (Coursera), `Box 3.4` (Workhuman), `Box 3.5` (BetterUp), `Box 3.6` (Indeed), `Box 4.1` (LinkedIn), `Box 5.2–5.3` (ADP), and `Box 5.4` (Handshake) render with distinct `PartnerIsolationBanner` styling citing original publisher, geography, and date—preventing accidental misattribution to WEF survey respondents.
3. **Copyright & Public Release Guardrail (`VL-001`):** No verbatim long prose blocks (*Notable trends*, Preface, Executive Summary paragraphs) are lifted; narrative summaries synthesize public statistical findings in original educational English while linking citations cleanly back to `Copyright © 2027 World Economic Forum`.
