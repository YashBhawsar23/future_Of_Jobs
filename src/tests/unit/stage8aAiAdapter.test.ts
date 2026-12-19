import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  AiTransformationDatasetSchema,
  ExternalResearchDatasetSchema,
  JobsDatasetSchema,
  MacrotrendsDatasetSchema,
  SkillsDatasetSchema,
} from '@schemas/datasets';
import { describe, expect, it } from 'vitest';
import type { GeoExplorerIndex } from '@/lib/data/stage7aGeoAdapter';
import type { SectorExplorerIndex } from '@/lib/data/stage7bSectorAdapter';
import {
  assignTiedRanks,
  buildAiHeadlineCards,
  buildAiRiskRows,
  buildDeploymentCohorts,
  buildMergedAiOccupations,
  buildProductivityGapComparison,
  buildTable51Groups,
  computeSkillAxisScale,
  extractTechMacroJobRows,
  filterAiOccupations,
  getAiGeoRankings,
  getAiSectorRankings,
  ILLUSTRATIVE_AI_SCENARIOS,
} from '@/lib/data/stage8aAiAdapter';

function loadJson<T>(relPath: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), relPath), 'utf-8')) as T;
}

describe('Stage 8A AI & Automation Explorer Adapter', () => {
  const ai = AiTransformationDatasetSchema.parse(
    loadJson('data/validated/part1/ai-transformation.json'),
  );
  const macro = MacrotrendsDatasetSchema.parse(
    loadJson('data/validated/part1/macrotrends.json'),
  );
  const jobs = JobsDatasetSchema.parse(loadJson('data/validated/part1/occupations.json'));
  const skills = SkillsDatasetSchema.parse(loadJson('data/validated/part1/skills.json'));
  const ext = ExternalResearchDatasetSchema.parse(
    loadJson('data/validated/part1/external-research.json'),
  );
  const sectorIdx = loadJson<SectorExplorerIndex>('data/metadata/sectorExplorerIndex.json');
  const geoIdx = loadJson<GeoExplorerIndex>('data/metadata/geoExplorerIndex.json');

  it('builds verified headline KPI cards with accurate precision, derived traces & distinct denominators', () => {
    const cards = buildAiHeadlineCards(ai, macro, skills, ext);
    expect(cards).toHaveLength(4);
    expect(cards[0]!.valueDisplay).toBe('60%');
    expect(cards[0]!.precision).toBe('explicitly_published');
    expect(cards[0]!.unitScope).toBe('% of surveyed employers');

    expect(cards[1]!.valueDisplay).toBe('79%');
    expect(cards[1]!.precision).toBe('derived');
    expect(cards[1]!.calculationTrace?.formula).toContain('= 79%');
    expect(cards[1]!.unitScope).toBe('% of reported roles (weighted)');

    expect(cards[2]!.valueDisplay).toBe('71% vs 51%');
    expect(cards[2]!.precision).toBe('derived');
    expect(cards[2]!.calculationTrace?.inputs).toHaveLength(2);
    expect(cards[2]!.records.some((r) => r.recordId.includes('ADP-B5-3'))).toBe(true);
    expect(cards[2]!.records.some((r) => r.recordId.startsWith('AI-510'))).toBe(true);

    expect(cards[3]!.valueDisplay).toBe('82%');
    expect(cards[3]!.precision).toBe('explicitly_published');
    expect(cards[3]!.title.detailed).not.toContain('VL-');
    expect(cards.every((c) => c.records.every((r) => r.population && r.denominator))).toBe(true);
  });

  it('supports pp vs % skill axes and negative net changes cleanly', () => {
    const posScale = computeSkillAxisScale([12, 77], ' pp');
    expect(posScale.hasNegative).toBe(false);
    expect(posScale.ticks).toEqual([0, 25, 50, 75, 100]);
    expect(posScale.unitSuffix).toBe(' pp');

    const signedScale = computeSkillAxisScale([-18, 42, 77], ' pp');
    expect(signedScale.hasNegative).toBe(true);
    expect(signedScale.negBound).toBe(25);
    expect(signedScale.posBound).toBe(100);
    expect(signedScale.ticks).toEqual([-25, 0, 50, 100]);
  });

  it('assigns tied competition ranks for equal Fig 5.13 employer strategy shares', () => {
    const strategies = ai.productivityStrategies.map((s) => ({
      id: s.recordId,
      val: Number(s.value ?? 0),
    }));
    const ranked = assignTiedRanks(strategies, (s) => s.val, 0);
    const twentyPctRows = ranked.filter((r) => r.item.val === 20);
    expect(twentyPctRows).toHaveLength(2);
    expect(twentyPctRows.every((r) => r.isTied && r.displayRank === 6)).toBe(true);
  });

  it('extracts Fig 2.6 tech macrotrends preserving published net vs geometry gross and non-additivity', () => {
    const { rows, notAttributed } = extractTechMacroJobRows(macro);
    expect(rows).toHaveLength(8);
    const genAi = rows.find((r) => r.id === 'increasing-adoption-of-and-advances-in-generativ');
    expect(genAi).toBeDefined();
    expect(genAi!.createdMillions).toBe(18.65);
    expect(genAi!.displacedMillions).toBe(18.27);
    expect(genAi!.netMillions).toBe(0.4);
    expect(notAttributed.createdM).toBe(67);
    expect(notAttributed.displacedM).toBe(48);
  });

  it('builds Fig 5.11 deployment allocations and Table 5.1 emerging AI tasks with VL-007 provenance', () => {
    const cohorts = buildDeploymentCohorts(ai);
    expect(cohorts).toHaveLength(4);
    const global = cohorts.find((c) => c.groupKey === 'Global')!;
    expect(global.activeDeploymentSumPct).toBe(79);
    expect(global.sumPct).toBe(99);

    const t51 = buildTable51Groups(ai);
    expect(t51.groups.map((g) => g.group)).toEqual([
      'Exploit',
      'Run',
      'Shape',
      'Assure',
      'Unclassified',
    ]);
    expect(t51.groups[0]!.groupSharePct).toBe(44);
    expect(t51.provenanceRecord.ledgerIds).toContain('VL-007');
    expect(t51.provenanceRecord.unit).toContain('multiple-response');
  });

  it('merges 158 canonical occupations cleanly with 33 Fig 5.12 labeled points + 45 anonymous dots', () => {
    const merged = buildMergedAiOccupations(jobs, ai);
    expect(merged.occupations).toHaveLength(158);
    expect(merged.labeledCount).toBe(33);
    expect(merged.unlabeledPointsCount).toBe(45);

    const indexedOnly = filterAiOccupations(merged.occupations, {
      query: '',
      outlook: 'all',
      depthFilter: 'indexed',
      sortBy: 'depthDesc',
    });
    expect(indexedOnly).toHaveLength(33);
    expect(indexedOnly[0]!.name).toBe('Software testers');
    expect(indexedOnly[0]!.aiDepthScore).toBe(3.48);

    const unindexedOnly = filterAiOccupations(merged.occupations, {
      query: '',
      outlook: 'all',
      depthFilter: 'unindexed',
      sortBy: 'name',
    });
    expect(unindexedOnly).toHaveLength(125);
  });

  it('builds productivity gap (71% vs 51% ADP) and Fig 5.14 risk posture stacks accurately', () => {
    const prod = buildProductivityGapComparison(ai, ext);
    expect(prod.employerIncreaseSum).toBe(71);
    expect(prod.adpEmployeeIncreaseSum).toBe(51);
    expect(prod.buckets).toHaveLength(7);
    const growSum = prod.buckets
      .filter((b) => b.bucket.startsWith('Increase'))
      .reduce((acc, b) => acc + b.employerGrowingPct, 0);
    const decSum = prod.buckets
      .filter((b) => b.bucket.startsWith('Increase'))
      .reduce((acc, b) => acc + b.employerDecliningPct, 0);
    expect(growSum).toBe(80);
    expect(decSum).toBe(60);

    const risks = buildAiRiskRows(ai);
    expect(risks).toHaveLength(4);
    const skillErosion = risks.find((r) => r.riskName === 'Workforce skill erosion')!;
    expect(skillErosion.activelyPct).toBe(29);
    expect(skillErosion.observingPct).toBe(53);
    expect(skillErosion.irrelevantPct).toBe(18);
  });

  it('ranks sector and geographic AI metrics with competition ties while isolating Economy vs Region', () => {
    const indRank = getAiSectorRankings(sectorIdx.industries, 'aiMacrotrendPct', 'all');
    expect(indRank.ranked).toHaveLength(28);
    expect(indRank.globalBenchmark).toBe(60.1);
    expect(indRank.ranked[0]!.item.entry.slug).toBe('telecommunications');

    const econRank = getAiGeoRankings(geoIdx.economies, 'economy', 'aiMacrotrendPct', 'all', '');
    expect(econRank.ranked).toHaveLength(55);
    expect(econRank.ranked[0]!.item.record.datasetId).toBe('DS-P2-ECONOMY');

    const regRank = getAiGeoRankings(geoIdx.regions, 'region', 'aiMacrotrendPct', 'all', '');
    expect(regRank.ranked).toHaveLength(9);
    expect(regRank.ranked[0]!.item.record.datasetId).toBe('DS-P2-REGION');
    expect(regRank.ranked[0]!.item.record.ledgerIds).toContain('VL-019');
  });

  it('keeps educational task scenario items purely qualitative without fabricated task percentages', () => {
    expect(ILLUSTRATIVE_AI_SCENARIOS.length).toBeGreaterThanOrEqual(10);
    for (const s of ILLUSTRATIVE_AI_SCENARIOS) {
      expect(s.modes).toHaveLength(3);
      for (const m of s.modes) {
        const allText = [
          ...m.aiAssistedTasks,
          ...m.humanJudgmentTasks,
          ...m.collaborativeTasks,
          ...m.oversightCheckpoints,
        ].join(' ');
        expect(allText).not.toMatch(/\d+%/);
      }
    }
  });
});
