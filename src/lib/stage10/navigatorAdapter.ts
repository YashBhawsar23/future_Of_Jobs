import type { Part1DatasetMap } from '@/lib/data/client';
import {
  resolveAllDecliningPathways,
  type ResolvedDecliningPathway,
} from '@/lib/data/stage8bTransitionsAdapter';
import { ENTITY_ALIAS_RULES } from '@/lib/search/searchVocabulary';

export type NavigatorEntryMode =
  | 'current_occupation'
  | 'different_occupation'
  | 'skills'
  | 'transitions'
  | 'context'
  | 'unsure';

export type AvailabilityStatus =
  | 'available_published'
  | 'available_estimate'
  | 'not_covered'
  | 'not_published';

export interface EvidenceAvailabilityItem {
  key: 'net_pct' | 'abs_millions' | 'ai_depth' | 'transition_tier';
  label: string;
  source: string;
  status: AvailabilityStatus;
  badgeText: string;
  explanation: string;
}

export interface OccupationMatchResult {
  occupation: Part1DatasetMap['occupations']['occupations'][number];
  matchType: 'exact' | 'alias' | 'related';
  note?: string;
}

export interface NavigatorSavedState {
  selectedMode: NavigatorEntryMode | null;
  occupationId: string | null;
  economySlug: string | null;
  skillInterestIds: string[];
}

export const NAVIGATOR_STORAGE_KEY = 'fw2032_navigator_state';

/**
 * Neutral, cross-sector quick-start examples spanning diverse industries,
 * educational pathways, and physical/care/office/tech roles.
 */
export const DIVERSE_QUICK_START_ROLES: { id: string; label: string; sector: string }[] = [
  { id: 'agricultural-workers', label: 'Agricultural workers', sector: 'Farming' },
  { id: 'nurses', label: 'Nurses', sector: 'Healthcare' },
  { id: 'construction-trades-workers', label: 'Construction trades workers', sector: 'Trades' },
  { id: 'cashiers', label: 'Cashiers', sector: 'Retail' },
  { id: 'heavy-truck-and-bus-drivers', label: 'Heavy truck & bus drivers', sector: 'Transport' },
  { id: 'primary-school-and-early-childhood-teachers', label: 'Primary school teachers', sector: 'Education' },
  { id: 'assembly-and-factory-workers', label: 'Assembly & factory workers', sector: 'Manufacturing' },
  { id: 'administrative-assistants', label: 'Administrative assistants', sector: 'Admin' },
  { id: 'software-and-applications-developers', label: 'Software developers', sector: 'Technology' },
];

export type OccupationSortMode =
  | 'alphabetical'
  | 'growth_pct_desc'
  | 'decline_pct_desc'
  | 'net_millions_desc'
  | 'net_millions_asc';

export const OCCUPATION_SORT_OPTIONS: { value: OccupationSortMode; label: string; easyLabel: string }[] = [
  { value: 'alphabetical', label: 'Alphabetical (A–Z)', easyLabel: 'Alphabetical (A–Z)' },
  { value: 'growth_pct_desc', label: 'Largest projected % growth', easyLabel: 'Fastest growing (%)' },
  { value: 'decline_pct_desc', label: 'Largest projected % decline', easyLabel: 'Fastest shrinking (%)' },
  { value: 'net_millions_desc', label: 'Largest net additions (M, Fig 2.3)', easyLabel: 'Most jobs added (millions)' },
  { value: 'net_millions_asc', label: 'Largest net losses (M, Fig 2.3)', easyLabel: 'Most jobs lost (millions)' },
];

type CanonicalOccupation = Part1DatasetMap['occupations']['occupations'][number];

function numericOrNull(v: number | string | null | undefined): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

/**
 * Deterministic sorting across canonical occupations.
 * Missing values (e.g. outside Figure 2.3 Top-15 millions) always sort AFTER
 * known numeric values and are never coerced to zero.
 */
export function sortOccupations<T extends CanonicalOccupation>(
  items: readonly T[],
  sortMode: OccupationSortMode = 'alphabetical',
): T[] {
  return [...items].sort((a, b) => {
    if (sortMode === 'alphabetical') {
      return a.name.localeCompare(b.name);
    }
    if (sortMode === 'growth_pct_desc' || sortMode === 'decline_pct_desc') {
      const av = numericOrNull(a.netGrowthPct?.value);
      const bv = numericOrNull(b.netGrowthPct?.value);
      if (av === null && bv === null) return a.name.localeCompare(b.name);
      if (av === null) return 1;
      if (bv === null) return -1;
      const diff = sortMode === 'growth_pct_desc' ? bv - av : av - bv;
      return diff !== 0 ? diff : a.name.localeCompare(b.name);
    }
    const av = numericOrNull(a.absNetMillions?.value);
    const bv = numericOrNull(b.absNetMillions?.value);
    if (av === null && bv === null) return a.name.localeCompare(b.name);
    if (av === null) return 1;
    if (bv === null) return -1;
    const diff = sortMode === 'net_millions_desc' ? bv - av : av - bv;
    return diff !== 0 ? diff : a.name.localeCompare(b.name);
  });
}

const VALID_NAVIGATOR_MODES: ReadonlySet<NavigatorEntryMode> = new Set([
  'current_occupation',
  'different_occupation',
  'skills',
  'transitions',
  'context',
  'unsure',
]);

export function readNavigatorLocalState(): NavigatorSavedState | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(NAVIGATOR_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<NavigatorSavedState>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const mode =
      typeof parsed.selectedMode === 'string' &&
      VALID_NAVIGATOR_MODES.has(parsed.selectedMode as NavigatorEntryMode)
        ? (parsed.selectedMode as NavigatorEntryMode)
        : null;
    return {
      selectedMode: mode,
      occupationId:
        typeof parsed.occupationId === 'string' && parsed.occupationId.trim().length > 0
          ? parsed.occupationId.trim()
          : null,
      economySlug:
        typeof parsed.economySlug === 'string' && parsed.economySlug.trim().length > 0
          ? parsed.economySlug.trim()
          : null,
      skillInterestIds: Array.isArray(parsed.skillInterestIds)
        ? parsed.skillInterestIds
            .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
            .slice(0, 8)
        : [],
    };
  } catch {
    return null;
  }
}

export function writeNavigatorLocalState(state: NavigatorSavedState): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(NAVIGATOR_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearNavigatorLocalState(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(NAVIGATOR_STORAGE_KEY);
  } catch {
    // Ignore storage failures cleanly (private browsing / restricted storage)
  }
}

/**
 * Evaluates dataset coverage honestly for one canonical occupation (158 total).
 * Never treats absence as zero growth, zero AI exposure, or zero options.
 */
export function buildOccupationEvidenceAvailability(
  occ: CanonicalOccupation,
  level: 'eli5' | 'simplified' | 'detailed' = 'simplified',
): EvidenceAvailabilityItem[] {
  const hasNetPct = typeof occ.netGrowthPct?.value === 'number';
  const netPctIsEst = occ.netGrowthPct?.precision === 'geometry_estimated';
  const hasAbs = typeof occ.absNetMillions?.value === 'number';
  const absIsEst = occ.absNetMillions?.precision === 'geometry_estimated';
  const hasAi = typeof occ.aiDeploymentDepthScore?.value === 'number';
  const hasTrans = Boolean(occ.transitionTier);
  const isDetailed = level === 'detailed';

  return [
    {
      key: 'net_pct',
      label: isDetailed ? 'Projected % employment change' : 'Projected job change (%)',
      source: 'Figure 2.2 (pp. 22–24)',
      status: hasNetPct ? (netPctIsEst ? 'available_estimate' : 'available_published') : 'not_published',
      badgeText: hasNetPct ? (netPctIsEst ? 'Estimate (~)' : 'Cross-checked') : 'Not published',
      explanation: hasNetPct
        ? isDetailed
          ? 'Covers all 158 canonical WEF occupations (19 corroborated whole-integer labels; 139 vector-geometry estimates, VL-005).'
          : 'Published for all 158 jobs in the report; some exact decimals are estimated from chart bars.'
        : 'Net percentage outlook is unavailable in the source dataset.',
    },
    {
      key: 'abs_millions',
      label: isDetailed ? 'Net employment volume (millions)' : 'Net jobs added or lost (millions)',
      source: 'Figure 2.3 (p. 26)',
      status: hasAbs ? (absIsEst ? 'available_estimate' : 'available_published') : 'not_published',
      badgeText: hasAbs ? (absIsEst ? 'Estimate (~)' : 'Published') : 'Not in Top 15',
      explanation: hasAbs
        ? 'Among the 30 Top-15 growing or declining jobs shown with volume bars (all 30 estimated from chart bars).'
        : 'Outside the report’s Top-15 job volume charts. This does NOT mean zero jobs added or lost.',
    },
    {
      key: 'ai_depth',
      label: isDetailed ? 'AI deployment depth (0–5 index)' : 'How deeply employers expect to use AI',
      source: 'Figure 5.12 (p. 97)',
      status: hasAi ? 'available_estimate' : 'not_covered',
      badgeText: hasAi ? 'Estimate (~)' : 'Not labelled',
      explanation: hasAi
        ? isDetailed
          ? 'One of 33 explicitly labelled roles on Figure 5.12 (p. 97, geometry estimate). Index ≠ job-loss probability.'
          : 'One of 33 named jobs on the report’s AI chart. Measures expected AI use—not job-loss risk.'
        : isDetailed
          ? 'Not individually labelled on Figure 5.12 (p. 97; 45 dots are anonymous, VL-004). This does NOT mean zero AI exposure.'
          : 'Not named individually on the report’s AI chart (45 dots are unnamed). This does NOT mean zero AI change.',
    },
    {
      key: 'transition_tier',
      label: isDetailed
        ? 'Modeled career transition pathways'
        : 'Potential career transitions in model',
      source: 'Figure 4.7 (pp. 72, 77)',
      status: hasTrans ? 'available_published' : 'not_covered',
      badgeText: hasTrans ? 'Published' : 'Not modeled',
      explanation: hasTrans
        ? isDetailed
          ? 'One of 27 declining origin occupations mapped via US O*NET skill overlap (5 emerging skills excluded, VL-008).'
          : 'One of 27 shrinking jobs included in the report’s skill-overlap transition model.'
        : occ.outlookGroup === 'declining'
          ? 'Not in the 27-job transition model. This does NOT mean zero real-world career options.'
          : 'The transition model only studies 27 shrinking starting jobs, not growing or stable ones.',
    },
  ];
}

/**
 * Searches the 158 canonical WEF occupations reusing verified everyday aliases
 * from `ENTITY_ALIAS_RULES`.
 * - Empty query: sorts strictly by `sortMode` (default `'alphabetical'`).
 * - Non-empty query: preserves search relevance (`exact` > `alias` > `related`).
 */
export function resolveOccupationSearchMatches(
  query: string,
  occupations: readonly CanonicalOccupation[],
  familyFilter: string = 'All',
  limit: number = 158,
  sortMode: OccupationSortMode = 'alphabetical',
): OccupationMatchResult[] {
  const pool =
    familyFilter === 'All'
      ? occupations
      : occupations.filter((o) => o.jobFamily === familyFilter);

  const q = query.trim().toLowerCase();
  if (!q) {
    return sortOccupations(pool, sortMode)
      .slice(0, limit)
      .map((o) => ({ occupation: o, matchType: 'exact' as const }));
  }

  const results = new Map<string, OccupationMatchResult>();

  // 1. Direct canonical name matches
  for (const occ of pool) {
    const nameLower = occ.name.toLowerCase();
    if (nameLower === q || nameLower.includes(q)) {
      results.set(occ.id, { occupation: occ, matchType: 'exact' });
    }
  }

  // 2. Verified everyday aliases from global search vocabulary
  for (const rule of ENTITY_ALIAS_RULES) {
    const matchedTerm = rule.terms.some((t) => t.toLowerCase().includes(q) || q.includes(t.toLowerCase()));
    if (!matchedTerm) continue;

    for (const rawId of rule.exactIds ?? []) {
      if (!rawId.startsWith('occ-')) continue;
      const occId = rawId.slice(4);
      const occ = pool.find((o) => o.id === occId);
      if (occ && !results.has(occ.id)) {
        results.set(occ.id, {
          occupation: occ,
          matchType: 'alias',
          note: rule.relatedNote,
        });
      }
    }

    for (const rawId of rule.relatedIds ?? []) {
      if (!rawId.startsWith('occ-')) continue;
      const occId = rawId.slice(4);
      const occ = pool.find((o) => o.id === occId);
      if (occ && !results.has(occ.id)) {
        results.set(occ.id, {
          occupation: occ,
          matchType: 'related',
          note: rule.relatedNote ?? 'Closest related occupation represented in the report.',
        });
      }
    }
  }

  // 3. Family substring fallback
  for (const occ of pool) {
    if (!results.has(occ.id) && (occ.jobFamily ?? '').toLowerCase().includes(q)) {
      results.set(occ.id, {
        occupation: occ,
        matchType: 'related',
        note: `Grouped under ${occ.jobFamily}.`,
      });
    }
  }

  const rank: Record<OccupationMatchResult['matchType'], number> = {
    exact: 0,
    alias: 1,
    related: 2,
  };

  return Array.from(results.values())
    .sort((a, b) => rank[a.matchType] - rank[b.matchType] || a.occupation.name.localeCompare(b.occupation.name))
    .slice(0, limit);
}

/**
 * Resolves verified Figure 4.7 pathway record for an occupation if present.
 */
export function resolveNavigatorTransitionRecord(
  occId: string,
  jobs: Part1DatasetMap['occupations'],
  transitions: Part1DatasetMap['job-transitions'],
): ResolvedDecliningPathway | null {
  const all = resolveAllDecliningPathways(transitions, jobs);
  return all.find((p) => p.canonicalId === occId) ?? null;
}

/**
 * Non-prescriptive global skills filter summary. Selected skills are treated
 * strictly as exploration interests—never proficiency scores or match percentages.
 */
export function buildSkillExplorationSummary(
  selectedSkillIds: readonly string[],
  skills: Part1DatasetMap['skills'],
) {
  const selected = selectedSkillIds
    .map((id) => skills.skills.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const topCoreGlobal = [...skills.skills]
    .sort((a, b) => Number(b.coreShare2027Pct?.value ?? 0) - Number(a.coreShare2027Pct?.value ?? 0))
    .slice(0, 5);

  const topRisingGlobal = [...skills.skills]
    .sort((a, b) => Number(b.increasingUsePct?.value ?? 0) - Number(a.increasingUsePct?.value ?? 0))
    .slice(0, 5);

  return { selected, topCoreGlobal, topRisingGlobal };
}
