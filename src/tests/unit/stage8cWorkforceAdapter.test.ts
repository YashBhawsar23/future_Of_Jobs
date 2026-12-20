import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Part1DatasetMap } from '@/lib/data/client';
import type { GeoExplorerIndex } from '@/lib/data/stage7aGeoAdapter';
import type { SectorExplorerIndex } from '@/lib/data/stage7bSectorAdapter';
import {
  buildAdpPracticeRankPairs,
  buildIndustryUpskillingRows,
  buildRoiVsTrainingRows,
  buildSkillAssessmentRows,
  buildStrategyRows,
  buildTalentLocationByTrendMatrix,
  buildTalentManagementPractices,
  buildTraining100WorkerModel,
  buildWorkforceSizeRows,
  EVERYDAY_WORKFORCE_SCENARIOS,
  WORKFORCE_MISCONCEPTIONS,
} from '@/lib/data/stage8cWorkforceAdapter';

function loadJson<T>(relPath: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), relPath), 'utf-8')) as T;
}

describe('Stage 8C Workforce Training & Strategies Adapter', () => {
  const training = loadJson<Part1DatasetMap['training-and-roi']>(
    'data/validated/part1/training-and-roi.json',
  );
  const strategies = loadJson<Part1DatasetMap['workforce-strategies']>(
    'data/validated/part1/workforce-strategies.json',
  );
  const ext = loadJson<Part1DatasetMap['external-research']>(
    'data/validated/part1/external-research.json',
  );
  const jobs = loadJson<Part1DatasetMap['occupations']>('data/validated/part1/occupations.json');
  const skills = loadJson<Part1DatasetMap['skills']>('data/validated/part1/skills.json');
  const sector = loadJson<SectorExplorerIndex>('data/metadata/sectorExplorerIndex.json');
  const geo = loadJson<GeoExplorerIndex>('data/metadata/geoExplorerIndex.json');

  const occIds = new Set(jobs.occupations.map((o) => o.id));
  const skillIds = new Set(skills.skills.map((s) => s.id));
  const indSlugs = new Set(sector.industries.map((i) => i.slug));

  it('computes exact Figure 3.15 100-worker counts and derived denominators without conflation', () => {
    const model = buildTraining100WorkerModel(training);
    expect(model.buckets.map((b) => b.count)).toEqual([36, 31, 19, 14]);
    expect(model.totalSum).toBe(100);
    expect(model.needTrainingCount).toBe(64);
    expect(model.expectedTrainedCount).toBe(50);
    expect(model.unmetCount).toBe(14);
    expect(model.conditionalUnmetSharePct).toBe(21.9);
  });

  it('preserves unnormalized PDF sums for Fig 3.16 and Fig 5.1 and multi-select Fig 5.3 shares', () => {
    const indUp = buildIndustryUpskillingRows(training);
    expect(indUp).toHaveLength(28);
    expect(indUp.some((r) => r.sumPct !== 100)).toBe(true);
    expect(indUp.every((r) => r.sumPct >= 99 && r.sumPct <= 101)).toBe(true);

    const sizeRows = buildWorkforceSizeRows(strategies);
    expect(sizeRows).toHaveLength(29);
    expect(sizeRows.some((r) => r.sumPct === 98 || r.sumPct === 101)).toBe(true);

    const stratRows = buildStrategyRows(strategies);
    expect(stratRows).toHaveLength(9);
    const sum = stratRows.reduce((acc, r) => acc + r.valuePct, 0);
    expect(sum).toBeGreaterThan(200); // multi-select question exceeds 100%
    expect(stratRows[0]?.valuePct).toBe(59);
  });

  it('preserves null values in Fig 5.8 and Fig 5.5, and precision estimates in Fig 3.18', () => {
    const assess = buildSkillAssessmentRows(strategies);
    expect(assess).toHaveLength(8);
    const certs = assess.find((r) => /Professional certifications/i.test(r.approach));
    expect(certs?.y2023).toBeNull();
    expect(certs?.y2025).toBeNull();
    expect(certs?.y2027).toBe(42);
    expect(certs?.delta23to27).toBeNull();

    const degrees = assess.find((r) => /university degree/i.test(r.approach));
    expect(degrees?.y2023).toBe(45);
    expect(degrees?.y2027).toBe(23);
    expect(degrees?.delta23to27).toBe(-22);

    const locMatrix = buildTalentLocationByTrendMatrix(strategies);
    expect(locMatrix.drivers).toHaveLength(23);
    expect(locMatrix.factors).toHaveLength(6);
    expect(locMatrix.missingPairsCount).toBe(locMatrix.totalPossiblePairs - strategies.talentLocationByTrend.length);

    const roi = buildRoiVsTrainingRows(training);
    expect(roi).toHaveLength(28);
    expect(roi.every((r) => r.trainedRecord.precision === 'geometry_estimated')).toBe(true);
    expect(roi.every((r) => r.roiRecord.precision === 'geometry_estimated')).toBe(true);
  });

  it('builds isolated ADP Box 5.2 rank pairs and 16 talent management practices', () => {
    const pairs = buildAdpPracticeRankPairs(ext);
    expect(pairs).toHaveLength(14);
    const wages = pairs.find((p) => /higher wages/i.test(p.practice));
    expect(wages?.employeeRank).toBe(1);
    expect(wages?.employerRank).toBe(4);
    expect(wages?.employeePriorityLead).toBe(3);

    const practices = buildTalentManagementPractices(strategies);
    expect(practices).toHaveLength(16);
    expect(practices[0]?.valuePct).toBe(47);
  });

  it('keeps all 10 everyday workforce scenarios canonical, balanced, and non-fabricated (GA-015)', () => {
    expect(EVERYDAY_WORKFORCE_SCENARIOS).toHaveLength(10);
    expect(WORKFORCE_MISCONCEPTIONS).toHaveLength(7);
    expect(geo.economies).toHaveLength(55);
    expect(sector.industries).toHaveLength(28);

    for (const sc of EVERYDAY_WORKFORCE_SCENARIOS) {
      expect(occIds.has(sc.canonicalOccupationId), `Bad occ: ${sc.canonicalOccupationId}`).toBe(true);
      expect(indSlugs.has(sc.canonicalIndustrySlug), `Bad ind: ${sc.canonicalIndustrySlug}`).toBe(true);
      for (const sk of sc.linkedSkills) {
        expect(skillIds.has(sk.id), `Bad skill: ${sk.id}`).toBe(true);
      }
      // Never invent salaries ($) in qualitative scenarios
      expect(
        `${sc.workplaceChange} ${sc.whyTrainingMatters} ${sc.upskillingVsReskilling} ${sc.possibleEmployerSupport} ${sc.practicalBarriers} ${sc.importantLimitations}`,
      ).not.toMatch(/\$/);
      expect(sc.importantLimitations).toMatch(/illustrative/i);
    }

    const techCount = EVERYDAY_WORKFORCE_SCENARIOS.filter((s) => s.sectorLabel === 'Technology').length;
    expect(techCount).toBe(1);
  });
});
