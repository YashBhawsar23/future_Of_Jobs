import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ProfileRecordSchema } from '@schemas/part2';
import { describe, expect, it } from 'vitest';
import { checkComparisonCompatibility } from '@/lib/data/compatibility';
import { getVerifiedEntityProfileCounts } from '@/lib/data/entityCountsLookup';
import { buildDivergingTicks } from '@/components/charts/HorizontalScaleTrack';
import {
  assignTiedRanks,
  buildAggregateSectorProvenanceRecord,
  buildSectorIndexProvenanceRecord,
  buildStructuredProfileInsights,
  CLUSTER_COMPARE_PRESETS,
  computeSectorHeadlineSummary,
  filterAndSortSectorEntries,
  getSectorUiVocabulary,
  INDUSTRY_COMPARE_PRESETS,
  SECTOR_METRIC_DENOMINATORS,
  SECTOR_RANKABLE_METRICS,
  SECTOR_SURVEY_POPULATION,
  validateProfileSectorIntegrity,
  type SectorExplorerIndex,
} from '@/lib/data/stage7bSectorAdapter';

function readSectorIndexFixture(): SectorExplorerIndex {
  const raw = readFileSync(resolve(process.cwd(), 'data/metadata/sectorExplorerIndex.json'), 'utf-8');
  return JSON.parse(raw) as SectorExplorerIndex;
}

describe('stage7bSectorAdapter & Verified Industry/Cluster Index', () => {
  it('verifies sectorExplorerIndex has exact 28 industries, 17 clusters, and 1:N Table A1 partition', () => {
    const idx = readSectorIndexFixture();
    expect(idx.counts.industries).toBe(28);
    expect(idx.counts.clusters).toBe(17);
    expect(idx.industries).toHaveLength(28);
    expect(idx.clusters).toHaveLength(17);

    // Every industry belongs to exactly one cluster cleanly
    const assignedFromClusters = new Set<string>();
    for (const c of idx.clusters) {
      expect(c.relatedIndustrySlugs.length).toBeGreaterThanOrEqual(1);
      for (const s of c.relatedIndustrySlugs) {
        expect(assignedFromClusters.has(s)).toBe(false);
        assignedFromClusters.add(s);
      }
    }
    expect(assignedFromClusters.size).toBe(28);

    // Preserves zero nulls on 7 headline metrics
    for (const entry of [...idx.industries, ...idx.clusters]) {
      for (const key of SECTOR_RANKABLE_METRICS) {
        expect(entry.metrics[key].value).not.toBeNull();
      }
    }
  });

  it('filters by search, category group, cluster slug, and sorts correctly across all 7 metrics', () => {
    const idx = readSectorIndexFixture();

    const searchAviation = filterAndSortSectorEntries(idx.industries, {
      query: 'pilot',
      sortBy: 'name',
      sortDir: 'asc',
    });
    expect(searchAviation.some((e) => e.slug === 'aviation')).toBe(true);

    const healthcareCluster = filterAndSortSectorEntries(idx.industries, {
      query: '',
      clusterSlug: 'healthcare',
      sortBy: 'name',
      sortDir: 'asc',
    });
    expect(healthcareCluster.map((e) => e.slug).sort()).toEqual([
      'care-personal-and-social-services',
      'healthcare',
    ]);

    const sortedByChurn = filterAndSortSectorEntries(idx.industries, {
      query: '',
      sortBy: 'labourChurnPct',
      sortDir: 'desc',
    });
    expect(sortedByChurn[0]?.slug).toBe('care-personal-and-social-services');
    expect(sortedByChurn[0]?.metrics.labourChurnPct.value).toBe(34);
    expect(sortedByChurn[sortedByChurn.length - 1]?.slug).toBe('aviation');
    expect(sortedByChurn[sortedByChurn.length - 1]?.metrics.labourChurnPct.value).toBe(12);

    const headline = computeSectorHeadlineSummary(idx.industries);
    expect(headline.total).toBe(28);
    expect(headline.highestChurn?.entries[0]?.slug).toBe('care-personal-and-social-services');
    expect(headline.highestSkillDisruption?.entries[0]?.slug).toBe(
      'media-entertainment-and-sport',
    );
  });

  it('keeps survey population and metric denominator distinct (VL-023) & verifies provenance records', () => {
    const idx = readSectorIndexFixture();
    const aviation = idx.industries.find((e) => e.slug === 'aviation')!;

    const churnProv = buildSectorIndexProvenanceRecord(aviation, 'labourChurnPct');
    expect(churnProv.industry).toBe('Aviation');
    expect(churnProv.population).toBe(SECTOR_SURVEY_POPULATION.industry);
    expect(churnProv.denominator).toBe(SECTOR_METRIC_DENOMINATORS.labourChurnPct.industry);
    expect(churnProv.denominator).not.toBe(churnProv.population);
    expect(churnProv.ledgerIds).toContain('VL-002');
    expect(churnProv.ledgerIds).toContain('VL-018');

    const aggProv = buildAggregateSectorProvenanceRecord('industry_cluster', 'skillDisruptionPct', 17);
    expect(aggProv.industry).toBe('17 WEF Profiled Industry Clusters');
    expect(aggProv.sourceTable).toBe('Annex Table A1');
    expect(aggProv.denominator).toBe(SECTOR_METRIC_DENOMINATORS.skillDisruptionPct.industry_cluster);
  });

  it('enforces comparison compatibility between same-type profiles and blocks mixed-type comparisons', () => {
    expect(checkComparisonCompatibility('industry', 'industry').compatible).toBe(true);
    expect(checkComparisonCompatibility('industry_cluster', 'industry_cluster').compatible).toBe(true);
    expect(checkComparisonCompatibility('industry', 'industry_cluster').compatible).toBe(false);
    expect(checkComparisonCompatibility('industry', 'economy').compatible).toBe(false);
  });

  it('preserves VL-017 (<6 key roles), VL-018 (missing Aviation benchmarks), and VL-020 (0.0% AI productivity)', () => {
    const aviationRaw = JSON.parse(
      readFileSync(resolve(process.cwd(), 'data/validated/part2/industries/aviation.json'), 'utf-8'),
    );
    const aviation = ProfileRecordSchema.parse(aviationRaw);
    const avIntegrity = validateProfileSectorIntegrity(aviation);
    expect(avIntegrity.hasIncompleteKeyRoles).toBe(false);
    expect(avIntegrity.missingRoleBenchmarksCount).toBe(2);

    const investorsRaw = JSON.parse(
      readFileSync(
        resolve(process.cwd(), 'data/validated/part2/industries/institutional-and-private-investors.json'),
        'utf-8',
      ),
    );
    const investors = ProfileRecordSchema.parse(investorsRaw);
    expect(investors.keyRoles).toHaveLength(4);
    expect(validateProfileSectorIntegrity(investors).hasIncompleteKeyRoles).toBe(true);

    const aeroRaw = JSON.parse(
      readFileSync(
        resolve(process.cwd(), 'data/validated/part2/industries/aerospace-and-defense.json'),
        'utf-8',
      ),
    );
    const aero = ProfileRecordSchema.parse(aeroRaw);
    expect(validateProfileSectorIntegrity(aero).hasZeroWidthProductivityException).toBe(true);
  });

  it('validates all comparison presets exist in sectorExplorerIndex and includes industry/cluster entity counts', () => {
    const idx = readSectorIndexFixture();
    const indSlugs = new Set(idx.industries.map((i) => i.slug));
    const clSlugs = new Set(idx.clusters.map((c) => c.slug));

    for (const p of INDUSTRY_COMPARE_PRESETS) {
      for (const s of p.slugs) expect(indSlugs.has(s)).toBe(true);
    }
    for (const p of CLUSTER_COMPARE_PRESETS) {
      for (const s of p.slugs) expect(clSlugs.has(s)).toBe(true);
    }

    const aiLiteracyCounts = getVerifiedEntityProfileCounts('skill', 'ai-literacy');
    expect(aiLiteracyCounts).not.toBeNull();
    expect(aiLiteracyCounts?.industrySlugs?.length).toBeGreaterThan(0);
    expect(aiLiteracyCounts?.clusterSlugs?.length).toBeGreaterThan(0);

    const eli5 = getSectorUiVocabulary('eli5');
    expect(eli5.headcountRule).toMatch(/same size/i);
    expect(eli5.clusterDistinction).toMatch(/not cities or geographic hubs/i);
  });

  it('assigns competition-tied rankings cleanly, keeps skill denominators separate, and validates rounding + diverging ticks', () => {
    const idx = readSectorIndexFixture();
    const sortedByChurn = filterAndSortSectorEntries(idx.industries, {
      query: '',
      sortBy: 'labourChurnPct',
      sortDir: 'desc',
    });
    const ranked = assignTiedRanks(sortedByChurn, (r) => r.metrics.labourChurnPct.value, 0);
    // Industries with 28% churn share tied rank =4 cleanly instead of strict 4, 5, 6
    const tied28 = ranked.filter((x) => x.item.metrics.labourChurnPct.value === 28);
    expect(tied28).toHaveLength(3);
    for (const r of tied28) {
      expect(r.displayRank).toBe(4);
      expect(r.isTied).toBe(true);
    }

    // Skill disruption denominator stays distinct from employer survey count (VL-023)
    expect(SECTOR_METRIC_DENOMINATORS.skillDisruptionPct.industry).toMatch(
      /Existing core workplace skills evaluated/i,
    );
    expect(SECTOR_METRIC_DENOMINATORS.skillDisruptionPct.industry).toMatch(
      /distinct from employer count/i,
    );

    // Auditing IT Services rounding discrepancies (Sales +19.5 - 3.0 -> Net 16, Devs +14.7 - 14.2 -> Net 0)
    const itRaw = JSON.parse(
      readFileSync(
        resolve(process.cwd(), 'data/validated/part2/industries/information-and-technology-services.json'),
        'utf-8',
      ),
    );
    const itProf = ProfileRecordSchema.parse(itRaw);
    const sales = itProf.keyRoles.find((r) => r.roleName.includes('Sales'))!;
    expect(sales.jobCreationPct.value).toBe(19.5);
    expect(sales.jobDisplacementPct.value).toBe(3);
    expect(sales.netGrowthPrintedPp.value).toBe(16);

    const devs = itProf.keyRoles.find((r) => r.roleName.includes('Software'))!;
    expect(devs.jobCreationPct.value).toBe(14.7);
    expect(devs.jobDisplacementPct.value).toBe(14.2);
    expect(devs.netGrowthPrintedPp.value).toBe(0);

    // Diverging scale accommodates extreme >100% rates cleanly without clipping
    expect(buildDivergingTicks(50, 50)).toEqual([-50, -25, 0, 25, 50]);
    expect(buildDivergingTicks(50, 150)).toEqual([-50, -25, 0, 50, 100, 150]);

    // Qualified key-role prose avoids plural noun + singular verb grammar bugs
    const avRaw = JSON.parse(
      readFileSync(resolve(process.cwd(), 'data/validated/part2/industries/aviation.json'), 'utf-8'),
    );
    const avProf = ProfileRecordSchema.parse(avRaw);
    const avInsights = buildStructuredProfileInsights(avProf, 'simplified');
    const roleInsight = avInsights.find((i) => i.title.includes('key role'))!;
    expect(roleInsight.body).not.toMatch(/Commercial pilots leads/i);
    expect(roleInsight.body).toMatch(/published key roles/i);
  });
});
