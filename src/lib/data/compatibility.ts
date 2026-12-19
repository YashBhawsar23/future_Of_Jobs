import type { ProfileType } from '@/types';

export type ComparableDomain = ProfileType | 'occupation' | 'skill';

export interface CompatibilityCheckResult {
  compatible: boolean;
  reason: string;
  requiredDisclaimers: string[];
  ledgerIds: string[];
}

const DOMAIN_DISCLOSURE: Record<ComparableDomain, string> = {
  economy: 'Employers operating in economy (at least 100 local staff; at least 20 responses).',
  region: 'Employers headquartered in region (never averaged from economy pools).',
  industry: 'Employers within industry (sector headcounts omitted per VL-002).',
  industry_cluster: 'Table A1 cluster survey strata (non-additive across sectors).',
  occupation: 'Part I 158 canonical occupations (Fig 2.2 % vs Fig 2.3 Top-15 millions).',
  skill: 'Part I 34 New Economy Skills across global/regional/sector measures.',
};

export function checkComparisonCompatibility(
  leftType: ComparableDomain,
  rightType: ComparableDomain,
): CompatibilityCheckResult {
  if (leftType === rightType) {
    const ledgerIds: string[] = [];
    const disclaimers = [DOMAIN_DISCLOSURE[leftType]];
    if (leftType === 'industry') ledgerIds.push('VL-002');
    if (leftType === 'region') ledgerIds.push('VL-019');
    if (leftType === 'economy' || leftType === 'region' || leftType === 'industry' || leftType === 'industry_cluster') {
      disclaimers.push('Items outside published Top-5 lists are unreported (never zero).');
    }
    return {
      compatible: true,
      reason: `Compatible peer comparison sharing equivalent ${leftType.replace('_', ' ')} denominator and 2027–2032 horizon.`,
      requiredDisclaimers: disclaimers,
      ledgerIds,
    };
  }

  if (
    (leftType === 'economy' && rightType === 'region') ||
    (leftType === 'region' && rightType === 'economy')
  ) {
    return {
      compatible: false,
      reason:
        'Economies ("operating in") and Regions ("headquartered in") use distinct employer survey denominators and cannot be directly pooled or averaged (VL-019).',
      requiredDisclaimers: [DOMAIN_DISCLOSURE.economy, DOMAIN_DISCLOSURE.region],
      ledgerIds: ['VL-019'],
    };
  }

  return {
    compatible: false,
    reason: `Cannot compare "${leftType}" directly with "${rightType}" on the same axis due to incompatible units, populations, or survey framing.`,
    requiredDisclaimers: [DOMAIN_DISCLOSURE[leftType], DOMAIN_DISCLOSURE[rightType]],
    ledgerIds: ['VL-009'],
  };
}
