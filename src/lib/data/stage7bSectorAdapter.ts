import type { ProfileRecord } from '@schemas/part2';
import {
  assignTiedRanks,
  buildStructuredProfileInsights,
  computeDerivedProfileMetrics,
  computePercentagePointDelta,
  formatSignedPpDelta,
  GEO_METRIC_SPECS,
  getGeoMetricDisplay,
  getGeoUiVocabulary,
  MAP_SELECTABLE_METRICS,
  type GeoMetricKey,
  type GeoMetricValue,
  type ProfileStructuredInsight,
  type RankedItemEntry,
} from '@/lib/data/stage7aGeoAdapter';
import type { ExplanationLevel, ProvenanceRecord, VerificationStatus } from '@/types';

export type SectorMetricKey = GeoMetricKey;
export type SectorSortKey = 'name' | SectorMetricKey;

export interface SectorSummaryEntry {
  profileId: string;
  slug: string;
  name: string;
  profileType: 'industry' | 'industry_cluster';
  sourcePages: [number, number];
  verificationStatus: VerificationStatus;
  hasExceptions: boolean;
  exceptions: string[];
  missingMetricGroups: string[];
  ledgerIds: string[];
  keyRolesCount: number;
  hasMissingRoleBenchmarks: boolean;
  categoryGroup: string;
  aliases: string[];
  relatedClusterIds: string[];
  relatedClusterSlugs: string[];
  relatedClusterNames: string[];
  relatedIndustryIds: string[];
  relatedIndustrySlugs: string[];
  relatedIndustryNames: string[];
  metrics: Record<SectorMetricKey, GeoMetricValue>;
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
}

export interface SectorExplorerIndex {
  schemaVersion: string;
  generatedFrom: string;
  sourcePdfSha256: string;
  counts: { industries: number; clusters: number };
  globalBenchmarks: Record<SectorMetricKey, number>;
  industries: SectorSummaryEntry[];
  clusters: SectorSummaryEntry[];
}

export const SECTOR_RANKABLE_METRICS: SectorMetricKey[] = [
  ...MAP_SELECTABLE_METRICS,
  'productivityIncreaseSharePct',
];

export const SECTOR_SURVEY_POPULATION: Record<'industry' | 'industry_cluster', string> = {
  industry:
    'Surveyed employers operating in the industry (≥20 responses; multi-sector firms may report across up to 3 sectors)',
  industry_cluster:
    'Surveyed employers across constituent Table A1 industries of the cluster (Annex p. 109)',
};

export const SECTOR_METRIC_DENOMINATORS: Record<
  SectorMetricKey,
  { industry: string; industry_cluster: string }
> = {
  labourChurnPct: {
    industry: 'Covered formal jobs in profile roles represented by surveyed industry employers',
    industry_cluster: 'Covered formal jobs in profile roles across constituent Table A1 cluster employers',
  },
  skillDisruptionPct: {
    industry:
      'Existing core workplace skills evaluated across surveyed industry employers (100 − E[% unchanged]; distinct from employer count)',
    industry_cluster:
      'Existing core workplace skills evaluated across constituent Table A1 cluster employers (100 − E[% unchanged]; distinct from employer count)',
  },
  aiMacrotrendPct: {
    industry: 'Surveyed employers in the industry profile (≥20 responses)',
    industry_cluster: 'Surveyed employers across constituent Table A1 cluster industries',
  },
  workforceIncreasePct: {
    industry: 'Surveyed employers in the industry profile',
    industry_cluster: 'Surveyed employers across constituent Table A1 cluster industries',
  },
  hcConstraintsPct: {
    industry: 'Surveyed employers in the industry profile',
    industry_cluster: 'Surveyed employers across constituent Table A1 cluster industries',
  },
  upskillingPlannedPct: {
    industry: '100-worker covered workforce allocation reported by surveyed industry employers',
    industry_cluster: '100-worker covered workforce allocation reported by surveyed cluster employers',
  },
  productivityIncreaseSharePct: {
    industry: 'Covered roles evaluated for AI productivity impact across surveyed industry employers (weighted)',
    industry_cluster: 'Covered roles evaluated for AI productivity impact across surveyed cluster employers (weighted)',
  },
};

export const INDUSTRY_COMPARE_PRESETS: {
  id: string;
  label: string;
  slugs: string[];
  description: string;
}[] = [
  {
    id: 'tech',
    label: 'Technology & Telecoms',
    slugs: ['information-and-technology-services', 'telecommunications', 'electronics'],
    description: 'IT services, telecom networks, and electronics hardware manufacturing.',
  },
  {
    id: 'finance',
    label: 'Finance & Investors',
    slugs: [
      'banking-and-capital-markets',
      'insurance-and-asset-management',
      'institutional-and-private-investors',
    ],
    description: 'Banking, insurance, asset management, and institutional investor firms.',
  },
  {
    id: 'industrial',
    label: 'Industrial & Manufacturing',
    slugs: [
      'aerospace-and-defense',
      'automotive',
      'industrial-solutions-and-manufacturing',
    ],
    description: 'Aerospace & defense, automotive, and core industrial manufacturing.',
  },
  {
    id: 'consumer',
    label: 'Consumer & Hospitality',
    slugs: [
      'consumer-goods-retail-and-wholesale',
      'agriculture-food-and-beverage',
      'travel-and-tourism',
    ],
    description: 'Retail/wholesale, agriculture & food, and global travel & tourism.',
  },
];

export const CLUSTER_COMPARE_PRESETS: {
  id: string;
  label: string;
  slugs: string[];
  description: string;
}[] = [
  {
    id: 'digital-finance',
    label: 'Digital, Media & Finance',
    slugs: ['communication-and-technology', 'financial-services', 'media-and-entertainment'],
    description: 'Compare high-AI digital ecosystems alongside financial services.',
  },
  {
    id: 'energy-built',
    label: 'Energy & Built Environment',
    slugs: ['electric-power', 'fuels-and-conventional-energy', 'built-environment'],
    description: 'Compare power grids, conventional fuels, and construction/water infrastructure.',
  },
  {
    id: 'care-consumer',
    label: 'Healthcare, Consumers & Transport',
    slugs: ['healthcare', 'consumers', 'transport'],
    description: 'Compare major multi-industry Table A1 service and logistics ecosystems.',
  },
];

let cachedSectorIndex: SectorExplorerIndex | null = null;
let inflightSectorIndex: Promise<SectorExplorerIndex> | null = null;

export async function loadSectorExplorerIndex(): Promise<SectorExplorerIndex> {
  if (cachedSectorIndex) return cachedSectorIndex;
  if (inflightSectorIndex) return inflightSectorIndex;
  inflightSectorIndex = (async () => {
    const res = await fetch('/data/meta/metadata/sectorExplorerIndex.json', {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`Failed to load sector explorer index (${res.status})`);
    }
    const parsed = (await res.json()) as SectorExplorerIndex;
    cachedSectorIndex = parsed;
    return parsed;
  })();
  try {
    return await inflightSectorIndex;
  } finally {
    inflightSectorIndex = null;
  }
}

export function clearSectorIndexCacheForTests(): void {
  cachedSectorIndex = null;
  inflightSectorIndex = null;
}

export function getIndustryCategoryOptions(industries: SectorSummaryEntry[]): string[] {
  return Array.from(new Set(industries.map((i) => i.categoryGroup))).sort((a, b) =>
    a.localeCompare(b),
  );
}

export function getIndustryClusterFilterOptions(
  clusters: SectorSummaryEntry[],
): { slug: string; name: string }[] {
  return [...clusters]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((c) => ({ slug: c.slug, name: c.name }));
}

export function filterAndSortSectorEntries(
  entries: SectorSummaryEntry[],
  opts: {
    query: string;
    clusterSlug?: string;
    categoryGroup?: string;
    sortBy: SectorSortKey;
    sortDir: 'asc' | 'desc';
  },
): SectorSummaryEntry[] {
  const q = opts.query.trim().toLowerCase();
  const filtered = entries.filter((e) => {
    if (
      opts.clusterSlug &&
      opts.clusterSlug !== 'all' &&
      !e.relatedClusterSlugs.includes(opts.clusterSlug)
    ) {
      return false;
    }
    if (
      opts.categoryGroup &&
      opts.categoryGroup !== 'all' &&
      e.categoryGroup !== opts.categoryGroup
    ) {
      return false;
    }
    if (!q) return true;
    return (
      e.name.toLowerCase().includes(q) ||
      e.categoryGroup.toLowerCase().includes(q) ||
      e.aliases.some((a) => a.toLowerCase().includes(q)) ||
      e.relatedClusterNames.some((c) => c.toLowerCase().includes(q)) ||
      e.relatedIndustryNames.some((i) => i.toLowerCase().includes(q)) ||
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

export interface SectorMetricLeader {
  value: number;
  entries: SectorSummaryEntry[];
}

export function findSectorMetricLeader(
  entries: SectorSummaryEntry[],
  metricKey: SectorMetricKey,
): SectorMetricLeader | null {
  if (entries.length === 0) return null;
  let maxVal = -Infinity;
  for (const e of entries) {
    const v = e.metrics[metricKey].value;
    if (v > maxVal) maxVal = v;
  }
  const leaders = entries
    .filter((e) => Math.abs(e.metrics[metricKey].value - maxVal) < 0.05)
    .sort((a, b) => a.name.localeCompare(b.name));
  return { value: maxVal, entries: leaders };
}

export function computeSectorHeadlineSummary(entries: SectorSummaryEntry[]) {
  return {
    total: entries.length,
    highestChurn: findSectorMetricLeader(entries, 'labourChurnPct'),
    highestSkillDisruption: findSectorMetricLeader(entries, 'skillDisruptionPct'),
    highestExpansion: findSectorMetricLeader(entries, 'workforceIncreasePct'),
    highestAiCitation: findSectorMetricLeader(entries, 'aiMacrotrendPct'),
  };
}

export function buildSectorIndexProvenanceRecord(
  entry: SectorSummaryEntry,
  metricKey: SectorMetricKey,
): ProvenanceRecord {
  const spec = GEO_METRIC_SPECS[metricKey];
  const m = entry.metrics[metricKey];
  const pType = entry.profileType;
  return {
    recordId: m.recordId,
    datasetId: pType === 'industry' ? 'DS-P2-INDUSTRY' : 'DS-P2-CLUSTER',
    metricId: metricKey,
    value: m.value,
    originalDisplayedValue: m.precision === 'explicitly_published' ? `${m.value}%` : null,
    unit: m.unit,
    timePeriod: spec.timePeriod,
    geography: null,
    industry: entry.name,
    occupation: null,
    skill: null,
    population: SECTOR_SURVEY_POPULATION[pType],
    denominator: SECTOR_METRIC_DENOMINATORS[metricKey][pType],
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
    ledgerIds: Array.from(
      new Set([
        ...entry.ledgerIds,
        ...(entry.hasMissingRoleBenchmarks ? ['VL-018'] : []),
        ...(entry.keyRolesCount < 6 ? ['VL-017'] : []),
        ...(metricKey === 'hcConstraintsPct' ? ['VL-021'] : []),
        'VL-023',
      ]),
    ),
    missingReason: null,
  };
}

export function buildAggregateSectorProvenanceRecord(
  kind: 'industry' | 'industry_cluster',
  metricKey: SectorMetricKey,
  scopeCount: number,
  filterLabel?: string,
): ProvenanceRecord {
  const spec = GEO_METRIC_SPECS[metricKey];
  const scopeName =
    kind === 'industry'
      ? filterLabel && filterLabel !== 'all'
        ? `${scopeCount} WEF Profiled Industries (${filterLabel})`
        : `${scopeCount} WEF Profiled Industries`
      : `${scopeCount} WEF Profiled Industry Clusters`;

  return {
    recordId:
      kind === 'industry'
        ? `DS-P2-INDUSTRY-28-${metricKey}`
        : `DS-P2-CLUSTER-17-${metricKey}`,
    datasetId: kind === 'industry' ? 'DS-P2-INDUSTRY' : 'DS-P2-CLUSTER',
    metricId: metricKey,
    value: spec.globalBenchmark,
    originalDisplayedValue:
      spec.precision === 'explicitly_published'
        ? `${spec.globalBenchmark}% global`
        : `~${spec.globalBenchmark}% global`,
    unit: spec.unit,
    timePeriod: spec.timePeriod,
    geography: null,
    industry: scopeName,
    occupation: null,
    skill: null,
    population: SECTOR_SURVEY_POPULATION[kind],
    denominator: SECTOR_METRIC_DENOMINATORS[metricKey][kind],
    sourcePage: kind === 'industry' ? [249, 304] : [306, 339],
    sourceFigure: spec.sourceNote,
    sourceTable: kind === 'industry_cluster' ? 'Annex Table A1' : null,
    sourceBox: null,
    sourceSection:
      kind === 'industry'
        ? 'Part II — Industry Profiles (28 sectors, pp. 249–304)'
        : 'Part II — Industry Cluster Profiles (17 Table A1 ecosystems, pp. 306–339)',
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
      kind === 'industry'
        ? metricKey === 'hcConstraintsPct'
          ? ['VL-002', 'VL-021', 'VL-023']
          : ['VL-002', 'VL-023']
        : metricKey === 'hcConstraintsPct'
          ? ['VL-021', 'VL-023']
          : ['VL-023'],
    missingReason: null,
  };
}

export function getSectorUiVocabulary(level: ExplanationLevel) {
  const base = getGeoUiVocabulary(level);
  if (level === 'detailed') {
    return {
      ...base,
      entityPlural: 'industries',
      clusterPlural: 'industry clusters',
      headcountRule:
        'Total sector employee headcounts cited in Annex p. 110 do not appear in pp. 249–304 (omitted / VL-002); no employment-weighted sector aggregates or bubble sizes are fabricated.',
      clusterDistinction:
        'Table A1 Industry Clusters aggregate constituent firms by WEF taxonomy (Annex p. 109); values must never be computed by unweighted averaging of individual industry profiles.',
    };
  }
  return {
    ...base,
    entityPlural: 'industries',
    clusterPlural: 'industry clusters',
    headcountRule:
      level === 'eli5'
        ? 'This report shares percentages (out of 100 jobs or 100 companies), not total worker headcounts for each industry—so every industry dot uses the same size.'
        : 'The published industry dossiers report employer expectations and role percentages rather than sector headcount totals (omitted in the report), so no total job counts are estimated.',
    clusterDistinction:
      level === 'eli5'
        ? 'Industry clusters group connected industries together in big families (like putting hospitals and care services under Healthcare). They are survey groups, not cities or geographic hubs.'
        : 'Clusters represent broad multi-industry groups defined in report Table A1—not geographic business hubs or simple averages of separate industry cards.',
  };
}

export {
  assignTiedRanks,
  buildStructuredProfileInsights,
  computeDerivedProfileMetrics,
  computePercentagePointDelta,
  formatSignedPpDelta,
  GEO_METRIC_SPECS,
  getGeoMetricDisplay,
  type ProfileStructuredInsight,
  type RankedItemEntry,
};

export function validateProfileSectorIntegrity(profile: ProfileRecord): {
  hasIncompleteKeyRoles: boolean;
  missingRoleBenchmarksCount: number;
  hasZeroWidthProductivityException: boolean;
} {
  return {
    hasIncompleteKeyRoles: profile.keyRoles.length < 6,
    missingRoleBenchmarksCount: profile.keyRoles.filter(
      (r) => r.globalNetGrowthPrintedPp.value === null,
    ).length,
    hasZeroWidthProductivityException:
      profile.exceptions.some(
        (e) => e.includes('Zero-width') || e.includes('zero-width'),
      ) ||
      profile.workforceProductivity.some((b) => Number(b.entityPct.value ?? -1) === 0),
  };
}
