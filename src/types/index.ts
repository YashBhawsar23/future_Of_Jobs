export type {
  ExtractionMethod,
  MissingReason,
  PrecisionClass,
  ProvenanceRecord,
  VerificationStatus,
} from '@schemas/provenance';
export type { ProfileRecord, ProfileType } from '@schemas/part2';

export type ExplanationLevel = 'eli5' | 'simplified' | 'detailed';
export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export interface RouteDefinition {
  routeId: string;
  path: string;
  titleTemplate: string;
  mode: string;
  purpose: string;
  audience: string[];
  requiredDataFiles: string[];
  dynamicProfilePattern?: string;
  queryParams: string[];
  sourceCoverage: string;
  plannedStage: string;
}

export interface LegacyRedirect {
  from: string;
  to: string;
}

export interface BookmarkItem {
  id: string;
  route: string;
  title: string;
  category: 'trend' | 'profile' | 'occupation' | 'skill' | 'story' | 'chart' | 'report';
  savedAt: string;
}
