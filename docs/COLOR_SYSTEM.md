# Color System — FutureWork 2032

> **Stage:** Stage 3B Deliverable  
> **Machine-Readable Tokens:** [`data/design/tokens.json`](file:///f:/Future%20of%20Work%202032/data/design/tokens.json)  
> **Principle:** Dual-crafted editorial palettes audited mathematically for WCAG 2.2 AA compliance (`>= 4.5:1` normal text, `>= 3.0:1` UI borders & data shapes) with redundant shape/icon encodings so color never acts as the sole carrier of meaning.

---

## 1. Light & Dark Theme Evaluation & WCAG Adjustments

We evaluated every proposed starter color mathematically against Canvas, Primary Surface, and Recessed Surface backgrounds:

### Light Theme — *Editorial Intelligence*
* **Surfaces:** Canvas `#F7F8FA`, Primary `#FFFFFF`, Secondary `#F1F4F8`, Recessed `#EEF1F6`.
* **Core Text:** Primary `#142033` (`15.39:1` on Canvas, `16.35:1` on White), Secondary `#526174` (`5.95:1` / `6.32:1`), Muted adjusted to `#5B697D` (`5.25:1` on Canvas, `4.93:1` on Recessed).
* **Critical WCAG Adjustments vs. Initial Proposal:**
  1. Proposed **Caution `#B7791F`** measured only `3.43:1` on Canvas and `3.64:1` on White, failing `4.5:1` for small warning/estimate text. Adjusted text/icon Caution & Estimated token to **`#925B0A`** (`5.31:1` on Canvas, `5.64:1` on White, `4.98:1` on Recessed), keeping `#B7791F` only for thick non-text graphic borders (`>= 3.0:1`).
  2. Proposed **Growth `#087F5B`** (`4.42:1` on Recessed) and **Decline `#C24145`** (`4.48:1` on Recessed) dipped slightly below `4.5:1` on `#EEF1F6`. Tightened to **`#076E4E`** (`5.54:1`–`6.27:1`) and **`#B6353A`** (`5.21:1`–`5.90:1`).
  3. Primary Accent `#2458D3` (`5.79:1`–`6.16:1`) passes comfortably across all surfaces; paired with Secondary Accent `#5B3FD1` (`6.03:1`–`6.83:1`) for non-directional highlights (e.g., AI tasks, benchmarks).

### Dark Theme — *Midnight Intelligence*
* **Surfaces:** Canvas `#0C1220`, Primary `#172132`, Secondary `#121A2B`, Recessed `#1F2C42`. (Crafted independently for low-glare reading rather than CSS inversion.)
* **Audited Contrasts (All Pass `>= 4.5:1` Across All Three Surfaces):**
  * Primary text `#EDF2FA`: `16.64:1` / `14.37:1` / `12.48:1`
  * Secondary text `#A0AEC0`: `8.29:1` / `7.16:1` / `6.22:1`
  * Primary Accent `#8BAAFF`: `8.27:1` / `7.15:1` / `6.21:1`
  * Growth `#45D6A0`: `10.13:1` / `8.75:1` / `7.60:1`
  * Decline `#F08080`: `7.22:1` / `6.23:1` / `5.41:1`
  * Caution / Estimated `#F0BE65`: `10.92:1` / `9.43:1` / `8.19:1`

---

## 2. Semantic & Data Visualization Scales

| Semantic Role | Light Hex | Dark Hex | Redundant Non-Color Cue |
|---|---|---|---|
| **Growth / Positive Net** | `#076E4E` | `#45D6A0` | Up arrow `▲` / `+` numeric sign |
| **Decline / Negative Net** | `#B6353A` | `#F08080` | Down arrow `▼` / `−` numeric sign |
| **Neutral / Stable** | `#4E5D73` | `#A0AEC0` | Horizontal dash `—` / solid rule |
| **Estimated (`geometry` / `colour`)** | `#925B0A` | `#F0BE65` | Leading tilde `~` + dotted underline / badge |
| **Missing / Unavailable (`VL-010`, `VL-015`)** | `#5B697D` | `#94A3B8` | Diagonal 45° SVG hatch + explicit `"Unavailable"` label |
| **Global Benchmark Marker** | `#142033` | `#EDF2FA` | Hollow/filled diamond `◆` silhouette |

### Visualization Palettes
1. **Categorical (max 6 series):** Cobalt Blue, Emerald Teal, Crimson Rose, Indigo Violet, Amber Ochre, Deep Cyan — selected to maintain luminance steps across deuteranopia and protanopia simulations.
2. **Heatmap Sequential Scale (`Figs 3.4, 3.8, 3.12`):** 5-stop perceptual blue ramp (`#F1F4F8` → `#1C47B2` light; `#172132` → `#9BB8FF` dark) paired with numeric hover labels (`~XX% ±1–2 pp`).
3. **Diverging Scale (`pp` / Net Impact):** Crimson → Soft Rose → Neutral Slate → Soft Mint → Emerald.
4. **Choropleth Map (`/economies`):** 5-step covered blue ramp vs muted hatched unavailable slate (`#E4E8EF` / `#182132`) so uncovered jurisdictions visually recede rather than reading like `0%`.
