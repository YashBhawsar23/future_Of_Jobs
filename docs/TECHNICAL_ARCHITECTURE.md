# Technical Architecture — FutureWork 2032

> **Stage:** Stage 3D Deliverable  
> **Goal:** Specify a maintainable, fast, static-first React + TypeScript architecture powered directly by the `129` Zod-validated Stage 2 JSON datasets—with zero runtime backend complexity and explicit architectural tradeoff rationale.

---

## 1. Selected Production Stack (`Stages 4–13`)

| Layer | Technology Choice | Key Rationale |
|---|---|---|
| **Core UI & Build** | React 19 + TypeScript (strict) + Vite 6 | Fast HMR, optimal tree-shaking, zero runtime server maintenance, strict compile-time safety against missing/null fields |
| **Styling** | Tailwind CSS v4 (`@theme` semantic CSS vars) | Direct mapping to `data/design/tokens.json`; light/dark themes swap cleanly via `[data-theme]` without runtime CSS-in-JS cost |
| **Routing** | React Router (`createBrowserRouter` + `React.lazy`) | Native route-level code splitting, query-string filter persistence, legacy redirect mapping |
| **Visualizations** | **Hybrid: Apache ECharts (Canvas/SVG) + D3.js (scales/geo/custom SVG)** | Best balance of dense heatmap performance (`34×28` ECharts) and bespoke editorial storytelling geometry (`Waffle100Grid`, `OccupationBarbell`, `WorldChoroplethMap`) |
| **Motion** | `Motion` (`MotionConfig reducedMotion="user"`) | Declarative `transform`/`opacity` animations with automatic OS `prefers-reduced-motion` honoring |
| **Client State & Search** | Zustand (`persist`) + URL `useSearchParams` + `Fuse.js` | Minimal boilerplate, crisp tab sync, lightweight offline-ready fuzzy search |
| **Validation** | Existing `Zod` schemas (`data/schemas/*.ts`) | Single source of truth reused across build checks and async boundary validation |
| **Testing (Stages 4–12)** | Vitest + React Testing Library + Playwright + `axe-core` | Unit math tests, component accessibility gates, multi-viewport visual E2E checks |

---

## 2. Explicit Architectural Tradeoff Evaluations

1. **Visualization Engine — Hybrid `ECharts + D3.js` vs. Pure `D3` vs. `Recharts`:**
   * *Pure D3* requires writing repetitive boilerplate for resize observers, dynamic legends, tooltips, and canvas heatmaps (`34×28 = 952` interactive cells × 3 views).
   * *Recharts* struggles smoothly at `158` barbell rows and `952`-cell zoomable heatmaps and brings heavier DOM overhead.
   * **Decision:** Use **Apache ECharts** (tree-shaken modular imports) for scatter quadrants, dense heatmaps, grouped bars, and synced small multiples, paired with small lightweight **D3-geo / D3-scale** + React SVG primitives for bespoke editorial visuals (`Waffle100Grid`, `HeadlineWaterfall`, `WorldChoroplethMap`) where DOM focus/keyboard control shines.
2. **Geographic Map — `Static Natural Earth SVG (D3-geo)` vs. `MapLibre GL JS` / `Leaflet`:**
   * Tile-based engines (`MapLibre GL`, `Leaflet`) load megabytes of WebGL shaders, vector tiles, and third-party tile servers—overkill for `55` country polygons and risky for privacy/network reliability.
   * **Decision:** Render a curated **Natural Earth 110m static TopoJSON → SVG** (`~45 KB` gzipped) with keyboard-focusable country paths, diagonal hatch fills for uncovered nations (`VL-010`), and a synced `55`-Economy Directory Table.
3. **Educational Content Storage — `Structured JSON + Safe Rich Inline Components` vs. `MDX`:**
   * Compiling `30+` MDX bundles introduces custom remark/rehype pipeline complexity when content must dynamically swap **3 reading levels (`ELI5 / Simplified / Detailed`)** inside every block alongside typed `supportingRecordIds` and `GlossaryTerm` links.
   * **Decision:** Author stories and educational modules as **strictly typed, Zod-validated JSON scripts** (matching `educational-concepts.json` and `stories.json`) that compose declarative React chart/prose primitives—preventing unvalidated markdown regressions.
4. **Rendering Topology — `Static Vite SPA (+ optional build-time route HTML shell)` vs. `Full SSR Server (Next.js / Remix)`:**
   * All `29,265` datapoints are static verified artifacts updated only when a WEF report edition changes; no user database, authentication, or private API exists.
   * **Decision:** Deploy as a **100% static CDN-ready SPA** with optional Vite build-time pre-rendering of canonical `<head>` meta shells per core route for social/SEO crawlers—zero server attack surface, instant global CDN caching, and trivial portability.
