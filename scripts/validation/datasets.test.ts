import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  AiTransformationDatasetSchema,
  EducationalConceptsDatasetSchema,
  ExternalResearchDatasetSchema,
  GlobalEmploymentDatasetSchema,
  GlossaryDatasetSchema,
  JobsDatasetSchema,
  MacrotrendsDatasetSchema,
  MethodologyDatasetSchema,
  ReportMetadataDatasetSchema,
  ReportStructureDatasetSchema,
  SkillsDatasetSchema,
  TrainingDatasetSchema,
  TransitionsDatasetSchema,
  WorkforceStrategiesDatasetSchema,
} from '../../data/schemas/datasets';
import type { ProvenanceRecord } from '../../data/schemas/provenance';

const PART1_DIR = resolve(process.cwd(), 'data/validated/part1');

function loadJson<T = unknown>(filename: string): T {
  const raw = readFileSync(resolve(PART1_DIR, filename), 'utf-8');
  return JSON.parse(raw) as T;
}

function collectProvenanceRecords(node: unknown, acc: ProvenanceRecord[] = []): ProvenanceRecord[] {
  if (!node || typeof node !== 'object') return acc;
  if (Array.isArray(node)) {
    for (const item of node) collectProvenanceRecords(item, acc);
    return acc;
  }
  const rec = node as Record<string, unknown>;
  if (typeof rec.recordId === 'string' && typeof rec.datasetId === 'string' && 'extractionMethod' in rec) {
    acc.push(rec as unknown as ProvenanceRecord);
    return acc;
  }
  for (const val of Object.values(rec)) {
    collectProvenanceRecords(val, acc);
  }
  return acc;
}

describe('Gate 1: Zod Schema Validation for All 14 Part I Datasets', () => {
  const specs = [
    ['report-metadata.json', ReportMetadataDatasetSchema],
    ['report-structure.json', ReportStructureDatasetSchema],
    ['global-employment.json', GlobalEmploymentDatasetSchema],
    ['macrotrends.json', MacrotrendsDatasetSchema],
    ['occupations.json', JobsDatasetSchema],
    ['skills.json', SkillsDatasetSchema],
    ['training-and-roi.json', TrainingDatasetSchema],
    ['job-transitions.json', TransitionsDatasetSchema],
    ['workforce-strategies.json', WorkforceStrategiesDatasetSchema],
    ['ai-transformation.json', AiTransformationDatasetSchema],
    ['external-research.json', ExternalResearchDatasetSchema],
    ['glossary.json', GlossaryDatasetSchema],
    ['educational-concepts.json', EducationalConceptsDatasetSchema],
    ['methodology.json', MethodologyDatasetSchema],
  ] as const;

  for (const [filename, schema] of specs) {
    it(`validates ${filename} cleanly against strict Zod schema`, () => {
      const data = loadJson(filename);
      const parsed = schema.safeParse(data);
      if (!parsed.success) {
        const preview = parsed.error.issues
          .slice(0, 8)
          .map((iss) => `${iss.path.join('.')}: ${iss.message}`)
          .join('\n');
        throw new Error(`Schema errors in ${filename}:\n${preview}`);
      }
      expect(parsed.success).toBe(true);
    });
  }
});

describe('Gate 2: Mathematical Consistency & Data Integrity', () => {
  it('verifies headline 217M - 128M = 89M and macrotrend balance sums', () => {
    const ge = GlobalEmploymentDatasetSchema.parse(loadJson('global-employment.json'));
    expect(ge.waffleSummary.jobsCreatedMillions - ge.waffleSummary.jobsDisplacedMillions).toBe(
      ge.waffleSummary.netGrowthMillions,
    );
    expect(ge.waffleSummary.jobsCreatedMillions).toBe(217);
    expect(ge.waffleSummary.jobsDisplacedMillions).toBe(128);
    expect(ge.waffleSummary.netGrowthMillions).toBe(89);

    const macro = MacrotrendsDatasetSchema.parse(loadJson('macrotrends.json'));
    for (const tr of macro.trends) {
      const diff =
        Number(tr.netImpactPp.value) -
        (Number(tr.netPositivePct.value) - Number(tr.netNegativePct.value));
      expect(Math.abs(diff)).toBeLessThanOrEqual(2);
      if (tr.jobsCreatedMillions.value !== null && tr.jobsDisplacedMillions.value !== null && tr.jobsNetMillions.value !== null) {
        const absDiff =
          Number(tr.jobsNetMillions.value) -
          (Number(tr.jobsCreatedMillions.value) - Number(tr.jobsDisplacedMillions.value));
        // Fig 2.6 prints integer millions inside bars >=1M alongside 0.1M net labels (up to +/-1.0M rounding variance)
        expect(Math.abs(absDiff)).toBeLessThanOrEqual(1.0);
      }
    }
  });

  it('verifies all 158 occupations reconcile creation - displacement ≈ net within rounding tolerance', () => {
    const jobs = JobsDatasetSchema.parse(loadJson('occupations.json'));
    expect(jobs.occupations).toHaveLength(158);
    for (const occ of jobs.occupations) {
      const cr = Number(occ.jobCreationPct.value);
      const dp = Number(occ.jobDisplacementPct.value);
      const net = Number(occ.netGrowthPct.value);
      expect(Math.abs(cr - dp - net)).toBeLessThanOrEqual(0.35);
      if (occ.absCreationMillions && occ.absDisplacementMillions && occ.absNetMillions) {
        const ac = Number(occ.absCreationMillions.value);
        const ad = Number(occ.absDisplacementMillions.value);
        const an = Number(occ.absNetMillions.value);
        expect(Math.abs(ac - ad - an)).toBeLessThanOrEqual(0.2);
      }
    }
  });

  it('verifies 34 skills, stacked evolution shares ≈ 100%, and 34x28 heatmap dimensions', () => {
    const sk = SkillsDatasetSchema.parse(loadJson('skills.json'));
    expect(sk.skills).toHaveLength(34);
    expect(sk.industryArchetypes).toHaveLength(28);
    for (const item of sk.skills) {
      const s =
        Number(item.increasingUsePct.value) +
        Number(item.stableUsePct.value) +
        Number(item.decreasingUsePct.value);
      expect(Math.abs(s - 100)).toBeLessThanOrEqual(2);
      const netDiff =
        Number(item.netIncrease2027to2032Pp.value) -
        (Number(item.increasingUsePct.value) - Number(item.decreasingUsePct.value));
      expect(Math.abs(netDiff)).toBeLessThanOrEqual(1);
    }

    for (const hm of [
      sk.heatmaps.fig3_4_coreImportanceByIndustry,
      sk.heatmaps.fig3_8_skillEvolutionByIndustry,
      sk.heatmaps.fig3_12_hardToHireByIndustry,
    ]) {
      expect(hm.rows).toBe(34);
      expect(hm.cols).toBe(28);
      expect(hm.cells).toHaveLength(34 * 28);
      expect(hm.precision).toBe('colour_estimated');
    }
  });

  it('verifies training 100-worker allocations and ROI distribution sums ≈ 100', () => {
    const tr = TrainingDatasetSchema.parse(loadJson('training-and-roi.json'));
    expect(tr.upskillingByIndustry).toHaveLength(28);
    for (const row of tr.upskillingByIndustry) {
      const sum =
        row.doNotRequireTrainingPct +
        row.upskilledInPostPct +
        row.reskilledAndRedeployedPct +
        row.unlikelyToBeUpskilledPct;
      expect(Math.abs(sum - 100)).toBeLessThanOrEqual(2);
    }
    const roiSum = tr.roiTimeframesGlobal.reduce((acc, r) => acc + Number(r.value), 0);
    expect(Math.abs(roiSum - 100)).toBeLessThanOrEqual(1);
  });

  it('verifies workforce size distribution sums ≈ 100 and ADP Fig B5.3 bar sums = 100', () => {
    const ws = WorkforceStrategiesDatasetSchema.parse(loadJson('workforce-strategies.json'));
    expect(ws.workforceSizeByIndustry.length).toBeGreaterThanOrEqual(28);
    for (const row of ws.workforceSizeByIndustry) {
      const sum =
        row.decreaseSignificantlyPct +
        row.decreaseModeratelyPct +
        row.remainBroadlyStablePct +
        row.increaseModeratelyPct +
        row.increaseSignificantlyPct;
      expect(Math.abs(sum - 100)).toBeLessThanOrEqual(2);
    }

    const er = ExternalResearchDatasetSchema.parse(loadJson('external-research.json'));
    const adp = er.partners.find((p) => p.partnerId === 'PARTNER-ADP');
    expect(adp).toBeDefined();
    const empSum = adp!.metrics
      .filter((m) => m.sourceFigure === 'Figure B5.3' && m.population?.startsWith('Employers'))
      .reduce((acc, m) => acc + Number(m.value), 0);
    const workerSum = adp!.metrics
      .filter((m) => m.sourceFigure === 'Figure B5.3' && m.population?.startsWith('Employees'))
      .reduce((acc, m) => acc + Number(m.value), 0);
    expect(empSum).toBe(100);
    expect(workerSum).toBe(100);
  });
});

describe('Gate 3: Provenance Uniqueness, Headline Benchmarks & Missing-Value Isolation', () => {
  it('ensures global recordId uniqueness across all datasets and never masks unavailable values as 0', () => {
    const filenames = [
      'report-metadata.json',
      'global-employment.json',
      'macrotrends.json',
      'occupations.json',
      'skills.json',
      'training-and-roi.json',
      'job-transitions.json',
      'workforce-strategies.json',
      'ai-transformation.json',
      'external-research.json',
    ];
    const seen = new Set<string>();
    let totalProvenanceRecords = 0;
    for (const fn of filenames) {
      const recs = collectProvenanceRecords(loadJson(fn));
      for (const r of recs) {
        totalProvenanceRecords += 1;
        expect(seen.has(r.recordId)).toBe(false);
        seen.add(r.recordId);
        if (r.precision === 'unavailable') {
          expect(r.value).toBeNull();
          expect(r.missingReason).toBeTruthy();
        }
      }
    }
    expect(totalProvenanceRecords).toBeGreaterThan(1500);
  });

  it('verifies Section 11 critical headline numbers are explicitly captured', () => {
    const ge = GlobalEmploymentDatasetSchema.parse(loadJson('global-employment.json'));
    const allTexts = JSON.stringify({
      ge,
      macro: loadJson('macrotrends.json'),
      skills: loadJson('skills.json'),
      tr: loadJson('training-and-roi.json'),
      ai: loadJson('ai-transformation.json'),
    });
    for (const token of ['217', '128', '89', '40', '64', '31', '19', '14', '82', '79']) {
      expect(allTexts.includes(token)).toBe(true);
    }
    const tr = TrainingDatasetSchema.parse(loadJson('training-and-roi.json'));
    const need64 = tr.globalUpskilling100Workers.reduce((s, r) => {
      if (r.recordId.includes('do_not_require')) return s;
      return s + Number(r.value);
    }, 0);
    expect(need64).toBe(64);
  });
});
