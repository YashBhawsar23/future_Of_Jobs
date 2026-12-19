import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildCompareHref,
  normalizeCompareIds,
  parseCompareParam,
  pickFallbackCompareSlug,
} from '@/lib/data/compareParams';
import type { GeoExplorerIndex } from '@/lib/data/stage7aGeoAdapter';
import type { SectorExplorerIndex } from '@/lib/data/stage7bSectorAdapter';
import { ILLUSTRATIVE_AI_SCENARIOS } from '@/lib/data/stage8aAiAdapter';

function loadJson<T>(relPath: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), relPath), 'utf-8')) as T;
}

describe('Stage 8A-GA-R Canonical Entity Link & Comparison Deduplication Integrity', () => {
  const jobs = loadJson<{ occupations: { id: string }[] }>('data/validated/part1/occupations.json');
  const skills = loadJson<{ skills: { id: string }[] }>('data/validated/part1/skills.json');
  const macro = loadJson<{ trends: { id: string }[] }>('data/validated/part1/macrotrends.json');
  const geo = loadJson<GeoExplorerIndex>('data/metadata/geoExplorerIndex.json');
  const sector = loadJson<SectorExplorerIndex>('data/metadata/sectorExplorerIndex.json');

  const jobIds = new Set(jobs.occupations.map((o) => o.id));
  const skillIds = new Set(skills.skills.map((s) => s.id));
  const trendIds = new Set(macro.trends.map((t) => t.id));
  const economySlugs = new Set(geo.economies.map((e) => e.slug));
  const regionSlugs = new Set(geo.regions.map((r) => r.slug));
  const industrySlugs = new Set(sector.industries.map((i) => i.slug));
  const clusterSlugs = new Set(sector.clusters.map((c) => c.slug));

  it('ensures every AI scenario linkedOccupationId resolves cleanly to a canonical Part I occupation (GA-001)', () => {
    expect(ILLUSTRATIVE_AI_SCENARIOS.length).toBeGreaterThanOrEqual(10);
    const categories = new Set(ILLUSTRATIVE_AI_SCENARIOS.map((s) => s.sectorCategory));
    expect(categories.size).toBe(4);
    for (const scenario of ILLUSTRATIVE_AI_SCENARIOS) {
      expect(
        jobIds.has(scenario.linkedOccupationId),
        `Broken linkedOccupationId "${scenario.linkedOccupationId}" in scenario "${scenario.id}"`,
      ).toBe(true);
    }
  });

  it('validates canonical references across hardcoded homepage and explorer CTAs', () => {
    const featuredEconomies = ['nigeria', 'brazil', 'germany', 'india', 'egypt', 'singapore'];
    featuredEconomies.forEach((slug) => expect(economySlugs.has(slug)).toBe(true));

    const featuredIndustries = [
      'healthcare',
      'consumer-goods-retail-and-wholesale',
      'industrial-solutions-and-manufacturing',
      'telecommunications',
      'care-personal-and-social-services',
    ];
    featuredIndustries.forEach((slug) => expect(industrySlugs.has(slug)).toBe(true));

    expect(regionSlugs.has('sub-saharan-africa')).toBe(true);
    expect(regionSlugs.has('latin-america-and-the-caribbean')).toBe(true);
    expect(clusterSlugs.has('healthcare')).toBe(true);
    expect(clusterSlugs.has('consumers')).toBe(true);
    expect(skillIds.has('ai-literacy')).toBe(true);
    expect(trendIds.has('increasing-adoption-of-and-advances-in-generativ')).toBe(true);
  });

  it('deduplicates, validates, and caps comparison query parameters cleanly (GA-013)', () => {
    expect(parseCompareParam('agricultural-workers,agricultural-workers', jobIds)).toEqual([
      'agricultural-workers',
    ]);
    expect(parseCompareParam('invalid-slug,nurses,cashiers,nurses,welders', jobIds, 3)).toEqual([
      'nurses',
      'cashiers',
    ]);
    expect(normalizeCompareIds(['nigeria', 'brazil', 'germany', 'india'], economySlugs, 3)).toEqual([
      'nigeria',
      'brazil',
      'germany',
    ]);
    expect(pickFallbackCompareSlug('agricultural-workers', ['agricultural-workers', 'nurses'], jobIds)).toBe(
      'nurses',
    );
    expect(
      buildCompareHref('/jobs', ['agricultural-workers', 'agricultural-workers', 'nurses'], 'jobs-compare', jobIds),
    ).toBe('/jobs?compare=agricultural-workers,nurses#jobs-compare');
  });
});
