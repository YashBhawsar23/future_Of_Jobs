# Stage 11-R — Source Reference Verification & Canonical Correction Proposal (`S11-004`)

> **PDF Fingerprint Verified:** `cc11124e453ed6ef215d3e1376d0ee8539d908fa96c9243361a1ec2c2ff117d4`  
> **Canonical Dataset Status:** `129/129` files in `data/validated/` preserved **unchanged** (`09531f5`).  
> **Inspection Evidence:** Direct inspection of extracted source PDF text dumps (`data/raw/pages_text/page_045.txt`, `page_049.txt`, `page_050.txt`, `page_051.txt`, `page_052.txt`), `data/validated/part1/skills.json`, `data/validated/part1/report-structure.json`, `data/metadata/figure_extraction_status.json`, and full `src/` codebase search.

---

## 1. Verified Source Mapping vs. Canonical Catalog Error

| Figure | Raw PDF Page & Exact Heading (`data/raw/pages_text/`) | `skills.json` | `report-structure.json` & `figure_extraction_status.json` | Verdict |
|---|---|---|---|---|
| **Figure 3.7** | `page_045.txt:6` — `FIGURE 3.7`: *"Skill evolution 2027-2032, by region"* | Matches (`regional matrices (Figs 3.7, 3.11)`) | Listed as `p. 45`, *"Skills expected to increase vs decrease in importance"* | Description drifted |
| **Figure 3.10** | **`page_050.txt:79` — `FIGURE 3.10`: *"Hard-to-hire skills in 2027"* (34 skills: AI, automation & data app `33%`, AI literacy `33%`, Creative thinking `23%`, …)** | **Correct (`Fig 3.10`, `p. 50`)** | **ERROR: `p. 49`, *"Skills expected to rise/fall by region (34x9 matrix)"*** | **Wrong page & title in `report-structure.json`** |
| **Figure 3.11** | **`page_051.txt:3` — `FIGURE 3.11`: *"Hard-to-hire skills in 2027, by region"* (34 × 9 matrix)** | **Correct (`regional matrices (Figs 3.7, 3.11)`)** | **ERROR: `p. 51`, *"Hard-to-hire vs core skills (34 skills)"*** | **Wrong title in `report-structure.json`** |
| **Figure 3.12** | `page_052.txt:68` — `FIGURE 3.12`: *"Hard-to-hire skills by industry"* | Correct | Correct (`p. 52`) | OK |

### Important Impact Check
- **`skills.json` numerical data is NOT mis-attributed.** The `34/34` `hardToHire2027Pct` values match `page_050.txt` verbatim (e.g. `33%`, `33%`, `23%`, …).
- **Every live feature route & adapter in `src/` ALREADY cites `Figure 3.10 (p. 50)` correctly:**
  - `src/routes/SkillsPage.tsx:274, 388`
  - `src/routes/SkillDetailPage.tsx:254`
  - `src/routes/MethodologyPage.tsx:240, 245`
  - `src/features/ai/AiSectorGeoStrategiesSection.tsx:909`
  - `src/lib/data/stage6SkillsAdapter.ts:71`
  - `src/lib/stage10/metricRegistry.ts:223`
  - `src/lib/stage10/compareAdapter.ts:336`
- Only **`data/validated/part1/report-structure.json`** (and its derived metadata mirror **`data/metadata/figure_extraction_status.json`**) contains the metadata title/page swap, which surfaces in `/report`'s catalog card for `FIG-3.10` & `FIG-3.11`.

---

## 2. Safe Presentation Mitigation Applied in Stage 11-R (Zero JSON Edits)
- Updated `src/lib/stage11/reportCatalog.ts` `FIG-3.10` `limitationNote` to explicitly state:
  > *"Source PDF text (p. 50) and skills.json agree Figure 3.10 is “Hard-to-hire skills in 2027” (34 skills). Canonical report-structure.json erroneously indexes FIG-3.10 at p. 49 with Figure 3.11’s regional title (canonical JSONs unchanged; correction proposed)."*
- Updated `stage1ReconciliationNote` in `src/lib/stage11/reportCatalog.ts` to document the 4 omitted macrotrend charts (`FIG-2.7`–`FIG-2.10`, pp. 31–33).

---

## 3. Formal Canonical Correction Proposal (Awaiting Explicit Project-Owner Approval)

Do **not** apply until separately approved as a versioned data-layer patch (`2027.1.1-part1` or equivalent) with updated manifest SHA-256 checksums:

1. **`data/validated/part1/report-structure.json` (+ `data/metadata/figure_extraction_status.json`):**
   - `FIG-3.10`: change `pages: [49]` → `pages: [50]`, `title` → `"Hard-to-hire skills in 2027 (34 skills)"`.
   - `FIG-3.11`: keep `pages: [51]`, change `title` → `"Hard-to-hire skills in 2027, by region (34x9 matrix)"`.
   - `FIG-3.7`: keep `pages: [45]`, change `title` → `"Skill evolution 2027–2032, by region (34x9 matrix)"`.
   - Add `FIG-2.7` (`p. 31`), `FIG-2.8` (`p. 32`), `FIG-2.9` (`p. 33`), `FIG-2.10` (`p. 33`).
   - Audit and reconcile `TBL-2.1` / `TBL-3.1` vs. actual printed `TBL-4.2` (`p. 71`) / `TBL-4.3` (`p. 75`).
2. **Optional visual confirmation step:** Re-render pages `31, 32, 33, 45, 49, 50, 51, 71, 75` via PyMuPDF once installed in a reproducible Python venv to visually double-check every caption alongside the verified text dumps.
3. **Manifest & Verification Update:** Append `VL-024` to `VERIFICATION_LEDGER.md` recording the metadata-only reconciliation and refresh `dataset_manifest.json` SHA-256 hashes.
