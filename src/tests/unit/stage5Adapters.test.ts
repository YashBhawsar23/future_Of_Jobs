import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { JobsDatasetSchema } from '@schemas/datasets';
import {
  computeEmploymentScenario,
  DISCOVER_CATEGORIES,
  filterDiscoverCategories,
  selectOccupationHighlights,
} from '@/lib/data/stage5Adapters';

describe('Stage 5 Employment Scenario Calculations & Data Adapters', () => {
  it('computes accurate derived net and gross churn metrics from baseline and custom inputs', () => {
    const wefRef = computeEmploymentScenario({
      createdMillions: 217,
      displacedMillions: 128,
      formalBaseMillions: 1480,
    });
    expect(wefRef.netMillions).toBe(89);
    expect(wefRef.totalChurnMillions).toBe(345);
    expect(wefRef.stableMillions).toBe(1352);
    expect(wefRef.churnShareOfBasePct).toBe(23.3);
    expect(wefRef.netShareOfBasePct).toBe(6);

    const negativeNet = computeEmploymentScenario({
      createdMillions: 100,
      displacedMillions: 150,
    });
    expect(negativeNet.netMillions).toBe(-50);
    expect(negativeNet.totalChurnMillions).toBe(250);
  });

  it('keeps percentage rankings cleanly separated from absolute millions rankings on real DS-JOBS', () => {
    const raw = JSON.parse(
      readFileSync(resolve(process.cwd(), 'data/validated/part1/occupations.json'), 'utf-8'),
    );
    const jobs = JobsDatasetSchema.parse(raw);
    const highlights = selectOccupationHighlights(jobs);

    expect(highlights.fastestGrowingPct).toHaveLength(5);
    expect(highlights.fastestDecliningPct).toHaveLength(5);
    expect(highlights.largestCreatedMillions).toHaveLength(5);
    expect(highlights.largestDisplacedMillions).toHaveLength(5);

    expect(highlights.fastestGrowingPct[0]!.netPct).toBeGreaterThan(30);
    expect(highlights.fastestDecliningPct[0]!.netPct).toBeLessThan(-20);
    expect(highlights.largestCreatedMillions[0]!.absNetMillions).toBeGreaterThan(10);
    expect(highlights.largestDisplacedMillions[0]!.absNetMillions).toBeLessThan(-5);
  });

  it('filters Discover categories by search text and module availability status cleanly', () => {
    expect(filterDiscoverCategories(DISCOVER_CATEGORIES, '', 'all').length).toBe(
      DISCOVER_CATEGORIES.length,
    );
    const liveOnly = filterDiscoverCategories(DISCOVER_CATEGORIES, '', 'available');
    expect(liveOnly.every((c) => c.status === 'available')).toBe(true);
    expect(liveOnly.some((c) => c.route === '/overview')).toBe(true);

    const countryMatches = filterDiscoverCategories(DISCOVER_CATEGORIES, 'countries', 'all');
    expect(countryMatches.some((c) => c.id === 'cat-economies')).toBe(true);

    expect(filterDiscoverCategories(DISCOVER_CATEGORIES, 'zzzz-nonexistent', 'all')).toEqual([]);
  });
});
