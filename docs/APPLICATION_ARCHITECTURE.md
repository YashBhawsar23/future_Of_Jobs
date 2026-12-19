# Application Architecture (Stage 4 Implemented) — FutureWork 2032

> **Stage:** Stage 4 Deliverable  
> **Scope:** Documents the implemented React + TypeScript + Vite foundation shell, routing architecture, state management, SEO/security setup, and strict separation of research extraction scripts from browser bundles.

---

## 1. Directory & Layer Boundaries

* **`src/lib/data/` (`client.ts`, `compatibility.ts`):** Runtime dataset boundary wrapping `fetch()` with request deduplication, `Map` caching, strict regex slug validation, and Stage 2 Zod schema verification (`@schemas/datasets`, `@schemas/part2`). React components never import raw JSON monoliths eagerly or contain hardcoded statistics.
* **`src/lib/formatting/metrics.ts`:** Enforces report numeric semantics (`~` prefix and restrained decimals on `geometry_estimated` / `colour_estimated`, `pp` vs `%` distinction, explicit non-zero labels for `null` / `missingReason`).
* **`src/stores/` (`usePreferencesStore.ts`, `useUiStore.ts`):** Persists only non-PII UI preferences (`fw2032_theme`, `fw2032_explanation_level`, `fw2032_bookmarks`) in `localStorage`; separates ephemeral modal/drawer state cleanly in `useUiStore`.
* **`src/app/router.tsx` & `src/config/routes.ts`:** Maps all `33` canonical routes from [`routes.json`](file:///f:/Future%20of%20Work%202032/data/design/routes.json) plus `7` legacy aliases (`<LegacyParamRedirect>` preserving dynamic `:economyId` params), route-level `React.lazy()` code splitting, `RouteErrorBoundary`, `NotFoundPage`, scroll-to-top restoration, breadcrumbs, and dynamic document `<title>` / `<meta description>` updates.
* **`DevDesignShowcasePage` Exclusion Gate:** `/dev/design-system` is gated behind `import.meta.env.DEV || import.meta.env.VITE_ENABLE_SHOWCASE === 'true'`. Standard `npm run build` tree-shakes both `DevDesignShowcasePage` and `echarts` completely out of production `dist/` (`vendor-echarts: 0.00 kB`).

---

## 2. Asset Serving & Build Isolation (`vite.config.ts`)

A custom Vite plugin (`fw2032-validated-data`):
1. Serves `/data/part1/*.json`, `/data/part2/**/*.json`, and approved audit metadata directly from `data/validated/` during `vite dev` / `vite preview`—avoiding duplicate data copies inside `public/`.
2. Copies **only** `data/validated/{part1,part2}/**/*.json` and 3 public verification metadata files into `dist/data/` on build—guaranteeing zero raw `.pdf` files, zero `data/raw/pages_text/`, zero `data/raw/renders/`, and zero Python `scripts/` ever enter `dist/`.
