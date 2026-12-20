import type { Part1DatasetKey } from '@/lib/data/client';
import type { ExplanationLevel } from '@/types';

export type StoryCategory =
  | 'The changing world of work'
  | 'Jobs and occupations'
  | 'Skills and learning'
  | 'Technology and AI'
  | 'Industries and economies'
  | 'Workers and employers'
  | 'Preparing for change';

export type StoryVisualKind =
  | 'employment_waterfall'
  | 'macro_families_bars'
  | 'ai_task_balance'
  | 'declining_jobs_dual'
  | 'growing_jobs_dual'
  | 'training_100_step'
  | 'skills_bar_switch'
  | 'frontline_vs_tech_sectors'
  | 'transitions_tiers_shift'
  | 'global_regions_contrast'
  | 'adp_worker_vs_employer';

export type StoryPreviewMotif =
  | 'horizon'
  | 'network'
  | 'growth'
  | 'decline'
  | 'grid100'
  | 'globe';

export type StoryDatasetKey = Part1DatasetKey | 'geoExplorerIndex' | 'sectorExplorerIndex';

export interface StoryLevelText {
  eli5: string;
  simplified: string;
  detailed: string;
}

export interface StoryBeat {
  id: string;
  stepIndex: number;
  kicker: string;
  heading: string;
  body: StoryLevelText;
  highlightNote: string;
}

export interface StoryMisconception {
  claim: string;
  realityShort: string;
  explanation: StoryLevelText;
}

export interface StoryIllustrativeScenario {
  label: string;
  sectorContext: string;
  description: StoryLevelText;
  limitationNote: string;
}

export interface StoryExplorerLink {
  label: string;
  to: string;
  description: string;
}

export interface StoryCatalogEntry {
  storyId: string;
  slug: string;
  title: string;
  question: string;
  shortDescription: string;
  categories: StoryCategory[];
  order: number;
  estimatedMinutes: number;
  featured?: boolean;
  previewMotif: StoryPreviewMotif;
  visualKind: StoryVisualKind;
  requiredDatasets: StoryDatasetKey[];
  targetCta: string;
  targetCtaLabel: string;
  caveats: string[];
  relatedStoryIds: string[];
  keywords: string[];
}

export interface StoryContentDefinition {
  storyId: string;
  openingHook: StoryLevelText;
  whyItMatters: StoryLevelText;
  sourceContextLabel: string;
  beats: StoryBeat[];
  misconception: StoryMisconception;
  scenario: StoryIllustrativeScenario;
  supportedTakeaways: string[];
  prohibitedConclusions: string[];
  limitationsNote: StoryLevelText;
  relatedExplorers: StoryExplorerLink[];
}

export function pickLevelText(text: StoryLevelText, level: ExplanationLevel): string {
  if (level === 'eli5') return text.eli5;
  if (level === 'detailed') return text.detailed;
  return text.simplified;
}
