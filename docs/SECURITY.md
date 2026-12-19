# Security & Privacy Architecture — FutureWork 2032

> **Stage:** Stage 3D Design Specification  
> **Core Posture:** Zero backend database, zero user accounts, zero tracking cookies, zero telemetry, and strict static-asset validation.

---

## 1. Privacy-First Local Execution Guarantees

1. **Zero PII Collection (`Career Navigator`, `Bookmarks`, `Reading Level`):** All personal inputs (optional country, current role, existing skills, saved charts) stay strictly inside the user's browser `localStorage` (`fw2032_*`). Zero analytics beacons, third-party ad trackers, or external API POST requests occur.
2. **1-Click Local Data Reset:** Both `/career-navigator` and `/bookmarks` provide explicit `"Clear local data"` actions removing all `fw2032_*` keys cleanly.
3. **Strict XSS & HTML Injection Prevention:** Zero `dangerouslySetInnerHTML` in educational prose, glossary popovers, or stories—every `AdaptiveProse` and `StoryBeat` renders structured typed JSON tokens through React's native escaped text nodes (with safe KaTeX math rendering only over static methodology expressions).
4. **Runtime Boundary Validation:** All dynamically fetched JSON files (`economies/*.json`, `search-index.json`) validate against typed schema checks before rendering, preventing malformed URL injection (`useSearchParams` query values sanitized strictly against known slug/enum whitelists).
5. **Deployment HTTP Security Headers (Stage 13 `vercel.json` / CDN Config):**
   * `Content-Security-Policy`: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'` (zero external font/CDN domains needed!).
   * `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.

---

## 2. Stage 4 Implemented Security & Hygiene Verification

* **`public/theme-init.js`:** External synchronous anti-FOUC script allows `vercel.json` to keep `script-src 'self'` with zero `'unsafe-inline'` or fragile hashes.
* **Production Asset Audit:** Inspected `dist/` (`156` files total: static shell assets + `129` validated JSON files + `3` public audit metadata files) and verified **`0` prohibited leaks** (zero `.pdf` files, zero `data/raw/pages_text/`, zero `data/raw/renders/`, zero Python `scripts/`).
* **Dev Showcase Exclusion:** `/dev/design-system` is disabled and tree-shaken in default `npm run build`.
* **Staging Index Block:** `public/robots.txt` (`Disallow: /`), `index.html` (`noindex, nofollow`), and `vercel.json` (`X-Robots-Tag: noindex, nofollow`) enforce `VL-001` pre-clearance protections.

---

## 3. Stage 5 Production Bundle Hygiene Verification

* Inspected `dist/` (`35,176,840` bytes total across bundled assets and validated `dist/data/`) after Stage 5 build: **`0` `.pdf` binaries, `0` `pages_text` files, `0` page `renders/`, `0` Python extraction `scripts/`, and `0` `DevDesignShowcasePage` chunks** leaked into `dist/` (only `source_pdf_fingerprint.json` hash metadata is preserved for provenance traceability).
* Stage 5 features introduce zero `dangerouslySetInnerHTML`, zero remote fonts/APIs, and zero localStorage PII writes.

---

## 4. Stage 6 Security & URL-Sanitization Review

* **Allow-Listed URL Parameters:** All Stage 6 filter query parameters (`?family=`, `?sort=`, `?dir=`, `?metric=`, `?outlook=`, `?limit=`, `?category=`, `?quadrant=`, `?heatmap=`) validate strictly against static enum whitelists (`VALID_FAMILIES`, `VALID_SORTS`, `VALID_METRICS`, `VALID_OUTLOOKS`, `VALID_LIMITS`, etc.) with safe fallback defaults when invalid.
* **Zero HTML Injection & Zero PII:** Stage 6 explorers, detail pages, search integration (`SearchModal.tsx`), and local `BookmarkButton` state use escaped React JSX rendering only (`0` `dangerouslySetInnerHTML`, `0` network PII writes). `noindex, nofollow` and `VL-001` deployment gating remain active.
