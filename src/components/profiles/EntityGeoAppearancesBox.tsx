import { ChevronDown, ChevronUp, Globe2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { VerifiedEntityProfileCounts } from '@/lib/data/entityCountsLookup';
import { loadGeoExplorerIndex, type GeoExplorerIndex } from '@/lib/data/stage7aGeoAdapter';
import { loadSectorExplorerIndex, type SectorExplorerIndex } from '@/lib/data/stage7bSectorAdapter';

interface EntityGeoAppearancesBoxProps {
  entityLabel: string;
  verifiedCounts: VerifiedEntityProfileCounts;
  isSkill?: boolean;
}

export function EntityGeoAppearancesBox({
  entityLabel,
  verifiedCounts,
  isSkill = false,
}: EntityGeoAppearancesBoxProps) {
  const [geoIndex, setGeoIndex] = useState<GeoExplorerIndex | null>(null);
  const [sectorIndex, setSectorIndex] = useState<SectorExplorerIndex | null>(null);
  const [showAllEconomies, setShowAllEconomies] = useState(false);
  const [showAllIndustries, setShowAllIndustries] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([loadGeoExplorerIndex(), loadSectorExplorerIndex()])
      .then(([gIdx, sIdx]) => {
        if (active) {
          setGeoIndex(gIdx);
          setSectorIndex(sIdx);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const nameBySlug = new Map<string, string>();
  if (geoIndex) {
    for (const e of geoIndex.economies) nameBySlug.set(e.slug, e.name);
    for (const r of geoIndex.regions) nameBySlug.set(r.slug, r.name);
  }
  if (sectorIndex) {
    for (const i of sectorIndex.industries) nameBySlug.set(i.slug, i.name);
    for (const c of sectorIndex.clusters) nameBySlug.set(c.slug, c.name);
  }
  const formatSlug = (slug: string) =>
    nameBySlug.get(slug) ??
    slug
      .split('-')
      .map((s) => (s ? s[0]!.toUpperCase() + s.slice(1) : ''))
      .join(' ');

  const economySlugs = verifiedCounts.economySlugs ?? [];
  const regionSlugs = verifiedCounts.regionSlugs ?? [];
  const industrySlugs = verifiedCounts.industrySlugs ?? [];
  const clusterSlugs = verifiedCounts.clusterSlugs ?? [];
  const visibleEconomies = showAllEconomies ? economySlugs : economySlugs.slice(0, 10);
  const visibleIndustries = showAllIndustries ? industrySlugs : industrySlugs.slice(0, 10);

  return (
    <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:p-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
          <Globe2 aria-hidden="true" className="h-4 w-4 text-[var(--accent-primary)]" />
          <span>Unique Profile Coverage &amp; Part II Links</span>
        </div>
        <div className="flex flex-wrap gap-3 text-xs font-semibold">
          <Link to="/economies" className="text-[var(--accent-primary)] hover:underline">
            Economy Explorer
          </Link>
          <Link to="/regions" className="text-[var(--accent-primary)] hover:underline">
            Region Explorer
          </Link>
          <Link to="/industries" className="text-[var(--accent-primary)] hover:underline">
            Industry Explorer
          </Link>
          <Link to="/clusters" className="text-[var(--accent-primary)] hover:underline">
            Cluster Explorer
          </Link>
        </div>
      </div>

      <p className="text-[var(--text-secondary)]">
        {entityLabel} appears across{' '}
        <strong className="font-tabular text-[var(--text-primary)]">
          {verifiedCounts.uniqueProfileCount} of 109
        </strong>{' '}
        unique Part II profiles ({verifiedCounts.occurrenceCountAcross109Profiles} total section
        appearances
        {isSkill && typeof verifiedCounts.coreTodayProfileCount === 'number'
          ? `: ${verifiedCounts.coreTodayProfileCount} in Core Today Top 5 + ${verifiedCounts.skillsOnTheRiseProfileCount} in Rising Skills Top 5`
          : ''}
        ).
      </p>

      {isSkill &&
      ((verifiedCounts.coreTodayEconomySlugs?.length ?? 0) > 0 ||
        (verifiedCounts.skillsOnTheRiseEconomySlugs?.length ?? 0) > 0) ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <p className="font-semibold text-[var(--text-primary)]">
              In Top 5 Core Skills Today ({verifiedCounts.coreTodayEconomySlugs?.length ?? 0} economies,{' '}
              {verifiedCounts.coreTodayRegionSlugs?.length ?? 0} regions)
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(verifiedCounts.coreTodayRegionSlugs ?? []).map((slug) => (
                <Link
                  key={`c-reg-${slug}`}
                  to={`/regions/${slug}`}
                  className="rounded-[var(--radius-xs)] border border-[var(--border-accent-soft)] bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-primary)] no-underline hover:underline"
                >
                  Region: {formatSlug(slug)}
                </Link>
              ))}
              {(verifiedCounts.coreTodayEconomySlugs ?? []).slice(0, 8).map((slug) => (
                <Link
                  key={`c-econ-${slug}`}
                  to={`/economies/${slug}`}
                  className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)]"
                >
                  {formatSlug(slug)}
                </Link>
              ))}
              {(verifiedCounts.coreTodayEconomySlugs?.length ?? 0) > 8 && (
                <span className="px-1 py-0.5 text-[11px] text-[var(--text-muted)]">
                  +{(verifiedCounts.coreTodayEconomySlugs?.length ?? 0) - 8} more below
                </span>
              )}
            </div>
          </div>

          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <p className="font-semibold text-[var(--text-primary)]">
              In Top 5 Skills on the Rise ({verifiedCounts.skillsOnTheRiseEconomySlugs?.length ?? 0} economies,{' '}
              {verifiedCounts.skillsOnTheRiseRegionSlugs?.length ?? 0} regions)
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(verifiedCounts.skillsOnTheRiseRegionSlugs ?? []).map((slug) => (
                <Link
                  key={`r-reg-${slug}`}
                  to={`/regions/${slug}`}
                  className="rounded-[var(--radius-xs)] border border-[var(--border-accent-soft)] bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-primary)] no-underline hover:underline"
                >
                  Region: {formatSlug(slug)}
                </Link>
              ))}
              {(verifiedCounts.skillsOnTheRiseEconomySlugs ?? []).slice(0, 8).map((slug) => (
                <Link
                  key={`r-econ-${slug}`}
                  to={`/economies/${slug}`}
                  className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)]"
                >
                  {formatSlug(slug)}
                </Link>
              ))}
              {(verifiedCounts.skillsOnTheRiseEconomySlugs?.length ?? 0) > 8 && (
                <span className="px-1 py-0.5 text-[11px] text-[var(--text-muted)]">
                  +{(verifiedCounts.skillsOnTheRiseEconomySlugs?.length ?? 0) - 8} more below
                </span>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {(regionSlugs.length > 0 ||
        economySlugs.length > 0 ||
        industrySlugs.length > 0 ||
        clusterSlugs.length > 0) && (
        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
          {regionSlugs.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-[var(--text-secondary)]">
                Covered Regions ({regionSlugs.length}/9):
              </span>
              {regionSlugs.map((slug) => (
                <Link
                  key={`reg-${slug}`}
                  to={`/regions/${slug}`}
                  className="rounded-[var(--radius-xs)] border border-[var(--border-accent-soft)] bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-primary)] no-underline hover:underline"
                >
                  {formatSlug(slug)}
                </Link>
              ))}
            </div>
          )}

          {economySlugs.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-[var(--text-secondary)]">
                  Covered Economies ({economySlugs.length}/55):
                </span>
                {visibleEconomies.map((slug) => (
                  <Link
                    key={`econ-${slug}`}
                    to={`/economies/${slug}`}
                    className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                  >
                    {formatSlug(slug)}
                  </Link>
                ))}
              </div>

              {economySlugs.length > 10 && (
                <button
                  type="button"
                  onClick={() => setShowAllEconomies((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  {showAllEconomies ? (
                    <>
                      Show fewer economies <ChevronUp aria-hidden="true" className="h-3 w-3" />
                    </>
                  ) : (
                    <>
                      Show all {economySlugs.length} covered economies{' '}
                      <ChevronDown aria-hidden="true" className="h-3 w-3" />
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {clusterSlugs.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-[var(--text-secondary)]">
                Covered Clusters ({clusterSlugs.length}/17):
              </span>
              {clusterSlugs.map((slug) => (
                <Link
                  key={`clust-${slug}`}
                  to={`/clusters/${slug}`}
                  className="rounded-[var(--radius-xs)] border border-[var(--border-accent-soft)] bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-primary)] no-underline hover:underline"
                >
                  {formatSlug(slug)}
                </Link>
              ))}
            </div>
          )}

          {industrySlugs.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-[var(--text-secondary)]">
                  Covered Industries ({industrySlugs.length}/28):
                </span>
                {visibleIndustries.map((slug) => (
                  <Link
                    key={`ind-${slug}`}
                    to={`/industries/${slug}`}
                    className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                  >
                    {formatSlug(slug)}
                  </Link>
                ))}
              </div>

              {industrySlugs.length > 10 && (
                <button
                  type="button"
                  onClick={() => setShowAllIndustries((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  {showAllIndustries ? (
                    <>
                      Show fewer industries <ChevronUp aria-hidden="true" className="h-3 w-3" />
                    </>
                  ) : (
                    <>
                      Show all {industrySlugs.length} covered industries{' '}
                      <ChevronDown aria-hidden="true" className="h-3 w-3" />
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {isSkill && (
        <p className="text-[11px] text-[var(--text-muted)]">
          Note: Economy &amp; Region skill lists rank employer-selected priority and rising demand
          within Top-5 lists—distinct from industry-level hiring scarcity (Fig 3.12).
        </p>
      )}
    </div>
  );
}
