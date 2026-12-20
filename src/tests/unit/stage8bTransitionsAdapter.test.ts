import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Part1DatasetMap } from '@/lib/data/client';
import {
  buildFig45ScatterPoints,
  buildFig46Rows,
  buildFig48Rows,
  buildGapDriverItems,
  buildSkillBundlePairs,
  ILLUSTRATIVE_TRANSFER_WALKTHROUGHS,
  resolveAllDecliningPathways,
  resolveTransitionSkillId,
} from '@/lib/data/stage8bTransitionsAdapter';

function loadJson<T>(relPath: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), relPath), 'utf-8')) as T;
}

describe('Stage 8B Career Transitions Adapter & Canonical Integrity', () => {
  const transitions = loadJson<Part1DatasetMap['job-transitions']>(
    'data/validated/part1/job-transitions.json',
  );
  const jobs = loadJson<Part1DatasetMap['occupations']>('data/validated/part1/occupations.json');
  const skills = loadJson<Part1DatasetMap['skills']>('data/validated/part1/skills.json');
  const occIds = new Set(jobs.occupations.map((o) => o.id));
  const skillIds = new Set(skills.skills.map((s) => s.id));

  it('resolves all 27 declining roles (including 3 shorthand overrides) to verified canonical occupation IDs', () => {
    const resolved = resolveAllDecliningPathways(transitions, jobs);
    expect(resolved).toHaveLength(27);
    for (const r of resolved) {
      expect(occIds.has(r.canonicalId), `Invalid canonicalId ${r.canonicalId}`).toBe(true);
    }

    const tiers = {
      clear: resolved.filter((r) => r.row.tier === 'Clear pathways').length,
      stretch: resolved.filter((r) => r.row.tier === 'Stretch pathways').length,
      limited: resolved.filter((r) => r.row.tier === 'Limited pathways').length,
    };
    expect(tiers).toEqual({ clear: 11, stretch: 10, limited: 6 });

    // Confirm null preservation for 3 roles omitted from Fig 4.9 (never coerced to 0)
    const nullRows = resolved.filter(
      (r) => r.row.viable2027 === null || r.row.viable2032 === null,
    );
    expect(nullRows).toHaveLength(3);
    expect(nullRows.map((r) => r.canonicalId).sort()).toEqual([
      'handicraft-workers',
      'insurance-underwriters',
      'title-examiners-abstractors-and-searchers',
    ]);
  });

  it('resolves all Chapter 4 skills (Figs 4.3, 4.4, 4.10, cross-cutting, excluded VL-008) cleanly', () => {
    for (const name of transitions.skillImportanceGaps.crossCuttingSkills) {
      expect(skillIds.has(resolveTransitionSkillId(name, skills.skills))).toBe(true);
    }
    for (const name of transitions.methodologyRules.onetExcludedSkills) {
      expect(skillIds.has(resolveTransitionSkillId(name, skills.skills))).toBe(true);
    }
    const dg = buildGapDriverItems(transitions, skills, 'decliningToGrowing');
    const gg = buildGapDriverItems(transitions, skills, 'growingToGrowing');
    expect(dg).toHaveLength(25);
    expect(gg).toHaveLength(25);
    expect(dg.every((d) => skillIds.has(d.skillId))).toBe(true);
  });

  it('preserves exact counts and sums for Fig 4.1, Fig 4.5, Fig 4.6, and Fig 4.8', () => {
    const bundles = buildSkillBundlePairs(transitions);
    expect(bundles).toHaveLength(9);
    expect(bundles[0]?.decliningPct).toBe(78.6);
    expect(bundles[0]?.growingPct).toBe(39.2);

    const fig46 = buildFig46Rows(transitions);
    expect(fig46).toHaveLength(6);
    for (const r of fig46) {
      const sum = r.decliningPct + r.growingBelowPct + r.growingAbovePct;
      expect(sum).toBeGreaterThanOrEqual(99);
      expect(sum).toBeLessThanOrEqual(101);
    }

    const fig48 = buildFig48Rows(transitions);
    expect(fig48).toHaveLength(9);
    for (const r of fig48) {
      const sum = r.convergingPct + r.stablePct + r.divergingPct + r.noSurveyDataPct;
      // PDF integer-rounded stacked bars sum between 98% (Growing->Growing Stretch: 31+23+44+0) and 101%
      expect(sum).toBeGreaterThanOrEqual(98);
      expect(sum).toBeLessThanOrEqual(101);
    }

    const resolved = resolveAllDecliningPathways(transitions, jobs);
    const scatter = buildFig45ScatterPoints(transitions, jobs, resolved);
    expect(scatter).toHaveLength(27);
    expect(transitions.originVsDestinationGrowth.unlabeledPointsCount).toBe(125);
    expect(transitions.breadthAndDepth.unlabeledPointsCount).toBe(280);
  });

  it('keeps all 7 GA-015 illustrative walkthroughs canonical, diverse, and free of fabricated probabilities', () => {
    expect(ILLUSTRATIVE_TRANSFER_WALKTHROUGHS).toHaveLength(7);
    for (const wt of ILLUSTRATIVE_TRANSFER_WALKTHROUGHS) {
      expect(occIds.has(wt.canonicalOccupationId)).toBe(true);
      for (const sk of [...wt.existingCrossCuttingSkills, ...wt.helpfulBridgeAreas]) {
        expect(skillIds.has(sk.skillId)).toBe(true);
      }
      // Never invent salary figures ($) or ungrounded transition/safety percentages inside illustrative summaries
      expect(wt.easySummary).not.toMatch(/\$|\b\d+%/);
      const strippedThreshold = wt.standardSummary.replace(/9\.2%/g, '');
      expect(strippedThreshold).not.toMatch(/\$|\b\d+%/);
      // Avoid unsupported comparative claims or overstated superlatives (Stage 8B screenshot addendum Finding 4)
      expect(wt.realWorldConstraint).not.toMatch(/far more than|higher hurdles|vary dramatically/i);
      expect(wt.standardSummary).not.toMatch(/one of the strongest gains/i);
    }
  });
});
