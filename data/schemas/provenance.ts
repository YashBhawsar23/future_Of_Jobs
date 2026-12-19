import { z } from 'zod';

export const ExtractionMethodSchema = z.enum([
  'explicit_text',
  'table_value',
  'chart_label',
  'vector_geometry',
  'colour_interpolation',
  'derived_calculation',
  'manual_transcription',
]);

export const PrecisionClassSchema = z.enum([
  'explicitly_published',
  'independently_corroborated',
  'geometry_estimated',
  'colour_estimated',
  'derived',
  'unavailable',
]);

export const VerificationStatusSchema = z.enum([
  'extracted',
  'automatically_validated',
  'visually_verified',
  'partially_extracted',
  'requires_manual_verification',
  'blocked',
]);

export const MissingReasonSchema = z.enum([
  'not_reported',
  'not_applicable',
  'unavailable',
  'suppressed',
  'unlabelled',
  'extraction_failed',
  'requires_manual_verification',
  'conflicting_source_values',
]);

export const SourcePageSchema = z.union([
  z.number().int().min(1).max(345),
  z.array(z.number().int().min(1).max(345)).min(1),
]);

export const ProvenanceRecordSchema = z.object({
  recordId: z.string().min(3),
  datasetId: z.string().min(3),
  metricId: z.string().min(2),
  value: z.union([z.number(), z.string(), z.null()]),
  originalDisplayedValue: z.string().nullable().optional(),
  unit: z.string().min(1),
  timePeriod: z.string().min(1),
  geography: z.string().nullable().optional(),
  industry: z.string().nullable().optional(),
  occupation: z.string().nullable().optional(),
  skill: z.string().nullable().optional(),
  population: z.string().nullable().optional(),
  denominator: z.string().nullable().optional(),
  sourcePage: SourcePageSchema,
  sourceFigure: z.string().nullable().optional(),
  sourceTable: z.string().nullable().optional(),
  sourceBox: z.string().nullable().optional(),
  sourceSection: z.string().min(1),
  originalPublisher: z.string().min(1),
  extractionMethod: ExtractionMethodSchema,
  precision: PrecisionClassSchema,
  estimatedUncertainty: z.string().nullable().optional(),
  verificationStatus: VerificationStatusSchema,
  methodologicalNotes: z.string().nullable().optional(),
  ledgerIds: z.array(z.string()).default([]),
  missingReason: MissingReasonSchema.nullable().optional(),
});

export type ExtractionMethod = z.infer<typeof ExtractionMethodSchema>;
export type PrecisionClass = z.infer<typeof PrecisionClassSchema>;
export type VerificationStatus = z.infer<typeof VerificationStatusSchema>;
export type MissingReason = z.infer<typeof MissingReasonSchema>;
export type ProvenanceRecord = z.infer<typeof ProvenanceRecordSchema>;

export const DatasetEnvelopeSchema = z.object({
  datasetId: z.string().min(3),
  datasetVersion: z.string().min(1),
  sourcePdfSha256: z.string().length(64),
  extractedAt: z.string().min(10),
  description: z.string().min(5),
  visualizationMetadata: z
    .object({
      intendedVisualizations: z.array(z.string()),
      dimensions: z.array(z.string()),
      measures: z.array(z.string()),
      supportedFilters: z.array(z.string()),
      supportedComparisons: z.array(z.string()),
      sortingOptions: z.array(z.string()),
      dataPrecisionSummary: z.string(),
      missingValueBehavior: z.string(),
      limitations: z.array(z.string()),
    })
    .optional(),
});
