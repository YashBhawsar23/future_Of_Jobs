# Stage 11 Implementation Plan — Report Library, Glossary, Methodology & Sources

> **Baseline Commit:** `1ea33ef` (Stage 10-R pushed)  
> **Source PDF Verified:** `cc11124e453ed6ef215d3e1376d0ee8539d908fa96c9243361a1ec2c2ff117d4` (exact match to `report-metadata.json`)

## Architecture Decisions
- **Static-first, zero-eager-load design:** All four routes (`/report`, `/glossary`, `/methodology`, `/sources`) and their Stage 11 content modules (`src/lib/stage11/*`, `src/components/stage11/*`) are lazy-loaded so initial entry stays well within the `220 kB` gzip hard cap.
- **Zero canonical dataset mutation:** All `129` Stage 2 JSON files stay byte-for-byte unchanged (`09531f5`). Additional statistical-literacy glossary terms and public-safe verification ledger summaries live in clearly separated adapter/editorial modules (`glossaryEditorial.ts`, `verificationLedgerPublic.ts`).
- **Reciprocal platform integration:** Activated live links in `router.tsx`, `SiteHeader.tsx`, `SiteFooter.tsx`, `SearchModal.tsx`, `ExplanationSystem.tsx` (`GlossaryTerm`), `SourceReference.tsx` (`EvidenceDrawer`), `stage5Adapters.ts` (`cat-sources`), and `searchVocabulary.ts` (`77`-query search evaluation).
- **No prohibited scope:** Zero PDF embedding/redistribution (`VL-001` remains OPEN), zero backend/auth/AI APIs, zero UI-R1 redesign, and zero commits/pushes until authorized.
