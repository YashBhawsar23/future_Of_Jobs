# Stage 11-R — Report Inventory Reconciliation (`68` Preliminary vs. `53` Indexed Figures)

> **Source PDF SHA-256 Verified:** `cc11124e453ed6ef215d3e1376d0ee8539d908fa96c9243361a1ec2c2ff117d4` (`345` pages, 6th Edition, Dec 2026)  
> **Canonical Dataset Status:** `data/validated/` (`129/129` JSON files) **NOT modified** during Stage 11-R.  
> **PDF Inspection Method:** Verified against Stage 1 `docs/REPORT_CONTENT_INVENTORY.md`, extracted raw PDF text dumps under `data/raw/pages_text/page_*.txt`, and canonical `data/validated/part1/*.json`. Visual PDF re-rendering was **not** run in this Python environment (`fitz`/`pypdf`/`pdfplumber` unavailable).

---

## 1. Exact Arithmetic Reconciliation of Figures (`68` vs. `53`)

Earlier Stage 1 planning (`docs/REPORT_CONTENT_INVENTORY.md`, lines 71–145) listed **68 total figures**, **12 research boxes**, and **6 tables**. Canonical `data/validated/part1/report-structure.json` lists **71 Part I artifacts**: **53 figures**, **12 research boxes**, and **6 tables**.

The **15-figure difference** (`68 − 53 = 15`) is **100% accounted for** as follows:

| Bucket | Count | Exact IDs / Location | Disposition |
|---|---:|---|---|
| Standalone figures indexed in `report-structure.json` | **53** | `FIG-1.1–1.4`, `FIG-2.1–2.6`, `FIG-3.1–3.18`, `FIG-4.1–4.10`, `FIG-5.1–5.15` | Indexed directly as `kind: "figure"` |
| Figures nested inside `BOX-*` entries (NOT dropped) | **11** | `Fig B1.1` (`BOX-1.1`), `Fig B3.1–B3.5` (`BOX-3.2–3.6`), `Fig B4.1` (`BOX-4.1`), `Fig B5.1–B5.4` (`BOX-5.1–5.4`) | Embedded inside their parent `kind: "box"` entries in `report-structure.json` |
| Main Chapter 2 figures present in raw PDF text dumps & Stage 1 inventory, **omitted** as separate rows in `report-structure.json` | **4** | `FIG-2.7` (`page_031.txt:20`), `FIG-2.8` (`page_032.txt:32`), `FIG-2.9` (`page_033.txt:22`), `FIG-2.10` (`page_033.txt:55`) | Escalated canonical catalog omission (data itself is represented in `macrotrends.json`!) |
| **Total reconciled Stage 1 figures** | **68** | `53 + 11 + 4 = 68` | **Exact reconciliation** |

### Raw PDF Text Verification of Omitted `FIG-2.7`–`FIG-2.10`
- **`FIGURE 2.7`** (`page_031.txt`, line 20): *"Expected impact of demographic change and labour-supply trends on jobs, 2027-2032"*
- **`FIGURE 2.8`** (`page_032.txt`, line 32): *"Expected impact of geopolitics and geoeconomics trends on jobs, 2027-2032"*
- **`FIGURE 2.9`** (`page_033.txt`, line 22): *"Expected impact of climate and energy trends on jobs, 2027-2032"*
- **`FIGURE 2.10`** (`page_033.txt`, line 55): *"Expected impact of macroeconomic and market context trends on jobs, 2027-2032"*

---

## 2. Exact Reconciliation of Tables (`6` in both, differing IDs!)

Both `REPORT_CONTENT_INVENTORY.md` and `report-structure.json` list **6 tables**, but **2 IDs differ** — verified directly against `data/raw/pages_text/page_*.txt`:

| Table ID | In Stage 1 Inventory? | In `report-structure.json`? | Raw PDF Text Heading Verification |
|---|---|---|---|
| `TBL-4.1` | Yes | Yes (`p. 69`) | Found: `page_069.txt:34` (`TABLE 4.1`) |
| `TBL-4.2` | **Yes** | **No** | **Found: `page_071.txt:66`** (*Types of declining roles, by the options open to workers, 2027-2032*) |
| `TBL-4.3` | **Yes** | **No** | **Found: `page_075.txt:3`** (*Conceptual framework: Impact of expected skills profile changes on job transition pathways, 2027-2032*) |
| `TBL-5.1` | Yes | Yes (`p. 93`) | Found: `page_093.txt:45` (`TABLE 5.1`) |
| `TBL-5.2` | Yes | Yes (`p. 95`) | Found: `page_095.txt:87` (`TABLE 5.2`) |
| `TBL-A1` | Yes | Yes (`p. 109`) | Referenced `page_108.txt:25` (`Table A1`); printed table on `page_109.txt` |
| `TBL-2.1` | No | Yes (`p. 32`) | **No `TABLE 2.1` heading** in `page_032.txt` (or any `page_*.txt`) |
| `TBL-3.1` | No | Yes (`p. 50`) | **No `TABLE 3.1` heading** in `page_050.txt` (or any `page_*.txt`) |

---

## 3. Summary Counts Presented in the Platform UI
- **Part I indexed items in `/report` (`report-structure.json`):** `71` items (`53` standalone figures, `12` boxes embedding `11` box figures, `6` tables).
- **Part II profiles:** `109` (`55` economies, `9` HQ-weighted regions, `28` industries, `17` Table A1 clusters).
- **Combined structured catalog items:** `71 + 109 = 180`.
- **Stage 1-R UI copy change:** `/report` now accurately describes *"indexed figures, research boxes, tables, and profiles"* and discloses the exact `53 + 11 + 4 = 68` figure reconciliation (`Figures 2.7–2.10`) without altering canonical JSONs.
