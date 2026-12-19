import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { checkComparisonCompatibility } from '@/lib/data/compatibility';
import { getVerifiedEntityProfileCounts } from '@/lib/data/entityCountsLookup';
import {
  formatExtractionMethodLabel,
  resolveProvenanceDenominator,
} from '@/components/data/SourceReference';
import {
  buildAggregateGeoProvenanceRecord,
  buildGeoIndexProvenanceRecord,
  buildProfileComparisonMatrix,
  buildStructuredProfileInsights,
  computeDerivedProfileMetrics,
  computeMapBins,
  computePercentagePointDelta,
  filterAndSortGeoEntries,
  formatSignedPpDelta,
  GEO_METRIC_SPECS,
  GEO_SURVEY_POPULATION,
  getGeoMetricDisplay,
  getGeoUiVocabulary,
  getMapBinIndex,
  getRegionFilterOptions,
  getRelatedEconomies,
  loadGeoExplorerIndex,
  loadWorldMapGeometry,
  MAP_SELECTABLE_METRICS,
} from '@/lib/data/stage7aGeoAdapter';
import { formatThresholdOperators } from '@/lib/formatting/metrics';
import type { ProfileRecord } from '@schemas/part2';

describe('Stage 7A Geographic & Profile Adapters', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.startsWith('/data/meta/metadata/')) {
          const body = readFileSync(
            resolve(process.cwd(), 'data/metadata', url.replace('/data/meta/metadata/', '')),
            'utf-8',
          );
          return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
        }
        return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
      }),
    );
  });
  it('verifies geoExplorerIndex contains exactly 55 economies and 9 regions matching validated metadata', async () => {
    const index = await loadGeoExplorerIndex();
    expect(index.economies).toHaveLength(55);
    expect(index.regions).toHaveLength(9);

    const geoMeta = JSON.parse(
      readFileSync(resolve(process.cwd(), 'data/validated/part2/geographic-metadata.json'), 'utf-8'),
    );
    expect(index.economies.map((e) => e.isoNumeric).sort()).toEqual(
      geoMeta.economies.map((g: { isoNumeric: string }) => g.isoNumeric).sort(),
    );

    const worldMap = await loadWorldMapGeometry();
    const coveredOnMap = worldMap.features.filter((f) => f.covered);
    expect(coveredOnMap).toHaveLength(55);
    expect(worldMap.attribution.boundaries).toContain('Natural Earth 1:110m');
  });

  it('keeps economy and region denominators isolated per VL-019 while permitting peer comparisons', () => {
    const econCompat = checkComparisonCompatibility('economy', 'economy');
    expect(econCompat.compatible).toBe(true);

    const regCompat = checkComparisonCompatibility('region', 'region');
    expect(regCompat.compatible).toBe(true);
    expect(regCompat.ledgerIds).toContain('VL-019');

    const crossCompat = checkComparisonCompatibility('economy', 'region');
    expect(crossCompat.compatible).toBe(false);
    expect(crossCompat.ledgerIds).toContain('VL-019');
  });

  it('supports alias searching, WEF regional filtering, and descending metric sorting', async () => {
    const index = await loadGeoExplorerIndex();

    const usAlias = filterAndSortGeoEntries(index.economies, {
      query: 'USA',
      region: 'all',
      sortBy: 'name',
      sortDir: 'asc',
    });
    expect(usAlias.some((e) => e.slug === 'united-states-of-america')).toBe(true);

    const saFilter = filterAndSortGeoEntries(index.economies, {
      query: '',
      region: 'Southern Asia',
      sortBy: 'labourChurnPct',
      sortDir: 'desc',
    });
    expect(saFilter.map((e) => e.slug)).toEqual(['india']);

    const sortedChurn = filterAndSortGeoEntries(index.economies, {
      query: '',
      region: 'all',
      sortBy: 'labourChurnPct',
      sortDir: 'desc',
    });
    expect(sortedChurn[0]?.metrics.labourChurnPct.value).toBeGreaterThanOrEqual(
      sortedChurn[sortedChurn.length - 1]!.metrics.labourChurnPct.value,
    );

    const regOptions = getRegionFilterOptions(index.economies);
    expect(regOptions).toContain('Oceania (not among 9 WEF profiled regions)');
    expect(regOptions).toContain('Southern Asia');
  });

  it('preserves percentage-point benchmark math, provenance fidelity, and India/Australia related context', async () => {
    const index = await loadGeoExplorerIndex();
    const indiaSummary = index.economies.find((e) => e.slug === 'india')!;
    const ausSummary = index.economies.find((e) => e.slug === 'australia')!;

    expect(computePercentagePointDelta(28, 23)).toBe(5);
    expect(formatSignedPpDelta(5)).toBe('+5.0 pp vs. global');
    expect(formatSignedPpDelta(-5)).toBe('−5.0 pp vs. global');

    const rec = buildGeoIndexProvenanceRecord(indiaSummary, 'aiMacrotrendPct');
    expect(rec.precision).toBe('geometry_estimated');
    expect(rec.estimatedUncertainty).toContain('±0.5');
    expect(rec.sourcePage).toBe(153);

    const indiaRelated = getRelatedEconomies(indiaSummary, index.economies);
    expect(indiaRelated.items.length).toBeGreaterThan(0);
    expect(indiaRelated.explanation).toContain('only surveyed economy');

    const ausRelated = getRelatedEconomies(ausSummary, index.economies);
    expect(ausRelated.items.length).toBeGreaterThan(0);
  });

  it('builds peer comparison matrix and preserves 0.0% omitted productivity exceptions accurately', () => {
    const loadEcon = (slug: string) =>
      JSON.parse(
        readFileSync(resolve(process.cwd(), 'data/validated/part2/economies', `${slug}.json`), 'utf-8'),
      ) as ProfileRecord;

    const india = loadEcon('india');
    const germany = loadEcon('germany');
    const denmark = loadEcon('denmark');

    const derivedDenmark = computeDerivedProfileMetrics(denmark);
    expect(denmark.exceptions.length).toBeGreaterThan(0);
    expect(derivedDenmark.entityUpskillingPlanned).toBeGreaterThan(0);

    const comparison = buildProfileComparisonMatrix([india, germany]);
    expect(comparison.rows).toHaveLength(7);
    const churnRow = comparison.rows.find((r) => r.metricKey === 'churn')!;
    expect(churnRow.values.india).toBe(28);
    expect(churnRow.globalBenchmark).toBe(23);
  });

  it('exposes exact economySlugs and regionSlugs on entityCountsLookup without exceeding 55/9 bounds', () => {
    const aiSkill = getVerifiedEntityProfileCounts('skill', 'ai-literacy');
    expect(aiSkill).not.toBeNull();
    expect(aiSkill!.uniqueProfileCount).toBe(108);
    expect(aiSkill!.economySlugs?.length).toBeLessThanOrEqual(55);
    expect(aiSkill!.regionSlugs?.length).toBeLessThanOrEqual(9);
    expect(aiSkill!.economySlugs).toContain('india');
    expect(aiSkill!.regionSlugs).toContain('southern-asia');
  });

  it('partitions choropleth map values into non-overlapping integer & decimal bins accurately', async () => {
    const index = await loadGeoExplorerIndex();
    const palette = ['#1', '#2', '#3', '#4', '#5'];

    // Integer metric: labourChurnPct (10% to 38%)
    const churnVals = index.economies.map((e) => e.metrics.labourChurnPct.value);
    const intBins = computeMapBins(churnVals, palette, 0);
    expect(intBins).toHaveLength(5);
    for (let i = 0; i < intBins.length - 1; i += 1) {
      expect(intBins[i]!.hi).toBeLessThan(intBins[i + 1]!.lo);
    }
    expect(getMapBinIndex(Math.min(...churnVals), intBins)).toBe(0);
    expect(getMapBinIndex(Math.max(...churnVals), intBins)).toBe(4);

    // Decimal metric: aiMacrotrendPct
    const aiVals = index.economies.map((e) => e.metrics.aiMacrotrendPct.value);
    const decBins = computeMapBins(aiVals, palette, 1);
    expect(decBins).toHaveLength(5);
    for (let i = 0; i < decBins.length - 1; i += 1) {
      expect(decBins[i]!.hi).toBeLessThan(decBins[i + 1]!.lo);
    }
    expect(getMapBinIndex(Math.min(...aiVals), decBins)).toBe(0);
    expect(getMapBinIndex(Math.max(...aiVals), decBins)).toBe(4);

    // Identical edge case
    const flatBins = computeMapBins([25, 25, 25], palette, 0);
    expect(flatBins).toHaveLength(1);
    expect(getMapBinIndex(25, flatBins)).toBe(0);
  });

  it('builds aggregate dataset provenance, reading-level terminology, structured insights, and human extraction labels', () => {
    const aggEcon = buildAggregateGeoProvenanceRecord('economy', 'labourChurnPct', 55);
    expect(aggEcon.recordId).toBe('DS-P2-ECONOMY-55-labourChurnPct');
    expect(aggEcon.sourcePage).toEqual([119, 228]);
    expect(aggEcon.geography).toContain('55 WEF Profiled Economies');

    const aggReg = buildAggregateGeoProvenanceRecord('region', 'labourChurnPct', 9);
    expect(aggReg.sourcePage).toEqual([230, 247]);
    expect(aggReg.sourceSection).toContain('pp. 230–247');

    expect(getGeoMetricDisplay('labourChurnPct', 'eli5').label).toBe('Expected job changes');
    expect(getGeoMetricDisplay('labourChurnPct', 'detailed').label).toBe(
      'Expected 5-Year Labour-Market Churn',
    );
    expect(getGeoUiVocabulary('simplified').sourceDrawerTitle).toBe('Sources & data details');
    expect(getGeoUiVocabulary('detailed').sourceDrawerTitle).toBe('Source & Provenance Evidence');

    expect(formatExtractionMethodLabel('explicit_text')).toBe('Direct text / table readout');
    expect(formatExtractionMethodLabel('vector_geometry')).toContain('Chart bar measurement');

    const india = JSON.parse(
      readFileSync(resolve(process.cwd(), 'data/validated/part2/economies/india.json'), 'utf-8'),
    ) as ProfileRecord;
    const eli5Insights = buildStructuredProfileInsights(india, 'eli5');
    expect(eli5Insights).toHaveLength(4);
    expect(eli5Insights[0]!.body).toContain('Imagine a group of companies in India with 100 jobs today');
    expect(eli5Insights[0]!.body).toContain('about 28 of those jobs');
    expect(eli5Insights[0]!.body).not.toContain('rotate');

    const transport = JSON.parse(
      readFileSync(resolve(process.cwd(), 'data/validated/part2/clusters/transport.json'), 'utf-8'),
    ) as ProfileRecord;
    const simInsights = buildStructuredProfileInsights(transport, 'simplified');
    expect(simInsights[0]!.body).toContain('1 percentage point lower than');
    expect(simInsights[0]!.body).not.toContain('1 percentage points');
    expect(simInsights[3]!.body).toContain('total workforce size to increase');
    expect(simInsights[3]!.body).not.toContain('posts the highest');
  });

  it('separates survey population from metric denominator across all 7 indicators, economy/region profiles, and operator formatting', async () => {
    const index = await loadGeoExplorerIndex();
    const indiaEntry = index.economies.find((e) => e.slug === 'india')!;
    const saEntry = index.regions.find((r) => r.slug === 'southern-asia')!;

    // Economy & region churn/skills records must NOT copy role/skill denominator into population
    const econChurn = buildGeoIndexProvenanceRecord(indiaEntry, 'labourChurnPct');
    expect(econChurn.population).toBe(GEO_SURVEY_POPULATION.economy);
    expect(econChurn.denominator).toContain('Covered formal jobs in profile roles');
    expect(econChurn.population).not.toBe(econChurn.denominator);

    const regChurn = buildGeoIndexProvenanceRecord(saEntry, 'labourChurnPct');
    expect(regChurn.population).toBe(GEO_SURVEY_POPULATION.region);
    expect(regChurn.denominator).toContain('headquartered');
    expect(regChurn.population).not.toBe(regChurn.denominator);

    // Every metric in GEO_METRIC_SPECS separates population vs role/skill/workforce bases properly
    for (const metric of [...MAP_SELECTABLE_METRICS, 'productivityIncreaseSharePct' as const]) {
      const econRec = buildGeoIndexProvenanceRecord(indiaEntry, metric);
      const regRec = buildGeoIndexProvenanceRecord(saEntry, metric);
      const aggEcon = buildAggregateGeoProvenanceRecord('economy', metric, 55);
      const aggReg = buildAggregateGeoProvenanceRecord('region', metric, 9);
      expect(econRec.population).toBe(GEO_SURVEY_POPULATION.economy);
      expect(regRec.population).toBe(GEO_SURVEY_POPULATION.region);
      expect(aggEcon.denominator).toBe(GEO_METRIC_SPECS[metric].denominatorEconomy);
      expect(aggReg.denominator).toBe(GEO_METRIC_SPECS[metric].denominatorRegion);
    }

    // Validated India & Southern Asia JSONs with denominator: null never conflate covered roles with surveyed firms
    const indiaJson = JSON.parse(
      readFileSync(resolve(process.cwd(), 'data/validated/part2/economies/india.json'), 'utf-8'),
    ) as ProfileRecord;
    const saJson = JSON.parse(
      readFileSync(resolve(process.cwd(), 'data/validated/part2/regions/southern-asia.json'), 'utf-8'),
    ) as ProfileRecord;

    const resolvedEconChurnDenom = resolveProvenanceDenominator(indiaJson.labourMarketChurn.entityPct);
    expect(resolvedEconChurnDenom).toContain('Covered formal jobs');
    expect(resolvedEconChurnDenom).toContain('distinct from surveyed employer count');

    const resolvedRegSkillDenom = resolveProvenanceDenominator(saJson.skillDisruption.entityPct);
    expect(resolvedRegSkillDenom).toContain('core workplace skills');
    expect(resolvedRegSkillDenom).toContain('distinct from employer count');

    // Presentation-layer operator formatting
    const rawPop = indiaJson.populationDefinition;
    expect(rawPop).toContain('>=100');
    expect(formatThresholdOperators(rawPop, 'eli5')).toContain('at least 100');
    expect(formatThresholdOperators(rawPop, 'simplified')).toContain('at least 20');
    expect(formatThresholdOperators(rawPop, 'eli5')).not.toContain('>=');
    expect(formatThresholdOperators(rawPop, 'detailed')).toContain('≥100');
    expect(formatThresholdOperators(rawPop, 'detailed')).toContain('≥20');
    expect(formatThresholdOperators(rawPop, 'detailed')).not.toContain('>=');
  });
});
