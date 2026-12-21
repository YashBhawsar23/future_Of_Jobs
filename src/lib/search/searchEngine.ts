import Fuse from 'fuse.js';
import { isExactIdentifierQuery, matchesResearchIdentifier } from './researchIdentifiers';
import { EDUCATIONAL_INTENT_ENTRIES, getEntityAliasExtensions } from './searchVocabulary';

export type SearchCategory =
  | 'Question Guide'
  | 'Explorer'
  | 'Story'
  | 'Occupation'
  | 'Skill'
  | 'Economy'
  | 'Region'
  | 'Industry'
  | 'Cluster'
  | 'Macrotrend'
  | 'Glossary'
  | 'Report'
  | 'Source';

export interface SearchIndexItem {
  id: string;
  title: string;
  subtitle: string;
  aliases?: string[];
  relatedKeywords?: string[];
  relatedNote?: string;
  cautionNote?: string;
  category: SearchCategory;
  href: string;
  upcoming?: boolean;
}

export interface RankedSearchResult {
  item: SearchIndexItem;
  tier:
    | 'exact_title'
    | 'exact_alias'
    | 'token_match'
    | 'question_intent'
    | 'prefix_match'
    | 'fuzzy_match'
    | 'related_concept';
  matchReason: string;
  score: number;
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'can',
  'do',
  'for',
  'how',
  'i',
  'in',
  'is',
  'me',
  'my',
  'of',
  'on',
  'or',
  'the',
  'to',
  'what',
  'which',
  'will',
  'with',
]);

export function normalizeQuery(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeQuery(input: string, stripStopWords = false): string[] {
  const norm = normalizeQuery(input);
  if (!norm) return [];
  const rawTokens = norm.split(/[\s-]+/).filter((t) => t.length >= 2);
  if (!stripStopWords) return rawTokens;
  const meaningful = rawTokens.filter((t) => !STOP_WORDS.has(t));
  return meaningful.length > 0 ? meaningful : rawTokens;
}

function tokenMatchLoosely(qTok: string, targetTok: string): boolean {
  if (targetTok === qTok || targetTok.startsWith(qTok)) return true;
  // Simple plural/singular stem tolerance (worker/workers, nurse/nurses, farmer/farmers)
  if (qTok.length >= 4 && (targetTok === `${qTok}s` || `${targetTok}s` === qTok)) return true;
  return false;
}

/**
 * Bounded Damerau/Levenshtein distance for controlled typo checks (`<= maxDist`).
 * Prevents nonsense matches like "farmer" -> "performers".
 */
function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 99;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0]!;
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const tmp = dp[j]!;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j]! + 1, dp[j - 1]! + 1, prev + cost);
      prev = tmp;
    }
  }
  return dp[n]!;
}

function hasControlledWordSimilarity(queryNorm: string, titleAndAliasesNorm: string): boolean {
  const qTokens = tokenizeQuery(queryNorm, true);
  if (qTokens.length === 0) return false;
  const targetTokens = titleAndAliasesNorm.split(/[\s\-/,()]+/).filter((t) => t.length >= 3);
  return qTokens.every((qt) => {
    if (qt.length <= 2) return targetTokens.some((tt) => tt.startsWith(qt));
    const maxDist = qt.length >= 7 ? 2 : 1;
    return targetTokens.some(
      (tt) => tt.includes(qt) || (tt[0] === qt[0] && editDistance(qt, tt) <= maxDist),
    );
  });
}

export function enrichSearchEntries(items: SearchIndexItem[]): SearchIndexItem[] {
  const enriched = items.map((item) => {
    const ext = getEntityAliasExtensions(item.id);
    const mergedAliases = Array.from(
      new Set([...(item.aliases ?? []), ...ext.exactAliases].filter(Boolean)),
    );
    const mergedRelated = Array.from(
      new Set([...(item.relatedKeywords ?? []), ...ext.relatedTerms].filter(Boolean)),
    );
    return {
      ...item,
      aliases: mergedAliases.length > 0 ? mergedAliases : undefined,
      relatedKeywords: mergedRelated.length > 0 ? mergedRelated : undefined,
      relatedNote: item.relatedNote ?? ext.relatedNote,
    };
  });

  const intentItems: SearchIndexItem[] = EDUCATIONAL_INTENT_ENTRIES.map((intent) => ({
    id: intent.id,
    title: intent.title,
    subtitle: intent.subtitle,
    aliases: [...intent.questionPatterns, ...intent.keywords],
    relatedNote: intent.cautionNote,
    cautionNote: intent.cautionNote,
    category: 'Question Guide',
    href: intent.href,
  }));

  return [...intentItems, ...enriched];
}

export function createSearchFuse(entries: SearchIndexItem[]): Fuse<SearchIndexItem> {
  return new Fuse(entries, {
    keys: [
      { name: 'title', weight: 2.5 },
      { name: 'aliases', weight: 2 },
      { name: 'subtitle', weight: 0.9 },
      { name: 'category', weight: 0.4 },
    ],
    threshold: 0.28,
    distance: 60,
    ignoreLocation: true,
    includeScore: true,
    minMatchCharLength: 3,
  });
}

export function rankSearchResults(
  rawQuery: string,
  entries: SearchIndexItem[],
  fuse: Fuse<SearchIndexItem>,
  limit = 10,
): RankedSearchResult[] {
  const qNorm = normalizeQuery(rawQuery);
  if (!qNorm) return [];

  // 0. Exact research-identifier short-circuit (e.g. "Figure 5.12", "Table 4.1", "VL-001").
  // Prevents tokenizer drops of single-digit chapters ("5" in "5.12") and blocks fuzzy neighbours
  // like Figure 3.12 appearing for "Figure 5.12". Unknown IDs (e.g. "Figure 99.99") return [].
  const exactId = isExactIdentifierQuery(rawQuery);
  if (exactId) {
    const idMatches: RankedSearchResult[] = [];
    for (const item of entries) {
      if (item.category !== 'Report' && item.category !== 'Source') continue;
      const strippedId = item.id.replace(/^(report-art-|ledger-)/, '');
      const candidates = [strippedId, ...(item.aliases ?? [])];
      if (matchesResearchIdentifier(exactId, candidates)) {
        idMatches.push({
          item,
          tier: 'exact_title',
          matchReason: 'Exact report reference',
          score: 100,
        });
      }
    }
    return idMatches
      .sort((a, b) => a.item.title.localeCompare(b.item.title))
      .slice(0, limit);
  }

  const qTokens = tokenizeQuery(rawQuery, true);
  const scored = new Map<string, RankedSearchResult>();

  const register = (candidate: RankedSearchResult) => {
    const existing = scored.get(candidate.item.id);
    if (!existing || candidate.score > existing.score) {
      scored.set(candidate.item.id, candidate);
    }
  };

  for (const item of entries) {
    const titleNorm = normalizeQuery(item.title);
    const aliasesNorm = (item.aliases ?? []).map((a) => normalizeQuery(a)).filter(Boolean);
    const titleTokens = titleNorm.split(/[\s\-/,()]+/).filter(Boolean);

    // 1. Exact canonical title match
    if (titleNorm === qNorm) {
      register({
        item,
        tier: 'exact_title',
        matchReason: 'Exact canonical match',
        score: item.upcoming ? 96 : 100,
      });
      continue;
    }

    // 2. Exact verified alias match (e.g. "Farmer" -> Agricultural workers, "US" -> United States of America)
    const exactAliasHit = aliasesNorm.find((a) => a === qNorm);
    if (exactAliasHit && item.category !== 'Question Guide') {
      register({
        item,
        tier: 'exact_alias',
        matchReason: item.relatedNote ?? `Matched everyday term "${rawQuery.trim()}"`,
        score: 92,
      });
      continue;
    }

    // 3. Strong question intent match
    if (item.category === 'Question Guide') {
      const intentEntry = EDUCATIONAL_INTENT_ENTRIES.find((e) => e.id === item.id);
      if (intentEntry) {
        const directPhrase = intentEntry.questionPatterns.some(
          (p) => qNorm.includes(p) || p.includes(qNorm),
        );
        const keywordHits = qTokens.filter((t) =>
          intentEntry.keywords.some((k) => tokenMatchLoosely(t, k)),
        ).length;
        const coverage = qTokens.length > 0 ? keywordHits / qTokens.length : 0;
        if (directPhrase || (qTokens.length >= 2 && keywordHits >= 2 && coverage >= 0.5)) {
          register({
            item,
            tier: 'question_intent',
            matchReason: intentEntry.cautionNote ?? 'Matches question guide',
            score: directPhrase ? 94 : Math.round(78 + coverage * 12),
          });
          continue;
        }
      }
    }

    // 4. Multi-word token / phrase match across title + exact aliases ("Software Developer" -> "Software and applications developers")
    const combinedTokens = Array.from(
      new Set([
        ...titleTokens,
        ...aliasesNorm.flatMap((a) => a.split(/[\s\-/,()]+/).filter(Boolean)),
      ]),
    );

    if (
      qTokens.length > 0 &&
      qTokens.every((qt) => combinedTokens.some((ct) => tokenMatchLoosely(qt, ct)))
    ) {
      const inTitleAll = qTokens.every((qt) =>
        titleTokens.some((tt) => tokenMatchLoosely(qt, tt)),
      );
      register({
        item,
        tier: 'token_match',
        matchReason: inTitleAll
          ? 'Matches title words'
          : `Matched everyday alias for "${item.title}"`,
        score: (inTitleAll ? 86 : 82) - (item.upcoming ? 6 : 0),
      });
      continue;
    }

    // 5. Prefix match on title or canonical alias
    if (titleNorm.startsWith(qNorm) || aliasesNorm.some((a) => a.startsWith(qNorm))) {
      register({
        item,
        tier: 'prefix_match',
        matchReason: 'Starts with query',
        score: item.upcoming ? 72 : 76,
      });
      continue;
    }

    // 6. Substring inside canonical title
    if (qNorm.length >= 3 && titleNorm.includes(qNorm)) {
      register({
        item,
        tier: 'prefix_match',
        matchReason: 'Matches part of title',
        score: item.upcoming ? 68 : 74,
      });
      continue;
    }

    // 7. Broader related sectors / skills / fallback concepts
    if (item.relatedKeywords && item.relatedKeywords.length > 0) {
      const relHit = item.relatedKeywords.some((rk) => {
        const rkNorm = normalizeQuery(rk);
        return (
          rkNorm === qNorm ||
          (qTokens.length > 0 &&
            qTokens.every((qt) =>
              rkNorm.split(/\s+/).some((rt) => tokenMatchLoosely(qt, rt)),
            ))
        );
      });
      if (relHit) {
        register({
          item,
          tier: 'related_concept',
          matchReason: item.relatedNote ?? 'Broader related sector or skill',
          score: 52,
        });
      }
    }
  }

  // 8. Controlled fuzzy & typo matching (typos like "nursng" or "agricultr")
  const fuseHits = fuse.search(qNorm);
  for (const hit of fuseHits) {
    if (hit.item.category === 'Question Guide') continue;
    if ((hit.score ?? 1) > 0.25) continue;
    const candidateText = normalizeQuery(
      `${hit.item.title} ${(hit.item.aliases ?? []).join(' ')}`,
    );
    if (!hasControlledWordSimilarity(qNorm, candidateText)) continue;
    register({
      item: hit.item,
      tier: 'fuzzy_match',
      matchReason: 'Close spelling match',
      score: Math.round(62 - (hit.score ?? 0) * 20) - (hit.item.upcoming ? 6 : 0),
    });
  }

  // Deterministic bounded typo fallback when short single-character omissions miss Fuse n-grams
  if (scored.size < 3 && qNorm.length >= 4) {
    for (const item of entries) {
      if (item.category === 'Question Guide' || scored.has(item.id)) continue;
      const candidateText = normalizeQuery(`${item.title} ${(item.aliases ?? []).join(' ')}`);
      if (hasControlledWordSimilarity(qNorm, candidateText)) {
        register({
          item,
          tier: 'fuzzy_match',
          matchReason: 'Close spelling match',
          score: 58 - (item.upcoming ? 6 : 0),
        });
      }
    }
  }

  return Array.from(scored.values())
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    .slice(0, limit);
}
