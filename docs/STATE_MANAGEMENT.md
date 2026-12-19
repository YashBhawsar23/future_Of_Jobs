# State Management Specification — FutureWork 2032

> **Stage:** Stage 3D Deliverable  
> **Architecture:** Strict separation of URL state (shareable), Persistent Client Preferences (`localStorage`), Session State, and Read-Only Data Cache—zero over-engineered global reducers.

---

## 1. State Ownership Matrix

| State Slice | Storage Mechanism | Key / Param | Rationale |
|---|---|---|---|
| **Theme (`light` / `dark`)** | Zustand + `localStorage` (`fw2032_theme`) + `<html>` attribute bootstrap | `fw2032_theme` | Instant pre-paint inline `<head>` script prevents dark-mode flash (`FOUC`) |
| **Explanation Level (`eli5` / `simplified` / `detailed`)** | Zustand + `localStorage` (`fw2032_explanation_level`) | `fw2032_explanation_level` | Persists across routes; local block overrides live in component `useState` |
| **Bookmarks & Library Progress** | Zustand + `localStorage` (`fw2032_bookmarks`, `fw2032_progress`) | Structured array of `{ route, title, type, savedAt }` | Zero backend PII; includes `Export JSON` & `Clear All` controls |
| **Career Navigator Background** | Optional `localStorage` (`fw2032_navigator_profile`) + local form state | User-controlled save/clear | Keeps work strictly local inside browser (`Journey 9`) |
| **Explorer Filters, Sorts & Comparison Slots** | **URL Search Parameters (`useSearchParams`)** | `?q=&outlook=&metric=`, `?type=economy&ids=india,germany` | Every filter/chart view is shareable, deep-linkable, and works cleanly with browser Back/Forward |
| **Loaded JSON Profiles & Search Index** | Lightweight in-memory module `Map` cache | `profileCache.get(key)` | Instant instant return when navigating back from `/compare` to `/economies/india` |
| **UI Ephemeral State (`ExploreMegaMenu`, `EvidenceDrawer`, `⌘K` Modal)** | Component / localized store `useState` | Not persisted | Resets cleanly on route change |
