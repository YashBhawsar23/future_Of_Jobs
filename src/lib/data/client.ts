import { z } from 'zod';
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
} from '@schemas/datasets';
import {
  ComparisonCompatibilityDatasetSchema,
  EntityRelationshipsDatasetSchema,
  GeographicMetadataDatasetSchema,
  GlobalBenchmarksDatasetSchema,
  MetricRegistryDatasetSchema,
  ProfileRecordSchema,
  ProfileRegistryDatasetSchema,
  type ProfileRecord,
  type ProfileType,
} from '@schemas/part2';
import type { ProvenanceRecord } from '@/types';

export const PART1_SCHEMAS = {
  'report-metadata': ReportMetadataDatasetSchema,
  'report-structure': ReportStructureDatasetSchema,
  'global-employment': GlobalEmploymentDatasetSchema,
  macrotrends: MacrotrendsDatasetSchema,
  occupations: JobsDatasetSchema,
  skills: SkillsDatasetSchema,
  'training-and-roi': TrainingDatasetSchema,
  'job-transitions': TransitionsDatasetSchema,
  'workforce-strategies': WorkforceStrategiesDatasetSchema,
  'ai-transformation': AiTransformationDatasetSchema,
  'external-research': ExternalResearchDatasetSchema,
  glossary: GlossaryDatasetSchema,
  'educational-concepts': EducationalConceptsDatasetSchema,
  methodology: MethodologyDatasetSchema,
} as const;

export const PART2_SHARED_SCHEMAS = {
  'profile-registry': ProfileRegistryDatasetSchema,
  'metric-registry': MetricRegistryDatasetSchema,
  'geographic-metadata': GeographicMetadataDatasetSchema,
  'global-benchmarks': GlobalBenchmarksDatasetSchema,
  'comparison-compatibility': ComparisonCompatibilityDatasetSchema,
  'entity-relationships': EntityRelationshipsDatasetSchema,
} as const;

export type Part1DatasetKey = keyof typeof PART1_SCHEMAS;
export type Part2SharedKey = keyof typeof PART2_SHARED_SCHEMAS;

export type Part1DatasetMap = {
  [K in Part1DatasetKey]: z.infer<(typeof PART1_SCHEMAS)[K]>;
};

export type Part2SharedMap = {
  [K in Part2SharedKey]: z.infer<(typeof PART2_SHARED_SCHEMAS)[K]>;
};

export class DatasetLoadError extends Error {
  readonly datasetId: string;
  readonly url: string;
  readonly status?: number;

  constructor(datasetId: string, url: string, message: string, status?: number) {
    super(message);
    this.name = 'DatasetLoadError';
    this.datasetId = datasetId;
    this.url = url;
    this.status = status;
  }
}

const datasetCache = new Map<string, unknown>();
const inflightRequests = new Map<string, Promise<unknown>>();

async function fetchAndValidate<T>(
  cacheKey: string,
  url: string,
  datasetId: string,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
): Promise<T> {
  if (datasetCache.has(cacheKey)) {
    return datasetCache.get(cacheKey) as T;
  }
  if (inflightRequests.has(cacheKey)) {
    return inflightRequests.get(cacheKey) as Promise<T>;
  }

  const req = (async () => {
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) {
      throw new DatasetLoadError(
        datasetId,
        url,
        `Failed to load dataset ${datasetId} (${response.status} ${response.statusText})`,
        response.status,
      );
    }
    const raw: unknown = await response.json();
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      throw new DatasetLoadError(
        datasetId,
        url,
        `Schema validation failed for ${datasetId}: ${parsed.error.issues[0]?.message ?? 'Invalid payload'}`,
      );
    }
    datasetCache.set(cacheKey, parsed.data);
    return parsed.data;
  })();

  inflightRequests.set(cacheKey, req);
  try {
    return await req;
  } finally {
    inflightRequests.delete(cacheKey);
  }
}

export function loadPart1Dataset<K extends Part1DatasetKey>(
  key: K,
): Promise<Part1DatasetMap[K]> {
  const url = `/data/part1/${key}.json`;
  const schema = PART1_SCHEMAS[key] as unknown as z.ZodType<
    Part1DatasetMap[K],
    z.ZodTypeDef,
    unknown
  >;
  return fetchAndValidate(`part1:${key}`, url, key, schema);
}

export function loadPart2SharedDataset<K extends Part2SharedKey>(
  key: K,
): Promise<Part2SharedMap[K]> {
  const url = `/data/part2/${key}.json`;
  const schema = PART2_SHARED_SCHEMAS[key] as unknown as z.ZodType<
    Part2SharedMap[K],
    z.ZodTypeDef,
    unknown
  >;
  return fetchAndValidate(`part2-shared:${key}`, url, key, schema);
}

const PROFILE_FOLDER_BY_TYPE: Record<ProfileType, string> = {
  economy: 'economies',
  region: 'regions',
  industry: 'industries',
  industry_cluster: 'clusters',
};

const SLUG_SAFE_PATTERN = /^[a-z0-9-]+$/;

export function loadPart2Profile(type: ProfileType, slug: string): Promise<ProfileRecord> {
  if (!SLUG_SAFE_PATTERN.test(slug)) {
    return Promise.reject(
      new DatasetLoadError(
        `profile:${type}:${slug}`,
        '',
        `Invalid profile slug format: "${slug}"`,
      ),
    );
  }
  const folder = PROFILE_FOLDER_BY_TYPE[type];
  const url = `/data/part2/${folder}/${slug}.json`;
  return fetchAndValidate(`part2:${type}:${slug}`, url, `${type}:${slug}`, ProfileRecordSchema);
}

/**
 * Deterministic O(1) provenance lookup for all 2,856 colour_estimated heatmap cells
 * (Figures 3.4, 3.8, 3.12) without duplicating metadata inside skills.json.
 */
export function resolveHeatmapCellProvenance(params: {
  figureId: 'Figure 3.4' | 'Figure 3.8' | 'Figure 3.12';
  sourcePage: 40 | 46 | 47 | 52;
  skillId: string;
  skillName: string;
  industryIndex: number;
  industryName: string;
  value: number | null;
}): ProvenanceRecord {
  return {
    recordId: `HEATMAP-${params.figureId.replace(/\s+/g, '')}-${params.skillId}-IND${params.industryIndex}`,
    datasetId: 'DS-SKILLS',
    metricId: `${params.figureId.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_pct`,
    value: params.value,
    originalDisplayedValue: null,
    unit: '% of employers surveyed',
    timePeriod: '2027-2032',
    geography: 'Global',
    industry: params.industryName,
    occupation: null,
    skill: params.skillName,
    population: '1,568 surveyed employers (industry breakdown)',
    denominator: 'Employers responding within industry',
    sourcePage: params.sourcePage,
    sourceFigure: params.figureId,
    sourceTable: null,
    sourceBox: null,
    sourceSection: 'Chapter 3 — Skills Outlook',
    originalPublisher: 'World Economic Forum',
    extractionMethod: 'colour_interpolation',
    precision: params.value === null ? 'unavailable' : 'colour_estimated',
    estimatedUncertainty: '±1–2 pp calibrated RGB ramp',
    verificationStatus: 'automatically_validated',
    methodologicalNotes:
      'Recovered deterministically from heatmap RGB ramp; inspect Data Table for exact tolerance notes.',
    ledgerIds: ['VL-003'],
    missingReason: params.value === null ? 'not_reported' : null,
  };
}

export function clearDatasetCacheForTests(): void {
  datasetCache.clear();
  inflightRequests.clear();
}

export function getLoadedDatasetCacheKeys(): string[] {
  return Array.from(datasetCache.keys());
}
