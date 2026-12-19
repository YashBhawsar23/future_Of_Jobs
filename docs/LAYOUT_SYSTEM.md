# Layout & Spacing System — FutureWork 2032

> **Stage:** Stage 3B Deliverable  
> **Anti-Template Rule:** Never force distinct modules into identical bordered SaaS card grids. Match page rhythm to user intent—editorial columns for stories, sticky split-frames for scrollytelling, wide analytical matrices for Explorers, and compact 2-column grids for Country/Industry profiles.

---

## 1. Breakpoints & Container Widths

| Token | Width | Grid Columns | Margin / Gutter | Primary Target Surfaces |
|---|---|---|---|---|
| `xs` | `320px–389px` | `4` cols | `16px` margin / `12px` gutter | Compact phones (`320px`, `375px`) |
| `sm` | `390px–767px` | `4` cols | `20px` margin / `16px` gutter | Standard mobile (`390px`) |
| `md` | `768px–1023px` | `8` cols | `32px` margin / `20px` gutter | Tablets portrait/landscape (`768px`) |
| `lg` | `1024px–1279px` | `12` cols | `40px` margin / `24px` gutter | Small laptops (`1024px`) |
| `xl` | `1280px–1439px` | `12` cols | `48px` margin / `24px` gutter | Standard desktops (`1280px`) |
| `2xl` | `1440px–1920px+` | `12` cols | Centered max `1360px` / `1440px` | Wide monitors (`1440px`, `1920px`) |

### Semantic Content Widths
* **Narrative / Story / Prose Column:** `max-w-[66ch]` (`~680px`), centered or left-aligned inside a `960px` editorial shell.
* **Scrollytelling Split Stage (`Stories`, `Homepage`):** `1280px` container split `42%` narrative step cards + `58%` sticky visualization graphic on `>=1024px`; collapses to pinned compact chart + scrolling cards below on `<1024px`.
* **Explorer Analytics Shell (`/jobs`, `/skills`, `/compare`):** `1360px` max width (`filter sidebar 280px` or collapsible top filter ribbon + `fluid visualization area`).
* **Profile Dossier Shell (`/economies/:id`, `/industries/:id`):** Mirrors the 2-page PDF structure cleanly using hairlines (`1px solid var(--border-subtle)`) and generous whitespace (`48px` section cadence) instead of heavy drop-shadow boxes.

---

## 2. Whitespace, Borders & Elevation Rules

1. **Hairlines Over Heavy Cards:** Separate data modules with `1px` hairline dividers (`--border-subtle`) and open canvas breathing room (`48px–80px` vertical spacing) rather than wrapping every chart in shadowed white rectangles.
2. **Surface Nesting Rule:** Reserve elevated/bordered boxes strictly for:
   * Interactive sandboxes / decision panels (`Career Navigator`, `AI Task Simulator`)
   * Sticky/hover popovers (`Tooltip`, `GlossaryTerm`, `Explore Mega-Menu`)
   * Methodological callouts & Compatibility Guard banners
3. **Border Radius Scale (Restrained Editorial):** `4px` (`sm`) on inputs/tags, `8px` (`md`) on `ChartFrame` containers and narrative blocks, `12px` (`lg`) on modals/drawers, `9999px` strictly on toggle pills (`ELI5 / Simplified / Detailed`).
4. **Sticky Top Chrome Discipline:** Only the `64px` primary header (`56px` mobile) sticks globally; secondary explorer toolbars unstick on scroll on mobile `<768px` so charts keep vertical room.
