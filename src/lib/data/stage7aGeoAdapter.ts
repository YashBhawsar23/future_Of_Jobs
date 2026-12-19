import type { ProfileRecord } from '@schemas/part2';
import type { ExplanationLevel, PrecisionClass, ProvenanceRecord, VerificationStatus } from '@/types';

export type GeoMetricKey =
  | 'labourChurnPct'
  | 'skillDisruptionPct'
  | 'workforceIncreasePct'
  | 'hcConstraintsPct'
  | 'aiMacrotrendPct'
  | 'upskillingPlannedPct'
  | 'productivityIncreaseSharePct';

export interface GeoMetricValue {
  value: number;
  globalValue: number;
  precision: PrecisionClass;
  extractionMethod: ProvenanceRecord['extractionMethod'];
  unit: string;
  sourcePage: number;
  sourceFigure: string;
  recordId: string;
  globalRecordId: string;
  estimatedUncertainty: string | null;
  verificationStatus: VerificationStatus;
  componentRecordIds?: string[];
}

export interface GeoSummaryEntry {
  profileId: string;
  slug: string;
  name: string;
  profileType: 'economy' | 'region';
  sourcePages: [number, number];
  verificationStatus: VerificationStatus;
  hasExceptions: boolean;
  exceptions: string[];
  keyRolesCount: number;
  aliases: string[];
  metrics: Record<GeoMetricKey, GeoMetricValue>;
  highlights: {
    topMacrotrendName: string;
    topMacrotrendId: string | null;
    topMacrotrendSharePct: number;
    topCoreSkillName: string;
    topCoreSkillId: string | null;
    topCoreSkillSharePct: number;
    topRisingSkillName: string;
    topRisingSkillId: string | null;
    topRisingSkillSharePct: number;
    topRoleName: string;
    topRoleOccupationId: string | null;
    topRoleNetGrowthPp: number;
  };
  canonicalName?: string;
  isoAlpha2?: string;
  isoAlpha3?: string;
  isoNumeric?: string;
  reportRegion?: string;
  hasSpecialNamingNote?: boolean;
  namingNote?: string | null;
  coveredEconomySlugs?: string[];
}

export interface GeoExplorerIndex {
  schemaVersion: string;
  generatedFrom: string;
  sourcePdfSha256: string;
  counts: { economies: number; regions: number };
  globalBenchmarks: Record<GeoMetricKey, number>;
  economies: GeoSummaryEntry[];
  regions: GeoSummaryEntry[];
}

export interface WorldMapFeature {
  isoNumeric: string;
  neName: string;
  covered: boolean;
  d: string;
  cx: number;
  cy: number;
  pointOnly: boolean;
  smallAreaPin: boolean;
}

export interface WorldMapGeometryDataset {
  schemaVersion: string;
  projection: string;
  viewBox: string;
  attribution: {
    boundaries: string;
    package: string;
    policyNote: string;
  };
  coveredCount: number;
  totalFeatures: number;
  features: WorldMapFeature[];
}

let cachedGeoIndex: GeoExplorerIndex | null = null;
let inflightGeoIndex: Promise<GeoExplorerIndex> | null = null;
let cachedWorldMap: WorldMapGeometryDataset | null = null;
let inflightWorldMap: Promise<WorldMapGeometryDataset> | null = null;

export async function loadGeoExplorerIndex(): Promise<GeoExplorerIndex> {
  if (cachedGeoIndex) return cachedGeoIndex;
  if (inflightGeoIndex) return inflightGeoIndex;
  inflightGeoIndex = (async () => {
    const res = await fetch('/data/meta/metadata/geoExplorerIndex.json', {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`Failed to load geographic explorer index (${res.status})`);
    }
    const parsed = (await res.json()) as GeoExplorerIndex;
    cachedGeoIndex = parsed;
    return parsed;
  })();
  try {
    return await inflightGeoIndex;
  } finally {
    inflightGeoIndex = null;
  }
}

export async function loadWorldMapGeometry(): Promise<WorldMapGeometryDataset> {
  if (cachedWorldMap) return cachedWorldMap;
  if (inflightWorldMap) return inflightWorldMap;
  inflightWorldMap = (async () => {
    const res = await fetch('/data/meta/metadata/worldMap110m.json', {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`Failed to load Natural Earth map geometry (${res.status})`);
    }
    const parsed = (await res.json()) as WorldMapGeometryDataset;
    cachedWorldMap = parsed;
    return parsed;
  })();
  try {
    return await inflightWorldMap;
  } finally {
    inflightWorldMap = null;
  }
}

export interface GeoMetricSpec {
  key: GeoMetricKey;
  label: string;
  shortLabel: string;
  unit: string;
  timePeriod: string;
  precision: PrecisionClass;
  uncertainty: string | null;
  globalBenchmark: number;
  denominatorEconomy: string;
  denominatorRegion: string;
  higherInterpretation: string;
  paletteRamp: 'accent' | 'caution' | 'growth';
  sourceNote: string;
  eli5: string;
  simplified: string;
  detailed: string;
}

export const GEO_METRIC_SPECS: Record<GeoMetricKey, GeoMetricSpec> = {
  labourChurnPct: {
    key: 'labourChurnPct',
    label: 'Expected 5-Year Labour-Market Churn',
    shortLabel: 'Job Churn (%)',
    unit: '% of covered roles',
    timePeriod: '2027–2032',
    precision: 'explicitly_published',
    uncertainty: null,
    globalBenchmark: 23,
    denominatorEconomy:
      'Covered formal jobs in profile roles among local-operating surveyed employers (≥100 local staff)',
    denominatorRegion:
      'Covered formal jobs in profile roles among regionally headquartered surveyed employers (VL-019)',
    higherInterpretation:
      'Higher values indicate more combined job creation plus role displacement, not pure layoffs or guaranteed job losses.',
    paletteRamp: 'accent',
    sourceNote: 'Part II Profile Page 1 headline figure (explicit text)',
    eli5: 'Imagine a group of companies with 100 jobs today. By 2032, employers expect job creation and job losses combined to equal that share of jobs—this does not mean all of those people will lose their jobs.',
    simplified:
      'Expected combined share of jobs created and displaced by 2032 compared to the 23% global benchmark.',
    detailed:
      'Structural labour-market churn combines expected gross creation and displacement across covered formal roles (Annex pp. 108–110; User Guide p. 115). Published as explicit integers per profile.',
  },
  skillDisruptionPct: {
    key: 'skillDisruptionPct',
    label: 'Expected Core Skill Disruption',
    shortLabel: 'Skill Disruption (%)',
    unit: '% of core skills expected to change',
    timePeriod: '2027–2032',
    precision: 'explicitly_published',
    uncertainty: null,
    globalBenchmark: 40,
    denominatorEconomy:
      'Existing core workplace skills evaluated across local-operating surveyed employers (100 − E[% skills unchanged]; distinct from employer count)',
    denominatorRegion:
      'Existing core workplace skills evaluated across regionally headquartered surveyed employers (100 − E[% skills unchanged], VL-019)',
    higherInterpretation:
      'Higher values mean employers expect a larger share of existing workplace skills to shift by 2032, increasing training urgency.',
    paletteRamp: 'caution',
    sourceNote: 'Part II Profile Page 2 headline figure (explicit text)',
    eli5: 'How much of what workers already know how to do today will need updating by 2032.',
    simplified:
      'Share of workers’ current core skills expected to be disrupted or transformed by 2032 (global benchmark: 40%).',
    detailed:
      'Employer-reported share of current core worker skills expected to transform over 2027–2032 (User Guide p. 116). Explicit integer figures; does not predict individual redundancy.',
  },
  aiMacrotrendPct: {
    key: 'aiMacrotrendPct',
    label: 'Gen & Agentic AI Transformation Citation',
    shortLabel: 'AI Trend Citation (%)',
    unit: '% of employers surveyed',
    timePeriod: '2027–2032',
    precision: 'geometry_estimated',
    uncertainty: '±0.5 pp (192pt bar geometry)',
    globalBenchmark: 60.1,
    denominatorEconomy: 'Surveyed employers operating in economy (≥20 responses)',
    denominatorRegion: 'Surveyed employers headquartered in region (VL-019)',
    higherInterpretation:
      'Measures how often employers cite Generative & Agentic AI as driving business transformation—distinct from net positive vs. negative business impact (Net dif.).',
    paletteRamp: 'accent',
    sourceNote: 'Part II Profile Page 1 Macrotrends bar (~ ±0.5 pp)',
    eli5: 'How many bosses out of 100 expect new smart AI tools to reshape how businesses grow or change.',
    simplified:
      'Share of surveyed employers identifying Generative and Agentic AI as a key business driver through 2032 (~60.1% global diamond).',
    detailed:
      'Extracted via calibrated horizontal track geometry (±0.5 pp) for the macrotrend "Increasing adoption of and advances in generative and agentic artificial intelligence" (User Guide p. 115).',
  },
  workforceIncreasePct: {
    key: 'workforceIncreasePct',
    label: 'Employers Expecting Workforce Increase',
    shortLabel: 'Workforce Increase (%)',
    unit: '% of employers surveyed',
    timePeriod: '2027–2032',
    precision: 'explicitly_published',
    uncertainty: null,
    globalBenchmark: 49,
    denominatorEconomy: 'Surveyed employers operating in economy',
    denominatorRegion: 'Surveyed employers headquartered in region',
    higherInterpretation:
      'Share of surveyed employers expecting their total headcount to increase through 2032 (measures employer count expecting growth, not the % growth rate of jobs).',
    paletteRamp: 'growth',
    sourceNote: 'Part II Profile Page 2 Workforce size outlook headline (explicit text)',
    eli5: 'How many companies out of 100 say they expect their total team size to grow by 2032 (this counts companies expecting growth, not total jobs added).',
    simplified:
      'Percentage of surveyed employers expecting total headcount to increase through 2032 (global benchmark: 49%; measures firms, not job growth rate).',
    detailed:
      'Explicitly published share of surveyed employers expecting workforce size increase over 2027–2032 (User Guide p. 116; cf. Fig 5.1; employer-based denominator).',
  },
  hcConstraintsPct: {
    key: 'hcConstraintsPct',
    label: 'High/Very High Human-Capital Constraints',
    shortLabel: 'Talent Constraints (%)',
    unit: '% of employers surveyed',
    timePeriod: '2027–2032',
    precision: 'explicitly_published',
    uncertainty: null,
    globalBenchmark: 71,
    denominatorEconomy: 'Surveyed employers operating in economy',
    denominatorRegion: 'Surveyed employers headquartered in region',
    higherInterpretation:
      'Higher values indicate greater employer difficulty finding skilled talent or workforce availability—a transformation barrier, not stronger performance.',
    paletteRamp: 'caution',
    sourceNote: 'Part II Profile Page 2 Workforce constraints headline (explicit text; see VL-021)',
    eli5: 'How many companies out of 100 say a lack of available skilled workers is holding back their plans.',
    simplified:
      'Share of surveyed employers citing high or very high human-capital availability constraints (global Part II benchmark: 71%, VL-021).',
    detailed:
      'Explicitly published share answering "high" or "very high" human-capital constraint. Note VL-021: Part II prints 71% global benchmark vs. Part I Fig 5.2 rounded sum (23% + 49% = 72%).',
  },
  upskillingPlannedPct: {
    key: 'upskillingPlannedPct',
    label: 'Workforce Expected to Upskill or Redeploy (Derived)',
    shortLabel: 'Planned Upskilling (%)',
    unit: '% of workforce (derived sum)',
    timePeriod: '2027–2032',
    precision: 'derived',
    uncertainty: '±1 pp (sum of 2 rounded integer buckets)',
    globalBenchmark: 50,
    denominatorEconomy: '100-worker workforce allocation reported by local-operating employers',
    denominatorRegion: '100-worker workforce allocation reported by regionally headquartered employers',
    higherInterpretation:
      'Calculated cleanly as ("Upskilled in current role" + "Upskilled then re-deployed") to compare proactive training reach; excludes "Unlikely to be upskilled".',
    paletteRamp: 'growth',
    sourceNote: 'Derived from Part II Workforce upskilling 100-worker grid (Page 2)',
    eli5: 'Out of 100 workers, how many are expected to get company training either for their current job or a new team role.',
    simplified:
      'Derived sum of workers expected to be upskilled in post plus reskilled and redeployed (global benchmark: 31% + 19% = 50%).',
    detailed:
      'Derived calculation summing published integer shares for buckets "Upskilled in current role" and "Upskilled then re-deployed" (User Guide p. 116). Rounded component buckets sum to 99–101%.',
  },
  productivityIncreaseSharePct: {
    key: 'productivityIncreaseSharePct',
    label: 'Expected AI Productivity Increase Share (Derived)',
    shortLabel: 'AI Productivity Gain (%)',
    unit: '% expecting >1% productivity gain (derived)',
    timePeriod: '2027–2032',
    precision: 'derived',
    uncertainty: '±0.9 pp (sum of 3 geometry buckets)',
    globalBenchmark: 71.2,
    denominatorEconomy: 'Covered roles evaluated for AI productivity impact in local-operating firms',
    denominatorRegion: 'Covered roles evaluated for AI productivity impact in regional HQ firms',
    higherInterpretation:
      'Sums employer expectations for +1–5%, +5–10%, and >+10% productivity changes across AI-affected roles—an expectation, not measured realized output.',
    paletteRamp: 'growth',
    sourceNote: 'Derived from Part II Workforce productivity stacked bar (Page 2)',
    eli5: 'How many employers out of 100 expect noticeable speed or output gains from AI tools (more than 1%).',
    simplified:
      'Derived sum of +1–5%, +5–10%, and >10% expected AI workforce productivity buckets (global reference: ~71.2%).',
    detailed:
      'Derived calculation summing three calibrated vector-geometry buckets (`Increase by 1% to 5%`, `Increase by 5% to 10%`, `Increase by >10%`). Profiles omitting zero-width bars retain 0.0% cleanly (VL-020).',
  },
};

export const MAP_SELECTABLE_METRICS: GeoMetricKey[] = [
  'labourChurnPct',
  'skillDisruptionPct',
  'aiMacrotrendPct',
  'workforceIncreasePct',
  'hcConstraintsPct',
  'upskillingPlannedPct',
];

export type GeoSortKey = 'name' | GeoMetricKey;

export function getRegionFilterOptions(economies: GeoSummaryEntry[]): string[] {
  const counts = new Map<string, number>();
  for (const e of economies) {
    const reg = e.reportRegion ?? 'Unassigned';
    counts.set(reg, (counts.get(reg) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name]) => name);
}

export function filterAndSortGeoEntries(
  entries: GeoSummaryEntry[],
  opts: {
    query: string;
    region?: string;
    sortBy: GeoSortKey;
    sortDir: 'asc' | 'desc';
  },
): GeoSummaryEntry[] {
  const q = opts.query.trim().toLowerCase();
  const filtered = entries.filter((e) => {
    if (opts.region && opts.region !== 'all' && e.reportRegion !== opts.region) {
      return false;
    }
    if (!q) return true;
    return (
      e.name.toLowerCase().includes(q) ||
      (e.canonicalName?.toLowerCase().includes(q) ?? false) ||
      (e.isoAlpha2?.toLowerCase() === q) ||
      (e.isoAlpha3?.toLowerCase() === q) ||
      (e.reportRegion?.toLowerCase().includes(q) ?? false) ||
      e.aliases.some((a) => a.toLowerCase().includes(q)) ||
      e.highlights.topCoreSkillName.toLowerCase().includes(q) ||
      e.highlights.topRisingSkillName.toLowerCase().includes(q) ||
      e.highlights.topRoleName.toLowerCase().includes(q)
    );
  });

  const mult = opts.sortDir === 'asc' ? 1 : -1;
  return [...filtered].sort((a, b) => {
    if (opts.sortBy === 'name') {
      return a.name.localeCompare(b.name) * mult;
    }
    const va = a.metrics[opts.sortBy].value;
    const vb = b.metrics[opts.sortBy].value;
    if (va !== vb) return (va - vb) * mult;
    return a.name.localeCompare(b.name);
  });
}

export const GEO_SURVEY_POPULATION: Record<'economy' | 'region', string> = {
  economy: 'Surveyed employers operating in the economy (≥100 staff locally; ≥20 responses)',
  region: 'Surveyed employers headquartered in the region (VL-019)',
};

export function buildGeoIndexProvenanceRecord(
  entry: GeoSummaryEntry,
  metricKey: GeoMetricKey,
): ProvenanceRecord {
  const spec = GEO_METRIC_SPECS[metricKey];
  const m = entry.metrics[metricKey];
  return {
    recordId: m.recordId,
    datasetId: entry.profileType === 'economy' ? 'DS-P2-ECONOMY' : 'DS-P2-REGION',
    metricId: metricKey,
    value: m.value,
    originalDisplayedValue:
      m.precision === 'explicitly_published' ? `${m.value}%` : null,
    unit: m.unit,
    timePeriod: spec.timePeriod,
    geography: entry.name,
    industry: null,
    occupation: null,
    skill: null,
    population: GEO_SURVEY_POPULATION[entry.profileType],
    denominator:
      entry.profileType === 'economy' ? spec.denominatorEconomy : spec.denominatorRegion,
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
    ledgerIds: entry.profileType === 'region' ? ['VL-019'] : metricKey === 'hcConstraintsPct' ? ['VL-021'] : [],
    missingReason: null,
  };
}

export function buildAggregateGeoProvenanceRecord(
  kind: 'economy' | 'region',
  metricKey: GeoMetricKey,
  scopeCount: number,
  regionFilterName?: string,
): ProvenanceRecord {
  const spec = GEO_METRIC_SPECS[metricKey];
  const scopeLabel =
    kind === 'economy'
      ? regionFilterName && regionFilterName !== 'all'
        ? `${scopeCount} WEF Profiled Economies (${regionFilterName})`
        : `${scopeCount} WEF Profiled Economies`
      : `${scopeCount} WEF Profiled Regions`;

  return {
    recordId:
      kind === 'economy'
        ? `DS-P2-ECONOMY-55-${metricKey}`
        : `DS-P2-REGION-9-${metricKey}`,
    datasetId: kind === 'economy' ? 'DS-P2-ECONOMY' : 'DS-P2-REGION',
    metricId: metricKey,
    value: spec.globalBenchmark,
    originalDisplayedValue:
      spec.precision === 'explicitly_published'
        ? `${spec.globalBenchmark}% global`
        : `~${spec.globalBenchmark}% global`,
    unit: spec.unit,
    timePeriod: spec.timePeriod,
    geography: scopeLabel,
    industry: null,
    occupation: null,
    skill: null,
    population:
      kind === 'economy'
        ? 'Surveyed employers operating in 55 covered economies (≥100 local employees; ≥20 firm responses)'
        : 'Surveyed employers headquartered across 9 WEF global regions (VL-019)',
    denominator: kind === 'economy' ? spec.denominatorEconomy : spec.denominatorRegion,
    sourcePage: kind === 'economy' ? [119, 228] : [230, 247],
    sourceFigure: spec.sourceNote,
    sourceTable: null,
    sourceBox: null,
    sourceSection:
      kind === 'economy'
        ? 'Part II — Economy Profiles (55 profiled economies, pp. 119–228)'
        : 'Part II — Regional Profiles (9 profiled regions, pp. 230–247)',
    originalPublisher: 'World Economic Forum',
    extractionMethod:
      spec.precision === 'explicitly_published'
        ? 'explicit_text'
        : spec.precision === 'geometry_estimated'
          ? 'vector_geometry'
          : 'derived_calculation',
    precision: spec.precision,
    estimatedUncertainty: spec.uncertainty,
    verificationStatus: 'visually_verified',
    methodologicalNotes: spec.higherInterpretation,
    ledgerIds:
      kind === 'region'
        ? ['VL-010', 'VL-019']
        : metricKey === 'hcConstraintsPct'
          ? ['VL-010', 'VL-021']
          : ['VL-010'],
    missingReason: null,
  };
}

export interface GeoMetricDisplayCopy {
  label: string;
  shortLabel: string;
  unitLabel: string;
  headlineNote: string;
}

export function getGeoMetricDisplay(
  key: GeoMetricKey,
  level: ExplanationLevel,
): GeoMetricDisplayCopy {
  const spec = GEO_METRIC_SPECS[key];
  if (level === 'detailed') {
    return {
      label: spec.label,
      shortLabel: spec.shortLabel,
      unitLabel: spec.unit,
      headlineNote: spec.higherInterpretation,
    };
  }

  switch (key) {
    case 'labourChurnPct':
      return {
        label: level === 'eli5' ? 'Expected job changes' : 'Expected job changes (5-year churn)',
        shortLabel: level === 'eli5' ? 'Job changes (%)' : 'Expected job changes (%)',
        unitLabel: level === 'eli5' ? 'per 100 covered jobs' : '% of covered roles',
        headlineNote:
          level === 'eli5'
            ? 'Imagine a group of companies with 100 jobs today. By 2032, employers expect job creation and job losses combined to equal this share of jobs—this does not mean all of those people will lose their jobs.'
            : 'Combines projected job creation and displacement through 2032 across covered formal roles. Higher values reflect greater combined change, not layoffs alone.',
      };
    case 'skillDisruptionPct':
      return {
        label: level === 'eli5' ? 'Skills expected to change' : 'Skills expected to change by 2032',
        shortLabel: 'Skills changing (%)',
        unitLabel: level === 'eli5' ? 'out of 100 core skills' : '% of existing skills',
        headlineNote:
          level === 'eli5'
            ? 'How much of what workers already know how to do today will need updating by 2032.'
            : 'Share of workers’ current workplace skills employers expect to shift, increasing training urgency.',
      };
    case 'aiMacrotrendPct':
      return {
        label: 'Employers expecting AI-driven change',
        shortLabel: level === 'eli5' ? 'Expecting AI change (%)' : 'AI-driven change (%)',
        unitLabel: level === 'eli5' ? 'out of 100 companies' : '% of employers surveyed',
        headlineNote:
          level === 'eli5'
            ? 'How many surveyed companies say new smart AI tools will reshape how their business works.'
            : 'Share of surveyed employers identifying generative and agentic AI as a key transformation trend.',
      };
    case 'workforceIncreasePct':
      return {
        label:
          level === 'eli5'
            ? 'Companies expecting team growth'
            : 'Firms expecting larger workforce',
        shortLabel: level === 'eli5' ? 'Firms expecting growth (%)' : 'Firms expecting growth (%)',
        unitLabel: level === 'eli5' ? 'out of 100 companies' : '% of employers surveyed',
        headlineNote:
          level === 'eli5'
            ? 'How many surveyed companies expect their total staff count to grow over five years (counts companies, not total job growth %).'
            : 'Share of surveyed employers expecting total headcount to increase through 2032 (measures firms expecting growth, not the % growth rate of jobs).',
      };
    case 'hcConstraintsPct':
      return {
        label: 'Difficulty finding skilled workers',
        shortLabel: level === 'eli5' ? 'Hiring barriers (%)' : 'Talent constraints (%)',
        unitLabel: level === 'eli5' ? 'out of 100 companies' : '% of employers surveyed',
        headlineNote:
          level === 'eli5'
            ? 'Higher numbers mean companies struggle to find skilled workers—this is a challenge, not a good score.'
            : 'Share of surveyed employers reporting high or very high difficulty finding skilled workers (a barrier, not stronger hiring).',
      };
    case 'upskillingPlannedPct':
      return {
        label:
          level === 'eli5'
            ? 'Workers expected to get training'
            : 'Workers planned for upskilling or new roles',
        shortLabel: level === 'eli5' ? 'Workers trained (%)' : 'Planned training (%)',
        unitLabel: level === 'eli5' ? 'out of 100 workers' : '% of 100 workers (combined)',
        headlineNote:
          'Combined share expected to be trained in their current role or retrained and moved into a new role.',
      };
    case 'productivityIncreaseSharePct':
      return {
        label:
          level === 'eli5'
            ? 'Expecting faster work from AI'
            : 'Expected AI productivity gain (more than 1%)',
        shortLabel: 'AI speed gain (%)',
        unitLabel: '% expecting over 1% gain',
        headlineNote:
          'Combined company forecasts of +1% to over 10% productivity gains from AI tools—not guaranteed results.',
      };
  }
}

export interface GeoUiVocabulary {
  comparableGroup: string;
  globalChurnRef: string;
  summaryTitle: string;
  regionHeader: string;
  exceptionNoticeTitle: string;
  sourceDrawerTitle: string;
  ppExplanation: string;
}

export function getGeoUiVocabulary(level: ExplanationLevel): GeoUiVocabulary {
  if (level === 'detailed') {
    return {
      comparableGroup: 'Compatible Pool',
      globalChurnRef: 'Global Churn Ref.',
      summaryTitle: 'Verified Dossier Summary',
      regionHeader: 'WEF Region Metadata',
      exceptionNoticeTitle: 'Data Extraction Exception Notice (VL-020)',
      sourceDrawerTitle: 'Source & Provenance Evidence',
      ppExplanation:
        'Comparisons report arithmetic differences in percentage points (pp) across same-denominator profiles.',
    };
  }
  return {
    comparableGroup: 'Comparable economies or regions',
    globalChurnRef: 'Global job-change benchmark',
    summaryTitle: 'Key findings',
    regionHeader: 'Region',
    exceptionNoticeTitle: 'About this data',
    sourceDrawerTitle: 'Sources & data details',
    ppExplanation:
      level === 'eli5'
        ? 'Percentage points (pp) simply show the gap between two percentages—for example, 28% minus 23% equals +5 pp.'
        : 'Differences vs. the Global benchmark are measured in percentage points (pp)—the simple subtraction between two percentages.',
  };
}

export interface MapBinRange {
  lo: number;
  hi: number;
  loScaled: number;
  hiScaled: number;
  decimals: number;
  color: string;
  label: string;
}

/**
 * Partitions min..max into strictly contiguous, non-overlapping display bins
 * so legend intervals never repeat boundary endpoints across adjacent swatches.
 */
export function computeMapBins(
  values: number[],
  palette: string[],
  decimals: 0 | 1,
): MapBinRange[] {
  if (values.length === 0 || palette.length === 0) return [];
  const scale = decimals === 0 ? 1 : 10;
  const minScaled = Math.floor(Math.min(...values) * scale);
  const maxScaled = Math.ceil(Math.max(...values) * scale);

  if (minScaled >= maxScaled) {
    const val = minScaled / scale;
    const txt = decimals === 0 ? `${val}%` : `${val.toFixed(1)}%`;
    return [
      {
        lo: val,
        hi: val,
        loScaled: minScaled,
        hiScaled: maxScaled,
        decimals,
        color: palette[Math.min(2, palette.length - 1)]!,
        label: txt,
      },
    ];
  }

  const totalTicks = maxScaled - minScaled + 1;
  const binCount = Math.min(palette.length, totalTicks);
  const baseSize = Math.floor(totalTicks / binCount);
  const remainder = totalTicks % binCount;

  const bins: MapBinRange[] = [];
  let cursor = minScaled;
  for (let i = 0; i < binCount; i += 1) {
    const size = baseSize + (i < remainder ? 1 : 0);
    const loScaled = cursor;
    const hiScaled = cursor + size - 1;
    cursor = hiScaled + 1;

    const lo = loScaled / scale;
    const hi = hiScaled / scale;
    const loTxt = decimals === 0 ? String(lo) : lo.toFixed(1);
    const hiTxt = decimals === 0 ? String(hi) : hi.toFixed(1);
    bins.push({
      lo,
      hi,
      loScaled,
      hiScaled,
      decimals,
      color: palette[Math.min(i, palette.length - 1)]!,
      label: loScaled === hiScaled ? `${loTxt}%` : `${loTxt}–${hiTxt}%`,
    });
  }
  return bins;
}

export function getMapBinIndex(value: number, bins: MapBinRange[]): number {
  if (bins.length <= 1) return 0;
  const decimals = bins[0]?.decimals ?? 0;
  const scale = decimals === 0 ? 1 : 10;
  const scaled = Math.round(value * scale);
  const idx = bins.findIndex((b) => scaled >= b.loScaled && scaled <= b.hiScaled);
  if (idx !== -1) return idx;
  return scaled < bins[0]!.loScaled ? 0 : bins.length - 1;
}

export interface ProfileStructuredInsight {
  title: string;
  body: string;
}

export function buildStructuredProfileInsights(
  profile: ProfileRecord,
  level: ExplanationLevel,
): ProfileStructuredInsight[] {
  const churn = Number(profile.labourMarketChurn.entityPct.value ?? 0);
  const churnGlo = Number(profile.labourMarketChurn.globalPct.value ?? 23);
  const skill = Number(profile.skillDisruption.entityPct.value ?? 0);
  const skillGlo = Number(profile.skillDisruption.globalPct.value ?? 40);
  const expand = Number(profile.workforceSizeOutlook.entityIncreasePct.value ?? 0);
  const expandGlo = Number(profile.workforceSizeOutlook.globalIncreasePct.value ?? 49);
  const topTrend = profile.macrotrends[0];
  const topRising = profile.skillsOnTheRise[0];
  const topRole = profile.keyRoles[0];

  const churnDiff = computePercentagePointDelta(churn, churnGlo);
  const absChurnDiff = Math.round(Math.abs(churnDiff));
  const churnUnitWord = absChurnDiff === 1 ? 'percentage point' : 'percentage points';
  const churnWord =
    Math.abs(churnDiff) < 0.05
      ? 'right in line with'
      : churnDiff > 0
        ? `${absChurnDiff} ${churnUnitWord} higher than`
        : `${absChurnDiff} ${churnUnitWord} lower than`;

  const fmtSignedKeyRoleNet = (v: string | number | null | undefined): string => {
    const n = Number(v ?? 0);
    if (!Number.isFinite(n) || Math.abs(n) < 0.05) return '0%';
    return n > 0 ? `+${n}%` : `−${Math.abs(n)}%`;
  };

  if (level === 'eli5') {
    return [
      {
        title: 'Jobs changing',
        body: `Imagine a group of companies in ${profile.name} with 100 jobs today. By 2032, employers expect job creation and job losses combined to equal about ${churn} of those jobs (${churnWord} the ${churnGlo}-job global benchmark). This does not mean that ${churn} people will necessarily lose their jobs.`,
      },
      {
        title: 'Skills to learn',
        body: `${skill}% of workers’ everyday core skills may need updating by 2032${
          topRising ? `, led by ${topRising.skillName} among employers’ rising skill priorities` : ''
        }.`,
      },
      {
        title: 'Biggest business force',
        body: topTrend
          ? `About ${Number(topTrend.entitySharePct.value ?? 0).toFixed(0)}% of employers pointed to ${(topTrend.trendName.split('(')[0] ?? topTrend.trendName).trim()} as a major driver.`
          : 'Technology and economic trends top employer expectations.',
      },
      {
        title: 'Hiring & published key roles',
        body: `${expand}% of surveyed companies expect their total workforce size to grow${
          topRole
            ? `; among the report’s published key roles, the largest expected net shift is recorded for ${topRole.roleName} (${fmtSignedKeyRoleNet(topRole.netGrowthPrintedPp.value)}).`
            : '.'
        }`,
      },
    ];
  }

  return [
    {
      title: 'Expected job changes vs. global',
      body: `Employers expect ${churn}% combined job creation and displacement through 2032—${churnWord} the ${churnGlo}% global benchmark.`,
    },
    {
      title: 'Core skill change & priority skills',
      body: `About ${skill}% of existing workplace skills are expected to change (vs. ${skillGlo}% globally)${
        topRising
          ? `, with ${topRising.skillName} cited first among rising skill priorities (~${Number(topRising.entitySharePct.value ?? 0).toFixed(1)}% of surveyed firms).`
          : '.'
      }`,
    },
    {
      title: 'Top force & AI expectation',
      body: topTrend
        ? `${topTrend.trendName} ranks #1 (~${Number(topTrend.entitySharePct.value ?? 0).toFixed(1)}% of surveyed firms).`
        : 'Macrotrends reflect surveyed employer priorities.',
    },
    {
      title: 'Workforce size & top published key role',
      body: `${expand}% of surveyed firms expect their total workforce size to increase (vs. ${expandGlo}% globally)${
        topRole
          ? `; among this profile’s published key roles, the largest expected net shift is recorded for ${topRole.roleName} (${fmtSignedKeyRoleNet(topRole.netGrowthPrintedPp.value)}).`
          : '.'
      }`,
    },
  ];
}

export interface RankedItemEntry<T> {
  item: T;
  displayRank: number;
  isTied: boolean;
}

/**
 * Assigns competition-style tied rankings (e.g., `=4`, `=4`, `=4`, `7`) so
 * equal metric values never imply an artificial strict ordering.
 */
export function assignTiedRanks<T>(
  sortedItems: T[],
  getValue: (item: T) => number | null,
  precisionDecimals = 1,
): RankedItemEntry<T>[] {
  const factor = 10 ** precisionDecimals;
  const normalizedValues = sortedItems.map((item) => {
    const raw = getValue(item);
    return raw === null ? null : Math.round(raw * factor);
  });

  const valueCounts = new Map<number, number>();
  for (const v of normalizedValues) {
    if (v !== null) valueCounts.set(v, (valueCounts.get(v) ?? 0) + 1);
  }

  return sortedItems.map((item, idx) => {
    const curr = normalizedValues[idx]!;
    if (curr === null) {
      return { item, displayRank: idx + 1, isTied: false };
    }
    const prev = idx > 0 ? normalizedValues[idx - 1] : undefined;
    const rank =
      idx === 0 || prev !== curr
        ? idx + 1
        : (normalizedValues.findIndex((v) => v === curr) + 1);
    return {
      item,
      displayRank: rank,
      isTied: (valueCounts.get(curr) ?? 0) > 1,
    };
  });
}

/**
 * Computes percentage-point difference between two % values cleanly,
 * avoiding confusion between percentage change (%) and percentage-point gap (pp).
 */
export function computePercentagePointDelta(entityPct: number, benchmarkPct: number): number {
  return Number((entityPct - benchmarkPct).toFixed(1));
}

export function formatSignedPpDelta(deltaPp: number): string {
  if (Math.abs(deltaPp) < 0.05) return '0.0 pp vs. global';
  const sign = deltaPp > 0 ? '+' : '−';
  return `${sign}${Math.abs(deltaPp).toFixed(1)} pp vs. global`;
}

export function getRelatedEconomies(
  current: GeoSummaryEntry,
  allEconomies: GeoSummaryEntry[],
): { basisLabel: string; explanation: string; items: GeoSummaryEntry[] } {
  const sameRegion = allEconomies.filter(
    (e) => e.slug !== current.slug && e.reportRegion === current.reportRegion,
  );
  if (sameRegion.length > 0) {
    return {
      basisLabel: `Other covered economies in ${current.reportRegion}`,
      explanation:
        'Grouped strictly by the report’s geographic metadata classification (not statistical similarity or unweighted averaging).',
      items: sameRegion.slice(0, 4),
    };
  }
  const asiaNeighbors = allEconomies.filter(
    (e) =>
      e.slug !== current.slug &&
      (e.reportRegion === 'South-eastern Asia' || e.reportRegion === 'Eastern Asia'),
  );
  return {
    basisLabel:
      current.reportRegion === 'Southern Asia'
        ? 'Nearby covered economies across Eastern & South-eastern Asia'
        : 'Selected Asia-Pacific covered economies',
    explanation: `${current.name} is the only surveyed economy in "${current.reportRegion}" inside the 55-economy edition, so nearby Asia-Pacific profiles are linked for geographical browsing rather than similarity.`,
    items: asiaNeighbors.slice(0, 4),
  };
}

export function computeDerivedProfileMetrics(profile: ProfileRecord) {
  const inRole = profile.workforceUpskillingOutlook.find(
    (b) => b.bucket === 'Upskilled in current role',
  );
  const redeploy = profile.workforceUpskillingOutlook.find(
    (b) => b.bucket === 'Upskilled then re-deployed',
  );
  const noTrain = profile.workforceUpskillingOutlook.find(
    (b) => b.bucket === 'No training required',
  );
  const unlikely = profile.workforceUpskillingOutlook.find(
    (b) => b.bucket === 'Unlikely to be upskilled',
  );

  const entityUpskillingPlanned = Number(
    (
      Number(inRole?.entityPct.value ?? 0) + Number(redeploy?.entityPct.value ?? 0)
    ).toFixed(1),
  );
  const globalUpskillingPlanned = Number(
    (
      Number(inRole?.globalPct.value ?? 0) + Number(redeploy?.globalPct.value ?? 0)
    ).toFixed(1),
  );

  const entityProdIncrease = Number(
    profile.workforceProductivity
      .filter((b) => b.bucket.startsWith('Increase'))
      .reduce((acc, b) => acc + Number(b.entityPct.value ?? 0), 0)
      .toFixed(1),
  );
  const globalProdIncrease = Number(
    profile.workforceProductivity
      .filter((b) => b.bucket.startsWith('Increase'))
      .reduce((acc, b) => acc + Number(b.globalPct.value ?? 0), 0)
      .toFixed(1),
  );

  const aiTrend = profile.macrotrends.find(
    (m) => m.trendId === 'increasing-adoption-of-and-advances-in-generativ',
  );

  return {
    entityUpskillingPlanned,
    globalUpskillingPlanned,
    noTrainingEntity: Number(noTrain?.entityPct.value ?? 0),
    unlikelyEntity: Number(unlikely?.entityPct.value ?? 0),
    entityProdIncrease,
    globalProdIncrease,
    aiTrend,
  };
}

export interface PeerComparisonRow {
  metricKey: string;
  label: string;
  unit: string;
  precision: PrecisionClass;
  uncertainty: string | null;
  globalBenchmark: number | null;
  higherInterpretation: string;
  values: Record<string, number | null>;
}

export function buildProfileComparisonMatrix(
  profiles: ProfileRecord[],
  level: ExplanationLevel = 'simplified',
): {
  rows: PeerComparisonRow[];
  sharedCoreSkills: string[];
  sharedRisingSkills: string[];
  sharedRoles: string[];
} {
  const churnMeta = getGeoMetricDisplay('labourChurnPct', level);
  const skillMeta = getGeoMetricDisplay('skillDisruptionPct', level);
  const expandMeta = getGeoMetricDisplay('workforceIncreasePct', level);
  const hcMeta = getGeoMetricDisplay('hcConstraintsPct', level);
  const aiMeta = getGeoMetricDisplay('aiMacrotrendPct', level);
  const upskillMeta = getGeoMetricDisplay('upskillingPlannedPct', level);
  const prodMeta = getGeoMetricDisplay('productivityIncreaseSharePct', level);

  const rows: PeerComparisonRow[] = [
    {
      metricKey: 'churn',
      label: churnMeta.label,
      unit: churnMeta.unitLabel,
      precision: 'explicitly_published',
      uncertainty: null,
      globalBenchmark: 23,
      higherInterpretation: churnMeta.headlineNote,
      values: Object.fromEntries(
        profiles.map((p) => [p.slug, p.labourMarketChurn.entityPct.value as number | null]),
      ),
    },
    {
      metricKey: 'skillDisruption',
      label: skillMeta.label,
      unit: skillMeta.unitLabel,
      precision: 'explicitly_published',
      uncertainty: null,
      globalBenchmark: 40,
      higherInterpretation: skillMeta.headlineNote,
      values: Object.fromEntries(
        profiles.map((p) => [p.slug, p.skillDisruption.entityPct.value as number | null]),
      ),
    },
    {
      metricKey: 'workforceIncrease',
      label: expandMeta.label,
      unit: expandMeta.unitLabel,
      precision: 'explicitly_published',
      uncertainty: null,
      globalBenchmark: 49,
      higherInterpretation: expandMeta.headlineNote,
      values: Object.fromEntries(
        profiles.map((p) => [p.slug, p.workforceSizeOutlook.entityIncreasePct.value as number | null]),
      ),
    },
    {
      metricKey: 'hcConstraints',
      label: hcMeta.label,
      unit: hcMeta.unitLabel,
      precision: 'explicitly_published',
      uncertainty: null,
      globalBenchmark: 71,
      higherInterpretation: hcMeta.headlineNote,
      values: Object.fromEntries(
        profiles.map((p) => [p.slug, p.humanCapitalConstraints.entityHighOrVeryHighPct.value as number | null]),
      ),
    },
    {
      metricKey: 'aiCitation',
      label: aiMeta.label,
      unit: aiMeta.unitLabel,
      precision: 'geometry_estimated',
      uncertainty: '±0.5 pp',
      globalBenchmark: 60.1,
      higherInterpretation: aiMeta.headlineNote,
      values: Object.fromEntries(
        profiles.map((p) => {
          const m = p.macrotrends.find(
            (t) => t.trendId === 'increasing-adoption-of-and-advances-in-generativ',
          );
          return [p.slug, (m?.entitySharePct.value as number | null) ?? null];
        }),
      ),
    },
    {
      metricKey: 'upskillingPlanned',
      label: upskillMeta.label,
      unit: upskillMeta.unitLabel,
      precision: 'derived',
      uncertainty: '±1 pp',
      globalBenchmark: 50.0,
      higherInterpretation: upskillMeta.headlineNote,
      values: Object.fromEntries(
        profiles.map((p) => [p.slug, computeDerivedProfileMetrics(p).entityUpskillingPlanned]),
      ),
    },
    {
      metricKey: 'prodIncrease',
      label: prodMeta.label,
      unit: prodMeta.unitLabel,
      precision: 'derived',
      uncertainty: '±0.9 pp',
      globalBenchmark: 71.2,
      higherInterpretation: prodMeta.headlineNote,
      values: Object.fromEntries(
        profiles.map((p) => [p.slug, computeDerivedProfileMetrics(p).entityProdIncrease]),
      ),
    },
  ];

  const intersect = (lists: string[][]): string[] => {
    if (lists.length === 0) return [];
    return lists[0]!.filter((item) => lists.every((list) => list.includes(item)));
  };

  return {
    rows,
    sharedCoreSkills: intersect(profiles.map((p) => p.coreSkillsToday.map((s) => s.skillName))),
    sharedRisingSkills: intersect(profiles.map((p) => p.skillsOnTheRise.map((s) => s.skillName))),
    sharedRoles: intersect(profiles.map((p) => p.keyRoles.map((r) => r.roleName))),
  };
}
