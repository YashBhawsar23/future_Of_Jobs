import { checkComparisonCompatibility, type ComparableDomain } from '@/lib/data/compatibility';
import type { PrecisionClass } from '@/types';

export type CompareMetricId =
  | 'occ_net_pct'
  | 'occ_creation_pct'
  | 'occ_displacement_pct'
  | 'occ_net_millions'
  | 'occ_ai_depth'
  | 'occ_transition_viable'
  | 'skill_core_2027_pct'
  | 'skill_increasing_use_pct'
  | 'skill_net_increase_pp'
  | 'skill_hard_to_hire_pct'
  | 'profile_labour_churn_pct'
  | 'profile_skill_disruption_pct'
  | 'profile_workforce_increase_pct'
  | 'profile_hc_constraints_pct'
  | 'profile_ai_macrotrend_pct'
  | 'profile_upskilling_planned_pct'
  | 'profile_productivity_increase_pct';

export interface ComparisonMetricDefinition {
  metricId: CompareMetricId;
  label: string;
  easyLabel: string;
  entityType: ComparableDomain;
  unit: '%' | 'M' | 'pp' | 'index (0–5)' | 'count';
  unitLabel: string;
  timePeriod: string;
  population: string;
  denominator: string;
  sourceFigure: string;
  sourcePage: string;
  precision: PrecisionClass | 'mixed';
  signed: boolean;
  maxScale?: number;
  restrictions: string[];
  caveats: string[];
  ledgerIds: string[];
}

export const COMPARISON_METRIC_REGISTRY: ComparisonMetricDefinition[] = [
  // Occupation metrics
  {
    metricId: 'occ_net_pct',
    label: 'Projected net employment change (%)',
    easyLabel: 'Net job change (%)',
    entityType: 'occupation',
    unit: '%',
    unitLabel: '% of role employment base',
    timePeriod: '2027–2032',
    population: '1,568 surveyed large employers (≥500 staff) scaled to ~1.48B formal roles',
    denominator: 'Estimated current global formal employment in each occupation',
    sourceFigure: 'Figure 2.2',
    sourcePage: 'pp. 22–24',
    precision: 'mixed',
    signed: true,
    restrictions: ['Do not compare directly on the same axis with absolute millions (M).'],
    caveats: ['Fast % change on a small role can represent fewer net jobs than modest % change on a large role.'],
    ledgerIds: ['VL-005', 'VL-006'],
  },
  {
    metricId: 'occ_creation_pct',
    label: 'Projected job creation (%)',
    easyLabel: 'Expected new roles (%)',
    entityType: 'occupation',
    unit: '%',
    unitLabel: '% of role employment base',
    timePeriod: '2027–2032',
    population: '1,568 surveyed large employers scaled to formal baseline',
    denominator: 'Estimated current global formal employment in each occupation',
    sourceFigure: 'Figure 2.2',
    sourcePage: 'p. 24',
    precision: 'geometry_estimated',
    signed: false,
    restrictions: ['Component bars extracted via PDF vector geometry (±0.2 pp residual).'],
    caveats: ['Gross creation does not equal total vacancies or turnover hires.'],
    ledgerIds: ['VL-005', 'VL-006'],
  },
  {
    metricId: 'occ_displacement_pct',
    label: 'Projected job displacement (%)',
    easyLabel: 'Expected shrinking roles (%)',
    entityType: 'occupation',
    unit: '%',
    unitLabel: '% of role employment base',
    timePeriod: '2027–2032',
    population: '1,568 surveyed large employers scaled to formal baseline',
    denominator: 'Estimated current global formal employment in each occupation',
    sourceFigure: 'Figure 2.2',
    sourcePage: 'p. 24',
    precision: 'geometry_estimated',
    signed: false,
    restrictions: ['Component bars extracted via PDF vector geometry (±0.2 pp residual).'],
    caveats: ['Does not distinguish voluntary attrition from involuntary layoffs.'],
    ledgerIds: ['VL-005', 'VL-006'],
  },
  {
    metricId: 'occ_net_millions',
    label: 'Projected net employment change (millions)',
    easyLabel: 'Net jobs added or lost (millions)',
    entityType: 'occupation',
    unit: 'M',
    unitLabel: 'millions of formal jobs',
    timePeriod: '2027–2032',
    population: '1,568 surveyed large employers scaled to ~1.48B formal roles',
    denominator: 'Global formal employment baseline (ILOSTAT + China global-structure multiplier)',
    sourceFigure: 'Figure 2.3',
    sourcePage: 'p. 26',
    precision: 'geometry_estimated',
    signed: true,
    restrictions: ['Published only for Top-15 growing and Top-15 declining occupations (30/158). Never infer missing values from %.'],
    caveats: ['Net change ≠ total hiring events, vacancies, or individual job-loss probabilities.'],
    ledgerIds: ['VL-005', 'VL-006'],
  },
  {
    metricId: 'occ_ai_depth',
    label: 'AI deployment depth index (0–5)',
    easyLabel: 'How deeply employers expect to use AI (0–5)',
    entityType: 'occupation',
    unit: 'index (0–5)',
    unitLabel: 'index score (0 = none, 5 = limited-oversight automation)',
    timePeriod: '2027–2032',
    population: 'Surveyed large employers reporting active AI plans for named roles',
    denominator: 'Named roles explicitly labelled on Figure 5.12 (33/158)',
    sourceFigure: 'Figure 5.12',
    sourcePage: 'p. 97',
    precision: 'geometry_estimated',
    signed: false,
    maxScale: 5,
    restrictions: ['45 anonymous scatterplot dots remain unassigned (VL-004). Missing roles are not zero.'],
    caveats: ['Index measures expected deployment depth—never an individual AI replacement probability.'],
    ledgerIds: ['VL-004', 'VL-005', 'VL-006'],
  },
  {
    metricId: 'occ_transition_viable',
    label: 'Modeled viable destinations (2032)',
    easyLabel: 'Potential career transitions in model (2032)',
    entityType: 'occupation',
    unit: 'count',
    unitLabel: 'count of close growing roles in O*NET model',
    timePeriod: '2032',
    population: '119 WEF–O*NET matched occupations (27 declining origin roles)',
    denominator: 'Destinations passing strict US O*NET overlap & growth cutoffs',
    sourceFigure: 'Figure 4.7',
    sourcePage: 'pp. 72, 77',
    precision: 'explicitly_published',
    signed: false,
    maxScale: 15,
    restrictions: ['Covers only 27 declining origin roles; 5 emerging AI/green skills excluded (VL-008).'],
    caveats: ['Zero modeled viable pathways never means zero real-world career opportunities.'],
    ledgerIds: ['VL-004', 'VL-008'],
  },

  // Skill metrics
  {
    metricId: 'skill_core_2027_pct',
    label: 'Core skill today (2027, %)',
    easyLabel: 'Needed as a core skill today (%)',
    entityType: 'skill',
    unit: '%',
    unitLabel: '% of surveyed employers',
    timePeriod: '2027',
    population: '1,568 surveyed large employers globally',
    denominator: 'All surveyed employers answering skills module',
    sourceFigure: 'Figure 3.3',
    sourcePage: 'p. 37',
    precision: 'explicitly_published',
    signed: false,
    maxScale: 100,
    restrictions: ['Global employer average; does not prove a skill is required for every occupation.'],
    caveats: ['Reflects current core ratings rather than projected growth.'],
    ledgerIds: ['VL-006'],
  },
  {
    metricId: 'skill_increasing_use_pct',
    label: 'Expected increasing use (2027–2032, %)',
    easyLabel: 'Expected to grow in use (%)',
    entityType: 'skill',
    unit: '%',
    unitLabel: '% of surveyed employers',
    timePeriod: '2027–2032',
    population: '1,568 surveyed large employers globally',
    denominator: 'All surveyed employers rating skill direction',
    sourceFigure: 'Figure 3.6',
    sourcePage: 'p. 43',
    precision: 'explicitly_published',
    signed: false,
    maxScale: 100,
    restrictions: ['Keep distinct from Net Increase (pp) which subtracts decreasing use.'],
    caveats: ['High rising share reflects momentum, not total current prevalence.'],
    ledgerIds: ['VL-006'],
  },
  {
    metricId: 'skill_net_increase_pp',
    label: 'Net expected use increase (pp)',
    easyLabel: 'Net growth score (percentage points)',
    entityType: 'skill',
    unit: 'pp',
    unitLabel: 'percentage points (% increasing − % decreasing)',
    timePeriod: '2027–2032',
    population: '1,568 surveyed large employers globally',
    denominator: 'Difference between employer shares (% increasing − % decreasing)',
    sourceFigure: 'Figure 3.6',
    sourcePage: 'p. 43',
    precision: 'explicitly_published',
    signed: true,
    restrictions: ['Never plot percentage points (pp) on the same bar scale as standalone % shares.'],
    caveats: ['Can differ from raw increasing-use % when some employers expect decline.'],
    ledgerIds: ['VL-006'],
  },
  {
    metricId: 'skill_hard_to_hire_pct',
    label: 'Hard to hire among core (2027, %)',
    easyLabel: 'Reported hard to find (%)',
    entityType: 'skill',
    unit: '%',
    unitLabel: '% of employers citing skill as hard to hire',
    timePeriod: '2027',
    population: 'Surveyed large employers reporting hiring difficulty',
    denominator: 'Employers assessing skill availability in 2027',
    sourceFigure: 'Figure 3.10',
    sourcePage: 'p. 50',
    precision: 'explicitly_published',
    signed: false,
    maxScale: 100,
    restrictions: ['Measures reported hiring friction—not worker proficiency or wage level.'],
    caveats: ['Some skills may have sparse core bases.'],
    ledgerIds: ['VL-006'],
  },

  // Profile metrics (shared definition pattern for economy, region, industry, industry_cluster)
  ...(['economy', 'region', 'industry', 'industry_cluster'] as const).flatMap(
    (domain): ComparisonMetricDefinition[] => [
      {
        metricId: 'profile_labour_churn_pct',
        label: 'Expected labour-market churn (%)',
        easyLabel: 'Expected jobs created or displaced (%)',
        entityType: domain,
        unit: '%',
        unitLabel: '% of covered formal roles',
        timePeriod: '2027–2032',
        population:
          domain === 'region'
            ? 'Employers headquartered in region'
            : domain === 'economy'
              ? 'Employers operating locally in economy (≥100 local staff; ≥20 responses)'
              : 'Employers operating within sector / Table A1 cluster',
        denominator: 'Covered formal jobs in profile roles represented by surveyed employers',
        sourceFigure: 'Part II Profile',
        sourcePage: domain === 'economy' ? 'pp. 119–228' : domain === 'region' ? 'pp. 230–247' : 'pp. 248–339',
        precision: 'mixed',
        signed: false,
        maxScale: 100,
        restrictions: ['Do not compare economy operating-in shares directly against HQ-weighted regions (VL-019).'],
        caveats: ['High churn combines both expansion and displacement—it is not unemployment.'],
        ledgerIds: ['VL-006', ...(domain === 'region' ? ['VL-019'] : [])],
      },
      {
        metricId: 'profile_skill_disruption_pct',
        label: 'Core skills expected to change (%)',
        easyLabel: 'Skills expected to change (%)',
        entityType: domain,
        unit: '%',
        unitLabel: '% of evaluated core skills',
        timePeriod: '2027–2032',
        population: domain === 'region' ? 'Employers headquartered in region' : 'Surveyed employers in profile',
        denominator: '100% − share of existing core skills remaining unchanged',
        sourceFigure: 'Part II Profile',
        sourcePage: domain === 'economy' ? 'pp. 119–228' : domain === 'region' ? 'pp. 230–247' : 'pp. 248–339',
        precision: 'explicitly_published',
        signed: false,
        maxScale: 100,
        restrictions: ['Separate denominator from employer count and covered roles.'],
        caveats: ['Reflects expected skill turnover, not job elimination.'],
        ledgerIds: ['VL-006'],
      },
      {
        metricId: 'profile_upskilling_planned_pct',
        label: 'Workforce expected to be trained (%)',
        easyLabel: 'Workers expected to get training (%)',
        entityType: domain,
        unit: '%',
        unitLabel: '% of covered workforce',
        timePeriod: '2027–2032',
        population: domain === 'region' ? 'Employers headquartered in region' : 'Surveyed employers in profile',
        denominator: 'Covered formal workforce scaled per 100 workers',
        sourceFigure: 'Part II Profile',
        sourcePage: domain === 'economy' ? 'pp. 119–228' : domain === 'region' ? 'pp. 230–247' : 'pp. 248–339',
        precision: 'explicitly_published',
        signed: false,
        maxScale: 100,
        restrictions: ['Expected training ≠ guaranteed completion or funding for every individual.'],
        caveats: ['Combines upskilling in post and reskilling & redeployment expectations.'],
        ledgerIds: ['VL-006'],
      },
    ],
  ),
];

export function getCompatibleMetricsForDomain(
  domain: ComparableDomain,
): ComparisonMetricDefinition[] {
  return COMPARISON_METRIC_REGISTRY.filter((m) => m.entityType === domain);
}

export function getMetricDefinition(
  domain: ComparableDomain,
  metricId: string | null | undefined,
): ComparisonMetricDefinition | undefined {
  if (!metricId) return undefined;
  return COMPARISON_METRIC_REGISTRY.find(
    (m) => m.entityType === domain && m.metricId === metricId,
  );
}

export interface MetricPairCompatibility {
  compatible: boolean;
  reason: string;
  ledgerIds: string[];
}

/**
 * Prevents silent unit, denominator, horizon, or survey-population mismatches.
 */
export function checkMetricCompatibility(
  left: ComparisonMetricDefinition,
  right: ComparisonMetricDefinition,
): MetricPairCompatibility {
  const domainCheck = checkComparisonCompatibility(left.entityType, right.entityType);
  if (!domainCheck.compatible) {
    return {
      compatible: false,
      reason: domainCheck.reason,
      ledgerIds: domainCheck.ledgerIds,
    };
  }
  if (left.unit !== right.unit) {
    return {
      compatible: false,
      reason: `Incompatible units: "${left.label}" uses ${left.unit} while "${right.label}" uses ${right.unit}. Plot them on separate views.`,
      ledgerIds: ['VL-005'],
    };
  }
  if (left.timePeriod !== right.timePeriod) {
    return {
      compatible: false,
      reason: `Incompatible time horizons: ${left.timePeriod} vs ${right.timePeriod}.`,
      ledgerIds: ['VL-006'],
    };
  }
  if (left.denominator !== right.denominator) {
    return {
      compatible: false,
      reason: `Incompatible denominators: "${left.denominator}" vs "${right.denominator}".`,
      ledgerIds: ['VL-023'],
    };
  }
  return {
    compatible: true,
    reason: 'Equivalent entity type, unit, time horizon, and denominator.',
    ledgerIds: Array.from(new Set([...left.ledgerIds, ...right.ledgerIds])),
  };
}

/**
 * Formats a derived difference between two numeric values with correct unit semantics
 * (`pp` for percentages, `M` for millions, exact unsigned `0` on ties).
 */
export function formatMetricDelta(
  a: number | null,
  b: number | null,
  unit: ComparisonMetricDefinition['unit'],
): string | null {
  if (a === null || b === null || !Number.isFinite(a) || !Number.isFinite(b)) return null;
  const diff = Number((a - b).toFixed(2));
  if (diff === 0) {
    if (unit === '%' || unit === 'pp') return '0 pp';
    if (unit === 'M') return '0M';
    return '0';
  }
  const sign = diff > 0 ? '+' : '−';
  const abs = Math.abs(diff);
  const absStr = Number.isInteger(abs) ? String(abs) : String(Number(abs.toFixed(2)));
  if (unit === '%' || unit === 'pp') return `${sign}${absStr} pp`;
  if (unit === 'M') return `${sign}${absStr}M`;
  return `${sign}${absStr}`;
}
