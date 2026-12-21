# Stage 11 Source Coverage & Reconciliation Matrix

> **PDF Fingerprint Verified:** `cc11124e453ed6ef215d3e1376d0ee8539d908fa96c9243361a1ec2c2ff117d4` (345 pages, ISBN `978-2-940631-52-0`, 6th Edition, Dec 2026).  
> **Canonical Dataset Integrity:** `129/129` JSON files unchanged (`09531f5`).

## 1. Report Inventory Reconciliation
- **Earlier preliminary planning note:** `"68 figures, 12 boxes, 6 tables"`.
- **Canonical `report-structure.json` inventory:** **`10` sections**, **`71` Part I artifacts** (`53` figures + `12` research boxes + `6` tables) + **`109` Part II profiles** (`55` economies, `9` HQ-weighted regions, `28` industries, `17` Table A1 clusters) = **`180` structured report items** across `345` printed pages.
- **Mutually exclusive coverage across `71` Part I artifacts:** `30` Interactive, `16` Partially represented, `25` Summary / reference (`30 + 16 + 25 = 71`).

## 2. Escalated Canonical Discrepancy (Preserved Unchanged)
- **`FIG-3.10` (`p. 49` vs `p. 50`):**
  - `data/validated/part1/skills.json` (`34/34` `hardToHire2027Pct` records) cites `sourceFigure: "Figure 3.10"`, **`sourcePage: 50`**, `sourceSection: "3.4 Hard-to-hire skills"`.
  - `data/validated/part1/report-structure.json` & `data/metadata/figure_extraction_status.json` list `FIG-3.10` at **`pages: [49]`** (`"Skills expected to rise/fall by region (34x9 matrix)"`) and `FIG-3.11` at **`pages: [51]`** (`"Hard-to-hire vs core skills (34 skills)"`).
  - **Disposition:** Canonical Stage 2A JSON files were **not** silently edited. Discrepancy is disclosed inside `reportCatalog.ts` (`FIG-3.10` `limitationNote`) and escalated for separate authorized reconciliation.

## 3. Glossary, Methodology & Provenance Coverage
- **Glossary:** `48` canonical report terms (`glossary.json`) + `8` clearly labelled editorial statistical-literacy guides (`glossaryEditorial.ts`) + `8` core educational concepts (`educational-concepts.json`).
- **Provenance totals (`verification_summary.json`):** Part I `2,679` records (`1,790` published, `842` geometry-estimated, `25` derived, `19` corroborated, `3` unavailable) + `2,856` heatmap cells + `23,730` Part II records (`109` profiles) = **`29,265` combined records** (record counts ≠ unique findings).
- **Verification Ledger:** All **`23` entries (`VL-001`–`VL-023`)** represented in public-safe form; `VL-001` remains OPEN as a release gate.

> **Stage 11-R Update (2026-12-21):** Full arithmetic reconciliation (`53 + 11 + 4 = 68` figures, plus `TBL-4.2`/`TBL-4.3` vs `TBL-2.1`/`TBL-3.1`) and raw PDF text verification of `FIG-3.10` (`p. 50`) / `FIG-3.11` (`p. 51`) are documented in [`STAGE_11R_REPORT_INVENTORY_RECONCILIATION.md`](file:///f:/Future%20of%20Work%202032/docs/STAGE_11R_REPORT_INVENTORY_RECONCILIATION.md) and [`STAGE_11R_SOURCE_REFERENCE_VERIFICATION.md`](file:///f:/Future%20of%20Work%202032/docs/STAGE_11R_SOURCE_REFERENCE_VERIFICATION.md). Canonical `data/validated/` files remain `129/129` unchanged.
