import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Part1DatasetMap } from '@/lib/data/client';
import {
  EDITORIAL_GLOSSARY_TERMS,
  mapCanonicalCategoryToTopic,
} from '@/lib/stage11/glossaryEditorial';
import { buildReportLibraryCatalog, formatPageSpan } from '@/lib/stage11/reportCatalog';
import {
  PUBLIC_VERIFICATION_LEDGER,
  VERIFIED_PROVENANCE_TOTALS,
} from '@/lib/stage11/verificationLedgerPublic';

function loadJson<T>(relPath: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), relPath), 'utf-8')) as T;
}

describe('Stage 11 — Report Catalog, Glossary & Verification Ledger Integrity', () => {
  const structure = loadJson<Part1DatasetMap['report-structure']>(
    'data/validated/part1/report-structure.json',
  );
  const glossary = loadJson<Part1DatasetMap['glossary']>('data/validated/part1/glossary.json');
  const vs = loadJson<{
    part1Summary: { provenanceRecords: number; heatmapCells: number };
    part2Summary: { profiles: number; provenanceRecords: number };
  }>('data/verification/verification_summary.json');

  it('reconciles 71 Part I artifacts (53 figures, 12 boxes, 6 tables) with mutually exclusive coverage counts', () => {
    const cat = buildReportLibraryCatalog(structure);
    expect(cat.sections).toHaveLength(10);
    expect(cat.artifacts).toHaveLength(71);
    expect(cat.byKind).toEqual({ figure: 53, box: 12, table: 6 });

    const coverageSum = Object.values(cat.byCoverage).reduce((a, b) => a + b, 0);
    expect(coverageSum).toBe(71);

    const fig512 = cat.artifacts.find((a) => a.id === 'FIG-5.12')!;
    expect(fig512.pages).toEqual([97]);
    // Known canonical discrepancy preserved verbatim (do not silently mutate Stage 2A JSON):
    // report-structure.json indexes FIG-3.10 at p. 49 while skills.json cites Figure 3.10 at p. 50.
    const fig310 = cat.artifacts.find((a) => a.id === 'FIG-3.10')!;
    expect(fig310.pages).toEqual([49]);
    expect(fig310.limitationNote).toMatch(/p\. 50.*p\. 49/);
    expect(formatPageSpan([1, 2, 3, 4])).toBe('pp. 1–4');
    expect(formatPageSpan([72, 77])).toBe('pp. 72, 77');
    expect(formatPageSpan([97])).toBe('p. 97');
  });

  it('preserves all 48 canonical glossary terms plus 8 distinct editorial terms with valid categories', () => {
    expect(glossary.terms).toHaveLength(48);
    expect(EDITORIAL_GLOSSARY_TERMS).toHaveLength(8);
    const canonicalIds = new Set(glossary.terms.map((t) => t.id));
    for (const ed of EDITORIAL_GLOSSARY_TERMS) {
      expect(ed.origin).toBe('editorial');
      expect(canonicalIds.has(ed.id)).toBe(false);
    }
    for (const t of glossary.terms) {
      expect(mapCanonicalCategoryToTopic(t.category)).toBeTruthy();
    }
  });

  it('preserves all 23 verification ledger entries (VL-001–VL-023), keeps VL-001 OPEN, and exposes zero local paths', () => {
    expect(PUBLIC_VERIFICATION_LEDGER).toHaveLength(23);
    const ids = new Set(PUBLIC_VERIFICATION_LEDGER.map((v) => v.id));
    for (let i = 1; i <= 23; i += 1) {
      expect(ids.has(`VL-${String(i).padStart(3, '0')}`)).toBe(true);
    }
    const vl1 = PUBLIC_VERIFICATION_LEDGER.find((v) => v.id === 'VL-001')!;
    expect(vl1.status).toBe('release_blocker');

    // Public safety: no local Windows paths or emails/secrets
    const blob = JSON.stringify(PUBLIC_VERIFICATION_LEDGER);
    expect(blob).not.toMatch(/[A-Za-z]:\\/);
    expect(blob).not.toMatch(/Users\\/i);
  });

  it('matches exact verified provenance totals from verification_summary.json', () => {
    expect(VERIFIED_PROVENANCE_TOTALS.part1Records).toBe(vs.part1Summary.provenanceRecords);
    expect(VERIFIED_PROVENANCE_TOTALS.heatmapCells).toBe(vs.part1Summary.heatmapCells);
    expect(VERIFIED_PROVENANCE_TOTALS.part2Profiles).toBe(vs.part2Summary.profiles);
    expect(VERIFIED_PROVENANCE_TOTALS.part2Records).toBe(vs.part2Summary.provenanceRecords);
    expect(
      VERIFIED_PROVENANCE_TOTALS.part1Records +
        VERIFIED_PROVENANCE_TOTALS.heatmapCells +
        VERIFIED_PROVENANCE_TOTALS.part2Records,
    ).toBe(VERIFIED_PROVENANCE_TOTALS.combinedDatapoints);
  });
});
