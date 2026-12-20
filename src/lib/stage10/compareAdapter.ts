import type { Part1DatasetMap } from '@/lib/data/client';
import type { ComparableDomain } from '@/lib/data/compatibility';
import { normalizeCompareIds } from '@/lib/data/compareParams';
import {
  formatMetricDelta,
  getCompatibleMetricsForDomain,
  getMetricDefinition,
  type CompareMetricId,
  type ComparisonMetricDefinition,
} from '@/lib/stage10/metricRegistry';
import type { ProvenanceRecord } from '@/types';

/**
 * Comparison Centre supports up to 4 entities side by side for readability and
 * responsive layout parity. Existing compact explorer panels continue using
 * `DEFAULT_MAX_COMPARE_ITEMS = 3` untouched.
 */
export const MAX_COMPARE_CENTRE_ITEMS = 4;

export const COMPARE_DOMAINS: ComparableDomain[] = [
  'occupation',
  'skill',
  'economy',
  'region',
  'industry',
  'industry_cluster',
];

export function isEstimatedPrecision(
  precision: CompareEntityRow['precision'],
): boolean {
  return precision === 'geometry_estimated' || precision === 'colour_estimated';
}

export function getShortPrecisionLabel(
  precision: CompareEntityRow['precision'],
): string {
  switch (precision) {
    case 'geometry_estimated':
    case 'colour_estimated':
      return 'Estimate (~)';
    case 'independently_corroborated':
      return 'Cross-checked';
    case 'derived':
      return 'Calculated';
    case 'unavailable':
      return 'Unavailable';
    default:
      return 'Published';
  }
}

export const COMPARE_DOMAIN_LABELS: Record<
  ComparableDomain,
  { singular: string; plural: string; badge: string; detailedBadge: string }
> = {
  occupation: { singular: 'Occupation', plural: 'Occupations', badge: '158 jobs', detailedBadge: '158 roles' },
  skill: { singular: 'Skill', plural: 'Skills', badge: '34 skills', detailedBadge: '34 skills' },
  economy: { singular: 'Economy', plural: 'Economies', badge: '55 economies', detailedBadge: '55 profiles' },
  region: {
    singular: 'Region',
    plural: 'Regions',
    badge: '9 weighted by HQ',
    detailedBadge: '9 HQ-weighted',
  },
  industry: { singular: 'Industry', plural: 'Industries', badge: '28 industries', detailedBadge: '28 sectors' },
  industry_cluster: {
    singular: 'Cluster',
    plural: 'Industry clusters',
    badge: '17 groups',
    detailedBadge: '17 Table A1',
  },
};

export interface ParsedCompareCentreState {
  domain: ComparableDomain;
  ids: string[];
  metricId: CompareMetricId;
  showBenchmark: boolean;
  invalidIdsDropped: string[];
  excessIdsDropped: number;
  incompatiblePairAttempted: string | null;
}

export function isComparableDomain(val: string | null | undefined): val is ComparableDomain {
  return typeof val === 'string' && COMPARE_DOMAINS.includes(val as ComparableDomain);
}

export function parseCompareCentreParams(
  searchParams: URLSearchParams,
  validIdsByDomain?: Partial<Record<ComparableDomain, ReadonlySet<string>>>,
): ParsedCompareCentreState {
  const rawType = searchParams.get('type')?.trim().toLowerCase() ?? null;
  const domain: ComparableDomain = isComparableDomain(rawType) ? rawType : 'occupation';

  // Detect explicit mixed-type URL attempt (`?with=region` or `?rightType=economy`)
  const rawOtherType = searchParams.get('with')?.trim().toLowerCase() ?? null;
  const incompatiblePairAttempted =
    isComparableDomain(rawOtherType) && rawOtherType !== domain ? rawOtherType : null;

  const rawIdsParam = searchParams.get('ids') ?? searchParams.get('compare') ?? '';
  const rawTokens = rawIdsParam
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const validSet = validIdsByDomain?.[domain];
  const invalidIdsDropped: string[] = [];
  const dedupedValid: string[] = [];
  const seen = new Set<string>();

  for (const token of rawTokens) {
    if (seen.has(token)) continue;
    if (validSet && !validSet.has(token)) {
      invalidIdsDropped.push(token);
      continue;
    }
    seen.add(token);
    dedupedValid.push(token);
  }

  const excessIdsDropped = Math.max(0, dedupedValid.length - MAX_COMPARE_CENTRE_ITEMS);
  const ids = normalizeCompareIds(dedupedValid, validSet, MAX_COMPARE_CENTRE_ITEMS);

  const compatibleMetrics = getCompatibleMetricsForDomain(domain);
  const rawMetric = searchParams.get('metric');
  const resolvedMetric =
    getMetricDefinition(domain, rawMetric)?.metricId ??
    compatibleMetrics[0]!.metricId;

  const benchParam = searchParams.get('bench');
  const showBenchmark = benchParam !== '0' && benchParam !== 'false';

  return {
    domain,
    ids,
    metricId: resolvedMetric,
    showBenchmark,
    invalidIdsDropped,
    excessIdsDropped,
    incompatiblePairAttempted,
  };
}

export function buildCompareCentreSearchParams(
  current: URLSearchParams,
  next: {
    domain: ComparableDomain;
    ids: string[];
    metricId: CompareMetricId;
    showBenchmark: boolean;
  },
): URLSearchParams {
  const out = new URLSearchParams(current);
  // Remove legacy alias params so URL stays canonical without stripping unrelated params
  out.delete('compare');
  out.delete('with');
  out.set('type', next.domain);
  if (next.ids.length > 0) {
    out.set('ids', normalizeCompareIds(next.ids, undefined, MAX_COMPARE_CENTRE_ITEMS).join(','));
  } else {
    out.delete('ids');
  }
  out.set('metric', next.metricId);
  if (!next.showBenchmark) {
    out.set('bench', '0');
  } else {
    out.delete('bench');
  }
  return out;
}

export interface CompareEntityRow {
  id: string;
  name: string;
  subtitle: string;
  href: string;
  value: number | null;
  secondaryNote: string;
  unavailableReason: string | null;
  precision: ProvenanceRecord['precision'] | 'unavailable';
  provenance: ProvenanceRecord | null;
}

function toNumOrNull(v: number | string | null | undefined): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

const FIG47_EXACT_NAME_ALIASES: Readonly<Record<string, string>> = {
  'title examiners, abstractors, and searchers': 'title examiners and searchers',
  'street and door-to-door sales workers***': 'door-to-door sales and street vendors',
  'material-recording and stock-keeping clerks': 'material-recording and stock clerks',
};

export function buildOccupationComparisonRows(
  ids: readonly string[],
  metricId: CompareMetricId,
  jobs: Part1DatasetMap['occupations'],
  transitions?: Part1DatasetMap['job-transitions'] | null,
): CompareEntityRow[] {
  const rolePathwayMap = new Map<string, number>();
  if (transitions) {
    for (const r of transitions.decliningRolesPathways) {
      if (typeof r.viable2032 === 'number') {
        rolePathwayMap.set(r.role.toLowerCase(), r.viable2032);
      }
    }
  }

  return ids
    .map((id) => jobs.occupations.find((o) => o.id === id))
    .filter((o): o is NonNullable<typeof o> => Boolean(o))
    .map((occ) => {
      let value: number | null = null;
      let provenance: ProvenanceRecord | null = null;
      let unavailableReason: string | null = null;
      let secondaryNote = occ.jobFamily ?? 'Occupation';

      if (metricId === 'occ_net_pct') {
        value = toNumOrNull(occ.netGrowthPct?.value);
        provenance = occ.netGrowthPct ?? null;
        if (typeof occ.absNetMillions?.value === 'number') {
          secondaryNote = `Fig 2.3 net: ${occ.absNetMillions.value > 0 ? '+' : ''}${occ.absNetMillions.value}M`;
        } else {
          secondaryNote = 'Outside Fig 2.3 Top-15 millions';
        }
      } else if (metricId === 'occ_creation_pct') {
        value = toNumOrNull(occ.jobCreationPct?.value);
        provenance = occ.jobCreationPct ?? null;
      } else if (metricId === 'occ_displacement_pct') {
        value = toNumOrNull(occ.jobDisplacementPct?.value);
        provenance = occ.jobDisplacementPct ?? null;
      } else if (metricId === 'occ_net_millions') {
        value = toNumOrNull(occ.absNetMillions?.value);
        provenance = occ.absNetMillions ?? null;
        if (value === null) {
          unavailableReason = 'Not published in Figure 2.3 Top-15 volume rankings (never 0M).';
        }
        const netPct = toNumOrNull(occ.netGrowthPct?.value);
        if (netPct !== null) {
          secondaryNote = `Fig 2.2 net rate: ${netPct > 0 ? '+' : ''}${netPct}%`;
        }
      } else if (metricId === 'occ_ai_depth') {
        value = toNumOrNull(occ.aiDeploymentDepthScore?.value);
        provenance = occ.aiDeploymentDepthScore ?? null;
        if (value === null) {
          unavailableReason = 'Not individually labelled on Figure 5.12 (45 dots remain unnamed; p. 97).';
        }
      } else if (metricId === 'occ_transition_viable') {
        const lowerName = occ.name.toLowerCase();
        const mappedKey = FIG47_EXACT_NAME_ALIASES[lowerName] ?? lowerName;
        value = rolePathwayMap.get(mappedKey) ?? null;
        if (!occ.transitionTier || value === null) {
          unavailableReason =
            occ.outlookGroup === 'declining'
              ? 'Not modeled in Figure 4.7 O*NET pathway subset (VL-008).'
              : 'Figure 4.7 models declining origin roles only (27 roles).';
        } else {
          secondaryNote = `Tier: ${occ.transitionTier.replace(/_/g, ' ')}`;
          provenance = {
            recordId: `TRANS-47-${occ.id}`,
            datasetId: 'DS-TRANSITIONS',
            metricId: 'viable_destinations_2032',
            value,
            originalDisplayedValue: String(value),
            unit: 'count of modeled close growing roles',
            timePeriod: '2032',
            geography: 'Global (US O*NET mapping)',
            industry: null,
            occupation: occ.name,
            skill: null,
            population: '119 WEF–O*NET matched occupations',
            denominator: 'Close growing roles passing skill-overlap threshold',
            sourcePage: 72,
            sourceFigure: 'Figure 4.7',
            sourceTable: null,
            sourceBox: null,
            sourceSection: 'Chapter 4 Career transitions',
            originalPublisher: 'World Economic Forum',
            extractionMethod: 'explicit_text',
            precision: 'explicitly_published',
            estimatedUncertainty: null,
            verificationStatus: 'automatically_validated',
            methodologicalNotes: 'Zero modeled pathways ≠ zero real-world career opportunities (VL-008).',
            ledgerIds: ['VL-004', 'VL-008'],
            missingReason: null,
          };
        }
      }

      return {
        id: occ.id,
        name: occ.name,
        subtitle: occ.jobFamily ?? 'Occupation',
        href: `/jobs/${occ.id}`,
        value,
        secondaryNote,
        unavailableReason,
        precision: value === null ? 'unavailable' : (provenance?.precision ?? 'explicitly_published'),
        provenance,
      };
    });
}

export function buildSkillComparisonRows(
  ids: readonly string[],
  metricId: CompareMetricId,
  skills: Part1DatasetMap['skills'],
): CompareEntityRow[] {
  return ids
    .map((id) => skills.skills.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .map((sk) => {
      let value: number | null = null;
      let provenance: ProvenanceRecord | null = null;
      let unavailableReason: string | null = null;

      if (metricId === 'skill_core_2027_pct') {
        value = toNumOrNull(sk.coreShare2027Pct?.value);
        provenance = sk.coreShare2027Pct ?? null;
      } else if (metricId === 'skill_increasing_use_pct') {
        value = toNumOrNull(sk.increasingUsePct?.value);
        provenance = sk.increasingUsePct ?? null;
      } else if (metricId === 'skill_net_increase_pp') {
        value = toNumOrNull(sk.netIncrease2027to2032Pp?.value);
        provenance = sk.netIncrease2027to2032Pp ?? null;
      } else if (metricId === 'skill_hard_to_hire_pct') {
        value = toNumOrNull(sk.hardToHire2027Pct?.value);
        provenance = sk.hardToHire2027Pct ?? null;
        if (value === null) {
          unavailableReason = 'Not published in Figure 3.10 hard-to-hire rankings (p. 50).';
        }
      }

      return {
        id: sk.id,
        name: sk.name,
        subtitle: sk.excludedFromOnetPathways
          ? `${sk.category} · Excluded from O*NET (VL-008)`
          : sk.category,
        href: `/skills/${sk.id}`,
        value,
        secondaryNote: sk.quadrant2032,
        unavailableReason,
        precision: value === null ? 'unavailable' : (provenance?.precision ?? 'explicitly_published'),
        provenance,
      };
    });
}

/**
 * Deterministic, strictly descriptive observations. Never claims any occupation,
 * skill, economy, or industry is "better", "safer", or "recommended".
 */
export function buildComparisonObservations(
  rows: readonly CompareEntityRow[],
  metric: ComparisonMetricDefinition,
): string[] {
  const obs: string[] = [];
  const available = rows.filter((r): r is CompareEntityRow & { value: number } => r.value !== null);
  const missing = rows.filter((r) => r.value === null);

  if (missing.length > 0) {
    obs.push(
      `Unavailable for ${missing.map((m) => m.name).join(', ')} in ${metric.sourceFigure} — omitted rather than treated as zero.`,
    );
  }

  if (available.length < 2) return obs;

  const sorted = [...available].sort((a, b) => b.value - a.value);
  const top = sorted[0]!;
  const bottom = sorted[sorted.length - 1]!;

  const unitSuffix = metric.unit === 'M' ? 'M' : metric.unit === 'pp' ? ' pp' : metric.unit === '%' ? '%' : '';
  const fmtVal = (r: CompareEntityRow & { value: number }) =>
    `${isEstimatedPrecision(r.precision) ? '~' : ''}${r.value}${unitSuffix}`;
  const anyEstimated =
    isEstimatedPrecision(top.precision) || isEstimatedPrecision(bottom.precision);

  if (top.value === bottom.value) {
    obs.push(
      `All ${available.length} compared items share an identical reported value (${anyEstimated ? '~' : ''}${top.value}${unitSuffix}) in ${metric.sourceFigure}.`,
    );
    return obs;
  }

  const delta = formatMetricDelta(top.value, bottom.value, metric.unit);
  const deltaLabel = delta
    ? anyEstimated
      ? `approx. calculated difference: ~${delta}`
      : `calculated difference: ${delta}`
    : 'N/A';
  const tiedTop = sorted.filter((r) => r.value === top.value);
  if (tiedTop.length > 1) {
    obs.push(
      `Highest reported value (tied): ${tiedTop.map((t) => t.name).join(' and ')} (${fmtVal(top)}), ${deltaLabel} relative to ${bottom.name} (${fmtVal(bottom)}).`,
    );
  } else {
    obs.push(
      `Highest reported value in ${metric.sourceFigure}: ${top.name} (${fmtVal(top)}) vs lowest ${bottom.name} (${fmtVal(bottom)}) — ${deltaLabel}.`,
    );
  }

  if (metric.metricId === 'occ_net_pct') {
    obs.push(
      'Percentage growth does not indicate total net jobs added. Switch to "Net jobs added or lost (millions)" to compare absolute Fig 2.3 figures where published.',
    );
  } else if (metric.metricId === 'occ_net_millions') {
    obs.push(
      'Projected net change differs from gross job creation, vacancies, or total hiring events.',
    );
  } else if (metric.metricId === 'occ_ai_depth') {
    obs.push(
      'Deployment depth reflects employer expectations for AI task/workflow integration—not an individual job-loss probability.',
    );
  }

  return obs;
}
