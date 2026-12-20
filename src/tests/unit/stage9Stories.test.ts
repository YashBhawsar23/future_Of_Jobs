import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildTraining100WorkerModel } from '@/lib/data/stage8cWorkforceAdapter';
import type { Part1DatasetMap } from '@/lib/data/client';
import {
  estimateReadingMinutes,
  filterStoryCatalog,
  findStoryById,
  findStoryBySlug,
  getAdjacentStories,
  GUIDED_READING_PATH,
  STORY_CATALOG,
  STORY_CATEGORIES,
} from '@/lib/stories/storyCatalog';
import { STORY_CONTENT_BY_ID } from '@/lib/stories/storyContent';

function loadJson<T>(relPath: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), relPath), 'utf-8')) as T;
}

describe('Stage 9 Interactive Stories — Catalog, Content & Statistical Invariants', () => {
  it('defines exactly 14 unique stories with unique slugs and full content definitions', () => {
    expect(STORY_CATALOG).toHaveLength(14);
    const ids = new Set(STORY_CATALOG.map((s) => s.storyId));
    const slugs = new Set(STORY_CATALOG.map((s) => s.slug));
    expect(ids.size).toBe(14);
    expect(slugs.size).toBe(14);

    for (const entry of STORY_CATALOG) {
      const content = STORY_CONTENT_BY_ID[entry.storyId];
      expect(content, `Missing content definition for ${entry.storyId}`).toBeDefined();
      expect(content!.beats.length).toBeGreaterThanOrEqual(4);
      expect(content!.supportedTakeaways.length).toBeGreaterThanOrEqual(3);
      expect(content!.prohibitedConclusions.length).toBeGreaterThanOrEqual(3);
      expect(content!.relatedExplorers.length).toBeGreaterThanOrEqual(2);

      // Every beat MUST have distinct Easy, Standard, and Detailed copy
      for (const beat of content!.beats) {
        expect(beat.body.eli5.trim().length).toBeGreaterThan(20);
        expect(beat.body.simplified.trim().length).toBeGreaterThan(20);
        expect(beat.body.detailed.trim().length).toBeGreaterThan(20);
        expect(beat.body.eli5).not.toBe(beat.body.detailed);
      }

      // Related story links must all resolve to real stories
      for (const relId of entry.relatedStoryIds) {
        expect(findStoryById(relId), `Invalid relatedStoryId ${relId} on ${entry.storyId}`).toBeDefined();
      }
    }
  });

  it('covers all 7 overlapping categories and a valid guided reading path', () => {
    expect(STORY_CATEGORIES).toHaveLength(7);
    for (const cat of STORY_CATEGORIES) {
      const matches = filterStoryCatalog(STORY_CATALOG, cat, '');
      expect(matches.length, `Category "${cat}" should contain at least 1 story`).toBeGreaterThan(0);
    }

    expect(GUIDED_READING_PATH.length).toBeGreaterThanOrEqual(5);
    for (const id of GUIDED_READING_PATH) {
      expect(findStoryById(id)).toBeDefined();
    }
  });

  it('validates canonical explorer slugs referenced by stories against validated JSON datasets', () => {
    const skills = loadJson<{ skills: { id: string }[] }>('data/validated/part1/skills.json');
    const skillIds = new Set(skills.skills.map((s) => s.id));

    for (const entry of STORY_CATALOG) {
      if (entry.targetCta.startsWith('/skills/')) {
        const slug = entry.targetCta.replace('/skills/', '').split(/[?#]/)[0]!;
        expect(skillIds.has(slug), `Broken skill slug in ${entry.storyId}: ${slug}`).toBe(true);
      }
    }
    expect(findStoryById('ST-08')?.targetCta).toBe('/skills/analytical-and-systems-thinking');
  });

  it('matches headline global employment, 100-worker, and GenAI figures directly from validated JSONs', () => {
    const globalEmp = loadJson<Part1DatasetMap['global-employment']>(
      'data/validated/part1/global-employment.json',
    );
    const byMetric = (m: string) =>
      Number(globalEmp.headlineProjections.find((r) => r.metricId === m)?.value);
    expect(byMetric('covered_formal_workforce_base')).toBe(1480);
    expect(byMetric('projected_jobs_created_millions')).toBe(217);
    expect(byMetric('projected_jobs_displaced_millions')).toBe(128);
    expect(byMetric('projected_net_growth_millions')).toBe(89);
    expect(217 - 128).toBe(89);
    expect(217 + 128).toBe(345);

    const training = loadJson<Part1DatasetMap['training-and-roi']>(
      'data/validated/part1/training-and-roi.json',
    );
    const model = buildTraining100WorkerModel(training);
    expect(model.totalSum).toBe(100);
    expect(model.needTrainingCount).toBe(64);
    expect(model.unmetCount).toBe(14);
    expect(model.conditionalUnmetSharePct).toBe(21.9);

    const occ = loadJson<Part1DatasetMap['occupations']>('data/validated/part1/occupations.json');
    const agri = occ.occupations.find((o) => o.id === 'agricultural-workers');
    const nurses = occ.occupations.find((o) => o.id === 'nurses');
    const cashiers = occ.occupations.find((o) => o.id === 'cashiers');
    expect(agri?.absNetMillions?.value).toBe(12);
    expect(nurses?.absNetMillions?.value).toBe(8.4);
    expect(cashiers?.absNetMillions?.value).toBe(-11);
  });

  it('supports deterministic filtering, adjacent lookup, invalid slug, and reading-time helpers', () => {
    expect(findStoryBySlug('does-not-exist-story')).toBeUndefined();
    expect(findStoryBySlug('workforce-of-100-people')?.storyId).toBe('ST-05');

    const { prev, next } = getAdjacentStories('ST-01');
    expect(prev).toBeNull();
    expect(next?.storyId).toBe('ST-02');

    const lastAdj = getAdjacentStories('ST-14');
    expect(lastAdj.prev?.storyId).toBe('ST-13');
    expect(lastAdj.next).toBeNull();

    const filtered = filterStoryCatalog(STORY_CATALOG, 'All', 'nursing');
    expect(filtered.some((s) => s.storyId === 'ST-13')).toBe(true);
    expect(filterStoryCatalog(STORY_CATALOG, 'All', 'zzz-nonexistent')).toHaveLength(0);

    expect(estimateReadingMinutes(100)).toBe(2);
    expect(estimateReadingMinutes(800)).toBe(4);
  });
});
