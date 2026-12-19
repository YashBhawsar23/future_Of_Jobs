# Motion & Animation System — FutureWork 2032

> **Stage:** Stage 3B Deliverable  
> **Principle:** Animation serves comprehension (tracking deltas, illustrating *100 Workers* reallocations, scrubbing story beats)—never decoration or UI delay. Uses `Motion` (Framer Motion successor) strictly on compositor-friendly `transform` and `opacity` properties.

---

## 1. Motion Tokens

| Token | Duration | Easing | Usage |
|---|---|---|---|
| `--motion-instant` | `90ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Button press, checkbox/pill focus, hover tint |
| `--motion-fast` | `160ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Tooltips, glossary popovers, reading-level text crossfade |
| `--motion-normal` | `260ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Slide-over drawers, Evidence Drawer expand, modal entry |
| `--motion-chart` | `420ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Bar length morphs (`%` ↔ `M`), slopegraph point shifts, waffle cell highlights |
| `--motion-narrative` | `560ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Story beat chart reveals when entering viewport |

---

## 2. Choreography & Reduced-Motion Rules

1. **Above-the-Fold Immediate Readiness:** Hero headline, primary CTA, and static hero frame (`217M / 128M / +89M`) render at `opacity: 1` immediately on initial paint—zero gated intro fade blocking `LCP`.
2. **Count-Up Restraint:** Headline counters run once on initial viewport intersection (`<= 560ms` with `tnum` tabular spacing so widths never jitter) and never loop or replay distractingly.
3. **Scrollytelling Sync (`/stories/:id`):** Scroll steps trigger clean state transitions (`ECharts` / `D3` morphs) via `IntersectionObserver` thresholds (`0.45`); users can also step manually via `Previous / Next Beat` keyboard buttons.
4. **Hard `prefers-reduced-motion: reduce` Support:**
   * All `durationMs` values snap to `0ms` (`MotionConfig reducedMotion="user"`).
   * Scroll-scrubbed transforms and staggered cascades are disabled; story visuals switch cleanly with static step buttons and instant value updates.
   * No parallax scrolling, infinite pulsing badges, or auto-advancing carousels.
