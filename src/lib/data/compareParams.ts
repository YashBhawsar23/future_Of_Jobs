/**
 * Shared URL comparison-parameter normalization, validation, deduplication,
 * and fallback peer selection utilities across Jobs, Economies, Regions,
 * Industries, and Industry Clusters explorers.
 */

export const DEFAULT_MAX_COMPARE_ITEMS = 3;

/**
 * Deduplicate candidate IDs preserving insertion order, optionally validate
 * against a canonical slug/ID set, and enforce a maximum comparison count.
 */
export function normalizeCompareIds(
  ids: readonly string[],
  validIds?: ReadonlySet<string>,
  maxCount: number = DEFAULT_MAX_COMPARE_ITEMS,
): string[] {
  const limit = Math.max(0, maxCount);
  if (limit === 0) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of ids) {
    const slug = raw.trim();
    if (!slug || seen.has(slug)) continue;
    if (validIds && !validIds.has(slug)) continue;
    seen.add(slug);
    out.push(slug);
    if (out.length >= limit) break;
  }
  return out;
}

/**
 * Parse a comma-separated `?compare=` query value into deduplicated,
 * bounded canonical entity identifiers.
 */
export function parseCompareParam(
  rawCompare: string | null | undefined,
  validIds?: ReadonlySet<string>,
  maxCount: number = DEFAULT_MAX_COMPARE_ITEMS,
): string[] {
  if (!rawCompare) return [];
  return normalizeCompareIds(rawCompare.split(','), validIds, maxCount);
}

/**
 * Pick the first distinct fallback peer identifier from prioritized candidates
 * so detail routes never build self-comparing `?compare=slug,slug` URLs.
 */
export function pickFallbackCompareSlug(
  primarySlug: string,
  candidates: readonly string[],
  validIds?: ReadonlySet<string>,
): string | null {
  const normalizedPrimary = primarySlug.trim();
  for (const candidate of candidates) {
    const c = candidate.trim();
    if (!c || c === normalizedPrimary) continue;
    if (validIds && !validIds.has(c)) continue;
    return c;
  }
  return null;
}

/**
 * Construct a deduplicated, URL-encoded `?compare=` link with optional hash.
 */
export function buildCompareHref(
  basePath: string,
  slugs: readonly string[],
  anchorId?: string,
  validIds?: ReadonlySet<string>,
  maxCount: number = DEFAULT_MAX_COMPARE_ITEMS,
): string {
  const clean = normalizeCompareIds(slugs, validIds, maxCount);
  const hash = anchorId ? `#${anchorId.replace(/^#/, '')}` : '';
  if (clean.length === 0) return `${basePath}${hash}`;
  const encoded = clean.map((s) => encodeURIComponent(s)).join(',');
  return `${basePath}?compare=${encoded}${hash}`;
}
