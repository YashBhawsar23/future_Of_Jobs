import { z } from 'zod';
import {
  DatasetEnvelopeSchema,
  MissingReasonSchema,
  PrecisionClassSchema,
  ProvenanceRecordSchema,
  VerificationStatusSchema,
} from './provenance';

export const ProfileTypeSchema = z.enum([
  'economy',
  'region',
  'industry',
  'industry_cluster',
]);
export type ProfileType = z.infer<typeof ProfileTypeSchema>;

// 1. Canonical Profile Registry (DS-PROFILE-REGISTRY)
export const ProfileRegistryEntrySchema = z.object({
  profileId: z.string().min(4),
  slug: z.string().min(2),
  name: z.string().min(2),
  type: ProfileTypeSchema,
  sourcePages: z.tuple([z.number().int().min(119).max(339), z.number().int().min(119).max(339)]),
  sourceOrder: z.number().int().min(1).max(109),
  reportEdition: z.string(),
  associatedRegion: z.string().nullable(),
  relatedIndustryIds: z.array(z.string()),
  relatedClusterIds: z.array(z.string()),
  extractionStatus: VerificationStatusSchema,
  verificationStatus: VerificationStatusSchema,
  availableMetricGroups: z.array(z.string()),
  missingMetricGroups: z.array(z.string()),
  exceptions: z.array(z.string()),
  ledgerIds: z.array(z.string()),
});

export const ProfileRegistryDatasetSchema = DatasetEnvelopeSchema.extend({
  totalProfiles: z.literal(109),
  countsByType: z.object({
    economy: z.literal(55),
    region: z.literal(9),
    industry: z.literal(28),
    industry_cluster: z.literal(17),
  }),
  profiles: z.array(ProfileRegistryEntrySchema).length(109),
});

// 2. Canonical Metric Registry (DS-METRIC-REGISTRY)
export const MetricRegistryEntrySchema = z.object({
  metricId: z.string(),
  metricGroup: z.string(),
  originalLabel: z.string(),
  simplifiedLabel: z.string(),
  description: z.string(),
  unit: z.string(),
  populationByProfileType: z.record(ProfileTypeSchema, z.string()),
  denominator: z.string(),
  timePeriod: z.string(),
  applicableProfileTypes: z.array(ProfileTypeSchema).min(1),
  benchmarkDefinition: z.string(),
  extractionMethod: z.string(),
  missingValueBehavior: z.string(),
  comparisonCompatibilityGroup: z.string(),
  sourceLocation: z.string(),
  educational: z.object({
    level1Eli5: z.string(),
    level2Simplified: z.string(),
    level3Detailed: z.string(),
    commonMisunderstanding: z.string(),
    methodologicalLimitation: z.string(),
  }),
});

export const MetricRegistryDatasetSchema = DatasetEnvelopeSchema.extend({
  metrics: z.array(MetricRegistryEntrySchema).min(12),
});

// 3. Individual Part II Profile Payload (economies/*.json, regions/*.json, industries/*.json, clusters/*.json)
export const ProfileMacrotrendRowSchema = z.object({
  rank: z.number().int().min(1).max(25),
  trendName: z.string(),
  trendId: z.string().nullable(),
  entitySharePct: ProvenanceRecordSchema,
  globalSharePct: ProvenanceRecordSchema,
  netDiffPp: ProvenanceRecordSchema,
  globalNetDiffPp: ProvenanceRecordSchema,
});

export const ProfileKeyRoleRowSchema = z.object({
  rank: z.number().int().min(1).max(6),
  roleName: z.string(),
  occupationId: z.string().nullable(),
  jobCreationPct: ProvenanceRecordSchema,
  jobDisplacementPct: ProvenanceRecordSchema,
  netGrowthPct: ProvenanceRecordSchema,
  netGrowthPrintedPp: ProvenanceRecordSchema,
  globalNetGrowthPrintedPp: ProvenanceRecordSchema,
  globalNetGrowthMarkerPp: ProvenanceRecordSchema.nullable(),
});

export const ProfileSkillBarRowSchema = z.object({
  rank: z.number().int().min(1).max(5),
  skillName: z.string(),
  skillId: z.string().nullable(),
  categoryColorLabel: z.string(),
  entitySharePct: ProvenanceRecordSchema,
  globalSharePct: ProvenanceRecordSchema,
});

export const ProfilePracticeBarRowSchema = z.object({
  rank: z.number().int().min(1).max(5),
  practiceName: z.string(),
  entitySharePct: ProvenanceRecordSchema,
  globalSharePct: ProvenanceRecordSchema,
});

export const ProfileStrategyDotRowSchema = z.object({
  rank: z.number().int().min(1).max(3),
  strategyName: z.string(),
  category: z.string(),
  entitySharePct: ProvenanceRecordSchema,
  globalSharePct: ProvenanceRecordSchema,
});

export const ProfileUpskillingBucketSchema = z.object({
  bucket: z.enum([
    'No training required',
    'Upskilled in current role',
    'Upskilled then re-deployed',
    'Unlikely to be upskilled',
  ]),
  entityPct: ProvenanceRecordSchema,
  globalPct: ProvenanceRecordSchema,
});

export const ProfileProductivityBucketSchema = z.object({
  bucket: z.enum([
    'Decrease by >5%',
    'Decrease by 1% to 5%',
    'Change within +/-1%',
    'Increase by 1% to 5%',
    'Increase by 5% to 10%',
    'Increase by >10%',
    'Not measured',
  ]),
  entityPct: ProvenanceRecordSchema,
  globalPct: ProvenanceRecordSchema,
});

export const ProfileRecordSchema = DatasetEnvelopeSchema.extend({
  profileId: z.string(),
  slug: z.string(),
  name: z.string(),
  profileType: ProfileTypeSchema,
  sourcePages: z.tuple([z.number().int().min(119).max(339), z.number().int().min(119).max(339)]),
  associatedRegion: z.string().nullable(),
  relatedIndustryIds: z.array(z.string()),
  relatedClusterIds: z.array(z.string()),
  populationDefinition: z.string(),
  notableTrendsProse: z.string(),
  labourMarketChurn: z.object({
    entityPct: ProvenanceRecordSchema,
    globalPct: ProvenanceRecordSchema,
  }),
  macrotrends: z.array(ProfileMacrotrendRowSchema).length(25),
  keyRolesAxisBounds: z.object({
    minTick: z.number(),
    maxTick: z.number(),
    zeroX: z.number(),
    ptPerPct: z.number(),
  }),
  keyRoles: z.array(ProfileKeyRoleRowSchema).min(1).max(6),
  skillDisruption: z.object({
    entityPct: ProvenanceRecordSchema,
    globalPct: ProvenanceRecordSchema,
  }),
  coreSkillsToday: z.array(ProfileSkillBarRowSchema).length(5),
  skillsOnTheRise: z.array(ProfileSkillBarRowSchema).length(5),
  workforceUpskillingOutlook: z.array(ProfileUpskillingBucketSchema).length(4),
  workforceSizeOutlook: z.object({
    entityIncreasePct: ProvenanceRecordSchema,
    globalIncreasePct: ProvenanceRecordSchema,
  }),
  humanCapitalConstraints: z.object({
    entityHighOrVeryHighPct: ProvenanceRecordSchema,
    globalHighOrVeryHighPct: ProvenanceRecordSchema,
  }),
  talentManagementPractices: z.array(ProfilePracticeBarRowSchema).length(5),
  publicPolicyMeasures: z.array(ProfilePracticeBarRowSchema).length(5),
  workforceStrategyPriorities: z.array(ProfileStrategyDotRowSchema).length(3),
  aiProductivityStrategyPriorities: z.array(ProfileStrategyDotRowSchema).length(3),
  workforceProductivity: z.array(ProfileProductivityBucketSchema).length(7),
  exceptions: z.array(z.string()),
  missingMetricGroups: z.array(z.string()),
});

export type ProfileRecord = z.infer<typeof ProfileRecordSchema>;

// 4. Global Benchmarks Verification Dataset (DS-BENCHMARKS)
export const BenchmarkCheckItemSchema = z.object({
  benchmarkKey: z.string(),
  metricGroup: z.string(),
  entityOrItemName: z.string(),
  unit: z.string(),
  observedValuesByProfileType: z.record(z.string(), z.array(z.number())),
  referenceValue: z.number(),
  minObserved: z.number(),
  maxObserved: z.number(),
  maxSpread: z.number(),
  part1ReferenceValue: z.number().nullable(),
  part1Delta: z.number().nullable(),
  consistentWithinTolerance: z.boolean(),
  tolerance: z.number(),
  notes: z.string(),
});

export const GlobalBenchmarksDatasetSchema = DatasetEnvelopeSchema.extend({
  totalBenchmarkSeriesChecked: z.number().int(),
  scalarBenchmarks: z.array(BenchmarkCheckItemSchema),
  macrotrendGlobalBenchmarks: z.array(BenchmarkCheckItemSchema),
  skillAndPracticeGlobalBenchmarks: z.array(BenchmarkCheckItemSchema),
  discrepancyLedgerIds: z.array(z.string()),
});

// 5. Comparison Compatibility Rules (DS-COMPATIBILITY)
export const ComparisonRuleSchema = z.object({
  ruleId: z.string(),
  leftType: z.string(),
  rightType: z.string(),
  compatible: z.boolean(),
  metricGroups: z.array(z.string()),
  rationale: z.string(),
  requiredDisclaimers: z.array(z.string()),
});

export const ComparisonCompatibilityDatasetSchema = DatasetEnvelopeSchema.extend({
  rules: z.array(ComparisonRuleSchema).min(6),
  prohibitedComparisons: z.array(
    z.object({
      id: z.string(),
      description: z.string(),
      reason: z.string(),
    }),
  ),
});

// 6. Geographic Metadata (DS-GEO-META)
export const EconomyGeoEntrySchema = z.object({
  profileId: z.string(),
  reportEconomyName: z.string(),
  canonicalName: z.string(),
  isoAlpha2: z.string().length(2),
  isoAlpha3: z.string().length(3),
  isoNumeric: z.string().length(3),
  reportRegion: z.string(),
  hasSpecialNamingNote: z.boolean(),
  namingNote: z.string().nullable(),
  isoSource: z.string(),
});

export const GeographicMetadataDatasetSchema = DatasetEnvelopeSchema.extend({
  coveredEconomiesCount: z.literal(55),
  economies: z.array(EconomyGeoEntrySchema).length(55),
  uncoveredJurisdictionPolicy: z.object({
    statusLabel: z.literal('unavailable'),
    missingReason: MissingReasonSchema,
    zeroImputationProhibited: z.literal(true),
    regionalInterpolationProhibited: z.literal(true),
    explanation: z.string(),
  }),
});

// 7. Cross-Entity Integration (DS-ENTITY-LINKS)
export const EntityLinkItemSchema = z.object({
  part2Label: z.string(),
  entityType: z.enum(['macrotrend', 'occupation', 'skill', 'cluster_industry', 'strategy']),
  matchedPart1Id: z.string().nullable(),
  matchedPart1Name: z.string().nullable(),
  matchMethod: z.enum(['exact', 'normalized', 'alias', 'unmatched_profile_specific']),
  occurrenceCountAcross109Profiles: z.number().int().min(1),
});

export const EntityRelationshipsDatasetSchema = DatasetEnvelopeSchema.extend({
  links: z.array(EntityLinkItemSchema),
  clusterToIndustryMap: z.array(
    z.object({
      clusterProfileId: z.string(),
      clusterName: z.string(),
      memberIndustryProfileIds: z.array(z.string()),
      memberIndustryNames: z.array(z.string()),
      sourcePages: z.array(z.number().int()),
    }),
  ).length(17),
});

export { PrecisionClassSchema, VerificationStatusSchema };
