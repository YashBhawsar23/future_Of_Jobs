import countsPayload from '@/data/part2EntityProfileCounts.json';

export interface VerifiedEntityProfileCounts {
  entityType: 'macrotrend' | 'skill' | 'occupation';
  matchedPart1Id: string | null;
  part2Label: string;
  matchMethod: string;
  uniqueProfileCount: number;
  occurrenceCountAcross109Profiles: number;
  breakdownByProfileType: Record<string, number>;
  economySlugs?: string[];
  regionSlugs?: string[];
  industrySlugs?: string[];
  clusterSlugs?: string[];
  coreTodayProfileCount?: number;
  skillsOnTheRiseProfileCount?: number;
  coreTodayEconomySlugs?: string[];
  skillsOnTheRiseEconomySlugs?: string[];
  coreTodayRegionSlugs?: string[];
  skillsOnTheRiseRegionSlugs?: string[];
  coreTodayIndustrySlugs?: string[];
  skillsOnTheRiseIndustrySlugs?: string[];
  coreTodayClusterSlugs?: string[];
  skillsOnTheRiseClusterSlugs?: string[];
}

const ENTRY_MAP = new Map<string, VerifiedEntityProfileCounts>();
for (const raw of countsPayload.entries as VerifiedEntityProfileCounts[]) {
  if (raw.matchedPart1Id) {
    ENTRY_MAP.set(`${raw.entityType}::${raw.matchedPart1Id}`, raw);
  }
  ENTRY_MAP.set(`${raw.entityType}::label::${raw.part2Label}`, raw);
}

/**
 * Resolves exact unique-profile count (<= 109) alongside total list occurrences
 * across Part II profiles without conflating section-entry appearances with unique profiles.
 */
export function getVerifiedEntityProfileCounts(
  entityType: 'macrotrend' | 'skill' | 'occupation',
  matchedPart1Id: string,
  fallbackOccurrence = 0,
): VerifiedEntityProfileCounts | null {
  const found = ENTRY_MAP.get(`${entityType}::${matchedPart1Id}`);
  if (found) return found;
  if (fallbackOccurrence > 0) {
    return {
      entityType,
      matchedPart1Id,
      part2Label: matchedPart1Id,
      matchMethod: 'fallback',
      uniqueProfileCount: Math.min(109, fallbackOccurrence),
      occurrenceCountAcross109Profiles: fallbackOccurrence,
      breakdownByProfileType: {},
    };
  }
  return null;
}

export const TOTAL_PART2_UNIQUE_PROFILES = countsPayload.totalUniqueProfiles;
