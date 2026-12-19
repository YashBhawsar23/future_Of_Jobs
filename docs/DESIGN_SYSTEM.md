# Visual Design System — FutureWork 2032

> **Stage:** Stage 3B Deliverable  
> **Token Source:** [`data/design/tokens.json`](file:///f:/Future%20of%20Work%202032/data/design/tokens.json)  
> **Companion Specs:** [`COLOR_SYSTEM.md`](file:///f:/Future%20of%20Work%202032/docs/COLOR_SYSTEM.md), [`TYPOGRAPHY_SYSTEM.md`](file:///f:/Future%20of%20Work%202032/docs/TYPOGRAPHY_SYSTEM.md), [`LAYOUT_SYSTEM.md`](file:///f:/Future%20of%20Work%202032/docs/LAYOUT_SYSTEM.md), [`COMPONENT_CATALOG.md`](file:///f:/Future%20of%20Work%202032/docs/COMPONENT_CATALOG.md)

---

## 1. Visual Identity & Editorial Character

FutureWork 2032 blends **editorial authority** (*Our World in Data*, *NYT Interactive*, *The Pudding*, *Reuters Graphics*) with **analytical precision** (*Bloomberg Graphics*). Rather than mimicking dark-neon futuristic dashboards or cookie-cutter SaaS admin panels, the interface communicates credibility through clean typography, restrained hairlines, disciplined whitespace, and data-forward visual hierarchy.

### Ten Visual Guardrails (What We Explicitly Reject)
1. Uniform bordered card grids wrapping every paragraph and metric.
2. Neon gradients, glassmorphism blur cards, or sci-fi glowing grids.
3. Stock photography or decorative AI-generated hero images that convey zero empirical data.
4. Misleading 3D bars, exploded pie charts, or distorted non-zero baselines without clear axis break indicators.
5. Truncated/unreadable axis labels forcing horizontal page overflow.
6. Unmarked interpolated/estimated values disguised as exact published decimals.
7. Confusing color-only positive/negative semantics without `+`/`−` signs or icons.
8. Heavy drop-shadows creating artificial elevation clutter.
9. Auto-playing unpausable scrolljacking or sluggish heavy animations.
10. Identical layout templates across stories, profiles, comparisons, and reference tables.

---

## 2. Token Architecture

All styling implements semantic CSS custom properties mapped cleanly between Light (*Editorial Intelligence*) and Dark (*Midnight Intelligence*) themes via `[data-theme="light" | "dark"]` on `<html>`:
* `--bg-canvas`, `--bg-surface`, `--bg-recessed`, `--bg-elevated`
* `--text-primary`, `--text-secondary`, `--text-muted`
* `--accent-primary`, `--accent-secondary`, `--border-subtle`, `--border-strong`, `--focus-ring`
* `--data-growth`, `--data-decline`, `--data-neutral`, `--data-estimated`, `--data-missing`

Tailwind CSS v4 (`@theme`) consumes these exact CSS custom properties so utility classes automatically obey Light/Dark switching without duplicate theme overrides.

---

## 3. Chart & Editorial Composition Rules

* **Every Chart Answers a Headline Question:** Above every chart sits a concise `h3` question (*"Do percentage growth leaders create the most total jobs?"*), followed by a 1-sentence plain-language takeaway before the axis even renders.
* **Precision & Source Footer:** Every `ChartFrame` ends with a calm `12px` single-line footer containing: `[Unit & Horizon] · [Precision Chip] · [Source Page Link] · [View Data Table]`.
* **Progressive Disclosure:** Technical method equations, `recordId` codes, and `VL-*` verification ledger links stay neatly tucked inside an on-demand `EvidenceDrawer`—transparent in 1 click, invisible when casual visitors are reading.
* **Stage 6E Control & Precision Sync:** Active `SegmentedControl` buttons retain an explicit `--border-strong` border + accent label for white-surface clarity; global reading-level updates synchronously clear stale per-block local overrides; Figure 2.3 and Figure 2.6/3.4/3.8/3.12 uncertainty units (`±0.2M`, `±0.5 pp`, `±1–2 pp`) follow the active chart mode.
* **Stage 7A / 7A-R Geographic Map, Dossiers & Reading-Level Patterns:** `WorldChoroplethMap` uses contiguous non-overlapping 5-step sequential bins (`computeMapBins`) paired with neutral hatched slate for unprofiled territories (`"Not profiled in dataset (VL-010)"`) and interactive pins for `Bahrain`, `Hong Kong SAR, China`, and `Singapore`. `ProfileDossierView`, `GeoComparisonPanel`, and `EvidenceDrawer` separate **Survey Population** from **Metric Denominator**, format threshold operators (`at least` vs. `≥`) per reading level, and render educational analogies cleanly.
* **Stage 7B-R Shared Chart Geometry, Diverging Scales & Mixed Precision:** Shared `PercentageBarTrack` / `PercentageAxisTicks` (`viewBox="0 0 1000 100"`, `preserveAspectRatio="none"`) bind `0%–100%` ticks, filled bars, and Global benchmark markers into one coordinate container across Economy, Region, Industry, and Cluster charts; dynamic `DivergingScaleAxis` bounds prevent clipping (`>100%`), render neutral `0%` without `+`/`-` signs or green fills, disclose `±1 pp` independent PDF rounding, clarify Top-5 skill omissions vs. `0%`, and badge mixed explicit + `~` estimated summary cards via `PrecisionBadge` (`mixed`).
* **Deferred UX Requirements (Site-Wide UX Refinement Pass):** Further compact mobile hero heights where helpful, author bespoke educational stories beyond formulaic reading-level prose, and sustain clean single reading-level switcher hierarchy on upcoming Stage 8–11 modules.
