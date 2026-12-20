import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Part1DatasetMap } from '@/lib/data/client';
import {
  buildCompareCentreSearchParams,
  buildComparisonObservations,
  buildOccupationComparisonRows,
  buildSkillComparisonRows,
  MAX_COMPARE_CENTRE_ITEMS,
  parseCompareCentreParams,
} from '@/lib/stage10/compareAdapter';
import {
  checkMetricCompatibility,
  formatMetricDelta,
  getCompatibleMetricsForDomain,
  getMetricDefinition,
} from '@/lib/stage10/metricRegistry';
import {
  buildOccupationEvidenceAvailability,
  NAVIGATOR_STORAGE_KEY,
  readNavigatorLocalState,
  resolveOccupationSearchMatches,
  sortOccupations,
} from '@/lib/stage10/navigatorAdapter';

function loadJson<T>(relPath: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), relPath), 'utf-8')) as T;
}

describe('Stage 10 — Metric Registry, Evidence Availability & Compare Adapters', () => {
  const jobs = loadJson<Part1DatasetMap['occupations']>('data/validated/part1/occupations.json');
  const skills = loadJson<Part1DatasetMap['skills']>('data/validated/part1/skills.json');
  const transitions = loadJson<Part1DatasetMap['job-transitions']>(
    'data/validated/part1/job-transitions.json',
  );

  it('prevents incompatible unit, denominator, and cross-domain metric comparisons', () => {
    const netPct = getMetricDefinition('occupation', 'occ_net_pct')!;
    const netM = getMetricDefinition('occupation', 'occ_net_millions')!;
    const econChurn = getMetricDefinition('economy', 'profile_labour_churn_pct')!;
    const regChurn = getMetricDefinition('region', 'profile_labour_churn_pct')!;
    const skCore = getMetricDefinition('skill', 'skill_core_2027_pct')!;
    const skNetPp = getMetricDefinition('skill', 'skill_net_increase_pp')!;

    expect(checkMetricCompatibility(netPct, netM).compatible).toBe(false);
    expect(checkMetricCompatibility(econChurn, regChurn).compatible).toBe(false);
    expect(checkMetricCompatibility(skCore, skNetPp).compatible).toBe(false);
    expect(checkMetricCompatibility(netPct, netPct).compatible).toBe(true);
    expect(getCompatibleMetricsForDomain('industry').length).toBeGreaterThanOrEqual(3);
  });

  it('formats derived differences accurately with percentage points, millions, and unsigned ties', () => {
    expect(formatMetricDelta(38, 20, '%')).toBe('+18 pp');
    expect(formatMetricDelta(12, 8.4, 'M')).toBe('+3.6M');
    expect(formatMetricDelta(20, 20, '%')).toBe('0 pp');
    expect(formatMetricDelta(5, null, 'M')).toBeNull();
  });

  it('parses, deduplicates, validates, and caps Compare Centre URL params while preserving unrelated params', () => {
    const validOccs = new Set(jobs.occupations.map((o) => o.id));
    const params = new URLSearchParams(
      'type=occupation&ids=nurses,nurses,invalid-role,cashiers,agricultural-workers,mechanics,web-developers&metric=occ_net_millions&foo=bar',
    );
    const parsed = parseCompareCentreParams(params, { occupation: validOccs });
    expect(parsed.domain).toBe('occupation');
    expect(parsed.ids).toHaveLength(MAX_COMPARE_CENTRE_ITEMS);
    expect(parsed.ids).toEqual(['nurses', 'cashiers', 'agricultural-workers', 'mechanics']);
    expect(parsed.invalidIdsDropped).toEqual(['invalid-role']);
    expect(parsed.excessIdsDropped).toBe(1);
    expect(parsed.metricId).toBe('occ_net_millions');

    const rebuilt = buildCompareCentreSearchParams(params, {
      domain: 'occupation',
      ids: parsed.ids,
      metricId: parsed.metricId,
      showBenchmark: false,
    });
    expect(rebuilt.get('foo')).toBe('bar');
    expect(rebuilt.get('bench')).toBe('0');

    // Detect incompatible cross-type URL parameter attempt
    const mixed = parseCompareCentreParams(
      new URLSearchParams('type=economy&with=region&ids=india'),
    );
    expect(mixed.incompatiblePairAttempted).toBe('region');
  });

  it('reports honest evidence availability counts across all 158 canonical occupations', () => {
    expect(jobs.occupations).toHaveLength(158);
    let absCount = 0;
    let aiCount = 0;
    let transCount = 0;
    for (const occ of jobs.occupations) {
      const avail = buildOccupationEvidenceAvailability(occ);
      expect(avail).toHaveLength(4);
      if (avail.find((a) => a.key === 'abs_millions')?.status.startsWith('available')) absCount += 1;
      if (avail.find((a) => a.key === 'ai_depth')?.status.startsWith('available')) aiCount += 1;
      if (avail.find((a) => a.key === 'transition_tier')?.status.startsWith('available')) transCount += 1;
    }
    expect(absCount).toBe(30);
    expect(aiCount).toBe(33);
    expect(transCount).toBe(27);
  });

  it('maps everyday occupation aliases cleanly and excludes missing values from numeric coercion', () => {
    const farmerHits = resolveOccupationSearchMatches('farmer', jobs.occupations);
    expect(farmerHits.some((h) => h.occupation.id === 'agricultural-workers')).toBe(true);

    const unknownHits = resolveOccupationSearchMatches('astrologer xyz', jobs.occupations);
    expect(unknownHits).toHaveLength(0);

    const occRows = buildOccupationComparisonRows(
      ['security-management-specialists', 'agricultural-workers'],
      'occ_net_millions',
      jobs,
      transitions,
    );
    expect(occRows[0]?.value).toBeNull();
    expect(occRows[0]?.unavailableReason).toMatch(/Figure 2\.3/i);
    expect(occRows[1]?.value).toBe(12);

    const obs = buildComparisonObservations(
      occRows,
      getMetricDefinition('occupation', 'occ_net_millions')!,
    );
    expect(obs.some((o) => o.includes('never') || o.includes('omitted'))).toBe(true);

    const skRows = buildSkillComparisonRows(
      ['ai-literacy', 'analytical-and-systems-thinking'],
      'skill_core_2027_pct',
      skills,
    );
    expect(skRows[0]?.value).toBe(53);
    expect(skRows[1]?.value).toBe(45);
  });

  it('ST10-001: defaults occupation browsing to neutral alphabetical order, sorts deterministically, and keeps missing Fig 2.3 values last', () => {
    const defaultList = resolveOccupationSearchMatches('', jobs.occupations);
    expect(defaultList).toHaveLength(158);
    expect(defaultList[0]?.occupation.name.localeCompare(defaultList[1]!.occupation.name)).toBeLessThanOrEqual(0);
    // Ensure not pre-sorted as growing-only #1 Security management specialists
    expect(defaultList[0]?.occupation.id).not.toBe('security-management-specialists');

    const byDecline = sortOccupations(jobs.occupations, 'decline_pct_desc');
    expect(Number(byDecline[0]?.netGrowthPct?.value)).toBeLessThan(0);

    const byMillionsDesc = sortOccupations(jobs.occupations, 'net_millions_desc');
    expect(byMillionsDesc[0]?.id).toBe('agricultural-workers');
    expect(byMillionsDesc[29]?.absNetMillions?.value).not.toBeNull();
    expect(byMillionsDesc[30]?.absNetMillions?.value ?? null).toBeNull();

    const byMillionsAsc = sortOccupations(jobs.occupations, 'net_millions_asc');
    expect(Number(byMillionsAsc[0]?.absNetMillions?.value)).toBeLessThan(0);
    expect(byMillionsAsc[30]?.absNetMillions?.value ?? null).toBeNull();
  });

  it('ST10-002 & ST10-006: verifies exact canonical source pages (Fig 5.12 p. 97, Fig 3.10 p. 50) and non-exact derived estimates', () => {
    const aiMetric = getMetricDefinition('occupation', 'occ_ai_depth')!;
    expect(aiMetric.sourcePage).toBe('p. 97');
    expect(aiMetric.precision).toBe('geometry_estimated');

    const hthMetric = getMetricDefinition('skill', 'skill_hard_to_hire_pct')!;
    expect(hthMetric.sourceFigure).toBe('Figure 3.10');
    expect(hthMetric.sourcePage).toBe('p. 50');

    const cashiers = jobs.occupations.find((o) => o.id === 'cashiers')!;
    const avail = buildOccupationEvidenceAvailability(cashiers, 'detailed');
    expect(avail.find((a) => a.key === 'ai_depth')?.source).toContain('p. 97');

    const absRows = buildOccupationComparisonRows(
      ['agricultural-workers', 'nurses'],
      'occ_net_millions',
      jobs,
      transitions,
    );
    const absObs = buildComparisonObservations(
      absRows,
      getMetricDefinition('occupation', 'occ_net_millions')!,
    );
    expect(absObs.some((o) => o.includes('approx. calculated difference: ~+3.6M'))).toBe(true);
  });

  it('ST10-007: validates corrupted/invalid localStorage payloads safely without throwing', () => {
    window.localStorage.setItem(NAVIGATOR_STORAGE_KEY, '{not-valid-json');
    expect(readNavigatorLocalState()).toBeNull();

    window.localStorage.setItem(
      NAVIGATOR_STORAGE_KEY,
      JSON.stringify({
        selectedMode: 'obsolete_mode',
        occupationId: 'nurses',
        economySlug: 12345,
        skillInterestIds: ['ai-literacy', null, '', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'],
      }),
    );
    const parsed = readNavigatorLocalState();
    expect(parsed).toEqual({
      selectedMode: null,
      occupationId: 'nurses',
      economySlug: null,
      skillInterestIds: ['ai-literacy', 'a', 'b', 'c', 'd', 'e', 'f', 'g'],
    });
  });
});
