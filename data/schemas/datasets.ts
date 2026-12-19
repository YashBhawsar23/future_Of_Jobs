import { z } from 'zod';
import {
  DatasetEnvelopeSchema,
  MissingReasonSchema,
  PrecisionClassSchema,
  ProvenanceRecordSchema,
  VerificationStatusSchema,
} from './provenance';

// 1. Report Metadata (DS-META)
export const EndnoteSchema = z.object({
  number: z.number().int().min(1).max(100),
  citation: z.string().min(5),
  url: z.string().nullable(),
  sourcePage: z.number().int().min(103).max(106),
});

export const ReportMetadataDatasetSchema = DatasetEnvelopeSchema.extend({
  report: z.object({
    title: z.string(),
    edition: z.string(),
    publicationDate: z.string(),
    isbn: z.string(),
    publisher: z.string(),
    copyrightNotice: z.string(),
    disclaimer: z.string(),
    sourceUrl: z.string(),
    pageCount: z.literal(345),
    pdfSha256: z.string().length(64),
    pdfFileSizeBytes: z.number().int(),
  }),
  survey: z.object({
    surveyName: z.string(),
    editionNumber: z.number().int(),
    fieldingPeriod: z.string(),
    totalQuestions: z.number().int(),
    languagesCount: z.number().int(),
    languages: z.array(z.string()),
    respondentsCount: z.number().int(),
    workersRepresentedMillions: z.number(),
    globalMarketCapSharePct: z.number(),
    minEmployeesThreshold: z.number().int(),
    economyMinResponses: z.number().int(),
    industryMinResponses: z.number().int(),
    economiesCount: z.literal(55),
    regionsCount: z.literal(9),
    industriesCount: z.literal(28),
    industryClustersCount: z.literal(17),
    globalGdpCoveragePct: z.number(),
    globalPopulationCoveragePct: z.number(),
    exclusions: z.array(z.string()),
  }),
  economies: z.array(z.string()).length(55),
  regions: z.array(z.string()).length(9),
  industries: z.array(z.string()).length(28),
  industryClusters: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        industries: z.array(z.string()).min(1),
        sourcePage: z.array(z.number().int()),
      }),
    )
    .length(17),
  metricsPartners: z.array(z.string()).length(8),
  endnotes: z.array(EndnoteSchema).length(100),
});

// 2. Report Structure (DS-CHAPTERS)
export const ReportArtifactRefSchema = z.object({
  id: z.string(),
  kind: z.enum(['figure', 'box', 'table']),
  label: z.string(),
  title: z.string(),
  pages: z.array(z.number().int()),
  sectionId: z.string(),
  extractionStatus: VerificationStatusSchema,
});

export const ReportStructureDatasetSchema = DatasetEnvelopeSchema.extend({
  sections: z.array(
    z.object({
      id: z.string(),
      division: z.string(),
      title: z.string(),
      subsections: z.array(z.string()),
      pages: z.array(z.number().int()),
      summary: z.string(),
    }),
  ),
  artifacts: z.array(ReportArtifactRefSchema),
});

// 3. Global Employment & Macro Context (DS-GLOBAL-EMP)
export const GlobalEmploymentDatasetSchema = DatasetEnvelopeSchema.extend({
  macroContextIndicators: z.array(ProvenanceRecordSchema),
  headlineProjections: z.array(ProvenanceRecordSchema),
  waffleSummary: z.object({
    coveredFormalEmployeesMillions: z.number(),
    iloGlobalSampleMillions: z.number(),
    iloWithChinaMultiplierMillions: z.number(),
    unattributedResidualMillions: z.number(),
    shareOfGlobalEmploymentPct: z.number(),
    jobsCreatedMillions: z.number(),
    jobsCreatedPct: z.number(),
    jobsDisplacedMillions: z.number(),
    jobsDisplacedPct: z.number(),
    netGrowthMillions: z.number(),
    netGrowthPct: z.number(),
    structuralChurnPct: z.number(),
    jobsStableMillions: z.number(),
    sourcePage: z.number().int(),
    methodologicalCaveats: z.array(z.string()),
  }),
});

// 4. Macrotrends (DS-MACRO)
export const MacrotrendItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  familyId: z.string(),
  familyName: z.string(),
  citationSharePct: ProvenanceRecordSchema,
  netPositivePct: ProvenanceRecordSchema,
  netNegativePct: ProvenanceRecordSchema,
  netImpactPp: ProvenanceRecordSchema,
  jobsCreatedMillions: ProvenanceRecordSchema,
  jobsDisplacedMillions: ProvenanceRecordSchema,
  jobsNetMillions: ProvenanceRecordSchema,
});

export const MacrotrendFamilySchema = z.object({
  id: z.string(),
  name: z.string(),
  anyTrendSelectedPct: ProvenanceRecordSchema,
  jobsCreatedMillions: ProvenanceRecordSchema,
  jobsDisplacedMillions: ProvenanceRecordSchema,
  jobsNetMillions: ProvenanceRecordSchema,
  grossChurnMillions: ProvenanceRecordSchema,
});

export const TrendCombinationSchema = z.object({
  rank: z.number().int().min(1),
  familiesActive: z.array(z.string()),
  isAllOtherGroup: z.boolean(),
  employerSharePct: z.number(),
  sourcePage: z.number().int(),
});

export const MacrotrendsDatasetSchema = DatasetEnvelopeSchema.extend({
  families: z.array(MacrotrendFamilySchema).length(5),
  notAttributedToTrend: z.object({
    jobsCreatedMillions: ProvenanceRecordSchema,
    jobsDisplacedMillions: ProvenanceRecordSchema,
    jobsNetMillions: ProvenanceRecordSchema,
    grossChurnMillions: ProvenanceRecordSchema,
  }),
  trends: z.array(MacrotrendItemSchema).length(25),
  demographicByIncomeGroup: z.array(ProvenanceRecordSchema),
  trendCombinations: z.array(TrendCombinationSchema),
  macrofamilyCountDistribution: z.array(ProvenanceRecordSchema),
});

// 5. Occupations & Jobs Outlook (DS-JOBS)
export const OccupationRecordSchema = z.object({
  id: z.string(),
  name: z.string(),
  rankByNetGrowthPct: z.number().int().min(1).max(169),
  outlookGroup: z.enum(['growing', 'declining', 'stable']),
  inTop15FastestGrowing: z.boolean(),
  inTop15FastestDeclining: z.boolean(),
  jobCreationPct: ProvenanceRecordSchema,
  jobDisplacementPct: ProvenanceRecordSchema,
  netGrowthPct: ProvenanceRecordSchema,
  absCreationMillions: ProvenanceRecordSchema.nullable(),
  absDisplacementMillions: ProvenanceRecordSchema.nullable(),
  absNetMillions: ProvenanceRecordSchema.nullable(),
  transitionTier: z.enum(['clear_pathways', 'stretch_pathways', 'limited_pathways']).nullable(),
  aiDeploymentDepthScore: ProvenanceRecordSchema.nullable(),
  jobFamily: z.string().nullable(),
});

export const JobsDatasetSchema = DatasetEnvelopeSchema.extend({
  totalOccupationsCount: z.literal(158),
  top15AbsoluteSummary: z.object({
    top15LargestGrowingSumMillions: z.number(),
    top15LargestDecliningSumMillions: z.number(),
    sourcePage: z.number().int(),
  }),
  occupations: z.array(OccupationRecordSchema).length(158),
});

// 6. Skills & Heatmaps (DS-SKILLS)
export const SkillItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.enum([
    'Technology skills',
    'Human-centric skills',
    'Business and management skills',
    'Energy and resource transition skills',
    'Maker skills',
  ]),
  coreShare2027Pct: ProvenanceRecordSchema,
  increasingUsePct: ProvenanceRecordSchema,
  stableUsePct: ProvenanceRecordSchema,
  decreasingUsePct: ProvenanceRecordSchema,
  netIncrease2027to2032Pp: ProvenanceRecordSchema,
  hardToHire2027Pct: ProvenanceRecordSchema,
  hardToHireAmongCorePct: ProvenanceRecordSchema,
  quadrant2032: z.enum(['Core skills 2032', 'Emerging Skills', 'Steady skills', 'Out of focus skills']),
  excludedFromOnetPathways: z.boolean(),
});

export const HeatmapCellSchema = z.object({
  skillId: z.string(),
  skillName: z.string(),
  industryIndex: z.number().int().min(1).max(28),
  industryName: z.string(),
  value: z.number().nullable(),
  unit: z.string(),
  precision: PrecisionClassSchema,
  estimatedUncertainty: z.string(),
  corroboratedByProse: z.boolean(),
});

export const HeatmapMatrixSchema = z.object({
  figureId: z.string(),
  title: z.string(),
  sourcePage: z.number().int(),
  scaleMin: z.number(),
  scaleMax: z.number(),
  unit: z.string(),
  rows: z.number().int(),
  cols: z.number().int(),
  precision: PrecisionClassSchema,
  estimatedUncertainty: z.string(),
  calibrationErrorBounds: z.string(),
  cells: z.array(HeatmapCellSchema),
});

export const SkillsDatasetSchema = DatasetEnvelopeSchema.extend({
  categories: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      definition: z.string(),
      sourcePage: z.number().int(),
    }),
  ),
  skills: z.array(SkillItemSchema).length(34),
  skillCoSelectionCombinations: z.array(ProvenanceRecordSchema),
  regionalEvolutionMatrix: z.array(ProvenanceRecordSchema),
  regionalHardToHireMatrix: z.array(ProvenanceRecordSchema),
  industryArchetypes: z.array(
    z.object({
      industry: z.string(),
      archetype: z.string(),
      technology: z.number(),
      human: z.number(),
      energy: z.number(),
      business: z.number(),
      maker: z.number(),
      sourcePages: z.array(z.number().int()),
    }),
  ),
  heatmaps: z.object({
    fig3_4_coreImportanceByIndustry: HeatmapMatrixSchema,
    fig3_8_skillEvolutionByIndustry: HeatmapMatrixSchema,
    fig3_12_hardToHireByIndustry: HeatmapMatrixSchema,
  }),
});

// 7. Training & ROI (DS-TRAINING)
export const TrainingDatasetSchema = DatasetEnvelopeSchema.extend({
  historicalSkillDisruption: z.array(ProvenanceRecordSchema),
  regressionPredictions: z.array(ProvenanceRecordSchema),
  trainingCompletionByIndustry: z.array(ProvenanceRecordSchema),
  globalUpskilling100Workers: z.array(ProvenanceRecordSchema),
  upskillingByIndustry: z.array(
    z.object({
      industry: z.string(),
      doNotRequireTrainingPct: z.number(),
      upskilledInPostPct: z.number(),
      reskilledAndRedeployedPct: z.number(),
      unlikelyToBeUpskilledPct: z.number(),
      sumPct: z.number(),
      sourcePage: z.number().int(),
    }),
  ),
  roiTimeframesGlobal: z.array(ProvenanceRecordSchema),
  roiVsTrainingByIndustry: z.array(
    z.object({
      industry: z.string(),
      shareBeingTrainedPct: ProvenanceRecordSchema,
      shareRoiOver1YearPct: ProvenanceRecordSchema,
    }),
  ),
});

// 8. Career Transitions (DS-TRANSITIONS)
export const TransitionsDatasetSchema = DatasetEnvelopeSchema.extend({
  methodologyRules: z.object({
    closenessTiers: z.array(z.object({ tier: z.string(), rankRule: z.string(), implication: z.string(), sourcePage: z.number().int() })),
    decliningRoleTypes: z.array(z.object({ type: z.string(), definition: z.string(), implication: z.string(), sourcePage: z.number().int() })),
    futureChangeFramework: z.array(z.object({ expectedChange: z.string(), skillGapImpact: z.string(), implication: z.string(), sourcePage: z.number().int() })),
    fastGrowingMedianThresholdPct: z.number(),
    onetExcludedSkills: z.array(z.string()),
    coveredOnetSkillsCount: z.number().int(),
    coveredOnetRolesCount: z.number().int(),
  }),
  skillBundles: z.array(ProvenanceRecordSchema),
  breadthAndDepth: z.object({
    summaryMedians: z.array(ProvenanceRecordSchema),
    labeledRoles: z.array(ProvenanceRecordSchema),
    unlabeledPointsCount: z.number().int(),
  }),
  skillImportanceGaps: z.object({
    labeledSkills: z.array(ProvenanceRecordSchema),
    crossCuttingSkills: z.array(z.string()),
    unlabeledPointsCount: z.number().int(),
  }),
  skillExpansionGrowingVsDeclining: z.object({
    labeledSkills: z.array(ProvenanceRecordSchema),
    expectedToGrowInBoth: z.array(z.string()),
    unlabeledPointsCount: z.number().int(),
  }),
  originVsDestinationGrowth: z.object({
    labeledRoles: z.array(ProvenanceRecordSchema),
    unlabeledPointsCount: z.number().int(),
  }),
  destinationGrowthByCloseness: z.array(ProvenanceRecordSchema),
  decliningRolesPathways: z.array(
    z.object({
      role: z.string(),
      tier: z.enum(['Clear pathways', 'Stretch pathways', 'Limited pathways']),
      veryCloseDeclining: z.number().int(),
      veryCloseGrowingBelow: z.number().int(),
      veryCloseGrowingAbove: z.number().int(),
      closeDeclining: z.number().int(),
      closeGrowingBelow: z.number().int(),
      closeGrowingAbove: z.number().int(),
      distantDeclining: z.number().int(),
      distantGrowingBelow: z.number().int(),
      distantGrowingAbove: z.number().int(),
      viable2027: z.number().int().nullable(),
      viable2032: z.number().int().nullable(),
      sourcePages: z.array(z.number().int()),
    }),
  ),
  futurePathwayOutcomes: z.array(ProvenanceRecordSchema),
  pathwaySkillGapDrivers: z.array(
    z.object({
      skill: z.string(),
      category: z.string(),
      decliningToGrowingNarrows: z.number().int(),
      decliningToGrowingWidens: z.number().int(),
      growingToGrowingNarrows: z.number().int(),
      growingToGrowingWidens: z.number().int(),
      sourcePage: z.number().int(),
    }),
  ),
});

// 9. Workforce Strategies (DS-STRATEGIES)
export const WorkforceStrategiesDatasetSchema = DatasetEnvelopeSchema.extend({
  workforceSizeByIndustry: z.array(
    z.object({
      entity: z.string(),
      decreaseSignificantlyPct: z.number(),
      decreaseModeratelyPct: z.number(),
      remainBroadlyStablePct: z.number(),
      increaseModeratelyPct: z.number(),
      increaseSignificantlyPct: z.number(),
      sumPct: z.number(),
      sourcePage: z.number().int(),
    }),
  ),
  humanCapitalConstraints: z.array(ProvenanceRecordSchema),
  workforceStrategies: z.array(ProvenanceRecordSchema),
  talentLocationFactors: z.array(ProvenanceRecordSchema),
  talentLocationByTrend: z.array(ProvenanceRecordSchema),
  talentManagementPractices: z.array(ProvenanceRecordSchema),
  strategicTalentPools: z.array(ProvenanceRecordSchema),
  skillAssessmentApproaches: z.array(ProvenanceRecordSchema),
  publicPolicies: z.array(ProvenanceRecordSchema),
});

// 10. AI Transformation (DS-AI)
export const AiTransformationDatasetSchema = DatasetEnvelopeSchema.extend({
  expectedProductivityByRoleOutlook: z.array(ProvenanceRecordSchema),
  emergingTaskCategories: z.array(
    z.object({
      group: z.string(),
      groupSharePct: z.number(),
      task: z.string(),
      description: z.string(),
      exampleResponse: z.string(),
      taskSharePct: z.number(),
      sourcePage: z.number().int(),
    }),
  ),
  deploymentModelsTaxonomy: z.array(
    z.object({
      code: z.number().int(),
      model: z.string(),
      description: z.string(),
      sourcePage: z.number().int(),
    }),
  ),
  deploymentDepthByRoleOutlook: z.array(ProvenanceRecordSchema),
  deploymentDepthByRoleSample: z.object({
    labeledRoles: z.array(ProvenanceRecordSchema),
    jobFamilies: z.array(z.string()),
    unlabeledPointsCount: z.number().int(),
  }),
  productivityStrategies: z.array(ProvenanceRecordSchema),
  aiRisksGlobal: z.array(ProvenanceRecordSchema),
  aiRisksByIndustrySample: z.object({
    labeledPoints: z.array(ProvenanceRecordSchema),
    unlabeledPointsNote: z.string(),
  }),
});

// 11. External Partner Research (DS-PARTNERS)
export const ExternalResearchDatasetSchema = DatasetEnvelopeSchema.extend({
  partners: z.array(
    z.object({
      partnerId: z.string(),
      partnerName: z.string(),
      boxIds: z.array(z.string()),
      figureIds: z.array(z.string()),
      pages: z.array(z.number().int()),
      samplePopulation: z.string(),
      geographyScope: z.string(),
      timePeriod: z.string(),
      methodologicalCaveat: z.string(),
      metrics: z.array(ProvenanceRecordSchema),
    }),
  ),
});

// 12. Methodology & Glossary & Educational Concepts
export const GlossaryDatasetSchema = DatasetEnvelopeSchema.extend({
  terms: z.array(
    z.object({
      id: z.string(),
      term: z.string(),
      category: z.string(),
      level1Eli5: z.string(),
      level2Simplified: z.string(),
      level3Detailed: z.string(),
      sourcePages: z.array(z.number().int()),
      relatedTermIds: z.array(z.string()),
    }),
  ),
});

export const EducationalConceptsDatasetSchema = DatasetEnvelopeSchema.extend({
  concepts: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      coreQuestion: z.string(),
      level1Eli5: z.string(),
      level2Simplified: z.string(),
      level3Detailed: z.string(),
      commonMisconception: z.string(),
      everydayExample: z.string(),
      methodologicalWarning: z.string(),
      supportingRecordIds: z.array(z.string()),
      sourcePages: z.array(z.number().int()),
      storyPotential: z.string(),
    }),
  ),
});

export const MethodologyDatasetSchema = DatasetEnvelopeSchema.extend({
  surveyDesign: z.object({
    overview: z.string(),
    fiveSurveyParts: z.array(z.object({ name: z.string(), focus: z.string(), sourcePage: z.number().int() })),
    sampleCriteria: z.array(z.string()),
    classificationFrameworks: z.array(z.object({ name: z.string(), description: z.string(), sourcePages: z.array(z.number().int()) })),
    derivations: z.array(z.object({ topic: z.string(), formulaSummary: z.string(), limitations: z.string(), sourcePages: z.array(z.number().int()) })),
    part2UserGuideMetrics: z.array(z.object({ section: z.string(), metric: z.string(), surveyQuestionOrFormula: z.string(), sourcePages: z.array(z.number().int()) })),
  }),
});

export const VerificationLedgerItemSchema = z.object({
  id: z.string(),
  dateIdentified: z.string(),
  category: z.enum(['licensing_and_provenance', 'source_authenticity', 'extraction_accuracy', 'methodological_limitation']),
  sourceLocation: z.string(),
  affectedDatasets: z.array(z.string()),
  description: z.string(),
  severity: z.enum(['critical', 'high', 'medium', 'low']),
  verificationEvidence: z.string(),
  resolutionAttempts: z.string(),
  status: z.string(),
  proposedResolution: z.string(),
  applicationImpact: z.string(),
});

export const MissingReasonEnum = MissingReasonSchema;
