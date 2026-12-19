import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { buildBreadcrumbs, resolveRouteMeta } from '@/config/routes';
import {
  clearDatasetCacheForTests,
  DatasetLoadError,
  getLoadedDatasetCacheKeys,
  loadPart1Dataset,
  loadPart2Profile,
  resolveHeatmapCellProvenance,
} from '@/lib/data/client';
import { checkComparisonCompatibility } from '@/lib/data/compatibility';
import {
  classifyMissingDisplay,
  formatAbsoluteMillions,
  formatMetricValue,
  formatPercentagePointDiff,
} from '@/lib/formatting/metrics';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

describe('Metrics & Precision Formatting Utilities', () => {
  it('preserves explicitly published percentages and converts missing nulls safely without 0', () => {
    expect(formatMetricValue(60, { unit: '%', precision: 'explicitly_published' })).toBe('60%');
    expect(formatMetricValue(null, { missingReason: 'not_reported' })).toBe('Not reported');
    expect(formatMetricValue(undefined)).toBe('Unavailable');
    expect(classifyMissingDisplay('unlabelled')).toBe('Unlabelled in source');
  });

  it('prefixes geometry and colour estimates with ~ and limits unjustified decimal precision', () => {
    expect(formatMetricValue(44.2389, { unit: '%', precision: 'geometry_estimated', signed: true })).toBe(
      '~+44.2%',
    );
    expect(formatMetricValue(53.7, { unit: '%', precision: 'colour_estimated' })).toBe('~54%');
  });

  it('distinguishes percentage points (pp) cleanly from percentages and formats millions/billions', () => {
    expect(formatPercentagePointDiff(60, 50, 'explicitly_published')).toBe('+10 pp');
    expect(formatAbsoluteMillions(217, true)).toBe('+217M');
    expect(formatAbsoluteMillions(1480)).toBe('1.48B');
  });
});

describe('Route Metadata, Breadcrumbs & Comparison Compatibility', () => {
  it('generates clean breadcrumbs and dynamic route titles', () => {
    expect(buildBreadcrumbs('/')).toEqual([]);
    expect(buildBreadcrumbs('/economies/india')).toEqual([
      { label: 'Home', href: '/' },
      { label: 'Economies', href: '/economies' },
      { label: 'India' },
    ]);
    expect(resolveRouteMeta('/jobs/data-analysts').routeId).toBe('RT-JOB-DETAIL');
    expect(resolveRouteMeta('/unknown-xyz').routeId).toBe('RT-404');
  });

  it('enforces comparison compatibility guards (VL-019 economy vs region, VL-002 industry)', () => {
    const econPair = checkComparisonCompatibility('economy', 'economy');
    expect(econPair.compatible).toBe(true);

    const econRegion = checkComparisonCompatibility('economy', 'region');
    expect(econRegion.compatible).toBe(false);
    expect(econRegion.ledgerIds).toContain('VL-019');

    const indPair = checkComparisonCompatibility('industry', 'industry');
    expect(indPair.compatible).toBe(true);
    expect(indPair.ledgerIds).toContain('VL-002');
  });

  it('resolves deterministic O(1) heatmap cell provenance for Figs 3.4, 3.8, 3.12', () => {
    const rec = resolveHeatmapCellProvenance({
      figureId: 'Figure 3.4',
      sourcePage: 40,
      skillId: 'ai-and-big-data',
      skillName: 'AI and big data',
      industryIndex: 1,
      industryName: 'Aerospace and defense',
      value: 68,
    });
    expect(rec.precision).toBe('colour_estimated');
    expect(rec.estimatedUncertainty).toContain('±1–2 pp');
    expect(rec.ledgerIds).toContain('VL-003');
  });
});

describe('Preferences Store & Lazy Profile Loader Integration', () => {
  beforeEach(() => {
    clearDatasetCacheForTests();
    vi.restoreAllMocks();
  });

  it('toggles theme and explanation level in Zustand store', () => {
    const store = usePreferencesStore.getState();
    store.setTheme('dark');
    expect(usePreferencesStore.getState().resolvedTheme).toBe('dark');
    store.setExplanationLevel('eli5');
    expect(usePreferencesStore.getState().explanationLevel).toBe('eli5');
    store.setExplanationLevel('simplified');
    store.setTheme('light');
  });

  it('loads and Zod-validates real global-employment.json & single india.json on demand', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        const rel = url.startsWith('/data/part1/')
          ? resolve(process.cwd(), 'data/validated/part1', url.replace('/data/part1/', ''))
          : resolve(process.cwd(), 'data/validated/part2', url.replace('/data/part2/', ''));
        const body = readFileSync(rel, 'utf-8');
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }),
    );

    const globalEmp = await loadPart1Dataset('global-employment');
    expect(globalEmp.waffleSummary.jobsCreatedMillions).toBe(217);
    expect(globalEmp.waffleSummary.netGrowthMillions).toBe(89);

    const india = await loadPart2Profile('economy', 'india');
    expect(india.profileId).toBe('ECON-INDIA-018');
    expect(india.labourMarketChurn.entityPct.value).toBe(28);

    // Ensure ONLY the requested two datasets were loaded (not 109 profiles!)
    expect(getLoadedDatasetCacheKeys()).toEqual(['part1:global-employment', 'part2:economy:india']);
  });

  it('rejects malformed slugs cleanly with DatasetLoadError', async () => {
    await expect(loadPart2Profile('economy', '../bad-path')).rejects.toBeInstanceOf(DatasetLoadError);
  });
});
