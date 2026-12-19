import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ComparisonCompatibilityDatasetSchema,
  EntityRelationshipsDatasetSchema,
  GeographicMetadataDatasetSchema,
  GlobalBenchmarksDatasetSchema,
  MetricRegistryDatasetSchema,
  ProfileRecordSchema,
  ProfileRegistryDatasetSchema,
} from '../../data/schemas/part2';
import type { ProvenanceRecord } from '../../data/schemas/provenance';

const ROOT = process.cwd();
const P1_DIR = resolve(ROOT, 'data/validated/part1');
const P2_DIR = resolve(ROOT, 'data/validated/part2');

function loadJson<T = unknown>(dir: string, relPath: string): T {
  return JSON.parse(readFileSync(resolve(dir, relPath), 'utf-8')) as T;
}

function collectProvenance(node: unknown, acc: ProvenanceRecord[] = []): ProvenanceRecord[] {
  if (!node || typeof node !== 'object') return acc;
  if (Array.isArray(node)) {
    for (const item of node) collectProvenance(item, acc);
    return acc;
  }
  const obj = node as Record<string, unknown>;
  if (typeof obj.recordId === 'string' && typeof obj.datasetId === 'string' && 'extractionMethod' in obj) {
    acc.push(obj as unknown as ProvenanceRecord);
    return acc;
  }
  for (const v of Object.values(obj)) {
    collectProvenance(v, acc);
  }
  return acc;
}

const SUBDIR_BY_TYPE: Record<string, string> = {
  economy: 'economies',
  region: 'regions',
  industry: 'industries',
  industry_cluster: 'clusters',
};

describe('Gate 1: Part II Shared Registry, Geography, Benchmarks, Compatibility & Entity Links Schemas', () => {
  it('validates profile-registry.json with exact 55 economies, 9 regions, 28 industries, 17 clusters = 109', () => {
    const reg = ProfileRegistryDatasetSchema.parse(loadJson(P2_DIR, 'profile-registry.json'));
    expect(reg.totalProfiles).toBe(109);
    expect(reg.countsByType).toEqual({
      economy: 55,
      region: 9,
      industry: 28,
      industry_cluster: 17,
    });
    const ids = new Set(reg.profiles.map((p) => p.profileId));
    const slugs = new Set(reg.profiles.map((p) => `${p.type}:${p.slug}`));
    expect(ids.size).toBe(109);
    expect(slugs.size).toBe(109);
  });

  it('validates metric-registry.json, global-benchmarks.json, comparison-compatibility.json, geographic-metadata.json, entity-relationships.json', () => {
    MetricRegistryDatasetSchema.parse(loadJson(P2_DIR, 'metric-registry.json'));
    const bm = GlobalBenchmarksDatasetSchema.parse(loadJson(P2_DIR, 'global-benchmarks.json'));
    const allBm = [
      ...bm.scalarBenchmarks,
      ...bm.macrotrendGlobalBenchmarks,
      ...bm.skillAndPracticeGlobalBenchmarks,
    ];
    expect(allBm.length).toBeGreaterThanOrEqual(90);
    for (const item of allBm) {
      expect(item.consistentWithinTolerance).toBe(true);
    }

    ComparisonCompatibilityDatasetSchema.parse(loadJson(P2_DIR, 'comparison-compatibility.json'));

    const geo = GeographicMetadataDatasetSchema.parse(loadJson(P2_DIR, 'geographic-metadata.json'));
    expect(geo.economies).toHaveLength(55);
    expect(new Set(geo.economies.map((e) => e.isoAlpha2)).size).toBe(55);
    expect(new Set(geo.economies.map((e) => e.isoAlpha3)).size).toBe(55);
    expect(geo.uncoveredJurisdictionPolicy.zeroImputationProhibited).toBe(true);

    const ent = EntityRelationshipsDatasetSchema.parse(loadJson(P2_DIR, 'entity-relationships.json'));
    expect(ent.clusterToIndustryMap).toHaveLength(17);
  });
});

describe('Gate 1 & Gate 2: Schema, Calibration & Mathematical Checks Across All 109 Individual Profiles', () => {
  const reg = ProfileRegistryDatasetSchema.parse(loadJson(P2_DIR, 'profile-registry.json'));

  it('validates every single one of the 109 profile JSON files and their math invariants', () => {
    const seenIds = new Set<string>();
    const p1Files = [
      'report-metadata.json', 'global-employment.json', 'macrotrends.json', 'occupations.json',
      'skills.json', 'training-and-roi.json', 'job-transitions.json', 'workforce-strategies.json',
      'ai-transformation.json', 'external-research.json',
    ];
    for (const f of p1Files) {
      for (const r of collectProvenance(loadJson(P1_DIR, f))) {
        seenIds.add(r.recordId);
      }
    }

    let part2ProvCount = 0;
    let roleRowsChecked = 0;
    let unavailableCount = 0;

    for (const entry of reg.profiles) {
      const sub = SUBDIR_BY_TYPE[entry.type]!;
      const raw = loadJson(P2_DIR, `${sub}/${entry.slug}.json`);
      const prof = ProfileRecordSchema.parse(raw);

      expect(prof.profileId).toBe(entry.profileId);
      expect(prof.sourcePages).toEqual(entry.sourcePages);
      expect(prof.macrotrends).toHaveLength(25);
      expect(prof.coreSkillsToday).toHaveLength(5);
      expect(prof.skillsOnTheRise).toHaveLength(5);
      expect(prof.workforceUpskillingOutlook).toHaveLength(4);
      expect(prof.workforceProductivity).toHaveLength(7);

      // Key roles mathematical & vector calibration checks
      for (const role of prof.keyRoles) {
        roleRowsChecked += 1;
        const cr = Number(role.jobCreationPct.value);
        const dp = Number(role.jobDisplacementPct.value);
        const netVec = Number(role.netGrowthPct.value);
        const netPr = Number(role.netGrowthPrintedPp.value);
        expect(Math.abs(cr - dp - netPr)).toBeLessThanOrEqual(0.7);
        expect(Math.abs(netVec - netPr)).toBeLessThanOrEqual(0.7);
        if (role.globalNetGrowthPrintedPp.value === null) {
          expect(role.globalNetGrowthPrintedPp.precision).toBe('unavailable');
          expect(role.globalNetGrowthPrintedPp.missingReason).toBeTruthy();
        }
      }

      // Upskilling 100-worker sum check (±2 pp integer rounding)
      const upEntSum = prof.workforceUpskillingOutlook.reduce((s, b) => s + Number(b.entityPct.value), 0);
      const upGloSum = prof.workforceUpskillingOutlook.reduce((s, b) => s + Number(b.globalPct.value), 0);
      expect(Math.abs(upEntSum - 100)).toBeLessThanOrEqual(2);
      expect(Math.abs(upGloSum - 100)).toBeLessThanOrEqual(2);

      // Productivity 7-bucket sum check (±0.5 pp vector widths)
      const prEntSum = prof.workforceProductivity.reduce((s, b) => s + Number(b.entityPct.value), 0);
      const prGloSum = prof.workforceProductivity.reduce((s, b) => s + Number(b.globalPct.value), 0);
      expect(Math.abs(prEntSum - 100)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(prGloSum - 100)).toBeLessThanOrEqual(0.5);

      // Record ID global uniqueness & missing value enforcement
      for (const rec of collectProvenance(raw)) {
        part2ProvCount += 1;
        expect(seenIds.has(rec.recordId)).toBe(false);
        seenIds.add(rec.recordId);
        if (rec.precision === 'unavailable' || rec.value === null) {
          expect(rec.value).toBeNull();
          expect(rec.missingReason).toBeTruthy();
          unavailableCount += 1;
        }
      }
    }

    expect(roleRowsChecked).toBe(649);
    expect(unavailableCount).toBe(2); // Aviation Commercial pilots & Flight attendants global values
    expect(part2ProvCount).toBeGreaterThan(20000);
  });

  it('independently cross-checks mandatory India (pp. 153-154) Notable Trends vs extracted metrics', () => {
    const india = ProfileRecordSchema.parse(loadJson(P2_DIR, 'economies/india.json'));
    expect(Number(india.labourMarketChurn.entityPct.value)).toBe(28);
    expect(Number(india.labourMarketChurn.globalPct.value)).toBe(23);
    expect(Math.round(Number(india.macrotrends[0]!.entitySharePct.value))).toBe(82);
    expect(Math.round(Number(india.macrotrends[0]!.globalSharePct.value))).toBe(60);
    expect(india.coreSkillsToday[0]!.skillName).toBe('AI literacy');
    expect(Math.round(Number(india.coreSkillsToday[0]!.entitySharePct.value))).toBe(72);
    expect(Math.round(Number(india.coreSkillsToday[0]!.globalSharePct.value))).toBe(53);
    expect(Number(india.skillDisruption.entityPct.value)).toBe(39);
    expect(Number(india.workforceSizeOutlook.entityIncreasePct.value)).toBe(45);
    expect(Number(india.humanCapitalConstraints.entityHighOrVeryHighPct.value)).toBe(72);
  });
});
