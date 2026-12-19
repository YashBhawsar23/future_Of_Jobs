import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  JobsDatasetSchema,
  MacrotrendsDatasetSchema,
  SkillsDatasetSchema,
} from '@schemas/datasets';
import { EntityRelationshipsDatasetSchema } from '@schemas/part2';
import { resolveHeatmapCellProvenance } from '@/lib/data/client';
import { getVerifiedEntityProfileCounts, TOTAL_PART2_UNIQUE_PROFILES } from '@/lib/data/entityCountsLookup';
import { selectOccupationHighlights } from '@/lib/data/stage5Adapters';
import {
  checkOccupationsComparable,
  filterAndSortOccupations,
  getUnmatchedAviationRoles,
} from '@/lib/data/stage6JobsAdapter';
import {
  buildHeatmapIndex,
  filterAndSortSkills,
  getSkillMetricValue,
} from '@/lib/data/stage6SkillsAdapter';
import { filterAndSortMacrotrends } from '@/lib/data/stage6TrendsAdapter';

function readJson(relPath: string): unknown {
  return JSON.parse(readFileSync(resolve(process.cwd(), relPath), 'utf-8'));
}

describe('Stage 6 Data Completeness, Filtering, Sorting & Provenance Lookups', () => {
  it('accounts for all 25 macrotrends and 5 families with multi-metric sorting', () => {
    const macro = MacrotrendsDatasetSchema.parse(
      readJson('data/validated/part1/macrotrends.json'),
    );
    expect(macro.families).toHaveLength(5);
    expect(macro.trends).toHaveLength(25);
    expect(macro.trendCombinations).toHaveLength(21);

    const techOnly = filterAndSortMacrotrends(macro.trends, {
      familyId: 'tech',
      sortBy: 'citation',
      direction: 'desc',
    });
    expect(techOnly.length).toBeGreaterThanOrEqual(4);
    expect(techOnly.every((t) => t.familyId === 'tech')).toBe(true);
    expect(techOnly[0]!.id).toBe('increasing-adoption-of-and-advances-in-generativ');

    const byImpactAsc = filterAndSortMacrotrends(macro.trends, {
      sortBy: 'impact',
      direction: 'asc',
    });
    expect(Number(byImpactAsc[0]!.netImpactPp.value)).toBeLessThan(0);
  });

  it('accounts for all 158 canonical occupations + 2 isolated Aviation roles + missing abs* isolation', () => {
    const jobs = JobsDatasetSchema.parse(readJson('data/validated/part1/occupations.json'));
    const er = EntityRelationshipsDatasetSchema.parse(
      readJson('data/validated/part2/entity-relationships.json'),
    );

    expect(jobs.occupations).toHaveLength(158);
    const unmatched = getUnmatchedAviationRoles(er);
    expect(unmatched).toHaveLength(2);
    expect(unmatched.map((u) => u.part2Label)).toEqual([
      'Commercial pilots',
      'Flight attendants',
    ]);

    const millionsRows = filterAndSortOccupations(jobs.occupations, { metric: 'millions' });
    expect(millionsRows).toHaveLength(30);

    const nurseMatches = filterAndSortOccupations(jobs.occupations, { query: 'nurses' });
    expect(nurseMatches.some((n) => n.name.toLowerCase().includes('nurses'))).toBe(true);

    // Compatibility check across a non-Top-15 and a Top-15 role preserves missing abs* distinction
    const pair = [jobs.occupations[0]!, millionsRows[0]!];
    const compat = checkOccupationsComparable(pair);
    expect(compat.comparable).toBe(true);
    expect(compat.note).toMatch(/Not in Top 15/i);
  });

  it('accounts for all 34 skills and resolves provenance deterministically for all 2,856 heatmap cells', () => {
    const skills = SkillsDatasetSchema.parse(readJson('data/validated/part1/skills.json'));
    expect(skills.skills).toHaveLength(34);
    expect(skills.categories).toHaveLength(5);

    const techSkills = filterAndSortSkills(skills.skills, {
      category: 'Technology skills',
      sortBy: 'netIncrease',
      direction: 'desc',
    });
    expect(techSkills.length).toBeGreaterThanOrEqual(5);
    expect(techSkills[0]!.id).toBe('ai-literacy');
    expect(getSkillMetricValue(techSkills[0]!, 'core2027')).toBe(53);

    const matrices = [
      skills.heatmaps.fig3_4_coreImportanceByIndustry,
      skills.heatmaps.fig3_8_skillEvolutionByIndustry,
      skills.heatmaps.fig3_12_hardToHireByIndustry,
    ] as const;

    let totalCells = 0;
    const seenIds = new Set<string>();
    for (const m of matrices) {
      expect(m.rows).toBe(34);
      expect(m.cols).toBe(28);
      expect(m.cells).toHaveLength(952);
      const indexed = buildHeatmapIndex(m);
      expect(indexed.skills).toHaveLength(34);
      expect(indexed.industries).toHaveLength(28);

      for (const cell of m.cells) {
        totalCells += 1;
        const prov = resolveHeatmapCellProvenance({
          figureId: m.figureId as 'Figure 3.4' | 'Figure 3.8' | 'Figure 3.12',
          sourcePage: m.sourcePage as 40 | 46 | 47 | 52,
          skillId: cell.skillId,
          skillName: cell.skillName,
          industryIndex: cell.industryIndex,
          industryName: cell.industryName,
          value: cell.value,
        });
        expect(prov.precision).toBe('colour_estimated');
        expect(prov.ledgerIds).toContain('VL-003');
        expect(seenIds.has(prov.recordId)).toBe(false);
        seenIds.add(prov.recordId);
      }
    }
    expect(totalCells).toBe(2856);
    expect(seenIds.size).toBe(2856);
  });

  it('distinguishes unique Part II profiles (<= 109) from section-entry occurrences and preserves Fig 2.3 provenance', () => {
    expect(TOTAL_PART2_UNIQUE_PROFILES).toBe(109);
    const aiCounts = getVerifiedEntityProfileCounts('skill', 'ai-literacy');
    expect(aiCounts).not.toBeNull();
    expect(aiCounts!.occurrenceCountAcross109Profiles).toBe(204);
    expect(aiCounts!.uniqueProfileCount).toBe(108);
    expect(aiCounts!.coreTodayProfileCount).toBe(96);
    expect(aiCounts!.skillsOnTheRiseProfileCount).toBe(108);

    const jobs = JobsDatasetSchema.parse(readJson('data/validated/part1/occupations.json'));
    const highlights = selectOccupationHighlights(jobs);
    expect(highlights.fastestGrowingPct[0]!.provenance.sourceFigure).toBe('Figure 2.2');
    expect(highlights.largestCreatedMillions[0]!.absProvenance?.sourceFigure).toBe('Figure 2.3');
    expect(highlights.largestCreatedMillions[0]!.absProvenance?.estimatedUncertainty).toBe('±0.2M');
  });
});
