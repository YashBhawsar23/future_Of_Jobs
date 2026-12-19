# SEO & Discoverability Specification — FutureWork 2032

> **Stage:** Stage 3D Design Specification  
> **Legal Gate Reminder (`VL-001`):** Search indexing (`robots.txt` allow-all, public `sitemap.xml`) remains **blocked behind `noindex, nofollow` staging safeguards** until WEF copyright/data-reuse clearance is formally confirmed prior to Stage 13 production launch.

---

## 1. Metadata, Sitemap & Structured Attribution Plan

1. **Dynamic Route Metadata:** Every route (`30` canonical patterns + `109` Part II profile URLs + `158` job URLs + `34` skill URLs + `12` story URLs) receives unique `<title>` (`<= 60` chars), `<meta name="description">` (`<= 155` chars), and `<link rel="canonical">` tags via build-time static route shell injection or lightweight `<head>` manager.
2. **Pre-Release Staging Safeguard (`VL-001`):** Any preview deployment prior to clearance emits `X-Robots-Tag: noindex, nofollow` and restricts crawlers cleanly.
3. **Structured Data (Post-Clearance):** `Dataset` and `EducationalOccupationalCredential` / `Article` JSON-LD clearly declaring **`FutureWork 2032` as an independent educational derivative referencing WEF Future of Jobs Report 2027** (never impersonating `weforum.org`).
4. **Build-Time `sitemap.xml`:** Deterministically enumerates `/`, `/discover`, `/overview`, all Explorer hubs, all `109` Part II profiles (`profile-registry.json`), `158` occupations, `34` skills, `25` macrotrends, `12` stories, and `/report` sections (`~360` clean URLs).

---

## 2. Stage 5 Implemented Route Metadata (`AppShell.tsx`)

* Updated [`AppShell.tsx`](file:///f:/Future%20of%20Work%202032/src/components/layout/AppShell.tsx) to synchronize `document.title`, `<meta name="description">`, `<meta property="og:title|og:description|og:type">`, and `<link rel="canonical">` dynamically on navigation across all canonical routes (`/`, `/discover`, `/overview`, and registered placeholders).
* Staging `noindex, nofollow` safeguards in `index.html` and `public/robots.txt` remain active pending `VL-001` clearance.

---

## 3. Stage 6 Live Explorer Routes Metadata Coverage

* All Stage 6 canonical hubs (`/trends`, `/jobs`, `/skills`) and `217` detail slugs (`25` macrotrends, `158` canonical occupations, `34` skills) now resolve live metadata titles, descriptions, and canonical paths cleanly via [`AppShell.tsx`](file:///f:/Future%20of%20Work%202032/src/components/layout/AppShell.tsx) and [`routes.ts`](file:///f:/Future%20of%20Work%202032/src/config/routes.ts), while keeping staging `noindex, nofollow` safeguards (`VL-001`) intact.
