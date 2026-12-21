# UI Redesign Research & Creative Direction

**Selected Direction:** **Modern Editorial Heritage** (vintage newspaper-inspired yet crisp, modern interactive data journalism)  
**Dual Theme Editions:** **Warm Editorial** (Light) & **Midnight Press** (Dark)

## 1. Reference Principles & Honest Methodology Note
Design decisions draw on transferable editorial print and digital data-journalism principles — broadsheet mastheads, hairline/double rules, generous whitespace, high-contrast ink typography, restrained semantic chart inks, and untextured chart reading stock — adapted for an interactive modern web application.

> **Disclosure:** No live HTTP scraping or authenticated browsing of paywalled journalism sites (e.g., NYT, FT, The Economist) was performed or claimed during this redesign. Principles applied reflect established editorial typography and information-design conventions combined with direct inspection of the live local application.

## 2. Core Design Pillars
1. **Paper vs. Reading Stock Separation:** Warm newsprint canvas (`#F5F1E8`) carrying faint static inline SVG paper grain (`~2.8–3.2%`), contrasted with crisp untextured ivory reading/chart plates (`#FFFCF5`) so charts and tables remain razor-sharp.
2. **Typography-First Hierarchy:** Self-hosted `Newsreader` (`400`, `400-italic`, `500`, `600`, `700`) for display headlines, decks, pull quotes, and editorial drop caps; `Inter Variable` for UI chrome, controls, labels, and tables; `IBM Plex Mono` for compact metadata, source IDs, and tabular figures.
3. **Ink, Hairlines & Restraint:** Deep charcoal-olive ink (`#252822`), print-inspired tight corner radii (`2–6 px`), single and double horizontal rules (`3px double`), and minimal elevation shadows — avoiding glossy cards, neon gradients, heavy sepia aging, or skeuomorphic paper rips.
4. **Evening Edition Dark Mode (`Midnight Press`):** Warm charcoal (`#191C1D`) canvas and `#242829` surface with warm paper-white ink (`#EDE6D9`) rather than pure black/blue neon.
5. **Accessible Semantic Data Colour:** Forest Green (`growth`), Terracotta (`decline`), Editorial Blue (`accent / primary`), and Muted Gold (`estimated / caution` text variant darkened for WCAG AA). Every foreground token passes WCAG 2.2 AA across canvas, surface, and recessed layers.
6. **Zero Unnecessary Performance Cost:** Static inline SVG `feTurbulence` grain (zero image downloads, disabled in `@media print`), zero external font CDNs, and no extra animation libraries.
