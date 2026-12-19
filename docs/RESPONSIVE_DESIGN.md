# Responsive Design Architecture (`320px–1920px`) — FutureWork 2032

> **Stage:** Stage 3D Deliverable  
> **Tested Breakpoint Targets (Stage 12 Verification):** `320px`, `375px`, `390px` (Mobile), `768px` (Tablet), `1024px`, `1280px`, `1440px`, `1920px` (Desktop/Ultrawide).

---

## 1. Breakpoint Adaptation Matrix Across Core Surfaces

| UI Surface | Mobile (`320px`, `375px`, `390px`) | Tablet (`768px`) | Laptop & Desktop (`1024px–1920px`) |
|---|---|---|---|
| **Header & Nav** | `56px` bar: Logo, `Search` icon, compact `L2` chip, Hamburger → Slide-over Drawer (`Explore` accordions + Theme/Level toggles) | Compact `64px` bar or hamburger transition at `<1024px` | `64px` single row: Logo, `5` primary links (`Explore` 3-col mega-menu), `⌘K`, Level Pill, Bookmarks, Theme |
| **Editorial Hero & Stories** | Headline `36px`, KPI counters stack 2+1 or vertical row; Sticky Story graphic pins compactly (`38vh`) above scrolling step cards | Headline `46px`, horizontal KPI ledger; Story graphic `44vh` sticky top | Centered `60px` headline; Story split stage `42%` narrative left + `58%` pinned chart right |
| **Jobs Barbell (`158`)** | Search + collapsible `Filters` sheet; each role turns into vertical micro-card (`Name` + `[+Created | -Displaced | Net]` + horizontal mini bar) | Full barbell rows with compact label margin (`160px`) | Full 2-col layout (`260px` sidebar facets + wide zero-centered barbell canvas) |
| **`34×28` Skill Heatmap** | Horizontal scrollable inner grid container with **sticky left `140px` skill column** + prominent `[View Sorted Table]` button | Same sticky row column; shows ~10 industries cleanly before horizontal scroll | Full `28`-industry matrix fits cleanly inside `1360px` container (`~ ±1–2 pp` badge pinned) |
| **Economy Map (`/economies`)** | Defaults cleanly to **Accessible 55-Economy Directory List** + quick `"Show Interactive Map"` tab | Split Map top + Directory strip below | Full interactive Natural Earth SVG canvas beside/above quick filter controls |
| **2-Page Profiles & `/compare`** | 1-col dossier stack; `/compare` stacks each metric as compact grouped bars (`India / Germany / USA`) | 1-col wide charts (`max 2` side-by-side in `/compare`) | Mirrors 2-col report dossier symmetry; `/compare` supports `2–4` columns synchronously |
