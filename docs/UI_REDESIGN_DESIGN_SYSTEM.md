# UI Redesign Design System — Modern Editorial Heritage

**Authoritative source files:** `src/styles/tokens.css`, `src/styles/global.css`, `src/main.tsx`.

## 1. Typography System (Self-Hosted WOFF2)
| Role | Family | Loaded Weights / Styles | Usage |
| :--- | :--- | :--- | :--- |
| Display / Editorial | `Newsreader` | `400`, `400-italic`, `500`, `600`, `700` | Masthead, page `h1`–`h3`, decks, story prose, drop caps, pull quotes |
| UI / Controls / Data | `Inter Variable` | Variable Latin / Latin-ext | Nav, buttons, filters, dense tables, badges, chart labels |
| Metadata / Mono | `IBM Plex Mono` | `400` (Latin) | Source codes, compact mono tags, aligned tabular readouts |

## 2. Colour Tokens & Verified WCAG 2.2 AA Contrast Ratios
Computed mathematically against each theme's `canvas` / `surface` / `recessed` backgrounds.

### Light Theme — Warm Editorial
Surfaces: `--bg-canvas: #f5f1e8`, `--bg-surface: #fffcf5`, `--bg-secondary: #efe9dc`, `--bg-recessed: #ece6d9`.

| Token | Hex | Contrast (`canvas / surface / recessed`) | Notes |
| :--- | :--- | :--- | :--- |
| `--text-primary` | `#252822` | `13.26 / 14.58 / 12.02` | Primary ink |
| `--text-secondary` | `#54534c` | `6.85 / 7.54 / 6.21` | Darkened from `#65645D` for stronger AA margin |
| `--text-muted` | `#5e5c54` | `5.94 / 6.54 / 5.39` | Captions, metadata, missing text |
| `--accent-primary` | `#2e5474` | `7.07 / 7.77 / 6.41` | Refined from `#3D6485`; inverse `#fffcf5` = **`7.77:1`** |
| `--accent-primary-hover` | `#23435e` | `9.15 / 10.07 / 8.29` | Interactive hover |
| `--data-growth` | `#325c47` | `6.76 / 7.43 / 6.12` | Refined from `#47765F` |
| `--data-decline` | `#974931` | `5.62 / 6.19 / 5.10` | Darkened from `#B76548` (which failed AA text at `3.75–4.12:1`) |
| `--data-estimated` / `--accent-secondary` | `#7a5b1f` | `5.57 / 6.13 / 5.05` | Text-safe variant of muted gold |
| `--accent-gold-graphic` | `#c29a4d` | `2.32 / 2.55 / 2.10` | **Graphics/rules only** — never used for body text |

### Dark Theme — Midnight Press
Surfaces: `--bg-canvas: #191c1d`, `--bg-surface: #242829`, `--bg-secondary: #1f2324`, `--bg-recessed: #2c3133`.

| Token | Hex | Contrast (`canvas / surface / recessed`) | Notes |
| :--- | :--- | :--- | :--- |
| `--text-primary` | `#ede6d9` | `13.81 / 12.00 / 10.61` | Warm paper-white ink |
| `--text-secondary` | `#b8b4aa` | `8.28 / 7.19 / 6.36` | Secondary copy |
| `--text-muted` | `#a4a096` | `6.57 / 5.71 / 5.05` | Muted labels / ticks |
| `--accent-primary` | `#89abc8` | `7.12 / 6.18 / 5.47` | Inverse `#191c1d` = **`7.12:1`** |
| `--accent-primary-hover` | `#a3c1da` | `9.14 / 7.94 / 7.02` | Hover state |
| `--data-growth` | `#91b59b` | `7.58 / 6.58 / 5.83` | Positive series |
| `--data-decline` | `#df987f` | `7.29 / 6.33 / 5.60` | Negative / declining series |
| `--data-estimated` / `--accent-secondary` | `#d8b875` | `9.01 / 7.82 / 6.92` | Estimated / caution / gold accents |

## 3. Texture, Rules, Radii & Motion
- **Vintage Parchment & Charcoal Rag-Paper Texture (Zero External Requests):**
  - Centralized in `src/styles/tokens.css` (`--paper-texture-opacity`, `--paper-grain-opacity`, `--paper-texture-size`, `--paper-band-tint`, `--paper-tonal-wash`, `--paper-texture-image`).
  - **Seamless local WebP cotton-fiber tiles:** `public/textures/parchment-light.webp` (**`2,058` B** / `2.01 kB`, `256×256`, Warm Editorial cream/beige tooth + cotton fibers) and `public/textures/parchment-dark.webp` (**`780` B** / `0.76 kB`, `256×256`, Midnight Press charcoal tooth + faint warm-ash fibers).
  - **Layered rendering (`src/styles/global.css`):** `body::before` (`z-index: -2`) renders the repeating WebP tile at `--paper-texture-opacity` (`0.92` Light / `0.90` Dark); `body::after` (`z-index: -1`) renders the non-repeating asymmetric radial cream/beige/ivory (or charcoal/ash) `--paper-tonal-wash`. Separating the two layers eliminates a Chromium Skia multi-layer tile-compositing artifact (`d@1280` reduced `6.94 → 0.87`).
  - **Clean untextured data surfaces:** `AppShell`, `BreadcrumbTrail`, and `<SectionBand surface="canvas">` use transparent backgrounds so parchment flows seamlessly behind page backgrounds, mastheads, hero bands, and stories. Charts (`ChartFrame` / `.editorial-surface-clean`), maps, data tables, forms, search modals, and drawers sit on opaque untextured `--bg-surface` / `--overlay-drawer` plates.
  - **Print Mode:** Both `body::before` and `body::after` are disabled (`display: none !important`), and `.editorial-paper-band` clears background tint/image under `@media print`.
- **Utility Classes (`src/styles/global.css`):** `.font-editorial`, `.font-editorial-body`, `.editorial-kicker`, `.editorial-rule-double`, `.editorial-rule-double-b`, `.editorial-rule-ink`, `.editorial-masthead-rules`, `.editorial-paper-band`, `.editorial-surface-clean`, `.editorial-anchor-num`, `.editorial-drop-cap`, `.editorial-pullquote`, `.editorial-card-lift`, `.editorial-link`, `.font-tabular`, `.missing-hatch` (warm newsprint hatch).
- **Corner Radii:** `--radius-xs: 2px`, `--radius-sm: 3px`, `--radius-md: 4px`, `--radius-lg: 6px`, `--radius-pill: 9999px`.
- **Motion:** Existing subtle easing (`cubic-bezier(0.22, 1, 0.36, 1)`) and durations (`110ms`–`560ms`), collapsed to `0ms` under `prefers-reduced-motion: reduce`.
- **World Map Palette (`WorldChoroplethMap.tsx`):** Updated both Light and Dark ramps to match Warm Editorial (`#E4ECF2..#23435E`, `#F5ECD7..#6D4F16`, `#E3ECE6..#244A37`, uncovered `#EAE3D5`) and Midnight Press (`#202426` uncovered).
