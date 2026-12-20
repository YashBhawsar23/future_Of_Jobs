import type { Part1DatasetMap } from '@/lib/data/client';
import type { ProvenanceRecord } from '@/types';

export type TrainingBucketId =
  | 'no_training_needed'
  | 'upskilled_in_post'
  | 'reskilled_redeployed'
  | 'unlikely_to_receive';

export interface Training100Bucket {
  id: TrainingBucketId;
  recordId: string;
  label: string;
  shortLabel: string;
  count: number;
  colorVar: string;
  easyNote: string;
  standardNote: string;
  detailedNote: string;
  provenance: ProvenanceRecord;
}

export interface Training100Model {
  buckets: Training100Bucket[];
  totalSum: number;
  needTrainingCount: number;
  expectedTrainedCount: number;
  unmetCount: number;
  conditionalUnmetSharePct: number;
}

export interface StrategyRow {
  recordId: string;
  label: string;
  category: 'Redeployment' | 'Expansion' | 'Contraction';
  valuePct: number;
  plainDescription: string;
  provenance: ProvenanceRecord;
}

export interface TalentPracticeRow {
  recordId: string;
  label: string;
  theme: 'Career & learning' | 'Conditions & wellbeing' | 'Flexibility' | 'Inclusion & fairness' | 'Voice & retirement';
  valuePct: number;
  provenance: ProvenanceRecord;
}

export interface SkillAssessmentPivotRow {
  approach: string;
  y2023: number | null;
  y2025: number | null;
  y2027: number | null;
  delta23to27: number | null;
  records: ProvenanceRecord[];
}

export interface AdpRankPair {
  practice: string;
  employeeRank: number;
  employerRank: number;
  /** Positive means employees rank it higher (smaller rank number) than employers */
  employeePriorityLead: number;
  employeeRecord: ProvenanceRecord;
  employerRecord: ProvenanceRecord;
}

export interface WorkforceSizeRow {
  entity: string;
  isGlobal: boolean;
  decreaseSignificantlyPct: number;
  decreaseModeratelyPct: number;
  remainBroadlyStablePct: number;
  increaseModeratelyPct: number;
  increaseSignificantlyPct: number;
  totalDecreasePct: number;
  totalIncreasePct: number;
  sumPct: number;
  sourcePage: number;
  provenance: ProvenanceRecord;
}

export interface IndustryUpskillingRow {
  industry: string;
  doNotRequireTrainingPct: number;
  upskilledInPostPct: number;
  reskilledAndRedeployedPct: number;
  unlikelyToBeUpskilledPct: number;
  sumPct: number;
  sourcePage: number;
  provenance: ProvenanceRecord;
}

export interface RoiVsTrainingPoint {
  industry: string;
  shareBeingTrainedPct: number;
  shareRoiOver1YearPct: number;
  trainedRecord: ProvenanceRecord;
  roiRecord: ProvenanceRecord;
}

export interface LocationTrendMatrix {
  drivers: string[];
  factors: string[];
  values: Record<string, Record<string, number | null>>;
  missingPairsCount: number;
  totalPossiblePairs: number;
}

export interface LearningConceptItem {
  id: string;
  term: string;
  plainDefinition: string;
  everydayExample: string;
  sectorContext: string;
  linkedRoute: string;
  linkedLabel: string;
}

export interface EverydayWorkforceScenario {
  id: string;
  sectorLabel: string;
  roleTitle: string;
  canonicalOccupationId: string;
  canonicalIndustrySlug: string;
  workplaceChange: string;
  whyTrainingMatters: string;
  upskillingVsReskilling: string;
  possibleEmployerSupport: string;
  practicalBarriers: string;
  importantLimitations: string;
  relatedReportFinding: string;
  linkedSkills: { id: string; label: string }[];
}

export interface WorkforceMisconceptionItem {
  id: string;
  question: string;
  shortAnswer: string;
  evidenceSummary: string;
  relatedAnchor: string;
  relatedLabel: string;
}

function toNum(v: number | string | null | undefined): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  return null;
}

/**
 * Figure 3.15 (p. 58): 100-worker expected training outlook & derived totals.
 * Explicitly separates published category counts (36, 31, 19, 14) from derived
 * subtotals (64, 50) and conditional share (14/64 = 21.9%).
 */
export function buildTraining100WorkerModel(
  training: Part1DatasetMap['training-and-roi'],
): Training100Model {
  const findRec = (idSuffix: string) => {
    const rec = training.globalUpskilling100Workers.find((r) => r.recordId.endsWith(idSuffix));
    if (!rec) {
      throw new Error(`Missing Figure 3.15 record ending in "${idSuffix}"`);
    }
    return rec;
  };

  const rNo = findRec('do_not_require_training');
  const rUp = findRec('upskilled_in_post');
  const rRe = findRec('reskilled_and_redeployed');
  const rUn = findRec('unlikely_to_be_upskilled');

  const cNo = toNum(rNo.value) ?? 0;
  const cUp = toNum(rUp.value) ?? 0;
  const cRe = toNum(rRe.value) ?? 0;
  const cUn = toNum(rUn.value) ?? 0;

  const needTrainingCount = cUp + cRe + cUn;
  const expectedTrainedCount = cUp + cRe;
  const conditionalUnmetSharePct =
    needTrainingCount > 0 ? Number(((cUn / needTrainingCount) * 100).toFixed(1)) : 0;

  const withClearDenom = (rec: ProvenanceRecord): ProvenanceRecord => ({
    ...rec,
    population: rec.population ?? 'Surveyed large formal employers (WEF Survey 2026)',
    denominator: rec.denominator ?? '100 covered workers across surveyed employers (employer expectations)',
  });

  return {
    totalSum: cNo + cUp + cRe + cUn,
    needTrainingCount,
    expectedTrainedCount,
    unmetCount: cUn,
    conditionalUnmetSharePct,
    buckets: [
      {
        id: 'no_training_needed',
        recordId: rNo.recordId,
        label: 'Do not require training',
        shortLabel: 'No training needed',
        count: cNo,
        colorVar: 'var(--bg-recessed-strong, var(--text-muted))',
        easyNote: 'Employers expect these workers can keep doing their jobs without formal training by 2032.',
        standardNote: '36 of every 100 covered workers are expected by surveyed employers to continue in their roles without needing formal retraining through 2032.',
        detailedNote: 'Published directly in Figure 3.15 (p. 58). Reflects large-employer expectations (≥500 staff) rather than individual skill audits.',
        provenance: withClearDenom(rNo),
      },
      {
        id: 'upskilled_in_post',
        recordId: rUp.recordId,
        label: 'Expected to be upskilled in post',
        shortLabel: 'Upskilled in role',
        count: cUp,
        colorVar: 'var(--accent-primary)',
        easyNote: 'These workers learn updated skills to stay in the same job as tasks evolve.',
        standardNote: '31 of every 100 covered workers are expected to receive training to update skills inside their current role.',
        detailedNote: 'Published in Figure 3.15 (p. 58). Represents planned/expected employer upskilling, not guaranteed course completion.',
        provenance: withClearDenom(rUp),
      },
      {
        id: 'reskilled_redeployed',
        recordId: rRe.recordId,
        label: 'Expected to be reskilled and redeployed',
        shortLabel: 'Reskilled & moved',
        count: cRe,
        colorVar: 'var(--data-growth)',
        easyNote: 'These workers learn new skills to move into a different role inside the organization.',
        standardNote: '19 of every 100 covered workers are expected to be trained for a different role and redeployed internally.',
        detailedNote: 'Published in Figure 3.15 (p. 58). Distinct from external career transitions; measures employer-expected internal redeployment.',
        provenance: withClearDenom(rRe),
      },
      {
        id: 'unlikely_to_receive',
        recordId: rUn.recordId,
        label: 'Unlikely to receive required training',
        shortLabel: 'Unlikely to receive',
        count: cUn,
        colorVar: 'var(--data-decline)',
        easyNote: 'These workers are expected to need new skills, yet employers do not expect to train them.',
        standardNote: '14 of every 100 covered workers are expected to need training without receiving it—about 21.9% (14 of 64) of those requiring training.',
        detailedNote: 'Published count = 14 per 100 covered workers (Fig 3.15, p. 58). Derived conditional share = 14 ÷ (31+19+14) = 21.9% of workers needing training.',
        provenance: withClearDenom(rUn),
      },
    ],
  };
}

const STRATEGY_PLAIN_NOTES: Record<string, string> = {
  'Restructure jobs to perform different tasks': 'Redesign duties inside existing teams as tasks shift.',
  'Transition staff from declining to growing roles': 'Move current employees internally into expanding parts of the business.',
  'Shift roles across locations': 'Relocate positions between regions, sites, or offices.',
  'Increase hiring of permanent staff': 'Add new long-term employees where demand is expanding.',
  'Slow or freeze hiring in specific roles or functions': 'Pause new recruitment in targeted areas rather than adding headcount.',
  'Increase outsourcing of work': 'Contract selected tasks or functions to external providers.',
  'Reduce headcount through attrition': 'Leave some vacated roles unfilled when staff depart naturally.',
  'Reduce headcount through downsizing': 'Planned reduction of existing positions (not confirmed layoffs).',
  'Expand the use of fixed-term contract roles': 'Use more temporary or project-based contracts alongside permanent staff.',
};

export function buildStrategyRows(
  strategies: Part1DatasetMap['workforce-strategies'],
): StrategyRow[] {
  return strategies.workforceStrategies
    .map((rec) => {
      const raw = rec.methodologicalNotes ?? rec.recordId;
      const match = raw.match(/^(.+?)\s*\((Redeployment|Expansion|Contraction)\)$/);
      const label = match ? match[1]!.trim() : raw;
      const category = (match ? match[2] : 'Redeployment') as StrategyRow['category'];
      return {
        recordId: rec.recordId,
        label,
        category,
        valuePct: toNum(rec.value) ?? 0,
        plainDescription: STRATEGY_PLAIN_NOTES[label] ?? 'Employer-planned workforce approach reported for 2027–2032.',
        provenance: {
          ...rec,
          population: rec.population ?? 'Surveyed large employers (multi-select question)',
          denominator: rec.denominator ?? '% of surveyed employers selecting this strategy (totals exceed 100%)',
        },
      };
    })
    .sort((a, b) => b.valuePct - a.valuePct);
}

export function buildWorkforceSizeRows(
  strategies: Part1DatasetMap['workforce-strategies'],
): WorkforceSizeRow[] {
  return strategies.workforceSizeByIndustry.map((row) => ({
    entity: row.entity,
    isGlobal: row.entity.toLowerCase() === 'global',
    decreaseSignificantlyPct: row.decreaseSignificantlyPct,
    decreaseModeratelyPct: row.decreaseModeratelyPct,
    remainBroadlyStablePct: row.remainBroadlyStablePct,
    increaseModeratelyPct: row.increaseModeratelyPct,
    increaseSignificantlyPct: row.increaseSignificantlyPct,
    totalDecreasePct: row.decreaseSignificantlyPct + row.decreaseModeratelyPct,
    totalIncreasePct: row.increaseModeratelyPct + row.increaseSignificantlyPct,
    sumPct: row.sumPct,
    sourcePage: row.sourcePage,
    provenance: {
      recordId: `STRAT-51-${row.entity.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      datasetId: 'DS-STRATEGIES',
      metricId: 'workforce_size_evolution_pct',
      value: row.increaseModeratelyPct + row.increaseSignificantlyPct,
      originalDisplayedValue: `Dec ${row.decreaseSignificantlyPct + row.decreaseModeratelyPct}% / Stable ${row.remainBroadlyStablePct}% / Inc ${row.increaseModeratelyPct + row.increaseSignificantlyPct}% (PDF sum ${row.sumPct}%)`,
      unit: '% of surveyed employers',
      timePeriod: '2027–2032',
      geography: row.entity.toLowerCase() === 'global' ? 'Global' : 'Global (by industry)',
      industry: row.entity.toLowerCase() === 'global' ? null : row.entity,
      occupation: null,
      skill: null,
      population: 'Surveyed large employers within industry',
      denominator: '% of surveyed employers responding for this industry (rows sum 98%–101% due to PDF rounding)',
      sourcePage: row.sourcePage,
      sourceFigure: 'Figure 5.1',
      sourceTable: null,
      sourceBox: null,
      sourceSection: '5.1 Workforce size evolution',
      originalPublisher: 'World Economic Forum',
      extractionMethod: 'explicit_text',
      precision: 'explicitly_published',
      estimatedUncertainty: null,
      verificationStatus: 'automatically_validated',
      methodologicalNotes: `Exact integer PDF segments sum to ${row.sumPct}% (VL-013); never normalized to 100%.`,
      ledgerIds: ['VL-006', 'VL-013'],
      missingReason: null,
    },
  }));
}

export function buildIndustryUpskillingRows(
  training: Part1DatasetMap['training-and-roi'],
): IndustryUpskillingRow[] {
  return training.upskillingByIndustry.map((row) => ({
    industry: row.industry,
    doNotRequireTrainingPct: row.doNotRequireTrainingPct,
    upskilledInPostPct: row.upskilledInPostPct,
    reskilledAndRedeployedPct: row.reskilledAndRedeployedPct,
    unlikelyToBeUpskilledPct: row.unlikelyToBeUpskilledPct,
    sumPct: row.sumPct,
    sourcePage: row.sourcePage,
    provenance: {
      recordId: `TRAIN-316-${row.industry.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      datasetId: 'DS-TRAINING',
      metricId: 'industry_upskilling_100_workers',
      value: row.upskilledInPostPct + row.reskilledAndRedeployedPct,
      originalDisplayedValue: `No training ${row.doNotRequireTrainingPct} · Upskilled ${row.upskilledInPostPct} · Reskilled ${row.reskilledAndRedeployedPct} · Unlikely ${row.unlikelyToBeUpskilledPct} (sum ${row.sumPct}%)`,
      unit: 'workers per 100 covered workers',
      timePeriod: '2027–2032',
      geography: 'Global (by industry)',
      industry: row.industry,
      occupation: null,
      skill: null,
      population: 'Covered workers at surveyed employers in industry',
      denominator: '100 covered workers in industry (PDF integer sum 99%–101%)',
      sourcePage: row.sourcePage,
      sourceFigure: 'Figure 3.16',
      sourceTable: null,
      sourceBox: null,
      sourceSection: '3.6 Reskilling and upskilling strategies',
      originalPublisher: 'World Economic Forum',
      extractionMethod: 'explicit_text',
      precision: 'explicitly_published',
      estimatedUncertainty: null,
      verificationStatus: 'automatically_validated',
      methodologicalNotes: `Exact printed values sum to ${row.sumPct}% (VL-013); never forced to 100%.`,
      ledgerIds: ['VL-006', 'VL-013'],
      missingReason: null,
    },
  }));
}

export function buildRoiVsTrainingRows(
  training: Part1DatasetMap['training-and-roi'],
): RoiVsTrainingPoint[] {
  return training.roiVsTrainingByIndustry.map((row) => ({
    industry: row.industry,
    shareBeingTrainedPct: toNum(row.shareBeingTrainedPct.value) ?? 0,
    shareRoiOver1YearPct: toNum(row.shareRoiOver1YearPct.value) ?? 0,
    trainedRecord: row.shareBeingTrainedPct,
    roiRecord: row.shareRoiOver1YearPct,
  }));
}

function classifyPracticeTheme(label: string): TalentPracticeRow['theme'] {
  if (/progression|reskilling|skills-based|degree/i.test(label)) return 'Career & learning';
  if (/health|wages|working hours|safety|purpose/i.test(label)) return 'Conditions & wellbeing';
  if (/remote|hybrid|caregiving/i.test(label)) return 'Flexibility';
  if (/diverse|underrepresented|unbiased/i.test(label)) return 'Inclusion & fairness';
  return 'Voice & retirement';
}

export function buildTalentManagementPractices(
  strategies: Part1DatasetMap['workforce-strategies'],
): TalentPracticeRow[] {
  return strategies.talentManagementPractices
    .map((rec) => {
      const label = rec.methodologicalNotes ?? rec.recordId;
      return {
        recordId: rec.recordId,
        label,
        theme: classifyPracticeTheme(label),
        valuePct: toNum(rec.value) ?? 0,
        provenance: {
          ...rec,
          population: rec.population ?? 'Surveyed large employers (multi-select)',
          denominator: rec.denominator ?? '% of surveyed employers intending to prioritize this practice',
        },
      };
    })
    .sort((a, b) => b.valuePct - a.valuePct);
}

export function buildSkillAssessmentRows(
  strategies: Part1DatasetMap['workforce-strategies'],
): SkillAssessmentPivotRow[] {
  const map = new Map<string, SkillAssessmentPivotRow>();
  for (const rec of strategies.skillAssessmentApproaches) {
    const match = (rec.methodologicalNotes ?? '').match(/^(.+?)\s*\((\d{4}) edition\)$/);
    if (!match) continue;
    const approach = match[1]!.trim();
    const year = match[2]!;
    const existing = map.get(approach) ?? {
      approach,
      y2023: null,
      y2025: null,
      y2027: null,
      delta23to27: null,
      records: [],
    };
    const val = toNum(rec.value);
    if (year === '2023') existing.y2023 = val;
    if (year === '2025') existing.y2025 = val;
    if (year === '2027') existing.y2027 = val;
    existing.records.push(rec);
    map.set(approach, existing);
  }
  return Array.from(map.values())
    .map((row) => ({
      ...row,
      delta23to27: row.y2023 !== null && row.y2027 !== null ? row.y2027 - row.y2023 : null,
    }))
    .sort((a, b) => (b.y2027 ?? -1) - (a.y2027 ?? -1));
}

export function buildTalentLocationByTrendMatrix(
  strategies: Part1DatasetMap['workforce-strategies'],
): LocationTrendMatrix {
  const driverSet = new Set<string>();
  const factorSet = new Set<string>();
  const values: Record<string, Record<string, number | null>> = {};

  for (const rec of strategies.talentLocationByTrend) {
    const match = (rec.methodologicalNotes ?? '').match(
      /^Trend=(.+?);\s*Location factor=(.+?)\.?$/,
    );
    if (!match) continue;
    const driver = match[1]!.trim();
    const factor = match[2]!.trim();
    driverSet.add(driver);
    factorSet.add(factor);
    values[driver] ??= {};
    values[driver]![factor] = toNum(rec.value);
  }

  const drivers = Array.from(driverSet);
  const factors = Array.from(factorSet);
  let missingPairsCount = 0;
  for (const d of drivers) {
    for (const f of factors) {
      if (values[d]?.[f] === undefined || values[d]?.[f] === null) {
        values[d] ??= {};
        values[d]![f] = null;
        missingPairsCount += 1;
      }
    }
  }

  return {
    drivers,
    factors,
    values,
    missingPairsCount,
    totalPossiblePairs: drivers.length * factors.length,
  };
}

export function buildAdpPracticeRankPairs(
  extData: Part1DatasetMap['external-research'],
): AdpRankPair[] {
  const adp = extData.partners.find((p) => p.partnerId === 'PARTNER-ADP');
  if (!adp) return [];
  const box52 = adp.metrics.filter((m) => m.sourceBox === 'Box 5.2');
  const map = new Map<
    string,
    { practice: string; emp?: ProvenanceRecord; org?: ProvenanceRecord }
  >();

  for (const m of box52) {
    const match = (m.methodologicalNotes ?? '').match(/^Practice:\s*(.+?);/);
    const practice = match ? match[1]!.trim() : m.recordId;
    const entry = map.get(practice) ?? { practice };
    if (m.metricId.includes('employee')) entry.emp = m;
    else entry.org = m;
    map.set(practice, entry);
  }

  return Array.from(map.values())
    .filter((e): e is { practice: string; emp: ProvenanceRecord; org: ProvenanceRecord } =>
      Boolean(e.emp && e.org),
    )
    .map((e) => {
      const employeeRank = toNum(e.emp.value) ?? 0;
      const employerRank = toNum(e.org.value) ?? 0;
      return {
        practice: e.practice,
        employeeRank,
        employerRank,
        employeePriorityLead: employerRank - employeeRank,
        employeeRecord: e.emp,
        employerRecord: e.org,
      };
    })
    .sort((a, b) => a.employeeRank - b.employeeRank);
}

export const LEARNING_CONCEPTS_GUIDE: LearningConceptItem[] = [
  {
    id: 'concept-upskilling',
    term: 'Upskilling',
    plainDefinition:
      'Building updated or deeper skills to keep doing your current job well as tools, rules, or customer needs evolve.',
    everydayExample:
      'A shop worker learning a new barcode stock system, or a nurse practicing with updated patient monitoring charts.',
    sectorContext: 'Retail & Healthcare (illustrative)',
    linkedRoute: '/skills',
    linkedLabel: 'Explore 34 Skills',
  },
  {
    id: 'concept-reskilling',
    term: 'Reskilling',
    plainDefinition:
      'Learning substantially new skills to step into a different type of job—either inside the same organization or in another field.',
    everydayExample:
      'An assembly-line operator training in equipment inspection and safety checks to move into quality control.',
    sectorContext: 'Manufacturing (illustrative)',
    linkedRoute: '/transitions',
    linkedLabel: 'Explore Career Transitions',
  },
  {
    id: 'concept-redeployment',
    term: 'Redeployment',
    plainDefinition:
      'When an employer moves existing staff from shrinking tasks or teams into growing roles instead of letting positions go.',
    everydayExample:
      'A warehouse clerk transitioning internally into delivery route scheduling as shipping volumes expand.',
    sectorContext: 'Transport & Logistics (illustrative)',
    linkedRoute: '/transitions#role-explorer',
    linkedLabel: 'Inspect 27 Declining Roles',
  },
  {
    id: 'concept-continuous-learning',
    term: 'Continuous learning',
    plainDefinition:
      'Picking up small, practical skills steadily over time rather than relying on one school diploma for an entire career.',
    everydayExample:
      'An administrative assistant practicing clearer reporting habits, data checks, and scheduling software step by step.',
    sectorContext: 'Administration (illustrative)',
    linkedRoute: '/skills/curiosity-and-lifelong-learning',
    linkedLabel: 'Lifelong Learning Profile',
  },
  {
    id: 'concept-transferable-skills',
    term: 'Transferable skills',
    plainDefinition:
      'Everyday strengths—such as communication, dependability, safety awareness, and problem-solving—that carry across different workplaces.',
    everydayExample:
      'A farm worker’s equipment care and seasonal planning habits applying directly to supply or maintenance coordination.',
    sectorContext: 'Agriculture & Trades (illustrative)',
    linkedRoute: '/transitions#gap-drivers',
    linkedLabel: 'See Gap-Driver Skills',
  },
  {
    id: 'concept-training-access',
    term: 'Training access',
    plainDefinition:
      'Whether a worker actually receives paid time, clear guidance, and affordable support to learn new skills—not just whether courses exist online.',
    everydayExample:
      'A shift worker needing paid training hours during work shifts rather than unpaid late-night study.',
    sectorContext: 'All sectors (illustrative)',
    linkedRoute: '#training-100',
    linkedLabel: 'See 100-Worker Access Gap',
  },
];

/**
 * 10 balanced illustrative everyday workforce scenarios (GA-015).
 * Strictly qualitative educational examples — zero fabricated salaries,
 * probabilities, or guaranteed job outcomes. Only 1 of 10 is tech-centric.
 */
export const EVERYDAY_WORKFORCE_SCENARIOS: EverydayWorkforceScenario[] = [
  {
    id: 'ws-agriculture',
    sectorLabel: 'Agriculture',
    roleTitle: 'Agricultural workers',
    canonicalOccupationId: 'agricultural-workers',
    canonicalIndustrySlug: 'agriculture-food-and-beverage',
    workplaceChange: 'Weather variability, water limits, and farm sensors are shifting day-to-day crop and livestock planning.',
    whyTrainingMatters: 'Practical familiarity with moisture tracking, soil methods, and safer equipment helps farms adapt without losing local know-how.',
    upskillingVsReskilling: 'Upskilling updates current field routines (such as improved irrigation checks); reskilling prepares someone to move into equipment servicing or supply coordination.',
    possibleEmployerSupport: 'Seasonal hands-on demonstrations, cooperative workshops, and supplier-led machinery briefings.',
    practicalBarriers: 'Many agricultural workers are self-employed or seasonal, outside the large corporate employers surveyed in this report.',
    importantLimitations: 'Illustrative example only—not a report forecast or promise of higher farm income.',
    relatedReportFinding: 'Agricultural workers lead global net job growth by total volume (+12.0M in Chapter 2).',
    linkedSkills: [
      { id: 'energy-and-environmental-systems-literacy', label: 'Energy & environmental systems' },
      { id: 'operating-equipment-and-machinery', label: 'Operating equipment & machinery' },
    ],
  },
  {
    id: 'ws-manufacturing',
    sectorLabel: 'Manufacturing',
    roleTitle: 'Assembly and factory workers',
    canonicalOccupationId: 'assembly-and-factory-workers',
    canonicalIndustrySlug: 'industrial-solutions-and-manufacturing',
    workplaceChange: 'Updated production lines combine automated stations with tighter quality checks and faster product changeovers.',
    whyTrainingMatters: 'Workers who understand both line safety and basic machine diagnostics can handle unexpected stops and new tooling.',
    upskillingVsReskilling: 'Upskilling means operating revised line machinery; reskilling means shifting into maintenance, inspection, or warehouse planning.',
    possibleEmployerSupport: 'Structured on-the-floor shadowing, paid shift training blocks, and internal redeployment into growing plant teams.',
    practicalBarriers: 'Short production deadlines and shift schedules can limit paid time off the line for learning.',
    importantLimitations: 'Illustrative scenario only—training completion does not guarantee plant retention if local demand shifts.',
    relatedReportFinding: 'Manufacturing employers report 59%–67% shares expecting redeployment/training priority; Workhuman Box 5.1 notes 17.8% work-strain share in client sample.',
    linkedSkills: [
      { id: 'operating-equipment-and-machinery', label: 'Operating equipment & machinery' },
      { id: 'quality-and-risk-management', label: 'Quality & risk management' },
    ],
  },
  {
    id: 'ws-trades',
    sectorLabel: 'Construction & Trades',
    roleTitle: 'Construction trades workers',
    canonicalOccupationId: 'construction-trades-workers',
    canonicalIndustrySlug: 'engineering-construction-and-built-environment',
    workplaceChange: 'Energy-efficient retrofits, updated safety rules, and new building materials change site specifications.',
    whyTrainingMatters: 'Staying current with insulation, electrical safety, and building codes supports safe site work and reliable project handoffs.',
    upskillingVsReskilling: 'Upskilling updates trade methods inside current craft work; reskilling bridges into solar installation, site inspection, or project supervision.',
    possibleEmployerSupport: 'Apprenticeships, paid certification renewals, and union or contractor safety workshops.',
    practicalBarriers: 'Small subcontractors often lack dedicated training budgets, and safety licensing varies strictly by region.',
    importantLimitations: 'Illustrative example only—actual trade certification paths depend on local licensing laws.',
    relatedReportFinding: 'Figure 3.16 shows Engineering, construction & built environment expecting 29 per 100 covered workers unlikely to receive required training.',
    linkedSkills: [
      { id: 'energy-and-environmental-systems-literacy', label: 'Energy & environmental systems' },
      { id: 'quality-and-risk-management', label: 'Quality & risk management' },
    ],
  },
  {
    id: 'ws-healthcare',
    sectorLabel: 'Healthcare',
    roleTitle: 'Nurses',
    canonicalOccupationId: 'nurses',
    canonicalIndustrySlug: 'healthcare',
    workplaceChange: 'Aging populations, digital patient records, and staffing pressure raise coordination demands across clinics and hospitals.',
    whyTrainingMatters: 'Refresher training on new monitoring tools and team handoffs can ease workflow bottlenecks while preserving hands-on patient care.',
    upskillingVsReskilling: 'Upskilling updates clinical record systems or specialty care practices; reskilling shifts toward care coordination, safety training, or clinic administration.',
    possibleEmployerSupport: 'Hospital-sponsored continuing education, protected training shifts, and mentorship for early-career staff.',
    practicalBarriers: 'Heavy patient loads and overtime leave limited energy for off-shift coursework.',
    importantLimitations: 'Illustrative scenario only—does not prescribe clinical training standards or licensing.',
    relatedReportFinding: 'Figure 5.1 shows Healthcare employers predominantly expecting workforce expansion (53% moderate + significant increase vs 23% decrease).',
    linkedSkills: [
      { id: 'assisting-and-caring', label: 'Assisting & caring' },
      { id: 'collaboration', label: 'Collaboration' },
    ],
  },
  {
    id: 'ws-education',
    sectorLabel: 'Education',
    roleTitle: 'Primary school and early childhood teachers',
    canonicalOccupationId: 'primary-school-and-early-childhood-teachers',
    canonicalIndustrySlug: 'education-training-and-employment-services',
    workplaceChange: 'Mixed-ability classrooms, digital learning aids, and evolving parent communication reshape lesson prep.',
    whyTrainingMatters: 'Practical training helps educators evaluate which tools genuinely aid student understanding—without replacing human mentoring.',
    upskillingVsReskilling: 'Upskilling adopts new classroom accessibility tools; reskilling moves toward curriculum design, special education support, or adult vocational coaching.',
    possibleEmployerSupport: 'Paid in-service workshops, peer lesson sharing, and mentoring support for new teachers.',
    practicalBarriers: 'Public education budgets and substitute-teacher shortages can restrict paid training days.',
    importantLimitations: 'Illustrative example only—school systems and policy funding differ substantially across countries.',
    relatedReportFinding: '30% of surveyed employers globally list improved public education systems as a top policy priority (Figure 5.9).',
    linkedSkills: [
      { id: 'mentoring-and-teaching', label: 'Mentoring & teaching' },
      { id: 'curiosity-and-lifelong-learning', label: 'Curiosity & lifelong learning' },
    ],
  },
  {
    id: 'ws-retail',
    sectorLabel: 'Retail',
    roleTitle: 'Shop salespersons',
    canonicalOccupationId: 'shop-salespersons',
    canonicalIndustrySlug: 'consumer-goods-retail-and-wholesale',
    workplaceChange: 'Online pickup counters, self-checkout systems, and digital stock tracking redistribute floor tasks.',
    whyTrainingMatters: 'Combining customer problem-solving with basic digital inventory tools helps staff handle complex returns and fulfillment orders.',
    upskillingVsReskilling: 'Upskilling covers new point-of-sale and stock apps; reskilling prepares a move into order logistics, merchandising, or customer operations.',
    possibleEmployerSupport: 'Short paid micro-training on store devices and cross-training across stockroom and customer desk duties.',
    practicalBarriers: 'Part-time turnover, variable schedules, and unpaid off-hours make longer courses difficult to access.',
    importantLimitations: 'Illustrative example only—local store staffing models vary widely and training never guarantees promotion.',
    relatedReportFinding: 'Chapter 4 (Figure 4.7) classifies Shop salespersons as Stretch pathways—adjacent roles exist, though fast-growing close matches are scarce in O*NET data.',
    linkedSkills: [
      { id: 'customer-service-and-service-orientation', label: 'Customer service' },
      { id: 'technological-literacy-excluding-ai', label: 'Tech literacy (excl. AI)' },
    ],
  },
  {
    id: 'ws-transport',
    sectorLabel: 'Transport & Logistics',
    roleTitle: 'Heavy truck and bus drivers',
    canonicalOccupationId: 'heavy-truck-and-bus-drivers',
    canonicalIndustrySlug: 'supply-chain-logistics-and-transportation',
    workplaceChange: 'Digital dispatch apps, fuel-efficiency monitoring, and evolving vehicle safety systems change route routines.',
    whyTrainingMatters: 'Hands-on familiarity with route logs, hazard alerts, and low-emission vehicles supports safety and regulatory compliance.',
    upskillingVsReskilling: 'Upskilling covers updated vehicle electronics and dispatch devices; reskilling shifts toward fleet scheduling, dispatch coordination, or depot safety.',
    possibleEmployerSupport: 'Paid simulator refreshers, employer-funded license renewals, and depot mentorship.',
    practicalBarriers: 'Long hours on the road and rigid delivery schedules limit classroom access.',
    importantLimitations: 'Illustrative example only—local licensing, union agreements, and route demand determine real-world opportunities.',
    relatedReportFinding: 'LinkedIn Box 4.1 shows Logistics & transportation among top cross-industry hirers (26.3% across 4 countries; isolated dataset).',
    linkedSkills: [
      { id: 'operating-equipment-and-machinery', label: 'Operating equipment & machinery' },
      { id: 'quality-and-risk-management', label: 'Quality & risk management' },
    ],
  },
  {
    id: 'ws-hospitality',
    sectorLabel: 'Hospitality',
    roleTitle: 'Chefs and cooks',
    canonicalOccupationId: 'chefs-and-cooks',
    canonicalIndustrySlug: 'travel-and-tourism',
    workplaceChange: 'Allergen tracking, food-waste controls, digital ordering queues, and peak-hour delivery surges alter kitchen workflows.',
    whyTrainingMatters: 'Clear food-safety updates and waste-tracking habits keep busy kitchens reliable and support smooth team coordination.',
    upskillingVsReskilling: 'Upskilling updates menu planning and digital ticket systems; reskilling transitions into food safety auditing, purchasing, or venue operations.',
    possibleEmployerSupport: 'Paid food-hygiene certifications, cross-station kitchen rotations, and mentoring from senior staff.',
    practicalBarriers: 'Tight margins in independent restaurants and irregular evening/weekend shifts limit formal coursework.',
    importantLimitations: 'Illustrative example only—independent venues are outside the ≥500-employee survey base.',
    relatedReportFinding: 'Travel and tourism reports 64% workforce training completion (Figure 3.14, p. 57).',
    linkedSkills: [
      { id: 'collaboration', label: 'Collaboration' },
      { id: 'customer-service-and-service-orientation', label: 'Customer service' },
    ],
  },
  {
    id: 'ws-admin',
    sectorLabel: 'Administration',
    roleTitle: 'Administrative assistants',
    canonicalOccupationId: 'administrative-assistants',
    canonicalIndustrySlug: 'professional-services',
    workplaceChange: 'Routine scheduling and basic document drafting are increasingly assisted by software tools, shifting emphasis to coordination and judgment.',
    whyTrainingMatters: 'Reviewing automated outputs carefully and coordinating across teams keeps office records accurate and reliable.',
    upskillingVsReskilling: 'Upskilling adds workflow coordination and digital checking habits; reskilling builds toward project support, compliance, or operations planning.',
    possibleEmployerSupport: 'Internal trial projects, paid short workshops, and mentorship across departments.',
    practicalBarriers: 'Access to cross-team trial assignments can be uneven depending on manager bandwidth.',
    importantLimitations: 'Illustrative example only—not a forecast of office headcount or wage outcomes.',
    relatedReportFinding: 'Figure 4.9 shows Administrative assistants moving from 0 viable fast-growing pathways (2027) to 4 (2032) under O*NET modeling.',
    linkedSkills: [
      { id: 'analytical-and-systems-thinking', label: 'Analytical & systems thinking' },
      { id: 'collaboration', label: 'Collaboration' },
    ],
  },
  {
    id: 'ws-tech',
    sectorLabel: 'Technology',
    roleTitle: 'Software and applications developers',
    canonicalOccupationId: 'software-and-applications-developers',
    canonicalIndustrySlug: 'information-and-technology-services',
    workplaceChange: 'AI-assisted coding, security standards, and automated testing shift daily work toward system review and problem scoping.',
    whyTrainingMatters: 'Checking generated code carefully and understanding user and security needs matter alongside writing syntax.',
    upskillingVsReskilling: 'Upskilling deepens system design, security, and verification habits; reskilling shifts toward systems architecture, data governance, or technical mentoring.',
    possibleEmployerSupport: 'Structured code-review mentoring, allocated learning hours, and internal technical assessments.',
    practicalBarriers: 'Tight release cycles can crowd out deep learning, and Indeed Box 3.5 shows only 1% of US tech postings advertise paid on-the-job training.',
    importantLimitations: 'Included proportionally (1 of 10 scenarios). Illustrative example only—not a salary or hiring guarantee.',
    relatedReportFinding: 'Figure 5.8 notes in-house skill assessments rose to 52% while degree completion requirements fell to 23% (2027 edition).',
    linkedSkills: [
      { id: 'ai-literacy', label: 'AI literacy' },
      { id: 'analytical-and-systems-thinking', label: 'Analytical & systems thinking' },
    ],
  },
];

export const WORKFORCE_MISCONCEPTIONS: WorkforceMisconceptionItem[] = [
  {
    id: 'myth-everyone-ai',
    question: 'Does everyone need to learn AI?',
    shortAnswer: 'Not in the same way—and human, physical, and operational skills remain essential.',
    evidenceSummary:
      'While AI literacy is a fast-rising skill globally, Chapter 3 shows 60% of worker core skills are expected to stay broadly the same through 2032 (40% disruption). Many jobs rely heavily on care, safety, craftsmanship, communication, and equipment handling.',
    relatedAnchor: '#training-100',
    relatedLabel: 'See 100-worker outlook',
  },
  {
    id: 'myth-reskilling-guarantee',
    question: 'Does reskilling guarantee a new job?',
    shortAnswer: 'No. Training can improve readiness, but hiring depends on local demand, credentials, and employer decisions.',
    evidenceSummary:
      'The report measures surveyed employer expectations (19 of 100 covered workers expected to be reskilled and redeployed)—not completed job placements, promotions, or wage increases.',
    relatedAnchor: '#training-100',
    relatedLabel: 'Inspect Figure 3.15',
  },
  {
    id: 'myth-employers-guaranteed',
    question: 'Are employers guaranteed to provide training?',
    shortAnswer: 'No. Even among large formal employers, 14 in 100 workers are expected to miss needed training.',
    evidenceSummary:
      'In Figure 3.15, 64 of 100 covered workers are expected to need training, 50 are expected to receive it, and 14 are unlikely to receive it (~21.9% of those needing training). Small firms and informal workers have even fewer structured programs outside this survey.',
    relatedAnchor: '#training-100',
    relatedLabel: 'See training access gap',
  },
  {
    id: 'myth-workers-blame',
    question: 'Does a skills gap mean workers are personally responsible for every problem?',
    shortAnswer: 'No. Barriers include employer budgets, hiring practices, education systems, and local conditions.',
    evidenceSummary:
      'Chapters 3 and 5 show employers themselves cite talent-availability constraints (71% Part II global benchmark; 23% very high + 49% high in Fig 5.2) alongside calls for public education, funded training, and wage/caregiving policy support (Fig 5.9).',
    relatedAnchor: '#barriers',
    relatedLabel: 'Explore barriers & policy',
  },
  {
    id: 'myth-same-training',
    question: 'Do all industries require the same training?',
    shortAnswer: 'No. Both training completion and unmet training needs vary widely across sectors.',
    evidenceSummary:
      'Figure 3.14 ranges from 48% (Chemicals) to 67% (Aerospace and defense) completing training, while Figure 3.16 shows wide variation in workers unlikely to receive required training across the 28 industries.',
    relatedAnchor: '#delivery-roi',
    relatedLabel: 'Compare 28 industries',
  },
  {
    id: 'myth-plans-reality',
    question: 'Do employer plans always become reality?',
    shortAnswer: 'No. Survey responses capture current intentions and expectations, not locked outcomes.',
    evidenceSummary:
      'Economic conditions, funding shifts, policy changes, and worker priorities (notice ADP Box 5.2 differences between employee #1 wages vs employer #4) often reshape what organizations actually deliver between 2027 and 2032.',
    relatedAnchor: '#strategies',
    relatedLabel: 'View employer strategies',
  },
  {
    id: 'myth-training-layoff',
    question: 'Does requiring training mean a worker will lose their job?',
    shortAnswer: 'No. Most expected training is about updating skills inside an existing job.',
    evidenceSummary:
      'Of the 50 in 100 covered workers expected to receive training in Figure 3.15, 31 are expected to be upskilled in their current post versus 19 reskilled for a different internal role.',
    relatedAnchor: '#concepts',
    relatedLabel: 'Compare upskilling vs reskilling',
  },
];

export function buildWorkforceHeadlineProvenance(): ProvenanceRecord {
  return {
    recordId: 'REC-WORKFORCE-OVERVIEW-CH3-CH5',
    datasetId: 'DS-TRAINING',
    metricId: 'workforce_training_and_strategies_overview',
    value: 64,
    originalDisplayedValue: '64/100 need training · 50/100 expected trained · 14/100 unlikely',
    unit: 'workers per 100 covered workers',
    timePeriod: '2027–2032',
    geography: 'Global (WEF Survey 2026)',
    industry: null,
    occupation: null,
    skill: null,
    population: 'Surveyed large formal employers (≥500 staff globally; ≥100 locally in select economies)',
    denominator: '100 covered workers (Fig 3.15) / surveyed employers (Fig 5.3)',
    sourcePage: 58,
    sourceFigure: 'Figures 3.1, 3.14–3.18, 5.1–5.9',
    sourceTable: null,
    sourceBox: 'Boxes 3.5, 5.1, 5.2 (isolated partner data)',
    sourceSection: 'Chapters 3 & 5 — Training, Skills & Workforce Strategies',
    originalPublisher: 'World Economic Forum',
    extractionMethod: 'explicit_text',
    precision: 'explicitly_published',
    estimatedUncertainty: null,
    verificationStatus: 'automatically_validated',
    methodologicalNotes:
      'Combines Ch. 3 training outlook (Fig 3.15) with Ch. 5 multi-select employer strategy priorities (Fig 5.3). All figures represent surveyed employer expectations, not guaranteed worker outcomes.',
    ledgerIds: ['VL-006', 'VL-009', 'VL-013', 'VL-014', 'VL-015', 'VL-021'],
    missingReason: null,
  };
}
