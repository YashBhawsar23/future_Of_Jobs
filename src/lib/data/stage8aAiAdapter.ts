import type { Part1DatasetMap } from '@/lib/data/client';
import {
  assignTiedRanks,
  computePercentagePointDelta,
  formatSignedPpDelta,
  GEO_METRIC_SPECS,
  GEO_SURVEY_POPULATION,
  type GeoSummaryEntry,
  type RankedItemEntry,
} from '@/lib/data/stage7aGeoAdapter';
import {
  SECTOR_SURVEY_POPULATION,
  type SectorSummaryEntry,
} from '@/lib/data/stage7bSectorAdapter';
import type { ExplanationLevel, ProvenanceRecord } from '@/types';

export type AiJobFilter = 'all' | 'growing' | 'declining' | 'stable';
export type AiDepthFilter = 'all' | 'indexed' | 'unindexed';
export type AiOccSort = 'depthDesc' | 'netDesc' | 'netAsc' | 'name';
export type AiSectorMetric = 'aiMacrotrendPct' | 'productivityIncreaseSharePct';
export type AiGeoCohort = 'economy' | 'region';

export function withAiProvenanceContext(
  rec: ProvenanceRecord,
  fallbackPopulation: string,
  fallbackDenominator: string,
): ProvenanceRecord {
  return {
    ...rec,
    population: rec.population ?? fallbackPopulation,
    denominator: rec.denominator ?? fallbackDenominator,
  };
}

export const AI_POPULATIONS = {
  globalEmployers:
    'Surveyed global employers (1,568 large organizations with ≥500 employees across 55 economies and 28 industries)',
  freeTextTasks:
    'Surveyed employers providing open-ended emerging AI task statements (47% machine-translated into English; 3-pass LLM coded with 92%/94% agreement)',
  formalWorkforceScaled:
    'Global formal workforce (~1.48B employees, ~48% of global employment) scaled from 1,568 employer responses using global-structure China adjustment',
  adpWorkers:
    'ADP Global Workforce Survey (39,049 employees across 37 countries; external partner sample isolated from WEF employer survey)',
  handshakeSeniors:
    'Representative anonymized sample of graduating US college senior résumés on Handshake (isolated external partner sample)',
  nvidiaStartups:
    'New AI-native startup cohorts joining NVIDIA Inception Programme (isolated external partner sample)',
} as const;

export const AI_DENOMINATORS = {
  surveyedEmployers: 'All surveyed global employers in this item (employer-based share)',
  employerMultiResponse:
    'All surveyed global employers (multiple-response / open-ended selection; bars do not sum to 100%)',
  weightedReportedRoles:
    'Covered formal roles reported by surveyed employers (weighted role share summing to ~99%–100% per group)',
  adpEmployees: 'Surveyed global employees in ADP sample (n = 39,049; distinct from WEF employer role base)',
  boundedDepthIndex: 'Deployment depth score (0–5 index, plotted 2.0–4.0 on Fig 5.12; not a job-loss probability)',
} as const;

export interface AiCalculationTrace {
  inputs: string[];
  formula: string;
  roundingNote: string;
  resultingPrecisionLabel: string;
}

export interface AiHeadlineCardData {
  id: string;
  figureLabel: string;
  valueDisplay: string;
  title: Record<ExplanationLevel, string>;
  subtitle: Record<ExplanationLevel, string>;
  unitScope: string;
  precision: ProvenanceRecord['precision'];
  uncertainty: string | null;
  calculationTrace?: AiCalculationTrace;
  records: ProvenanceRecord[];
}

export function buildAiHeadlineCards(
  ai: Part1DatasetMap['ai-transformation'],
  macro: Part1DatasetMap['macrotrends'],
  skills: Part1DatasetMap['skills'],
  ext: Part1DatasetMap['external-research'],
): AiHeadlineCardData[] {
  const genAiTrend = macro.trends.find(
    (t) => t.id === 'increasing-adoption-of-and-advances-in-generativ',
  );
  const aiCitVal = Number(genAiTrend?.citationSharePct.value ?? 60);

  const globalDeployRows = ai.deploymentDepthByRoleOutlook.filter((r) =>
    r.methodologicalNotes?.startsWith('Global |'),
  );
  const activeDeployRows = globalDeployRows.filter((r) =>
    ['AI-511-global-C2', 'AI-511-global-C3', 'AI-511-global-C4', 'AI-511-global-C5', 'AI-511-global-C6'].includes(
      r.recordId,
    ),
  );
  const activeDeployPct = activeDeployRows.reduce((acc, r) => acc + Number(r.value ?? 0), 0);

  const globalProdRows = ai.expectedProductivityByRoleOutlook.filter((r) =>
    r.methodologicalNotes?.startsWith('Global |'),
  );
  const wefProdGainRows = globalProdRows.filter((r) =>
    r.methodologicalNotes?.toLowerCase().includes('increase'),
  );
  const prodIncreasePct = wefProdGainRows.reduce((acc, r) => acc + Number(r.value ?? 0), 0);

  const adpPartner = ext.partners.find((p) => p.partnerId === 'PARTNER-ADP');
  const adpProdGainRows = adpPartner
    ? adpPartner.metrics.filter((m) => m.recordId.startsWith('REC-PARTNER-ADP-B5-3-employees-increase'))
    : [];
  const adpEmployeeGainPct =
    adpProdGainRows.length > 0
      ? adpProdGainRows.reduce((acc, m) => acc + Number(m.value ?? 0), 0)
      : 51;

  const aiLit = skills.skills.find((s) => s.id === 'ai-literacy');
  const aiLitRisingPct = Number(aiLit?.increasingUsePct.value ?? 82);
  const aiLitCorePct = Number(aiLit?.coreShare2027Pct.value ?? 53);
  const aiLitDecPct = Number(aiLit?.decreasingUsePct.value ?? 5);
  const aiLitNetPp = Number(aiLit?.netIncrease2027to2032Pp.value ?? 77);

  return [
    {
      id: 'kpi-employers-ai',
      figureLabel: 'Fig 1.1 · p. 13',
      valueDisplay: `${aiCitVal}%`,
      title: {
        eli5: 'Companies expecting AI changes',
        simplified: 'Employers expecting Gen & Agentic AI transformation',
        detailed: 'Generative & Agentic AI business transformation citation',
      },
      subtitle: {
        eli5: '60 out of 100 surveyed large companies expect generative AI to reshape operations by 2032.',
        simplified: 'Ranks first among technology drivers (% of surveyed large employers).',
        detailed:
          'Directly published citation share (60%) among 1,568 surveyed large employers (≥500 staff); distinct from positive-vs-negative impact balance (+86 pp, Fig 1.2).',
      },
      unitScope: '% of surveyed employers',
      precision: genAiTrend?.citationSharePct.precision ?? 'explicitly_published',
      uncertainty: null,
      records: genAiTrend
        ? [
            withAiProvenanceContext(
              genAiTrend.citationSharePct,
              AI_POPULATIONS.globalEmployers,
              AI_DENOMINATORS.surveyedEmployers,
            ),
          ]
        : [],
    },
    {
      id: 'kpi-roles-deploying',
      figureLabel: 'Fig 5.11 · p. 96',
      valueDisplay: `${activeDeployPct}%`,
      title: {
        eli5: 'Jobs expected to use AI by 2032',
        simplified: 'Reported roles expected to deploy AI by 2032',
        detailed: 'Weighted role share expected to deploy workplace AI (2027–2032)',
      },
      subtitle: {
        eli5: 'Most expect AI to assist with tasks or workflows—only 16% expect hands-off automation.',
        simplified: 'Sums task support (15%) through automated workflows; expectation, not job losses.',
        detailed:
          'Calculated sum of five expected deployment tiers from Figure 5.11 (p. 96): task augmentation (15%), workflow augmentation (25%), regular-oversight automation (22%), limited-intervention automation (16%), and other (1%).',
      },
      unitScope: '% of reported roles (weighted)',
      precision: 'derived',
      uncertainty: '±1 pp category rounding (printed total 99%)',
      calculationTrace: {
        inputs: [
          'Task-level augmentation: 15% (Fig 5.11, p. 96, explicitly published)',
          'Workflow-level augmentation: 25% (Fig 5.11, p. 96, explicitly published)',
          'End-to-end automation with regular human oversight: 22% (Fig 5.11, p. 96, explicitly published)',
          'End-to-end automation with limited human intervention: 16% (Fig 5.11, p. 96, explicitly published)',
          'Other AI deployment: 1% (Fig 5.11, p. 96, explicitly published)',
        ],
        formula: '15% + 25% + 22% + 16% + 1% = 79% expected active AI deployment',
        roundingNote:
          'All seven published role-share integers (including 16% too early and 4% no/limited deployment) sum to 99% due to source integer rounding.',
        resultingPrecisionLabel: 'Calculated from explicitly published category shares',
      },
      records: activeDeployRows.map((r) =>
        withAiProvenanceContext(
          r,
          AI_POPULATIONS.globalEmployers,
          AI_DENOMINATORS.weightedReportedRoles,
        ),
      ),
    },
    {
      id: 'kpi-productivity-gap',
      figureLabel: 'Fig 5.10 / Box 5.3 · pp. 91–92',
      valueDisplay: `${prodIncreasePct}% vs ${adpEmployeeGainPct}%`,
      title: {
        eli5: 'Employer vs. employee productivity view',
        simplified: 'Expecting >1% AI productivity gains (WEF roles vs. ADP employees)',
        detailed: 'AI productivity >1% expectations across two separate surveys',
      },
      subtitle: {
        eli5: '71% of employer role forecasts expect faster output, vs. 51% in a separate worker poll.',
        simplified: 'Two distinct surveys with different populations—not a head-to-head poll.',
        detailed:
          'Calculated sum of >1% productivity-increase buckets across WEF weighted employer-reported roles (Fig 5.10: 18% + 23% + 30%) compared descriptively with ADP’s separate 39,049-employee sample (Box 5.3: 16% + 18% + 17%).',
      },
      unitScope: '% of WEF roles vs. % of ADP employees',
      precision: 'derived',
      uncertainty: 'Two separate survey frames (not pooled)',
      calculationTrace: {
        inputs: [
          'WEF employer-reported roles (Fig 5.10, p. 91): 1–5% (18%) + 5–10% (23%) + >10% (30%) [published integers]',
          'ADP surveyed employees (Box 5.3, p. 92, n = 39,049): 1–5% (16%) + 5–10% (18%) + >10% (17%) [published chart labels]',
        ],
        formula: 'WEF roles >1% = 71% vs. ADP employees >1% = 51% (20 pp descriptive difference)',
        roundingNote:
          'Both sums aggregate published >1% categories independently without pooling the WEF employer sample and ADP worker sample (note: the 3% WEF ">5% decrease" bucket is vector-calibrated separately).',
        resultingPrecisionLabel: 'Calculated independently from published category shares across two non-pooled surveys',
      },
      records: [
        ...wefProdGainRows.map((r) =>
          withAiProvenanceContext(
            r,
            AI_POPULATIONS.globalEmployers,
            AI_DENOMINATORS.weightedReportedRoles,
          ),
        ),
        ...adpProdGainRows.map((m) =>
          withAiProvenanceContext(
            m,
            AI_POPULATIONS.adpWorkers,
            AI_DENOMINATORS.adpEmployees,
          ),
        ),
      ],
    },
    {
      id: 'kpi-ai-literacy',
      figureLabel: 'Fig 3.3 / 3.6 · pp. 37, 43',
      valueDisplay: `${aiLitRisingPct}%`,
      title: {
        eli5: 'Employers expecting rising AI literacy',
        simplified: 'Employers expecting growing need for AI literacy',
        detailed: 'Employers reporting increasing demand for AI literacy (2027–2032)',
      },
      subtitle: {
        eli5: `Up from ${aiLitCorePct}% calling it a core skill today—human skills stay important too.`,
        simplified: `Core today (${aiLitCorePct}%); +${aiLitNetPp} pp net growth rank (#1 rising skill overall).`,
        detailed: `Directly published rising share (${aiLitRisingPct}%) minus decreasing share (${aiLitDecPct}%) yields +${aiLitNetPp} pp net increase (Fig 3.6, p. 43); core today for ${aiLitCorePct}% (Fig 3.3, p. 37); excluded from Chapter 4 O*NET role-transition modeling.`,
      },
      unitScope: '% of surveyed employers',
      precision: aiLit?.increasingUsePct.precision ?? 'explicitly_published',
      uncertainty: aiLit?.increasingUsePct.estimatedUncertainty ?? null,
      records: aiLit
        ? [
            withAiProvenanceContext(
              aiLit.increasingUsePct,
              AI_POPULATIONS.globalEmployers,
              AI_DENOMINATORS.surveyedEmployers,
            ),
            ...(aiLit.netIncrease2027to2032Pp
              ? [
                  withAiProvenanceContext(
                    aiLit.netIncrease2027to2032Pp,
                    AI_POPULATIONS.globalEmployers,
                    AI_DENOMINATORS.surveyedEmployers,
                  ),
                ]
              : []),
          ]
        : [],
    },
  ];
}

export interface TechMacroJobRow {
  id: string;
  name: string;
  shortName: string;
  citationSharePct: number;
  createdMillions: number;
  displacedMillions: number;
  netMillions: number;
  netImpactPp: number;
  records: ProvenanceRecord[];
}

export function extractTechMacroJobRows(macro: Part1DatasetMap['macrotrends']): {
  rows: TechMacroJobRow[];
  notAttributed: { createdM: number; displacedM: number; netM: number; churnM: number };
} {
  const techTrends = macro.trends.filter((t) => t.familyId === 'tech');
  const rows: TechMacroJobRow[] = techTrends
    .map((t) => {
      const cr = Number(t.jobsCreatedMillions.value ?? 0);
      const dp = Math.abs(Number(t.jobsDisplacedMillions.value ?? 0));
      const net = Number(t.jobsNetMillions.value ?? 0);
      const shortName = t.name
        .replace(/^Increasing adoption of and advances in\s+/i, '')
        .replace(/^Expanding\s+/i, '')
        .replace(/^\w/, (c) => c.toUpperCase());
      return {
        id: t.id,
        name: t.name,
        shortName,
        citationSharePct: Number(t.citationSharePct.value ?? 0),
        createdMillions: cr,
        displacedMillions: dp,
        netMillions: net,
        netImpactPp: Number(t.netImpactPp.value ?? 0),
        records: [
          withAiProvenanceContext(
            t.jobsCreatedMillions,
            AI_POPULATIONS.formalWorkforceScaled,
            'Formal roles across 1.48B covered global workforce (~48% global employment; VL-006)',
          ),
          withAiProvenanceContext(
            t.jobsDisplacedMillions,
            AI_POPULATIONS.formalWorkforceScaled,
            'Formal roles across 1.48B covered global workforce (~48% global employment; VL-006)',
          ),
          withAiProvenanceContext(
            t.jobsNetMillions,
            AI_POPULATIONS.formalWorkforceScaled,
            'Formal roles across 1.48B covered global workforce (~48% global employment; VL-006)',
          ),
        ],
      };
    })
    .sort((a, b) => b.createdMillions + b.displacedMillions - (a.createdMillions + a.displacedMillions));

  return {
    rows,
    notAttributed: {
      createdM: Number(macro.notAttributedToTrend.jobsCreatedMillions.value ?? 67),
      displacedM: Math.abs(Number(macro.notAttributedToTrend.jobsDisplacedMillions.value ?? 48)),
      netM: Number(macro.notAttributedToTrend.jobsNetMillions.value ?? 19),
      churnM: Number(macro.notAttributedToTrend.grossChurnMillions.value ?? 116),
    },
  };
}

export interface DeploymentCohortRow {
  groupKey: 'Global' | 'Growing roles' | 'Stable roles' | 'Declining roles';
  segments: {
    code: string;
    label: string;
    pct: number;
    toneColor: string;
    isActiveDeployment: boolean;
    record: ProvenanceRecord;
  }[];
  activeDeploymentSumPct: number;
  sumPct: number;
}

const DEPLOY_SEGMENT_META: Record<
  string,
  { match: string; shortLabel: string; toneColor: string; active: boolean }
> = {
  C0: { match: 'Too early', shortLabel: 'Too early / no clear 2032 plan', toneColor: 'var(--border-strong)', active: false },
  C1: { match: 'No or limited', shortLabel: 'No or limited deployment', toneColor: 'var(--data-missing)', active: false },
  C2: { match: 'Task-level', shortLabel: 'Task-level augmentation', toneColor: 'var(--accent-primary)', active: true },
  C3: { match: 'Workflow-level', shortLabel: 'Workflow-level augmentation', toneColor: 'var(--data-growth)', active: true },
  C4: { match: 'regular human oversight', shortLabel: 'End-to-end auto (human oversight)', toneColor: 'var(--accent-secondary)', active: true },
  C5: { match: 'limited human intervention', shortLabel: 'End-to-end auto (limited human)', toneColor: 'var(--data-warning-graphic)', active: true },
  C6: { match: 'Other', shortLabel: 'Other AI deployment', toneColor: 'var(--text-muted)', active: true },
};

export function buildDeploymentCohorts(
  ai: Part1DatasetMap['ai-transformation'],
): DeploymentCohortRow[] {
  const groups: DeploymentCohortRow['groupKey'][] = [
    'Global',
    'Growing roles',
    'Stable roles',
    'Declining roles',
  ];

  return groups.map((groupKey) => {
    const rawRows = ai.deploymentDepthByRoleOutlook.filter((r) =>
      r.methodologicalNotes?.startsWith(`${groupKey} |`),
    );
    const segments = rawRows.map((rec) => {
      const code = rec.recordId.split('-').pop() ?? 'C0';
      const meta = DEPLOY_SEGMENT_META[code] ?? {
        match: '',
        shortLabel: rec.methodologicalNotes?.split('|')[1]?.trim() ?? code,
        toneColor: 'var(--text-muted)',
        active: false,
      };
      return {
        code,
        label: meta.shortLabel,
        pct: Number(rec.value ?? 0),
        toneColor: meta.toneColor,
        isActiveDeployment: meta.active,
        record: withAiProvenanceContext(
          rec,
          AI_POPULATIONS.globalEmployers,
          AI_DENOMINATORS.weightedReportedRoles,
        ),
      };
    });

    return {
      groupKey,
      segments,
      activeDeploymentSumPct: segments
        .filter((s) => s.isActiveDeployment)
        .reduce((acc, s) => acc + s.pct, 0),
      sumPct: segments.reduce((acc, s) => acc + s.pct, 0),
    };
  });
}

export interface Table51GroupSummary {
  group: string;
  groupSharePct: number;
  headlineSummary: string;
  tasks: {
    task: string;
    description: string;
    exampleResponse: string;
    taskSharePct: number;
  }[];
}

export function buildTable51Groups(
  ai: Part1DatasetMap['ai-transformation'],
): { groups: Table51GroupSummary[]; provenanceRecord: ProvenanceRecord } {
  const groupOrder = ['Exploit', 'Run', 'Shape', 'Assure', 'Unclassified'];
  const summaryMap: Record<string, string> = {
    Exploit: 'Use AI insights, predictions, and personalization to improve decisions and offerings.',
    Run: 'Orchestrate AI agents and hybrid human-AI teams or operate physical autonomous systems.',
    Shape: 'Configure, train, and feed data into AI tools and redesign organizational workflows.',
    Assure: 'Verify, test, correct, and govern AI outputs so human accountability remains intact.',
    Unclassified: 'Substantive emerging AI task statements outside the four core human roles.',
  };

  const groups: Table51GroupSummary[] = groupOrder
    .map((grp) => {
      const rows = ai.emergingTaskCategories.filter((r) => r.group === grp);
      if (rows.length === 0) return null;
      return {
        group: grp,
        groupSharePct: rows[0]!.groupSharePct,
        headlineSummary: summaryMap[grp] ?? '',
        tasks: rows.map((r) => ({
          task: r.task,
          description: r.description,
          exampleResponse: r.exampleResponse,
          taskSharePct: r.taskSharePct,
        })),
      };
    })
    .filter((g): g is Table51GroupSummary => g !== null);

  const provenanceRecord: ProvenanceRecord = {
    recordId: 'AI-T51-EMERGING-TASKS',
    datasetId: 'DS-AI',
    metricId: 'emerging_ai_task_categories',
    value: 44,
    originalDisplayedValue: '44% Exploit · 30% Run · 28% Shape · 28% Assure',
    unit: '% of surveyed employers citing category (multiple-response open-ended)',
    timePeriod: '2027-2032',
    geography: 'Global',
    industry: null,
    occupation: null,
    skill: null,
    population: AI_POPULATIONS.freeTextTasks,
    denominator: AI_DENOMINATORS.employerMultiResponse,
    sourcePage: 93,
    sourceFigure: null,
    sourceTable: 'Table 5.1',
    sourceBox: null,
    sourceSection: '5.3 Workforce transformation and technology',
    originalPublisher: 'World Economic Forum',
    extractionMethod: 'explicit_text',
    precision: 'explicitly_published',
    estimatedUncertainty: 'LLM 3-pass coding agreement 92%/94% (VL-007)',
    verificationStatus: 'visually_verified',
    methodologicalNotes:
      'Employer open-ended answers categorized into 4 task pillars; non-mutually exclusive (sum > 100%).',
    ledgerIds: ['VL-007'],
    missingReason: null,
  };

  return { groups, provenanceRecord };
}

export interface MergedAiOccupationRow {
  id: string;
  name: string;
  outlookGroup: 'growing' | 'declining' | 'stable';
  jobFamily: string | null;
  netGrowthPct: number;
  jobCreationPct: number;
  jobDisplacementPct: number;
  aiDepthScore: number | null;
  aiDepthRecord: ProvenanceRecord | null;
  netRecord: ProvenanceRecord;
}

export function buildMergedAiOccupations(
  jobs: Part1DatasetMap['occupations'],
  ai: Part1DatasetMap['ai-transformation'],
): {
  occupations: MergedAiOccupationRow[];
  labeledCount: number;
  unlabeledPointsCount: number;
  jobFamilies: string[];
} {
  const depthLookup = new Map<string, ProvenanceRecord>();
  for (const r of ai.deploymentDepthByRoleSample.labeledRoles) {
    if (r.occupation) depthLookup.set(r.occupation.toLowerCase(), r);
  }

  const rows: MergedAiOccupationRow[] = jobs.occupations.map((o) => {
    const fallbackDepth = depthLookup.get(o.name.toLowerCase()) ?? null;
    const rawDepth = o.aiDeploymentDepthScore ?? fallbackDepth;
    const depthVal =
      rawDepth && typeof rawDepth.value === 'number' ? rawDepth.value : null;
    return {
      id: o.id,
      name: o.name,
      outlookGroup: o.outlookGroup,
      jobFamily: o.jobFamily ?? null,
      netGrowthPct: Number(o.netGrowthPct.value ?? 0),
      jobCreationPct: Number(o.jobCreationPct.value ?? 0),
      jobDisplacementPct: Math.abs(Number(o.jobDisplacementPct.value ?? 0)),
      aiDepthScore: depthVal,
      aiDepthRecord: rawDepth
        ? withAiProvenanceContext(
            rawDepth,
            AI_POPULATIONS.globalEmployers,
            AI_DENOMINATORS.boundedDepthIndex,
          )
        : null,
      netRecord: o.netGrowthPct,
    };
  });

  return {
    occupations: rows,
    labeledCount: rows.filter((r) => r.aiDepthScore !== null).length,
    unlabeledPointsCount: ai.deploymentDepthByRoleSample.unlabeledPointsCount,
    jobFamilies: ai.deploymentDepthByRoleSample.jobFamilies,
  };
}

export function filterAiOccupations(
  rows: MergedAiOccupationRow[],
  opts: {
    query: string;
    outlook: AiJobFilter;
    depthFilter: AiDepthFilter;
    sortBy: AiOccSort;
  },
): MergedAiOccupationRow[] {
  const q = opts.query.trim().toLowerCase();
  const filtered = rows.filter((r) => {
    if (opts.outlook !== 'all' && r.outlookGroup !== opts.outlook) return false;
    if (opts.depthFilter === 'indexed' && r.aiDepthScore === null) return false;
    if (opts.depthFilter === 'unindexed' && r.aiDepthScore !== null) return false;
    if (!q) return true;
    return (
      r.name.toLowerCase().includes(q) ||
      (r.jobFamily?.toLowerCase().includes(q) ?? false)
    );
  });

  return [...filtered].sort((a, b) => {
    switch (opts.sortBy) {
      case 'depthDesc': {
        const da = a.aiDepthScore ?? -1;
        const db = b.aiDepthScore ?? -1;
        if (da !== db) return db - da;
        return b.netGrowthPct - a.netGrowthPct;
      }
      case 'netDesc':
        return b.netGrowthPct - a.netGrowthPct;
      case 'netAsc':
        return a.netGrowthPct - b.netGrowthPct;
      case 'name':
      default:
        return a.name.localeCompare(b.name);
    }
  });
}

export interface RiskStackedRow {
  riskName: string;
  activelyPct: number;
  observingPct: number;
  irrelevantPct: number;
  records: ProvenanceRecord[];
}

export function buildAiRiskRows(ai: Part1DatasetMap['ai-transformation']): RiskStackedRow[] {
  const order = [
    'Misuse or harmful use of AI by employees',
    'Unreliable AI outputs in work processes',
    'Accountability and governance gaps',
    'Workforce skill erosion',
  ];

  return order
    .map((riskName) => {
      const matches = ai.aiRisksGlobal.filter((r) =>
        r.methodologicalNotes?.startsWith(`${riskName} |`),
      );
      if (matches.length === 0) return null;
      const getVal = (state: string) =>
        Number(
          matches.find((m) => m.methodologicalNotes?.toLowerCase().includes(state))?.value ?? 0,
        );
      return {
        riskName,
        activelyPct: getVal('actively mitigating'),
        observingPct: getVal('observing'),
        irrelevantPct: getVal('irrelevant'),
        records: matches.map((m) =>
          withAiProvenanceContext(
            m,
            AI_POPULATIONS.globalEmployers,
            'All surveyed employers responding per risk category (sums to ~99%–100%; VL-013)',
          ),
        ),
      };
    })
    .filter((r): r is RiskStackedRow => r !== null);
}

export interface ProductivityCompareRow {
  bucket: string;
  employerGlobalPct: number;
  employerGrowingPct: number;
  employerDecliningPct: number;
  adpEmployeePct: number;
  records: ProvenanceRecord[];
}

export function buildProductivityGapComparison(
  ai: Part1DatasetMap['ai-transformation'],
  ext: Part1DatasetMap['external-research'],
): {
  buckets: ProductivityCompareRow[];
  employerIncreaseSum: number;
  adpEmployeeIncreaseSum: number;
  adpCaveat: string;
  adpRecordSample: ProvenanceRecord[];
} {
  const bucketLabels = [
    { key: 'Decrease by >5%', short: 'Decrease >5%' },
    { key: 'Decrease by 1% to 5%', short: 'Decrease 1–5%' },
    { key: 'Change within +/-1%', short: 'Within ±1%' },
    { key: 'Increase by 1% to 5%', short: 'Increase 1–5%' },
    { key: 'Increase by 5% to 10%', short: 'Increase 5–10%' },
    { key: 'Increase by >10%', short: 'Increase >10%' },
    { key: 'Not measured', short: 'Not measured / unsure' },
  ];

  const adp = ext.partners.find((p) => p.partnerId === 'PARTNER-ADP');
  const adpProdMetrics = adp
    ? adp.metrics.filter((m) => m.recordId.startsWith('REC-PARTNER-ADP-B5-3-employees-'))
    : [];

  const lookupWef = (group: string, bucketKey: string) =>
    Number(
      ai.expectedProductivityByRoleOutlook.find((r) => {
        const note = r.methodologicalNotes?.toLowerCase() ?? '';
        return (
          note.startsWith(`${group.toLowerCase()} |`) &&
          note.includes(bucketKey.toLowerCase())
        );
      })?.value ?? 0,
    );

  const buckets: ProductivityCompareRow[] = bucketLabels.map((b, idx) => {
    const adpMatch = adpProdMetrics[idx];
    const records = ai.expectedProductivityByRoleOutlook
      .filter((r) => {
        const note = r.methodologicalNotes?.toLowerCase() ?? '';
        return note.startsWith('global |') && note.includes(b.key.toLowerCase());
      })
      .map((r) =>
        withAiProvenanceContext(
          r,
          AI_POPULATIONS.globalEmployers,
          AI_DENOMINATORS.weightedReportedRoles,
        ),
      );
    return {
      bucket: b.short,
      employerGlobalPct: lookupWef('Global', b.key),
      employerGrowingPct: lookupWef('Growing roles', b.key),
      employerDecliningPct: lookupWef('Declining roles', b.key),
      adpEmployeePct: Number(adpMatch?.value ?? 0),
      records,
    };
  });

  return {
    buckets,
    employerIncreaseSum: buckets
      .filter((b) => b.bucket.startsWith('Increase'))
      .reduce((acc, b) => acc + b.employerGlobalPct, 0),
    adpEmployeeIncreaseSum: buckets
      .filter((b) => b.bucket.startsWith('Increase'))
      .reduce((acc, b) => acc + b.adpEmployeePct, 0),
    adpCaveat:
      adp?.methodologicalCaveat ??
      'ADP Research surveys 39,049 employees across 37 countries; never pool directly with WEF C-suite employer role forecasts (VL-009).',
    adpRecordSample: adpProdMetrics.map((m) =>
      withAiProvenanceContext(m, AI_POPULATIONS.adpWorkers, AI_DENOMINATORS.adpEmployees),
    ),
  };
}

export interface RankedSectorAiRow {
  entry: SectorSummaryEntry;
  value: number;
  deltaPp: number;
  record: ProvenanceRecord;
}

export function getAiSectorRankings(
  industries: SectorSummaryEntry[],
  metric: AiSectorMetric,
  categoryFilter: string,
): {
  ranked: RankedItemEntry<RankedSectorAiRow>[];
  globalBenchmark: number;
  precision: ProvenanceRecord['precision'];
  uncertainty: string | null;
  unitLabel: string;
} {
  const spec = GEO_METRIC_SPECS[metric];
  const filtered =
    categoryFilter === 'all'
      ? industries
      : industries.filter((e) => e.categoryGroup === categoryFilter);

  const sorted: RankedSectorAiRow[] = [...filtered]
    .sort((a, b) => {
      const va = a.metrics[metric].value;
      const vb = b.metrics[metric].value;
      if (va !== vb) return vb - va;
      return a.name.localeCompare(b.name);
    })
    .map((entry) => {
      const m = entry.metrics[metric];
      return {
        entry,
        value: m.value,
        deltaPp: computePercentagePointDelta(m.value, spec.globalBenchmark),
        record: {
          recordId: m.recordId,
          datasetId: 'DS-P2-INDUSTRY',
          metricId: metric,
          value: m.value,
          originalDisplayedValue:
            metric === 'aiMacrotrendPct' ? `~${m.value.toFixed(1)}%` : `~${m.value.toFixed(1)}%`,
          unit: m.unit,
          timePeriod: spec.timePeriod,
          geography: null,
          industry: entry.name,
          occupation: null,
          skill: null,
          population: SECTOR_SURVEY_POPULATION.industry,
          denominator:
            metric === 'aiMacrotrendPct'
              ? 'Surveyed employers in the industry profile (≥20 responses)'
              : 'Covered roles evaluated for AI productivity impact across surveyed industry employers',
          sourcePage: m.sourcePage,
          sourceFigure: m.sourceFigure,
          sourceTable: null,
          sourceBox: null,
          sourceSection: `Part II — ${entry.name} (pp. ${entry.sourcePages[0]}–${entry.sourcePages[1]})`,
          originalPublisher: 'World Economic Forum',
          extractionMethod: m.extractionMethod,
          precision: m.precision,
          estimatedUncertainty: m.estimatedUncertainty ?? spec.uncertainty,
          verificationStatus: m.verificationStatus,
          methodologicalNotes: spec.higherInterpretation,
          ledgerIds: metric === 'aiMacrotrendPct' ? ['VL-002', 'VL-023'] : ['VL-002', 'VL-020', 'VL-023'],
          missingReason: null,
        },
      };
    });

  return {
    ranked: assignTiedRanks(sorted, (r) => r.value, 1),
    globalBenchmark: spec.globalBenchmark,
    precision: spec.precision,
    uncertainty: spec.uncertainty,
    unitLabel: spec.unit,
  };
}

export interface RankedGeoAiRow {
  entry: GeoSummaryEntry;
  value: number;
  deltaPp: number;
  record: ProvenanceRecord;
}

export function getAiGeoRankings(
  entries: GeoSummaryEntry[],
  cohort: AiGeoCohort,
  metric: AiSectorMetric,
  regionFilter: string,
  query: string,
): {
  ranked: RankedItemEntry<RankedGeoAiRow>[];
  globalBenchmark: number;
  precision: ProvenanceRecord['precision'];
  uncertainty: string | null;
  unitLabel: string;
} {
  const spec = GEO_METRIC_SPECS[metric];
  const q = query.trim().toLowerCase();

  const filtered = entries.filter((e) => {
    if (cohort === 'economy' && regionFilter !== 'all' && e.reportRegion !== regionFilter) {
      return false;
    }
    if (!q) return true;
    return (
      e.name.toLowerCase().includes(q) ||
      (e.reportRegion?.toLowerCase().includes(q) ?? false) ||
      e.aliases.some((a) => a.toLowerCase().includes(q))
    );
  });

  const sorted: RankedGeoAiRow[] = [...filtered]
    .sort((a, b) => {
      const va = a.metrics[metric].value;
      const vb = b.metrics[metric].value;
      if (va !== vb) return vb - va;
      return a.name.localeCompare(b.name);
    })
    .map((entry) => {
      const m = entry.metrics[metric];
      return {
        entry,
        value: m.value,
        deltaPp: computePercentagePointDelta(m.value, spec.globalBenchmark),
        record: {
          recordId: m.recordId,
          datasetId: cohort === 'economy' ? 'DS-P2-ECONOMY' : 'DS-P2-REGION',
          metricId: metric,
          value: m.value,
          originalDisplayedValue: `~${m.value.toFixed(1)}%`,
          unit: m.unit,
          timePeriod: spec.timePeriod,
          geography: entry.name,
          industry: null,
          occupation: null,
          skill: null,
          population: GEO_SURVEY_POPULATION[cohort],
          denominator: cohort === 'economy' ? spec.denominatorEconomy : spec.denominatorRegion,
          sourcePage: m.sourcePage,
          sourceFigure: m.sourceFigure,
          sourceTable: null,
          sourceBox: null,
          sourceSection: `Part II — ${entry.name} (pp. ${entry.sourcePages[0]}–${entry.sourcePages[1]})`,
          originalPublisher: 'World Economic Forum',
          extractionMethod: m.extractionMethod,
          precision: m.precision,
          estimatedUncertainty: m.estimatedUncertainty ?? spec.uncertainty,
          verificationStatus: m.verificationStatus,
          methodologicalNotes: spec.higherInterpretation,
          ledgerIds: cohort === 'region' ? ['VL-019', 'VL-023'] : ['VL-010', 'VL-023'],
          missingReason: null,
        },
      };
    });

  return {
    ranked: assignTiedRanks(sorted, (r) => r.value, 1),
    globalBenchmark: spec.globalBenchmark,
    precision: spec.precision,
    uncertainty: spec.uncertainty,
    unitLabel: spec.unit,
  };
}

export type ScenarioSectorCategory =
  | 'Care & Education'
  | 'Frontline & Trades'
  | 'Service & Operations'
  | 'Office & Tech';

export interface IllustrativeScenarioRole {
  id: string;
  roleTitle: string;
  sectorCategory: ScenarioSectorCategory;
  linkedOccupationId: string;
  reportedDepthScore: number | null;
  contextNote: string;
  contextualLimit: string;
  taskVsJobTakeaway: string;
  modes: {
    modeId: 'task-augmentation' | 'workflow-augmentation' | 'human-oversight';
    modeLabel: string;
    wefTable52Ref: string;
    aiAssistedTasks: string[];
    humanJudgmentTasks: string[];
    collaborativeTasks: string[];
    oversightCheckpoints: string[];
    detailedTechnicalNote?: string;
  }[];
}

export const ILLUSTRATIVE_AI_SCENARIOS: IllustrativeScenarioRole[] = [
  {
    id: 'healthcare-professional',
    roleTitle: 'Registered Nurse / Healthcare Worker',
    sectorCategory: 'Care & Education',
    linkedOccupationId: 'nurses',
    reportedDepthScore: null,
    contextNote:
      'Healthcare demand keeps growing globally; AI mainly targets paperwork and charting relief under strict clinical accountability.',
    contextualLimit:
      'Hospital digital readiness, medical device regulations, and privacy laws vary widely across countries.',
    taskVsJobTakeaway:
      'Voice-drafted notes can save charting minutes, yet hands-on care, patient reassurance, and bedside judgment remain deeply human.',
    modes: [
      {
        modeId: 'task-augmentation',
        modeLabel: 'Task-level support (Table 5.2 #2)',
        wefTable52Ref: 'Clinical support tools reduce charting time without replacing bedside care.',
        aiAssistedTasks: [
          'Draft structured patient intake notes and shift-handoff summaries from voice dictation.',
        ],
        humanJudgmentTasks: [
          'Perform hands-on physical assessments, clinical triage, and compassionate reassurance.',
        ],
        collaborativeTasks: [
          'Review AI-structured care checklists alongside physicians and pharmacists.',
        ],
        oversightCheckpoints: [
          'Clinician explicitly verifies every medication dose, allergy flag, and chart entry.',
        ],
      },
      {
        modeId: 'workflow-augmentation',
        modeLabel: 'Workflow augmentation (Table 5.2 #3)',
        wefTable52Ref: 'Scheduling and early-warning monitoring feed clinician-led care pathways.',
        aiAssistedTasks: [
          'Coordinate lab reminders and flag unusual vital signs in ward schedules.',
        ],
        humanJudgmentTasks: [
          'Interpret patient comfort, family concerns, and subtle changes in a person’s condition.',
        ],
        collaborativeTasks: [
          'Adapt discharge instructions in plain language tailored to each patient’s needs.',
        ],
        oversightCheckpoints: [
          'Override false monitor alerts and enforce strict patient-safety checks.',
        ],
      },
      {
        modeId: 'human-oversight',
        modeLabel: 'Supervised automation (Table 5.2 #4)',
        wefTable52Ref: 'Supply logistics run automatically while humans hold all clinical authority.',
        aiAssistedTasks: [
          'Automate supply-cart restocking and non-clinical appointment reminders.',
        ],
        humanJudgmentTasks: [
          'Own bedside procedures, urgent decisions, and trust-centered patient advocacy.',
        ],
        collaborativeTasks: [
          'Co-audit care support tools for accuracy across diverse patient groups.',
        ],
        oversightCheckpoints: [
          'Zero autonomous clinical decisions without licensed practitioner sign-off.',
        ],
      },
    ],
  },
  {
    id: 'agricultural-worker',
    roleTitle: 'Agricultural & Farm Worker',
    sectorCategory: 'Frontline & Trades',
    linkedOccupationId: 'agricultural-workers',
    reportedDepthScore: null,
    contextNote:
      'Agriculture represents the largest global net hiring volume through 2032 while adopting weather forecasting and field sensors.',
    contextualLimit:
      'Access to connected irrigation, machinery, and soil sensors depends heavily on farm scale, financing, and rural connectivity.',
    taskVsJobTakeaway:
      'Soil forecasts help plan watering and harvests, while outdoor equipment operation, crop care, and livestock handling require local physical work.',
    modes: [
      {
        modeId: 'task-augmentation',
        modeLabel: 'Task-level support (Table 5.2 #2)',
        wefTable52Ref: 'Simple mobile tools assist daily weather, pest, and feed planning.',
        aiAssistedTasks: [
          'Summarize localized rain forecasts and flag unusual pest sightings from field photos.',
          'Generate clear seasonal planting calendars and fertilizer mixing checklists.',
        ],
        humanJudgmentTasks: [
          'Inspect soil moisture by hand, judge crop readiness, and care for injured livestock.',
          'Adapt harvest timing quickly when sudden storms or heatwaves arrive.',
        ],
        collaborativeTasks: [
          'Compare satellite field moisture alerts against on-the-ground walk-through observations.',
        ],
        oversightCheckpoints: [
          'Confirm chemical spray dosages and food-safety wait periods manually before application.',
        ],
      },
      {
        modeId: 'workflow-augmentation',
        modeLabel: 'Workflow augmentation (Table 5.2 #3)',
        wefTable52Ref: 'Smart irrigation and harvest scheduling feed operator-managed field operations.',
        aiAssistedTasks: [
          'Adjust automated drip-irrigation valves based on field sensors and crop growth stage.',
        ],
        humanJudgmentTasks: [
          'Coordinate harvest crews, manage fragile produce handling, and negotiate fair local buyer sales.',
        ],
        collaborativeTasks: [
          'Review yield maps together after each field pass to adjust next season’s seed spacing.',
        ],
        oversightCheckpoints: [
          'Inspect pumps, fencing, and blocked sprinklers directly whenever sensor readings drift.',
        ],
      },
      {
        modeId: 'human-oversight',
        modeLabel: 'Supervised automation (Table 5.2 #4)',
        wefTable52Ref: 'Automated storage climate and guided tractors operate under human safety control.',
        aiAssistedTasks: [
          'Maintain automated grain-bin temperature logs and greenhouse ventilation schedules.',
        ],
        humanJudgmentTasks: [
          'Direct overall land stewardship, equipment maintenance, and crew welfare.',
        ],
        collaborativeTasks: [
          'Schedule preventive repairs from automated tractor diagnostic alerts.',
        ],
        oversightCheckpoints: [
          'Stop autonomous machinery immediately whenever bystanders, livestock, or rough terrain appear.',
        ],
      },
    ],
  },
  {
    id: 'construction-trades',
    roleTitle: 'Construction & Skilled Trades Worker',
    sectorCategory: 'Frontline & Trades',
    linkedOccupationId: 'construction-trades-workers',
    reportedDepthScore: null,
    contextNote:
      'Skilled builders, electricians, and plumbers grow rapidly alongside green retrofits and housing demand while software tools assist takeoff and compliance.',
    contextualLimit:
      'Physical site conditions differ on every building, meaning tools can check plans but cannot replace dexterous on-site installation.',
    taskVsJobTakeaway:
      'Automated material estimates save office evenings, while live hazard judgment, wiring, framing, and code workmanship remain strictly human.',
    modes: [
      {
        modeId: 'task-augmentation',
        modeLabel: 'Task-level support (Table 5.2 #2)',
        wefTable52Ref: 'Job-site apps draft material lists and explain building-code specs.',
        aiAssistedTasks: [
          'Draft quick lumber, pipe, or wire takeoff quantities from uploaded blueprints.',
          'Summarize updated local building-code changes into plain pre-shift reminders.',
        ],
        humanJudgmentTasks: [
          'Spot hidden structural defects, uneven framing, and load hazards once walls open.',
          'Execute complex precision cuts, soldering, fitting, and troubleshooting in tight spaces.',
        ],
        collaborativeTasks: [
          'Walk through 3D site scans with site supervisors to catch plumbing/electrical clashes early.',
        ],
        oversightCheckpoints: [
          'Verify lockout/tagout power isolation and structural anchors in person every time.',
        ],
      },
      {
        modeId: 'workflow-augmentation',
        modeLabel: 'Workflow augmentation (Table 5.2 #3)',
        wefTable52Ref: 'Inspection photo sorting and crane/delivery scheduling keep crews supplied.',
        aiAssistedTasks: [
          'Organize daily site progress photos against permit checklists automatically.',
        ],
        humanJudgmentTasks: [
          'Sequence sub-contractors safely during weather delays and inspect final weld or joint quality.',
        ],
        collaborativeTasks: [
          'Coordinate just-in-time material drops with suppliers when site plans shift.',
        ],
        oversightCheckpoints: [
          'Sign off personally on pressure tests, load tests, and fall-protection gear.',
        ],
      },
      {
        modeId: 'human-oversight',
        modeLabel: 'Supervised automation (Table 5.2 #4)',
        wefTable52Ref: 'Automated billing logs and prefab shop cutting support field crews.',
        aiAssistedTasks: [
          'Track automated tool inventory check-outs and standard warranty paperwork.',
        ],
        humanJudgmentTasks: [
          'Train apprentices on craft safety, customer walkthroughs, and final handover.',
        ],
        collaborativeTasks: [
          'Adjust prefabricated beam specifications when field measurements deviate from drawings.',
        ],
        oversightCheckpoints: [
          'Final safety and code sign-off always remains with certified tradespeople.',
        ],
      },
    ],
  },
  {
    id: 'factory-assembler',
    roleTitle: 'Manufacturing & Assembly Worker',
    sectorCategory: 'Frontline & Trades',
    linkedOccupationId: 'assembly-and-factory-workers',
    reportedDepthScore: null,
    contextNote:
      'Smart factories combine robotic handling and camera inspection with experienced technicians who diagnose jams and keep lines running safely.',
    contextualLimit:
      'Small contract manufacturers and developing-market plants often run semi-manual lines rather than fully automated robotics.',
    taskVsJobTakeaway:
      'Automated cameras spot tiny surface scratches faster, while troubleshooting line jams, changeover setups, and hands-on assembly stay worker-led.',
    modes: [
      {
        modeId: 'task-augmentation',
        modeLabel: 'Task-level support (Table 5.2 #2)',
        wefTable52Ref: 'Workstation displays guide operators through custom part variations.',
        aiAssistedTasks: [
          'Highlight the next custom fastener or torque step on overhead screen guides.',
          'Translate equipment troubleshooting manuals into step-by-step plain language.',
        ],
        humanJudgmentTasks: [
          'Feel unusual vibration, heat, or fitting resistance before a machine breaks down.',
          'Handle delicate wiring harnesses or flexible parts robots struggle to grip.',
        ],
        collaborativeTasks: [
          'Inspect camera-flagged parts to decide whether a flaw is cosmetic scrap or repairable.',
        ],
        oversightCheckpoints: [
          'Test emergency stop buttons and safety light-curtains before starting every shift.',
        ],
      },
      {
        modeId: 'workflow-augmentation',
        modeLabel: 'Workflow augmentation (Table 5.2 #3)',
        wefTable52Ref: 'Automated conveyor routing and defect alerts work alongside line teams.',
        aiAssistedTasks: [
          'Rebalance conveyor pacing and route restock carts to stations running low on bins.',
        ],
        humanJudgmentTasks: [
          'Diagnose root causes behind recurring alignment drift and mentor newer operators.',
        ],
        collaborativeTasks: [
          'Re-teach collaborative cobot arms safe slow paths during new product changeovers.',
        ],
        oversightCheckpoints: [
          'Verify machine guarding locks and tolerance gauges after any maintenance adjustment.',
        ],
      },
      {
        modeId: 'human-oversight',
        modeLabel: 'Supervised automation (Table 5.2 #4)',
        wefTable52Ref: 'Closed packaging cells automate repetitive lifts while operators oversee flow.',
        aiAssistedTasks: [
          'Automate pallet stacking counts, barcode scanning, and shift output logs.',
        ],
        humanJudgmentTasks: [
          'Manage plant quality culture, hazardous-material handling, and continuous improvement.',
        ],
        collaborativeTasks: [
          'Approve corrective maintenance tickets suggested by vibration and thermal sensors.',
        ],
        oversightCheckpoints: [
          'Physical lockout verification stays strictly under trained technician control.',
        ],
      },
    ],
  },
  {
    id: 'delivery-driver',
    roleTitle: 'Commercial & Delivery Driver',
    sectorCategory: 'Frontline & Trades',
    linkedOccupationId: 'heavy-truck-and-bus-drivers',
    reportedDepthScore: null,
    contextNote:
      'Routing software and cab safety alerts support drivers every day, yet urban traffic judgment, cargo care, and passenger assistance remain essential.',
    contextualLimit:
      'Unpredictable weather, narrow loading docks, rural roads, and regulatory hours keep human drivers central across freight and transit.',
    taskVsJobTakeaway:
      'AI routing skips traffic jams and automates manifests, while defensive driving, load security, and customer handoffs require human judgment.',
    modes: [
      {
        modeId: 'task-augmentation',
        modeLabel: 'Task-level support (Table 5.2 #2)',
        wefTable52Ref: 'Route planning and electronic logbooks remove paperwork after long drives.',
        aiAssistedTasks: [
          'Suggest fuel-saving routes around construction closures and pre-fill digital freight manifests.',
          'Provide voice-guided weather alerts and low-bridge clearance warnings ahead of turns.',
        ],
        humanJudgmentTasks: [
          'Judge braking distance on wet hills, react to erratic drivers, and navigate tight loading docks.',
          'Check cargo straps, temperature seals, and safe passenger boarding for elderly riders.',
        ],
        collaborativeTasks: [
          'Confirm safe alternate drop spots with dispatch when street closures block the dock.',
        ],
        oversightCheckpoints: [
          'Perform physical pre-trip tire, brake, and trailer coupling inspections before every departure.',
        ],
      },
      {
        modeId: 'workflow-augmentation',
        modeLabel: 'Workflow augmentation (Table 5.2 #3)',
        wefTable52Ref: 'Dynamic dispatch re-orders stops automatically while drivers manage safe execution.',
        aiAssistedTasks: [
          'Update arrival windows automatically for waiting customers during highway delays.',
        ],
        humanJudgmentTasks: [
          'Balance tight schedules safely without rushing through unsafe intersections or fatigue.',
        ],
        collaborativeTasks: [
          'Coordinate dock bays and forklift readiness shortly before pulling into busy hubs.',
        ],
        oversightCheckpoints: [
          'Maintain override authority whenever GPS routes direct heavy vehicles onto unsuitable roads.',
        ],
      },
      {
        modeId: 'human-oversight',
        modeLabel: 'Supervised automation (Table 5.2 #4)',
        wefTable52Ref: 'Driver-assist lane keeping and depot yard tracking automate monitoring steps.',
        aiAssistedTasks: [
          'Log automated fuel mileage, toll billing, and fleet maintenance reminders.',
        ],
        humanJudgmentTasks: [
          'Lead hazardous freight protocols, customer trust at delivery, and emergency decisions.',
        ],
        collaborativeTasks: [
          'Review cab safety camera clips fairly to improve fleet route hazards rather than punish stops.',
        ],
        oversightCheckpoints: [
          'Licensed driver holds uninterrupted steering and braking responsibility on public roads.',
        ],
      },
    ],
  },
  {
    id: 'retail-associate',
    roleTitle: 'Retail Sales Associate',
    sectorCategory: 'Service & Operations',
    linkedOccupationId: 'shop-salespersons',
    reportedDepthScore: null,
    contextNote:
      'While routine price checks and checkout scans become automated, shoppers still rely on friendly human help for advice, fitting, and calm issue resolution.',
    contextualLimit:
      'Self-checkout adoption depends heavily on store format, neighborhood foot traffic, theft concerns, and personalized service models.',
    taskVsJobTakeaway:
      'Automating inventory lookups lets associates leave stockrooms faster to help real customers find the right product and solve return problems.',
    modes: [
      {
        modeId: 'task-augmentation',
        modeLabel: 'Task-level support (Table 5.2 #2)',
        wefTable52Ref: 'Handheld store tablets answer stock, size, and compatibility questions instantly.',
        aiAssistedTasks: [
          'Check live stock counts across nearby branches and suggest compatible replacement parts.',
          'Draft quick end-of-day display restock lists after closing.',
        ],
        humanJudgmentTasks: [
          'Greet visitors warmly, read gift vs. practical needs, and assist elderly or disabled shoppers.',
          'Handle disputed returns calmly and spot damaged packaging before sale.',
        ],
        collaborativeTasks: [
          'Use automated shelf alerts to prioritize high-demand aisle restocking before weekend peaks.',
        ],
        oversightCheckpoints: [
          'Verify warranty rules, age checks, and store return overrides fairly in person.',
        ],
      },
      {
        modeId: 'workflow-augmentation',
        modeLabel: 'Workflow augmentation (Table 5.2 #3)',
        wefTable52Ref: 'Automated reorder forecasts and pick-up queues coordinate floor staff shifts.',
        aiAssistedTasks: [
          'Batch online click-and-collect orders into logical store walking paths.',
        ],
        humanJudgmentTasks: [
          'Keep aisles safe, organize attractive visual displays, and train part-time floor teammates.',
        ],
        collaborativeTasks: [
          'Adjust automated shelf reorder guesses when local events trigger sudden demand spikes.',
        ],
        oversightCheckpoints: [
          'Audit displayed sale signage against register prices so shoppers are never overcharged.',
        ],
      },
      {
        modeId: 'human-oversight',
        modeLabel: 'Supervised automation (Table 5.2 #4)',
        wefTable52Ref: 'Electronic price tags and self-checkout stations run automatically under staff care.',
        aiAssistedTasks: [
          'Automate digital shelf-tag price updates and overnight warehouse replenishment alerts.',
        ],
        humanJudgmentTasks: [
          'Step in gracefully when self-checkout stalls, preserving store welcome and community trust.',
        ],
        collaborativeTasks: [
          'Shape seasonal floor layouts using real shopper feedback alongside automated sales trends.',
        ],
        oversightCheckpoints: [
          'Human staff keep clear discretion over accessibility help and disputed basket flags.',
        ],
      },
    ],
  },
  {
    id: 'hospitality-worker',
    roleTitle: 'Hospitality & Food Service Worker',
    sectorCategory: 'Service & Operations',
    linkedOccupationId: 'food-and-beverage-serving-workers',
    reportedDepthScore: null,
    contextNote:
      'Dining, tourism, and event service grow in overall jobs; kiosks and booking bots handle orders while hosts create welcoming human experiences.',
    contextualLimit:
      'Fast-counter restaurants rely more on QR kiosks, while full-service dining, catering, and hotels depend heavily on personal hospitality.',
    taskVsJobTakeaway:
      'Kitchen ticket automation smooths rush hours, while allergy safety, warm table hospitality, plating care, and teamwork keep dining human.',
    modes: [
      {
        modeId: 'task-augmentation',
        modeLabel: 'Task-level support (Table 5.2 #2)',
        wefTable52Ref: 'Digital menus and translation tools help servers welcome international guests.',
        aiAssistedTasks: [
          'Translate daily specials across guest languages and draft opening prep checklists.',
          'Suggest kitchen prep quantities based on reservations and local weather.',
        ],
        humanJudgmentTasks: [
          'Spot severe food allergies in conversation and reassure nervous families warmly.',
          'Pace courses attentively when a table is celebrating or rushing before a train.',
        ],
        collaborativeTasks: [
          'Adjust table reservations and kitchen pacing dynamically during surprise tour arrivals.',
        ],
        oversightCheckpoints: [
          'Verbally double-check allergen cross-contact steps directly with the kitchen chef.',
        ],
      },
      {
        modeId: 'workflow-augmentation',
        modeLabel: 'Workflow augmentation (Table 5.2 #3)',
        wefTable52Ref: 'Connected kitchen screens pace delivery vs. dine-in orders cleanly.',
        aiAssistedTasks: [
          'Group overlapping delivery orders and pause new app tickets during sudden kitchen bottlenecks.',
        ],
        humanJudgmentTasks: [
          'Make genuine amends with complimentary hospitality if a meal arrives cold or late.',
        ],
        collaborativeTasks: [
          'Coordinate front-of-house hosts and kitchen leads smoothly across peak evening shifts.',
        ],
        oversightCheckpoints: [
          'Inspect food temperatures, cleanliness, and hygiene logs personally on every shift.',
        ],
      },
      {
        modeId: 'human-oversight',
        modeLabel: 'Supervised automation (Table 5.2 #4)',
        wefTable52Ref: 'Automated booking confirmations and supplier orders free staff for guests.',
        aiAssistedTasks: [
          'Automate table waitlist SMS updates and recurring dry-goods restock orders.',
        ],
        humanJudgmentTasks: [
          'Set the welcoming atmosphere, resolve guest complaints face to face, and mentor crew.',
        ],
        collaborativeTasks: [
          'Balance automated shift rosters against real student/parent team availability fairly.',
        ],
        oversightCheckpoints: [
          'Human oversight ensures tips, split bills, and guest service standards stay fair.',
        ],
      },
    ],
  },
  {
    id: 'school-teacher',
    roleTitle: 'Primary & Secondary School Teacher',
    sectorCategory: 'Care & Education',
    linkedOccupationId: 'primary-school-and-early-childhood-teachers',
    reportedDepthScore: null,
    contextNote:
      'Teaching remains one of the most durable human professions; educators test AI for lesson prep and differentiation while safeguarding student learning.',
    contextualLimit:
      'Classroom access to laptops, internet, and school privacy policies varies widely between districts and countries.',
    taskVsJobTakeaway:
      'Drafting practice quizzes in minutes frees planning time, while classroom trust, spotting quiet frustration, and guiding child development require humans.',
    modes: [
      {
        modeId: 'task-augmentation',
        modeLabel: 'Task-level support (Table 5.2 #2)',
        wefTable52Ref: 'Planning helpers generate varied examples and reading-level versions.',
        aiAssistedTasks: [
          'Create extra practice math word problems at three reading levels on the same topic.',
          'Translate weekly parent newsletters clearly into home languages spoken by families.',
        ],
        humanJudgmentTasks: [
          'Notice when a shy student is discouraged, bullied, or struggling silently at home.',
          'Guide respectful classroom discussions, curiosity, and social growth every day.',
        ],
        collaborativeTasks: [
          'Adapt AI-drafted science analogies to match neighborhood examples children know.',
        ],
        oversightCheckpoints: [
          'Read every generated fact, historical reference, and quiz answer before handing it to students.',
        ],
      },
      {
        modeId: 'workflow-augmentation',
        modeLabel: 'Workflow augmentation (Table 5.2 #3)',
        wefTable52Ref: 'Practice software flags skill gaps while teachers design personal coaching.',
        aiAssistedTasks: [
          'Group student practice quizzes by common misunderstanding for tomorrow’s warm-up review.',
        ],
        humanJudgmentTasks: [
          'Choose when a student needs extra encouragement rather than extra automated drills.',
        ],
        collaborativeTasks: [
          'Work with parents and counselors on personalized learning support plans.',
        ],
        oversightCheckpoints: [
          'Never upload identifiable student records or essays into unapproved public tools.',
        ],
      },
      {
        modeId: 'human-oversight',
        modeLabel: 'Supervised automation (Table 5.2 #4)',
        wefTable52Ref: 'Attendance logs and administrative reminders automate under school governance.',
        aiAssistedTasks: [
          'Compile routine attendance summaries and supply requisitions automatically.',
        ],
        humanJudgmentTasks: [
          'Hold authority over student grading, developmental feedback, and safeguarding.',
        ],
        collaborativeTasks: [
          'Establish fair classroom norms around honest use of technology vs. original thinking.',
        ],
        oversightCheckpoints: [
          'Every report-card evaluation and student accommodation stays strictly educator-authored.',
        ],
      },
    ],
  },
  {
    id: 'customer-support',
    roleTitle: 'Customer Service Specialist',
    sectorCategory: 'Service & Operations',
    linkedOccupationId: 'customer-service-workers',
    reportedDepthScore: 3.26,
    contextNote:
      'High customer-volume roles illustrate why automating routine lookups shifts human time toward empathy and complex problem-solving.',
    contextualLimit:
      'Automation handles simple FAQ lookups well, yet distressed customers and unusual billing or policy exceptions still need human resolution.',
    taskVsJobTakeaway:
      'Even with high reported AI overlap across routine questions, caring conversation and fair judgment anchor escalated human support.',
    modes: [
      {
        modeId: 'task-augmentation',
        modeLabel: 'Task-level support (Table 5.2 #2)',
        wefTable52Ref: 'Support agents use AI drafts inside standard ticket queues.',
        aiAssistedTasks: [
          'Draft first-pass order-status replies and tag incoming ticket topics automatically.',
          'Surface matching help-guide articles during live chats.',
        ],
        humanJudgmentTasks: [
          'Calm upset customers requiring empathy, nuance, and goodwill exceptions.',
          'Detect subtle policy loopholes or emerging product defects behind repeated tickets.',
        ],
        collaborativeTasks: [
          'Refine AI-suggested explanations for tone and accuracy before clicking send.',
        ],
        oversightCheckpoints: [
          'Confirm refund eligibility and customer consent before closing sensitive account cases.',
        ],
      },
      {
        modeId: 'workflow-augmentation',
        modeLabel: 'Workflow augmentation (Table 5.2 #3)',
        wefTable52Ref: 'Triage bots gather basics first, then hand context-rich threads to specialists.',
        aiAssistedTasks: [
          'Collect account details across languages and route urgent issues immediately.',
        ],
        humanJudgmentTasks: [
          'Resolve complex multi-billing disputes and coordinate cross-team service fixes.',
        ],
        collaborativeTasks: [
          'Update support playbooks from real solved customer edge cases.',
        ],
        oversightCheckpoints: [
          'Check automated chat transcripts weekly so bots never invent policy promises.',
        ],
      },
      {
        modeId: 'human-oversight',
        modeLabel: 'Supervised automation (Table 5.2 #4)',
        wefTable52Ref: 'Standard tier-1 workflows run automatically while specialists own quality and exceptions.',
        aiAssistedTasks: [
          'Process routine password resets, delivery tracking, and standard invoice copies automatically.',
        ],
        humanJudgmentTasks: [
          'Lead proactive care for high-stakes or accessibility-sensitive accounts.',
        ],
        collaborativeTasks: [
          'Tune escalation rules so frustrated callers reach humans without getting stuck in menus.',
        ],
        oversightCheckpoints: [
          'Monitor complaint rates and fairness across customer groups.',
        ],
      },
    ],
  },
  {
    id: 'administrative-assistant',
    roleTitle: 'Administrative Assistant',
    sectorCategory: 'Office & Tech',
    linkedOccupationId: 'administrative-assistants',
    reportedDepthScore: 2.97,
    contextNote:
      'Administrative roles combine high routine scheduling exposure with workplace coordination that adapts toward team operations and stewardship.',
    contextualLimit:
      'Small organizations rely far more on multi-hat human judgment than standardized corporate booking workflows.',
    taskVsJobTakeaway:
      'Automated note-taking reduces clerical typing, shifting value toward workplace trust, confidential planning, and keeping cross-team events smooth.',
    modes: [
      {
        modeId: 'task-augmentation',
        modeLabel: 'Task-level support (Table 5.2 #2)',
        wefTable52Ref: 'Office tools draft meeting notes, schedules, and inbox summaries.',
        aiAssistedTasks: [
          'Transcribe meeting action items and propose multi-timezone calendar slots.',
        ],
        humanJudgmentTasks: [
          'Prioritize competing leadership commitments and handle confidential personnel logistics.',
        ],
        collaborativeTasks: [
          'Convert rough voice notes into clear cross-team briefing packets.',
        ],
        oversightCheckpoints: [
          'Double-check commitments, dates, and invitee permissions before sending external invites.',
        ],
      },
      {
        modeId: 'workflow-augmentation',
        modeLabel: 'Workflow augmentation (Table 5.2 #3)',
        wefTable52Ref: 'Expense, travel, and onboarding workflows route through automated approvals.',
        aiAssistedTasks: [
          'Pre-fill vendor onboarding forms and sort travel receipts automatically.',
        ],
        humanJudgmentTasks: [
          'Coordinate complex multi-group events and build everyday workplace trust.',
        ],
        collaborativeTasks: [
          'Keep shared team guides and onboarding checklists clean and current.',
        ],
        oversightCheckpoints: [
          'Verify unusual invoices and policy exceptions prior to finance sign-off.',
        ],
      },
      {
        modeId: 'human-oversight',
        modeLabel: 'Supervised automation (Table 5.2 #4)',
        wefTable52Ref: 'Routine room scheduling and document filing run automatically under operations care.',
        aiAssistedTasks: [
          'Automate recurring room bookings, reminders, and standard document filing.',
        ],
        humanJudgmentTasks: [
          'Steward office operations, stakeholder relationships, and sensitive judgment calls.',
        ],
        collaborativeTasks: [
          'Set safe document access boundaries across shared team drives.',
        ],
        oversightCheckpoints: [
          'Review automated record retention and privacy boundaries periodically.',
        ],
      },
    ],
  },
  {
    id: 'software-developer',
    roleTitle: 'Software & Applications Developer',
    sectorCategory: 'Office & Tech',
    linkedOccupationId: 'software-and-applications-developers',
    reportedDepthScore: null,
    contextNote:
      'Technology builders pair fast code-drafting tools with architecture, safety testing, and human accountability for real-world reliability.',
    contextualLimit:
      'AI can draft isolated snippets rapidly, yet large interconnected systems, legacy constraints, and privacy boundaries require skilled human design.',
    taskVsJobTakeaway:
      'Drafting routine blocks faster changes daily workflow, while system design, debugging hard failures, and safety review expand in importance.',
    modes: [
      {
        modeId: 'task-augmentation',
        modeLabel: 'Task-level support (Table 5.2 #2)',
        wefTable52Ref: 'Coding helpers speed up repetitive setup steps inside existing software teams.',
        aiAssistedTasks: [
          'Draft repetitive starter code blocks and sample test cases quickly.',
          'Summarize program error messages and suggest search patterns or data queries.',
        ],
        humanJudgmentTasks: [
          'Decide how software modules fit together cleanly, handle traffic spikes, and protect user privacy.',
          'Clarify fuzzy real-world user requirements with teammates and non-technical partners.',
        ],
        collaborativeTasks: [
          'Review AI-drafted code updates carefully to spot hidden mistakes before publishing.',
          'Turn older system documentation into clear step-by-step upgrade plans.',
        ],
        oversightCheckpoints: [
          'Check for security flaws, software license rules, and reliable failure recovery.',
        ],
        detailedTechnicalNote:
          'Detailed engineering context: covers boilerplate API handlers, regex/SQL suggestions, pull-request review, and dependency licensing.',
      },
      {
        modeId: 'workflow-augmentation',
        modeLabel: 'Workflow augmentation (Table 5.2 #3)',
        wefTable52Ref: 'Automated build and test checks run semi-autonomously under engineer supervision.',
        aiAssistedTasks: [
          'Sort routine automated test failures and propose candidate fixes for review.',
          'Keep user-facing update notes and internal documentation synced with recent changes.',
        ],
        humanJudgmentTasks: [
          'Lead outage post-mortems, production safety recovery, and long-term maintenance priorities.',
          'Coach junior teammates so fast automated drafting does not skip core engineering basics.',
        ],
        collaborativeTasks: [
          'Run multi-step coding assistants inside safe isolated test sandboxes against clear checks.',
        ],
        oversightCheckpoints: [
          'Require automated test checks and explicit human approval before releasing to users.',
        ],
        detailedTechnicalNote:
          'Detailed engineering context: deterministic CI gates, isolated sandboxed agent runs, and release changelog automation.',
      },
      {
        modeId: 'human-oversight',
        modeLabel: 'Supervised automation (Table 5.2 #4)',
        wefTable52Ref: 'Automated update checks maintain routine dependencies while engineers govern safety.',
        aiAssistedTasks: [
          'Run scheduled library version updates and routine formatting cleanup automatically.',
        ],
        humanJudgmentTasks: [
          'Design security access boundaries, privacy limits, and disaster recovery plans.',
        ],
        collaborativeTasks: [
          'Audit automated cleanup suggestions across shared software services.',
        ],
        oversightCheckpoints: [
          'Always require human approval whenever passwords, payments, or personal data rules change.',
        ],
        detailedTechnicalNote:
          'Detailed engineering context: zero-trust permission governance, linting automation, and schema/billing change gates.',
      },
    ],
  },
];

export interface AiMisconceptionItem {
  id: string;
  myth: string;
  whatSourceMeasures: string;
  whatSourceSupports: Record<ExplanationLevel, string>;
  whatSourceDoesNotEstablish: string;
  reportBasis: string;
  independentTakeaway: string;
}

export interface SkillAxisScaleSpec {
  hasNegative: boolean;
  negBound: number;
  posBound: number;
  ticks: number[];
  unitSuffix: ' pp' | '%';
}

export function computeSkillAxisScale(
  values: number[],
  unitSuffix: ' pp' | '%',
): SkillAxisScaleSpec {
  const minVal = values.length > 0 ? Math.min(0, ...values) : 0;
  const maxVal = values.length > 0 ? Math.max(0, ...values) : 100;
  if (minVal < 0) {
    const negBound = Math.max(25, Math.ceil(Math.abs(minVal) / 25) * 25);
    const posBound = Math.max(75, Math.ceil(maxVal / 25) * 25);
    return {
      hasNegative: true,
      negBound,
      posBound,
      ticks: [-negBound, 0, Math.round(posBound / 2), posBound],
      unitSuffix,
    };
  }
  return {
    hasNegative: false,
    negBound: 0,
    posBound: 100,
    ticks: [0, 25, 50, 75, 100],
    unitSuffix,
  };
}

export const AI_MISCONCEPTIONS: AiMisconceptionItem[] = [
  {
    id: 'mis-79-fired',
    myth: '“79% workplace AI deployment means 79% of workers will lose their jobs.”',
    whatSourceMeasures: 'Weighted share of employer-reported roles expected to deploy AI across five usage tiers by 2032.',
    whatSourceSupports: {
      eli5: '79% shows how many jobs are expected to use AI tools by 2032—most as task helpers or team workflows rather than working alone.',
      simplified:
        'Task augmentation (15%), workflow augmentation (25%), and regular-oversight automation (22%) together account for most expected deployment, ahead of limited-intervention automation (16%).',
      detailed:
        'Figure 5.11 (p. 96) sums five active deployment models across weighted reported roles (15% + 25% + 22% + 16% + 1% = 79% alongside 16% too early and 4% no/limited deployment; printed sum 99% under integer rounding).',
    },
    whatSourceDoesNotEstablish: 'It does not measure individual layoff probabilities or predict that 79% of workers will lose employment.',
    reportBasis: 'WEF Figure 5.11 (p. 96) & Table 5.2 (p. 95)',
    independentTakeaway:
      'Focus on which routine steps in a role may become AI-assisted while building judgment, oversight, and collaboration skills.',
  },
  {
    id: 'mis-net-zero-security',
    myth: '“Generative AI adds +0.4M net jobs globally, so nobody in my field needs to prepare.”',
    whatSourceMeasures: 'Expected gross job creations, gross job displacements, and net employment balance associated with Generative & Agentic AI (2027–2032).',
    whatSourceSupports: {
      eli5: 'Even when expected gains (~18.7M) and losses (~18.3M) nearly balance overall, the new jobs often require different skills or sit in different roles.',
      simplified:
        'Generative & Agentic AI links roughly +18.7M expected job creations and −18.3M expected displacements underneath a small +0.4M net difference across covered formal roles.',
      detailed:
        'Figure 2.6 (p. 29) reports an explicitly published +0.4M net balance atop ~36.9M combined vector-calibrated gross creations (+18.65M, ±0.2M) and displacements (−18.27M, ±0.2M) across covered formal employment.',
    },
    whatSourceDoesNotEstablish: 'A small positive net global figure does not guarantee job stability within any single team, region, or career stage.',
    reportBasis: 'WEF Figure 2.6 (p. 29)',
    independentTakeaway:
      'Macro balance does not equal individual job continuity; developing transferable and AI literacy skills acts as practical career flexibility.',
  },
  {
    id: 'mis-one-trend-sum',
    myth: '“You can add up all technology trends to predict total job creation and losses.”',
    whatSourceMeasures: 'Independent employer attributions across eight overlapping technology trends.',
    whatSourceSupports: {
      eli5: 'Employers could pick several trends at the same time—like AI, cloud, and robotics—so adding each trend bar counts the same jobs twice.',
      simplified:
        'Trend-attributed creation and displacement rows overlap because surveyed employers cited multiple technologies affecting the same workforce plans.',
      detailed:
        'Non-mutually exclusive macrotrend job attributions in Figure 2.6 (including Generative AI +0.4M net and Robotics +1.7M net) sit separately from non-trend employment drivers (+67M created, −48M displaced, +19M net) and cannot sum to +89M global net growth.',
    },
    whatSourceDoesNotEstablish: 'Summing individual technology trend bars does not produce a valid additive economy-wide forecast.',
    reportBasis: 'WEF Figure 2.6 & Non-Trend Baseline (p. 29)',
    independentTakeaway:
      'Compare individual trends for relative direction and overlap rather than treating them as additive budget slices.',
  },
  {
    id: 'mis-ai-citation-loss',
    myth: '“Industries with ~75–80% AI citations will automatically shrink the most.”',
    whatSourceMeasures: 'Share of surveyed industry employers expecting generative and agentic AI to drive business transformation.',
    whatSourceSupports: {
      eli5: 'High AI expectations in fields like IT services or telecoms mean big changes in how work gets done—and many of those firms also expect to hire more workers.',
      simplified:
        'Industry AI transformation citations measure how widely employers anticipate business-model change, not a forecast of net workforce shrinkage.',
      detailed:
        'Across the 28 profiled industries (pp. 249–304), high AI transformation citations (~70.7% in Information & Technology Services, ~79.7% in Telecoms) reflect operational transformation rather than an automatic correlation with negative hiring outlooks; sector headcounts are omitted.',
    },
    whatSourceDoesNotEstablish: 'High technology citation rates do not establish net layoffs or rank sectors by total workers lost.',
    reportBasis: 'WEF Part II Industry Profiles (pp. 249–304)',
    independentTakeaway:
      'Review hiring outlooks, rising skills, and training commitments alongside technology citations when evaluating a sector.',
  },
  {
    id: 'mis-employer-consensus',
    myth: '“Employer survey numbers are guaranteed predictions—and workers agree with employers.”',
    whatSourceMeasures: 'Employer strategic role expectations (WEF Fig 5.10) alongside a separate global employee poll (ADP Box 5.3).',
    whatSourceSupports: {
      eli5: 'Company leaders expect >1% productivity gains in 71% of role ratings, whereas 51% of workers surveyed by ADP expect >1% gains.',
      simplified:
        'WEF figures reflect large-employer expectations (≥500 staff) rather than guaranteed outcomes, and ADP’s separate 39,049-worker survey shows lower optimism (51% vs 71%).',
      detailed:
        'WEF Figure 5.10 (p. 91) summarizes weighted role-level expectations across 1,568 surveyed large employers; ADP Box 5.3 (p. 92) surveys 39,049 employees across 37 countries under a separate methodology and cannot be pooled directly.',
    },
    whatSourceDoesNotEstablish: 'The report does not verify employer predictions as future reality or establish why employees report lower expectations.',
    reportBasis: 'WEF Figure 5.10 & ADP Research Box 5.3 (pp. 91–92)',
    independentTakeaway:
      'Treat employer survey shares as planning signals rather than settled guarantees of productivity, pay, or staffing.',
  },
  {
    id: 'mis-skill-scarcity',
    myth: '“If an AI skill is growing fastest in importance, employers always pay to train workers for it.”',
    whatSourceMeasures: 'Current core importance (2027), 2027–2032 net importance increase, hard-to-hire prevalence (2027), and US job-posting paid-training shares.',
    whatSourceSupports: {
      eli5: 'Wanting a skill more by 2032 does not mean every company struggles equally to find it or includes paid AI training in job ads.',
      simplified:
        'Core relevance today (53% for AI literacy), net 5-year demand growth (+77 pp), and hiring difficulty (33%) ask separate survey questions—and US Indeed job postings for high-AI roles advertise paid training less often (3.9% vs 10.1%).',
      detailed:
        'Chapter 3 separates directly published core share (Fig 3.3), net rising share (Fig 3.6), and hard-to-hire difficulty (Fig 3.10), while external partner data (Indeed Hiring Lab Box 3.5, pp. 59–60) tracks US job-posting descriptions separately from global WEF employers.',
    },
    whatSourceDoesNotEstablish: 'Rising importance alone does not guarantee uniform hiring shortages or employer-funded entry-level training everywhere.',
    reportBasis: 'WEF Chapter 3 Figures 3.3, 3.6, 3.10 & Indeed Box 3.5 (pp. 37–60)',
    independentTakeaway:
      'Combine accessible AI literacy practice with durable human problem-solving and self-directed learning rather than relying solely on formal onboarding.',
  },
];

export { assignTiedRanks, formatSignedPpDelta };
export type { RankedItemEntry };
