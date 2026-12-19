import type { ProfileRecord } from '@schemas/part2';
import { ArrowDownUp, ArrowRight, GitCompareArrows, Globe2, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChartFrame } from '@/components/charts/ChartFrame';
import {
  PercentageAxisTicks,
  PercentageBarTrack,
} from '@/components/charts/HorizontalScaleTrack';
import { AdaptiveProse } from '@/components/education/ExplanationSystem';
import { EmptyState, ErrorFallback, SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { SectionJumpNav } from '@/components/navigation/SectionJumpNav';
import { GeoComparisonPanel } from '@/components/profiles/GeoComparisonPanel';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { Button } from '@/components/ui/Button';
import { SearchInput, Select } from '@/components/ui/Controls';
import { loadPart2Profile } from '@/lib/data/client';
import { parseCompareParam } from '@/lib/data/compareParams';
import {
  assignTiedRanks,
  buildAggregateGeoProvenanceRecord,
  buildGeoIndexProvenanceRecord,
  computePercentagePointDelta,
  filterAndSortGeoEntries,
  formatSignedPpDelta,
  GEO_METRIC_SPECS,
  getGeoMetricDisplay,
  MAP_SELECTABLE_METRICS,
  loadGeoExplorerIndex,
  type GeoExplorerIndex,
  type GeoMetricKey,
  type GeoSortKey,
} from '@/lib/data/stage7aGeoAdapter';
import { formatMetricValue } from '@/lib/formatting/metrics';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

const JUMP_ITEMS = [
  { id: 'regional-matrix', label: '9-Region Comparison Matrix' },
  { id: 'regions-compare', label: 'Compare (3 Max)' },
  { id: 'region-directory', label: 'Regional Directory' },
  { id: 'hq-methodology', label: 'Regional Definition' },
];

export function RegionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [geoIndex, setGeoIndex] = useState<GeoExplorerIndex | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadedCompareMap, setLoadedCompareMap] = useState<Record<string, ProfileRecord>>({});
  const [compareError, setCompareError] = useState<string | null>(null);
  const explanationLevel = usePreferencesStore((s) => s.explanationLevel);

  const query = searchParams.get('q') ?? '';
  const rawMetric = (searchParams.get('metric') ?? 'labourChurnPct') as GeoMetricKey;
  const activeMetric: GeoMetricKey = MAP_SELECTABLE_METRICS.includes(rawMetric)
    ? rawMetric
    : 'labourChurnPct';
  const rawSort = (searchParams.get('sort') ?? activeMetric) as GeoSortKey;
  const sortBy: GeoSortKey =
    rawSort === 'name' || rawSort in GEO_METRIC_SPECS ? rawSort : activeMetric;
  const sortDir: 'asc' | 'desc' = searchParams.get('dir') === 'asc' ? 'asc' : 'desc';
  const rawCompare = searchParams.get('compare') ?? '';

  const validSlugs = useMemo(
    () => (geoIndex ? new Set(geoIndex.regions.map((r) => r.slug)) : undefined),
    [geoIndex],
  );
  const compareSlugs = useMemo(
    () => parseCompareParam(rawCompare, validSlugs, 3),
    [rawCompare, validSlugs],
  );

  useEffect(() => {
    let active = true;
    loadGeoExplorerIndex()
      .then((idx) => {
        if (active) setGeoIndex(idx);
      })
      .catch((err: unknown) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load regional index');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const missingCompareSlugs = useMemo(
    () =>
      geoIndex && compareSlugs.length >= 2
        ? compareSlugs.filter((s) => !loadedCompareMap[s])
        : [],
    [geoIndex, compareSlugs, loadedCompareMap],
  );
  const compareLoading = missingCompareSlugs.length > 0 && !compareError;

  useEffect(() => {
    if (missingCompareSlugs.length === 0) return;

    let active = true;
    Promise.all(missingCompareSlugs.map((slug) => loadPart2Profile('region', slug)))
      .then((records) => {
        if (!active) return;
        setCompareError(null);
        setLoadedCompareMap((prev) => {
          const next = { ...prev };
          for (const rec of records) next[rec.slug] = rec;
          return next;
        });
      })
      .catch((err: unknown) => {
        if (!active) return;
        setCompareError(err instanceof Error ? err.message : 'Unable to load region profiles');
      });

    return () => {
      active = false;
    };
  }, [missingCompareSlugs]);

  const updateParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(updates)) {
      if (!v) next.delete(k);
      else next.set(k, v);
    }
    setSearchParams(next, { replace: true });
  };

  const toggleCompareSlug = (slug: string) => {
    const next = compareSlugs.includes(slug)
      ? compareSlugs.filter((s) => s !== slug)
      : compareSlugs.length >= 3
        ? [...compareSlugs.slice(1), slug]
        : [...compareSlugs, slug];
    updateParam({ compare: next.length > 0 ? next.join(',') : null });
  };

  const filteredRegions = useMemo(() => {
    if (!geoIndex) return [];
    return filterAndSortGeoEntries(geoIndex.regions, {
      query,
      sortBy,
      sortDir,
    });
  }, [geoIndex, query, sortBy, sortDir]);

  const chartSorted = useMemo(() => {
    if (!geoIndex) return [];
    return [...geoIndex.regions].sort(
      (a, b) => b.metrics[activeMetric].value - a.metrics[activeMetric].value,
    );
  }, [geoIndex, activeMetric]);

  const metricSpec = GEO_METRIC_SPECS[activeMetric];
  const metricDisplay = getGeoMetricDisplay(activeMetric, explanationLevel);
  const comparedProfiles = useMemo(
    () =>
      compareSlugs
        .map((s) => loadedCompareMap[s])
        .filter((x): x is ProfileRecord => Boolean(x)),
    [compareSlugs, loadedCompareMap],
  );

  const economyNameMap = useMemo(() => {
    const m = new Map<string, string>();
    if (geoIndex) {
      for (const e of geoIndex.economies) m.set(e.slug, e.name);
    }
    return m;
  }, [geoIndex]);

  const hasFilters =
    query.trim() !== '' ||
    activeMetric !== 'labourChurnPct' ||
    sortBy !== activeMetric ||
    sortDir !== 'desc';

  return (
    <>
      <SectionBand
        surface="primary"
        bordered={false}
        className="bg-[linear-gradient(180deg,var(--bg-hero-wash)_0%,var(--bg-surface)_100%)] py-5 sm:py-9"
      >
        <Container variant="explorer">
          <div className="space-y-4 sm:space-y-6">
            <div className="max-w-4xl space-y-2.5 sm:space-y-3.5">
              <span className="editorial-kicker">
                <Globe2 aria-hidden="true" className="h-3.5 w-3.5" />
                Region Explorer · 9 WEF Global Regions (pp. 230–247)
              </span>
              <h1 className="font-editorial text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
                How do regional workforce expectations differ across 9 global headquarters hubs?
              </h1>
              <AdaptiveProse
                levels={{
                  eli5: 'Here companies are grouped by where their main head office sits. Compare all 9 global regions and see which countries appear in each group.',
                  simplified:
                    'Unlike Economy Profiles, each Regional Profile surveys companies headquartered inside that region (User Guide p. 115). Regional numbers come straight from WEF survey groups—never by averaging countries.',
                  detailed:
                    'Part II Regional Profiles (pp. 230–247; section divider p. 229) aggregate firms headquartered in 9 WEF geographic classifications. Because Economy Profiles filter by local operation (≥100 in-country staff; ≥20 responses) while Regional Profiles filter by headquarters location, Economy and Region figures are isolated under VL-019.',
                }}
                methodologicalWarning={
                  explanationLevel === 'detailed'
                    ? 'Headquarters-weighted regions cannot be plotted on the same axis against local-operating economies or recreated by averaging covered countries (VL-019).'
                    : 'Regional profiles group companies by their global head office, so their numbers cannot be compared directly on the same chart as country profiles or averaged from individual countries.'
                }
              />

              <nav aria-label="Quick regional explorer actions" className="flex flex-wrap gap-2 pt-1">
                <a
                  href="#regional-matrix"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-3.5 text-xs font-semibold text-[var(--text-inverse)] no-underline hover:bg-[var(--accent-primary-hover)]"
                >
                  Compare 9 Regions
                </a>
                <a
                  href="#regions-compare"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  Side-by-Side Tool
                </a>
                <a
                  href="#region-directory"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--text-secondary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
                >
                  Browse 9 Dossiers
                </a>
              </nav>
            </div>

            {loadError && <ErrorFallback message={loadError} />}

            <StatusBanner
              tone="caution"
              title={
                explanationLevel === 'detailed'
                  ? 'How WEF Defines These 9 Regions (VL-019)'
                  : 'How WEF Defines These 9 Global Regions'
              }
            >
              WEF defines 9 regional profiles under its own survey classification—note that{' '}
              <strong>Oceania</strong> (including Australia) has no standalone regional profile.
              Within this report’s geographic groupings, Israel and Türkiye sit under Middle East
              and Northern Africa (distinct from official UN M49 subregions, where they classify
              separately, and from map boundaries). Visit{' '}
              <Link to="/economies" className="font-semibold underline">
                Economy Explorer (55)
              </Link>{' '}
              for country-level data.
            </StatusBanner>
          </div>
        </Container>
      </SectionBand>

      <SectionJumpNav items={JUMP_ITEMS} />

      {/* Section 1: 9-Region Comparison Matrix */}
      <SectionBand surface="recessed" id="regional-matrix" bordered={false}>
        <Container variant="explorer">
          <h2 className="sr-only">Regional Headline Indicator Comparison Matrix</h2>
          {geoIndex ? (
            <ChartFrame
              question={`How do the 9 regions compare on ${metricDisplay.label.toLowerCase()}?`}
              takeaway={{
                eli5: metricSpec.eli5,
                simplified: `${metricSpec.simplified} Vertical dashed marker marks the Global benchmark (${metricSpec.globalBenchmark}%).`,
                detailed: `${metricSpec.detailed} Denominator: ${metricSpec.denominatorRegion}.`,
              }}
              unitAndHorizon={`${metricDisplay.unitLabel} · ${metricSpec.timePeriod} · Global reference: ${metricSpec.globalBenchmark}%`}
              precision={metricSpec.precision}
              uncertainty={metricSpec.uncertainty}
              provenanceRecords={[
                buildAggregateGeoProvenanceRecord('region', activeMetric, geoIndex.regions.length),
                ...chartSorted.map((r) => buildGeoIndexProvenanceRecord(r, activeMetric)),
              ]}
              accessibleSummary={`Comparison bar chart across all 9 WEF global regions for ${metricDisplay.label}.`}
              controls={
                <Select
                  label="Select regional indicator"
                  value={activeMetric}
                  options={MAP_SELECTABLE_METRICS.map((key) => ({
                    value: key,
                    label: getGeoMetricDisplay(key, explanationLevel).shortLabel,
                  }))}
                  onChange={(e) => {
                    const nextMetric = e.target.value as GeoMetricKey;
                    updateParam({ metric: nextMetric, sort: nextMetric });
                  }}
                />
              }
              legend={
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                  <span>
                    Dashed vertical marker: Global{' '}
                    <strong className="font-tabular text-[var(--text-primary)]">
                      {metricSpec.globalBenchmark}%
                    </strong>
                  </span>
                  <span>
                    Equal values share tied rank (=N); differences smaller than extraction tolerance are not rank-separated
                  </span>
                </div>
              }
              tableRows={chartSorted}
              tableColumns={[
                {
                  key: 'name',
                  header: 'Region',
                  render: (r) => (
                    <Link
                      to={`/regions/${r.slug}`}
                      className="font-medium text-[var(--accent-primary)] hover:underline"
                    >
                      {r.name}
                    </Link>
                  ),
                  sortValue: (r) => r.name,
                },
                {
                  key: 'val',
                  header: metricDisplay.shortLabel,
                  align: 'right',
                  render: (r) => (
                    <strong className="font-tabular">
                      {formatMetricValue(r.metrics[activeMetric].value, {
                        unit: '%',
                        precision: metricSpec.precision,
                        decimals: metricSpec.precision === 'explicitly_published' ? 0 : 1,
                      })}
                    </strong>
                  ),
                  sortValue: (r) => r.metrics[activeMetric].value,
                },
                {
                  key: 'delta',
                  header: 'vs. Global Benchmark',
                  align: 'right',
                  render: (r) => (
                    <span className="font-tabular text-xs">
                      {formatSignedPpDelta(
                        computePercentagePointDelta(
                          r.metrics[activeMetric].value,
                          metricSpec.globalBenchmark,
                        ),
                      )}
                    </span>
                  ),
                  sortValue: (r) => r.metrics[activeMetric].value - metricSpec.globalBenchmark,
                },
                {
                  key: 'econs',
                  header: 'Covered Economies',
                  align: 'right',
                  render: (r) => (
                    <span className="font-tabular text-xs">{r.coveredEconomySlugs?.length ?? 0}</span>
                  ),
                  sortValue: (r) => r.coveredEconomySlugs?.length ?? 0,
                },
              ]}
              getRowKey={(r) => r.profileId}
            >
              <ul className="divide-y divide-[var(--border-subtle)]">
                {assignTiedRanks(
                  chartSorted,
                  (r) => r.metrics[activeMetric].value,
                  metricSpec.precision === 'explicitly_published' ? 0 : 1,
                ).map(({ item: reg, displayRank, isTied }) => {
                  const val = reg.metrics[activeMetric].value;
                  const deltaPp = computePercentagePointDelta(val, metricSpec.globalBenchmark);
                  return (
                    <li
                      key={reg.profileId}
                      className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-12 sm:items-center"
                    >
                      <div className="flex min-w-0 items-start gap-2 sm:col-span-4">
                        <span className="font-tabular w-7 shrink-0 pt-0.5 text-xs font-medium text-[var(--text-muted)]">
                          {isTied ? `=${displayRank}.` : `${displayRank}.`}
                        </span>
                        <div className="min-w-0">
                          <Link
                            to={`/regions/${reg.slug}`}
                            className="text-sm font-semibold text-[var(--text-primary)] no-underline hover:text-[var(--accent-primary)] hover:underline"
                          >
                            {reg.name}
                          </Link>
                          <span className="block text-[11px] text-[var(--text-muted)]">
                            pp. {reg.sourcePages[0]}–{reg.sourcePages[1]} ·{' '}
                            {(() => {
                              const count = reg.coveredEconomySlugs?.length ?? 0;
                              return `${count} mapped ${count === 1 ? 'economy' : 'economies'}`;
                            })()}
                          </span>
                        </div>
                      </div>

                      <div className="min-w-0 sm:col-span-6">
                        <PercentageBarTrack
                          value={val}
                          benchmarkPct={metricSpec.globalBenchmark}
                          barColor="var(--accent-primary)"
                        />
                      </div>

                      <div className="font-tabular text-right text-xs sm:col-span-2">
                        <strong className="block text-sm text-[var(--text-primary)]">
                          {formatMetricValue(val, {
                            unit: '%',
                            precision: metricSpec.precision,
                            decimals: metricSpec.precision === 'explicitly_published' ? 0 : 1,
                          })}
                        </strong>
                        <span className="text-[11px] text-[var(--text-secondary)]">
                          {formatSignedPpDelta(deltaPp)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-12">
                <div className="hidden sm:block sm:col-span-4" />
                <div className="min-w-0 sm:col-span-6">
                  <PercentageAxisTicks />
                </div>
              </div>
            </ChartFrame>
          ) : (
            <SkeletonBlock heightClass="h-80" label="Loading 9 regional profiles" />
          )}
        </Container>
      </SectionBand>

      {/* Section 2: Compare up to 3 Regions */}
      <SectionBand surface="canvas" id="regions-compare" bordered={false}>
        <Container variant="explorer">
          {geoIndex && (
            <GeoComparisonPanel
              id="regions-compare-panel"
              profileType="region"
              compareSlugs={compareSlugs}
              summaryEntries={geoIndex.regions}
              loadedProfiles={comparedProfiles}
              isLoading={compareLoading}
              error={compareError}
              onRemoveSlug={(slug) => toggleCompareSlug(slug)}
              onClearAll={() => updateParam({ compare: null })}
            />
          )}
        </Container>
      </SectionBand>

      {/* Section 3: Region Directory */}
      <SectionBand surface="recessed" id="region-directory" bordered={false}>
        <Container variant="explorer">
          <div className="space-y-5">
            <div className="space-y-1">
              <span className="editorial-kicker">All 9 Regional Profiles</span>
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                Explore each region&apos;s dossier and mapped economies
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 md:grid-cols-12 md:items-end">
              <div className="md:col-span-5">
                <SearchInput
                  label="Search regions or top skills"
                  placeholder="Search e.g. 'Southern Asia', 'Europe', 'AI literacy'..."
                  value={query}
                  onChange={(e) => updateParam({ q: e.target.value })}
                  onClear={() => updateParam({ q: '' })}
                />
              </div>
              <div className="md:col-span-4">
                <Select
                  label="Sort regions by"
                  value={sortBy}
                  options={[
                    { value: 'name', label: 'Alphabetical (A–Z / Z–A)' },
                    ...MAP_SELECTABLE_METRICS.map((k) => ({
                      value: k,
                      label: getGeoMetricDisplay(k, explanationLevel).shortLabel,
                    })),
                  ]}
                  onChange={(e) => updateParam({ sort: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-2 md:col-span-3">
                <Button
                  variant="secondary"
                  size="sm"
                  title="Reverse sort order"
                  onClick={() => updateParam({ dir: sortDir === 'desc' ? 'asc' : 'desc' })}
                  className="flex-1"
                >
                  <ArrowDownUp aria-hidden="true" className="h-3.5 w-3.5" />
                  {sortDir === 'desc' ? 'High → Low' : 'Low → High'}
                </Button>
                {hasFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSearchParams({}, { replace: true })}
                    aria-label="Reset filters"
                  >
                    <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>

            {filteredRegions.length === 0 ? (
              <EmptyState
                title="No regions matched your filter"
                description="Clear the search input to view all 9 WEF global regions."
                actionLabel="Reset filters"
                onAction={() => setSearchParams({}, { replace: true })}
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredRegions.map((reg) => {
                  const inCompare = compareSlugs.includes(reg.slug);
                  const covered = reg.coveredEconomySlugs ?? [];
                  return (
                    <article
                      key={reg.profileId}
                      className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-subtle)]"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-medium text-[var(--text-muted)]">
                              pp. {reg.sourcePages[0]}–{reg.sourcePages[1]} · HQ weighted
                            </span>
                            <h3 className="font-editorial mt-0.5 text-xl font-semibold text-[var(--text-primary)]">
                              <Link
                                to={`/regions/${reg.slug}`}
                                className="no-underline hover:text-[var(--accent-primary)] hover:underline"
                              >
                                {reg.name}
                              </Link>
                            </h3>
                          </div>
                          <span className="font-tabular shrink-0 rounded-[var(--radius-sm)] bg-[var(--bg-recessed)] px-2.5 py-1 text-sm font-bold text-[var(--accent-primary)]">
                            {reg.metrics.labourChurnPct.value}% churn
                          </span>
                        </div>

                        <dl className="grid grid-cols-2 gap-2 rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-2.5 text-xs">
                          <div>
                            <dt className="text-[10px] text-[var(--text-muted)]">
                              {explanationLevel === 'detailed' ? 'Skill Disruption' : 'Skills Changing'}
                            </dt>
                            <dd className="font-tabular font-bold text-[var(--text-primary)]">
                              {reg.metrics.skillDisruptionPct.value}%
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[10px] text-[var(--text-muted)]">
                              {explanationLevel === 'detailed' ? 'AI Trend Citation' : 'AI-Driven Change'}
                            </dt>
                            <dd className="font-tabular font-bold text-[var(--text-primary)]">
                              ~{reg.metrics.aiMacrotrendPct.value.toFixed(1)}%
                            </dd>
                          </div>
                        </dl>

                        <div className="space-y-1 text-xs">
                          <span className="font-medium text-[var(--text-secondary)]">
                            Covered economies mapped ({covered.length}):
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {covered.slice(0, 4).map((eSlug) => (
                              <Link
                                key={eSlug}
                                to={`/economies/${eSlug}`}
                                className="rounded bg-[var(--bg-recessed)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)] no-underline hover:text-[var(--accent-primary)]"
                              >
                                {economyNameMap.get(eSlug) ?? eSlug}
                              </Link>
                            ))}
                            {covered.length > 4 && (
                              <span className="px-1 py-0.5 text-[11px] text-[var(--text-muted)]">
                                +{covered.length - 4} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                        <div className="flex items-center gap-1.5">
                          <Link
                            to={`/regions/${reg.slug}`}
                            className="inline-flex min-h-8 items-center gap-1 rounded-[var(--radius-xs)] bg-[var(--accent-primary-soft)] px-2.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                          >
                            Dossier
                            <ArrowRight aria-hidden="true" className="h-3 w-3" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleCompareSlug(reg.slug)}
                            aria-pressed={inCompare}
                            className={`inline-flex min-h-8 items-center gap-1 rounded-[var(--radius-xs)] border px-2 text-xs font-medium ${
                              inCompare
                                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                            }`}
                          >
                            <GitCompareArrows aria-hidden="true" className="h-3 w-3" />
                            {inCompare ? 'Selected' : 'Compare'}
                          </button>
                        </div>
                        <BookmarkButton
                          id={`region-${reg.slug}`}
                          route={`/regions/${reg.slug}`}
                          title={`${reg.name} — Regional Profile`}
                          category="profile"
                          compact
                        />
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </Container>
      </SectionBand>

      <SectionBand surface="canvas" id="hq-methodology" bordered={false}>
        <Container variant="explorer">
          <StatusBanner
            tone="info"
            title={
              explanationLevel === 'detailed'
                ? 'Headquarters vs. Operating-In Denominator Integrity (VL-019)'
                : 'Headquarters vs. Local-Operating Survey Boundaries'
            }
          >
            Regions survey firms <strong>headquartered</strong> in that geographic grouping,
            whereas <Link to="/economies" className="font-semibold underline">Economy Profiles</Link>{' '}
            survey employers <strong>operating locally</strong> (at least 100 local staff). Comparing
            an economy and a region on the same chart axis is prohibited in our compatibility engine.
          </StatusBanner>
        </Container>
      </SectionBand>
    </>
  );
}
