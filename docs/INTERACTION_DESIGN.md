# Interaction Design Specification — FutureWork 2032

> **Stage:** Stage 3B Deliverable  
> **Goal:** Make dense labour-market datasets feel tactile, forgiving, reversible, and transparent across mouse, touch, and keyboard inputs.

---

## 1. Core Interactive Patterns

### 1.1 Progressive Chart Exploration (`ChartFrame`)
* **Hover / Focus Synchronization:** Moving across a bar, scatter dot, heatmap cell, or map polygon highlights the active entity while gently dimming non-selected peers (`opacity: 0.35`) and rendering a non-clipping portal tooltip displaying: entity name, exact or `~` value, unit, time horizon, denominator, and comparison benchmark if active.
* **Click-to-Pin / Inspect:** Clicking a dot or bar pins selection (especially vital for touchscreens `320px–768px` lacking hover) and surfaces a compact `"Open Profile / Role Detail"` action or Evidence preview.
* **Inline Metric & View Toggles:** Segmented controls cleanly switch compatible metrics (`Relative %` ↔ `Absolute Millions`, `Chart` ↔ `Data Table`, `vs Global Benchmark`). Switching preserves filter state in URL params.
* **Reset Controls:** Every multi-filter view (`/jobs`, `/skills`, `/economies`, `/compare`) displays active filter pills with single-click `×` removal and a `Reset all filters` button when `activeFilterCount >= 1`.

### 1.2 Three-Level Explanation Switching (`ELI5` / `Simplified` / `Detailed`)
* Switching levels globally via Header or locally via `SectionLevelOverride` transitions prose smoothly (`160ms` opacity crossfade) while keeping numerical charts locked to verified values so users visibly learn how numbers map to plain language.

### 1.3 Command Palette (`⌘K` / `/`) & Glossary Popovers
* Pressing `⌘K` (Windows/Linux `Ctrl+K`) opens an instant keyboard-navigable modal (`ArrowUp`/`Down`, `Enter`, `Esc`) grouping matches by type (`Role`, `Skill`, `Economy`, `Industry`, `Story`, `Glossary`).
* Inline `<GlossaryTerm>` triggers display dotted underlines (`border-bottom: 1.5px dotted`) and open an accessible non-modal hover/focus/tap popover explaining the term at the user's currently chosen reading level, with `"Read full entry"` linking to `/glossary#<termId>`.

---

## 2. Touch, Loading, Empty & Error States

| State | Standard Pattern | Example |
|---|---|---|
| **Loading (Async Profile JSON)** | Skeleton preserving exact `ChartFrame` height to maintain `CLS <= 0.1` | Fetching `/economies/india.json` |
| **Empty Search / Filter** | Clear plain message + active filter summary + single-click `Reset filters` CTA | Zero roles match `outlook=declining & family=AI` |
| **Uncovered Country (`VL-010`)** | Neutral slate badge `"Not covered in WEF 2027 report (<20 responses)"` + Region link | Selecting Nepal or Sri Lanka on map |
| **Anonymous Visual Element (`VL-004`)** | Tooltip reads `"Anonymous role in Fig 5.12 background distribution (name not printed in PDF)"` | Hovering 45 unlabeled dots on `/ai` |
| **Incompatible Comparison** | Structured warning banner explaining denominator/unit mismatch (`DS-COMPATIBILITY`) | Trying to average EU economies into a region |
| **Fetch / Schema Error** | Friendly inline error card showing `datasetId`, `Retry`, and `/sources` report link | Network failure on dynamic JSON fetch |
