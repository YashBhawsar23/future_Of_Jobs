# Typography System — FutureWork 2032

> **Stage:** Stage 3B Deliverable  
> **Machine-Readable Scale:** [`data/design/tokens.json`](file:///f:/Future%20of%20Work%202032/data/design/tokens.json)

---

## 1. Typeface Pairing & Licensing Rationale

| Role | Selected Font | License & Hosting | Weight Budget | Rationale |
|---|---|---|---|---|
| **Editorial Display** | **Newsreader** | SIL Open Font License 1.1 (Self-hosted `.woff2` subset) | `500` Medium, `600` SemiBold | Evokes authoritative print journalism (*NYT*, *Financial Times*) for story openers, chapter titles, and hero questions without heavy decorative serifs. |
| **UI, Controls & Long-Form Body** | **Inter** | SIL Open Font License 1.1 (Variable `.woff2`, `400–600`) | `400` Regular, `500` Medium, `600` SemiBold | Exceptional screen clarity at `12px` chart axis ticks and `14px` dense comparison tables; native `tnum` tabular figures. |
| **Identifiers & Technical Provenance** | **IBM Plex Mono** (loaded lazily or tiny ASCII subset) | SIL Open Font License 1.1 | `400` Regular | Distinguishes `REC-*`, `VL-*`, SHA-256 digests, and ISO codes inside Evidence Drawers and `/sources`. |

### Performance & Font Budget Guardrail
* **Zero Google Fonts runtime dependency leak:** Self-host static/variable `.woff2` subsets (`latin` primary) under `public/fonts/` with `font-display: swap`.
* **Maximum Payload:** Keep preloaded critical font payloads (`Newsreader-SemiBold` + `Inter-Variable`) under `110 KB` combined gzip/brotli so typography never delays First Contentful Paint (`FCP`).

---

## 2. Typographic Hierarchy & Numeric Discipline

* **Tabular Numerals Everywhere (`font-variant-numeric: tabular-nums lining-nums`):** Mandatory on every statistic (`217M`, `128M`, `+89M`, `64/100`), table cell, rank badge, and SVG/Canvas chart tick so multi-row bar charts and comparison tables align vertically.
* **Max Reading Line Length:** All explanatory prose (`Discover`, `Stories`, `Glossary`, `Report Library`) enforces `max-width: 66ch` (`~620–680px` at `16–18px` body size) to preserve reading comfort.
* **No Sub-12px Body or Axis Text:** Minimum readable floor is `12px` (`0.75rem`) for micro-captions and chart axes; primary body defaults to `16px` (`1.6` line-height) and narrative openings use `18px` (`1.65` line-height).
* **Responsive Fluid Scaling (`clamp()`):** Hero (`36px` mobile → `60px` desktop), Section H1 (`28px` → `42px`), and Hero KPI figures (`32px` → `52px`) scale smoothly without abrupt breakpoint jumps.
