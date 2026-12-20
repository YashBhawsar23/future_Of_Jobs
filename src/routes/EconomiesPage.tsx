import { RelatedStoryCallout } from '@/components/navigation/RelatedStoryCallout';
import type { ProfileRecord } from '@schemas/part2';
import { ArrowDownUp, ArrowRight, GitCompareArrows, Globe2, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { WorldChoroplethMap } from '@/components/charts/WorldChoroplethMap';
import {
  ExplorerDirectoryPagination,
  ExplorerDirectoryToolbar,
  useDirectoryPagination,
  type DirectoryViewMode,
} from '@/components/data/ExplorerDirectoryControls';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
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
  computePercentagePointDelta,
  filterAndSortGeoEntries,
  formatSignedPpDelta,
  GEO_METRIC_SPECS,
  getGeoMetricDisplay,
  getGeoUiVocabulary,
  getRegionFilterOptions,
  loadGeoExplorerIndex,
  loadWorldMapGeometry,
  MAP_SELECTABLE_METRICS,
  type GeoExplorerIndex,
  type GeoMetricKey,
  type GeoSortKey,
  type WorldMapGeometryDataset,
} from '@/lib/data/stage7aGeoAdapter';
import { formatMetricValue } from '@/lib/formatting/metrics';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

const JUMP_ITEMS = [
  { id: 'map', label: 'World Map' },
  { id: 'economies-compare', label: 'Compare (3 Max)' },
  { id: 'directory', label: '55-Economy Directory' },
  { id: 'geography-policy', label: 'Coverage & Limits' },
];

export function EconomiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [geoIndex, setGeoIndex] = useState<GeoExplorerIndex | null>(null);
  const [worldMap, setWorldMap] = useState<WorldMapGeometryDataset | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [dirView, setDirView] = useState<DirectoryViewMode>('cards');
  const [loadedCompareMap, setLoadedCompareMap] = useState<Record<string, ProfileRecord>>({});
  const [compareError, setCompareError] = useState<string | null>(null);
  const explanationLevel = usePreferencesStore((s) => s.explanationLevel);
  const vocab = getGeoUiVocabulary(explanationLevel);

  const query = searchParams.get('q') ?? '';
  const rawMetric = (searchParams.get('metric') ?? 'labourChurnPct') as GeoMetricKey;
  const selectedMetric: GeoMetricKey = MAP_SELECTABLE_METRICS.includes(rawMetric)
    ? rawMetric
    : 'labourChurnPct';
  const regionFilter = searchParams.get('region') ?? 'all';
  const rawSort = (searchParams.get('sort') ?? selectedMetric) as GeoSortKey;
  const sortBy: GeoSortKey =
    rawSort === 'name' || rawSort in GEO_METRIC_SPECS ? rawSort : selectedMetric;
  const sortDir: 'asc' | 'desc' = searchParams.get('dir') === 'asc' ? 'asc' : 'desc';
  const selectedSlug = searchParams.get('selected') || null;
  const rawCompare = searchParams.get('compare') ?? '';

  const validSlugs = useMemo(
    () => (geoIndex ? new Set(geoIndex.economies.map((e) => e.slug)) : undefined),
    [geoIndex],
  );
  const compareSlugs = useMemo(
    () => parseCompareParam(rawCompare, validSlugs, 3),
    [rawCompare, validSlugs],
  );

  useEffect(() => {
    let active = true;
    Promise.all([loadGeoExplorerIndex(), loadWorldMapGeometry()])
      .then(([idx, wm]) => {
        if (!active) return;
        setGeoIndex(idx);
        setWorldMap(wm);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load economy explorer assets');
      });
    return () => {
      active = false;
    };
  }, []);

  const missingCompareSlugs = useMemo(
    () =>
      geoIndex && compareSlugs.length >= 2
        ? compareSlugs.filter((slug) => !loadedCompareMap[slug])
        : [],
    [geoIndex, compareSlugs, loadedCompareMap],
  );
  const compareLoading = missingCompareSlugs.length > 0 && !compareError;

  // Load full Part II profile JSONs ONLY when 2 or 3 economies are compared
  useEffect(() => {
    if (missingCompareSlugs.length === 0) return;

    let active = true;
    Promise.all(missingCompareSlugs.map((slug) => loadPart2Profile('economy', slug)))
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
        setCompareError(err instanceof Error ? err.message : 'Unable to load compared economies');
      });

    return () => {
      active = false;
    };
  }, [missingCompareSlugs]);

  const updateParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(updates)) {
      if (!v || v === 'all') {
        next.delete(k);
      } else {
        next.set(k, v);
      }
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

  const regionOptions = useMemo(
    () => (geoIndex ? getRegionFilterOptions(geoIndex.economies) : []),
    [geoIndex],
  );

  const safeRegion =
    regionFilter === 'all' || regionOptions.includes(regionFilter) ? regionFilter : 'all';

  const filteredEconomies = useMemo(() => {
    if (!geoIndex) return [];
    return filterAndSortGeoEntries(geoIndex.economies, {
      query,
      region: safeRegion,
      sortBy,
      sortDir,
    });
  }, [geoIndex, query, safeRegion, sortBy, sortDir]);

  const dirPagination = useDirectoryPagination(
    filteredEconomies,
    12,
    `${query}|${safeRegion}|${sortBy}|${sortDir}`,
  );

  const comparedProfiles = useMemo(
    () =>
      compareSlugs
        .map((s) => loadedCompareMap[s])
        .filter((x): x is ProfileRecord => Boolean(x)),
    [compareSlugs, loadedCompareMap],
  );

  const activeMetricSpec = GEO_METRIC_SPECS[selectedMetric];
  const hasFilters =
    query.trim() !== '' ||
    safeRegion !== 'all' ||
    selectedMetric !== 'labourChurnPct' ||
    sortBy !== selectedMetric ||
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
                Economy Explorer · 55 Covered Economies (pp. 119–228)
              </span>
              <h1 className="font-editorial text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
                How do workforce expectations differ across 55 surveyed economies?
              </h1>
              <AdaptiveProse
                levels={{
                  eli5: 'Jobs are changing at different speeds around the world. Click any shaded country on the map—or browse the list—to see what local companies expect by 2032.',
                  simplified:
                    'The report includes profiles for 55 economies where at least 20 employers with 100 or more local staff responded. Compare covered economies with Global benchmarks; other economies are not profiled in this dataset and remain labeled unavailable.',
                  detailed:
                    'Part II Economy Profiles (pp. 119–228) survey employers operating in each country (≥100 in-country employees; ≥20 responses per profile; global firms may appear in up to 5 economies, Annex p. 109). Figures reflect surveyed expectations rather than national censuses or guaranteed outcomes (VL-010).',
                }}
                methodologicalWarning={
                  explanationLevel === 'detailed'
                    ? 'Economy figures cover surveyed larger formal employers (≥100 local staff), not informal markets, micro-businesses, or unprofiled economies (VL-010).'
                    : 'These numbers reflect large surveyed formal employers (at least 100 local staff)—not informal work, small family businesses, or unlisted countries.'
                }
              />

              <nav aria-label="Quick explorer actions" className="flex flex-wrap gap-2 pt-1">
                <a
                  href="#map"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-3.5 text-xs font-semibold text-[var(--text-inverse)] no-underline hover:bg-[var(--accent-primary-hover)]"
                >
                  Explore World Map
                </a>
                <a
                  href="#economies-compare"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  Compare Economies
                </a>
                <a
                  href="#directory"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--text-secondary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
                >
                  Browse 55 Profiles
                </a>
              </nav>
            </div>

            {loadError && <ErrorFallback message={loadError} />}

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-4">
                <span className="text-xs font-medium text-[var(--text-muted)]">Covered Economies</span>
                <p className="font-tabular mt-1 text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                  {geoIndex?.counts.economies ?? 55}
                </p>
                <span className="text-[11px] text-[var(--text-secondary)] sm:text-xs">At least 20 surveyed firms</span>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-4">
                <span className="text-xs font-medium text-[var(--text-muted)]">Unprofiled Territories</span>
                <p className="font-tabular mt-1 text-xl font-bold text-[var(--data-estimated)] sm:text-2xl">
                  Unavailable
                </p>
                <span className="text-[11px] text-[var(--text-secondary)] sm:text-xs">
                  {explanationLevel === 'detailed'
                    ? 'Outside 55-economy edition (VL-010)'
                    : 'Outside the 55-economy survey'}
                </span>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-4">
                <span className="text-xs font-medium text-[var(--text-muted)]">{vocab.globalChurnRef}</span>
                <p className="font-tabular mt-1 text-xl font-bold text-[var(--accent-primary)] sm:text-2xl">
                  {geoIndex?.globalBenchmarks.labourChurnPct ?? 23}%
                </p>
                <span className="text-[11px] text-[var(--text-secondary)] sm:text-xs">Across 55: 10%–38%</span>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-4">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  {explanationLevel === 'detailed' ? 'Global Skill Disruption' : 'Global Skills Changing'}
                </span>
                <p className="font-tabular mt-1 text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                  {geoIndex?.globalBenchmarks.skillDisruptionPct ?? 40}%
                </p>
                <span className="text-[11px] text-[var(--text-secondary)] sm:text-xs">Across 55: 28%–55%</span>
              </div>
            </div>
          </div>
        </Container>
      </SectionBand>

      <SectionJumpNav items={JUMP_ITEMS} />

      {/* Section 1: World Choropleth Map + Non-Map Data Table Toggle */}
      <SectionBand surface="recessed" id="map" bordered={false}>
        <Container variant="explorer">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <span className="editorial-kicker">Interactive Geographic View</span>
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                  Explore covered economies globally (or switch to Data Table)
                </h2>
              </div>
              <Link
                to="/regions"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
              >
                Explore 9 Regional HQ Profiles
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>

            {geoIndex && worldMap ? (
              <WorldChoroplethMap
                economies={geoIndex.economies}
                worldMap={worldMap}
                selectedMetric={selectedMetric}
                selectedSlug={selectedSlug}
                regionFilter={safeRegion}
                onSelectEconomy={(slug) => updateParam({ selected: slug })}
                compareIds={compareSlugs}
                onToggleCompare={toggleCompareSlug}
                controls={
                  <div className="flex flex-wrap items-end gap-3">
                    <Select
                      label="Map indicator"
                      value={selectedMetric}
                      options={MAP_SELECTABLE_METRICS.map((key) => ({
                        value: key,
                        label: getGeoMetricDisplay(key, explanationLevel).shortLabel,
                      }))}
                      onChange={(e) => {
                        const nextMetric = e.target.value as GeoMetricKey;
                        updateParam({ metric: nextMetric, sort: nextMetric });
                      }}
                    />
                    <Select
                      label="Highlight region"
                      value={safeRegion}
                      options={[
                        { value: 'all', label: 'All covered regions (55)' },
                        ...regionOptions.map((r) => ({ value: r, label: r })),
                      ]}
                      onChange={(e) => updateParam({ region: e.target.value })}
                    />
                  </div>
                }
              />
            ) : (
              <SkeletonBlock heightClass="h-96" label="Loading Natural Earth 110m map & economy index" />
            )}
          </div>
        </Container>
      </SectionBand>

      {/* Section 2: 3-Economy Peer Comparison */}
      <SectionBand surface="canvas" id="economies-compare" bordered={false}>
        <Container variant="explorer">
          {geoIndex && (
            <GeoComparisonPanel
              id="economies-compare-panel"
              profileType="economy"
              compareSlugs={compareSlugs}
              summaryEntries={geoIndex.economies}
              loadedProfiles={comparedProfiles}
              isLoading={compareLoading}
              error={compareError}
              onRemoveSlug={(slug) => toggleCompareSlug(slug)}
              onClearAll={() => updateParam({ compare: null })}
            />
          )}
        </Container>
      </SectionBand>

      {/* Section 3: Paginated 55-Economy Directory */}
      <SectionBand surface="recessed" id="directory" bordered={false}>
        <Container variant="explorer">
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="space-y-1">
                <span className="editorial-kicker">Searchable 55-Economy Directory</span>
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                  Browse {filteredEconomies.length} matching covered economies
                </h2>
              </div>
              <PrecisionBadge
                precision={activeMetricSpec.precision}
                uncertainty={activeMetricSpec.uncertainty}
                compact
              />
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-4">
                <SearchInput
                  label="Search economies, ISO codes, regions, or top skills"
                  placeholder="Try 'India', 'USA', 'Germany', 'Korea', or 'AI literacy'..."
                  value={query}
                  onChange={(e) => updateParam({ q: e.target.value })}
                  onClear={() => updateParam({ q: '' })}
                />
              </div>

              <div className="lg:col-span-3">
                <Select
                  label="Report geographic group"
                  value={safeRegion}
                  options={[
                    { value: 'all', label: 'All geographic groups (55)' },
                    ...regionOptions.map((r) => ({ value: r, label: r })),
                  ]}
                  onChange={(e) => updateParam({ region: e.target.value })}
                />
              </div>

              <div className="lg:col-span-3">
                <Select
                  label="Sort by indicator"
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

              <div className="flex items-center gap-2 lg:col-span-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => updateParam({ dir: sortDir === 'desc' ? 'asc' : 'desc' })}
                  title="Reverse sort order"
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
                    aria-label="Reset all filters"
                  >
                    <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>

            {filteredEconomies.length === 0 ? (
              <EmptyState
                title="No covered economies matched your search"
                description={
                  explanationLevel === 'detailed'
                    ? 'The report includes profiles for 55 economies; other countries are not profiled in this dataset (unavailable under VL-010). Clear filters to view all 55 covered economies.'
                    : 'The report includes profiles for 55 economies; other countries are not profiled in this dataset. Clear filters to view all 55 covered economies.'
                }
                actionLabel="Reset filters"
                onAction={() => setSearchParams({}, { replace: true })}
              />
            ) : (
              <>
                <ExplorerDirectoryToolbar
                  entityPluralLabel="economies"
                  rangeStart={dirPagination.rangeStart}
                  rangeEnd={dirPagination.rangeEnd}
                  totalItems={dirPagination.totalItems}
                  viewMode={dirView}
                  onViewModeChange={setDirView}
                  showAll={dirPagination.showAll}
                  onToggleShowAll={() => dirPagination.setShowAll((v) => !v)}
                  pageSize={12}
                />

                {dirView === 'cards' ? (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {dirPagination.visibleItems.map((econ) => {
                      const activeKey: GeoMetricKey =
                        sortBy === 'name' ? selectedMetric : sortBy;
                      const mSpec = GEO_METRIC_SPECS[activeKey];
                      const mDisplay = getGeoMetricDisplay(activeKey, explanationLevel);
                      const mVal = econ.metrics[activeKey].value;
                      const deltaPp = computePercentagePointDelta(mVal, mSpec.globalBenchmark);
                      const inCompare = compareSlugs.includes(econ.slug);

                      return (
                        <article
                          key={econ.profileId}
                          className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-subtle)]"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-0.5">
                                <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                                  {econ.reportRegion}
                                  {econ.isoAlpha3 ? ` · ${econ.isoAlpha3}` : ''}
                                </span>
                                <h3 className="font-editorial text-lg font-semibold leading-snug text-[var(--text-primary)]">
                                  <Link
                                    to={`/economies/${econ.slug}`}
                                    className="no-underline hover:text-[var(--accent-primary)] hover:underline"
                                  >
                                    {econ.name}
                                  </Link>
                                </h3>
                              </div>
                              <span className="font-tabular shrink-0 rounded-[var(--radius-sm)] bg-[var(--bg-recessed)] px-2 py-1 text-sm font-bold text-[var(--accent-primary)]">
                                {formatMetricValue(mVal, {
                                  unit: '%',
                                  precision: mSpec.precision,
                                  decimals: mSpec.precision === 'explicitly_published' ? 0 : 1,
                                })}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
                              <span>{mDisplay.shortLabel}</span>
                              <span className="font-tabular font-medium">{formatSignedPpDelta(deltaPp)}</span>
                            </div>

                            <dl className="space-y-1 border-t border-[var(--border-subtle)] pt-2 text-xs">
                              <div className="flex justify-between gap-2">
                                <dt className="text-[var(--text-muted)]">Top driver</dt>
                                <dd className="line-clamp-1 text-right font-medium text-[var(--text-primary)]">
                                  {econ.highlights.topMacrotrendName.split('(')[0]}
                                </dd>
                              </div>
                              <div className="flex justify-between gap-2">
                                <dt className="text-[var(--text-muted)]">Top rising skill</dt>
                                <dd className="line-clamp-1 text-right font-medium text-[var(--text-primary)]">
                                  {econ.highlights.topRisingSkillName}
                                </dd>
                              </div>
                            </dl>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                            <div className="flex items-center gap-1.5">
                              <Link
                                to={`/economies/${econ.slug}`}
                                className="inline-flex min-h-8 items-center gap-1 rounded-[var(--radius-xs)] bg-[var(--accent-primary-soft)] px-2.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                              >
                                Profile
                                <ArrowRight aria-hidden="true" className="h-3 w-3" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => toggleCompareSlug(econ.slug)}
                                aria-pressed={inCompare}
                                className={`inline-flex min-h-8 items-center gap-1 rounded-[var(--radius-xs)] border px-2 text-xs font-medium ${
                                  inCompare
                                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]'
                                }`}
                              >
                                <GitCompareArrows aria-hidden="true" className="h-3 w-3" />
                                {inCompare ? 'Selected' : 'Compare'}
                              </button>
                            </div>
                            <BookmarkButton
                              id={`economy-${econ.slug}`}
                              route={`/economies/${econ.slug}`}
                              title={`${econ.name} — Economy Profile`}
                              category="profile"
                              compact
                            />
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] text-[var(--text-muted)] uppercase">
                        <tr>
                          <th className="p-3">Economy</th>
                          <th className="p-3">{vocab.regionHeader}</th>
                          <th className="p-3 text-right">{explanationLevel === 'detailed' ? 'Churn %' : 'Job Changes %'}</th>
                          <th className="p-3 text-right">{explanationLevel === 'detailed' ? 'Skill Shift %' : 'Skills Changing %'}</th>
                          <th className="p-3 text-right">{explanationLevel === 'detailed' ? 'AI Trend ~%' : 'AI Change ~%'}</th>
                          <th className="p-3 text-right">Pages</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {dirPagination.visibleItems.map((econ) => {
                          const inCompare = compareSlugs.includes(econ.slug);
                          return (
                            <tr key={econ.profileId} className="hover:bg-[var(--state-hover)]">
                              <td className="p-3 font-medium">
                                <Link
                                  to={`/economies/${econ.slug}`}
                                  className="text-[var(--accent-primary)] hover:underline"
                                >
                                  {econ.name}
                                </Link>
                              </td>
                              <td className="p-3 text-[var(--text-secondary)]">{econ.reportRegion}</td>
                              <td className="font-tabular p-3 text-right font-semibold">
                                {econ.metrics.labourChurnPct.value}%
                              </td>
                              <td className="font-tabular p-3 text-right">
                                {econ.metrics.skillDisruptionPct.value}%
                              </td>
                              <td className="font-tabular p-3 text-right">
                                ~{econ.metrics.aiMacrotrendPct.value.toFixed(1)}%
                              </td>
                              <td className="font-tabular p-3 text-right text-[var(--text-muted)]">
                                {econ.sourcePages[0]}–{econ.sourcePages[1]}
                              </td>
                              <td className="p-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => toggleCompareSlug(econ.slug)}
                                  className="font-semibold text-[var(--accent-primary)] hover:underline"
                                >
                                  {inCompare ? 'Remove' : '+ Compare'}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                <ExplorerDirectoryPagination
                  page={dirPagination.page}
                  totalPages={dirPagination.totalPages}
                  showAll={dirPagination.showAll}
                  onPageChange={dirPagination.setPage}
                  entityPluralLabel="economies"
                />
              </>
            )}
          </div>
        </Container>
      </SectionBand>

      {/* Section 4: Geographic Policy & Denominator Isolation (VL-010, VL-019) */}
      <SectionBand surface="canvas" id="geography-policy" bordered={false}>
        <Container variant="explorer">
          <StatusBanner
            tone="info"
            title={
              explanationLevel === 'detailed'
                ? 'Geographic Integrity & Denominator Boundaries (VL-010, VL-019)'
                : 'Geographic Coverage & Survey Group Boundaries'
            }
          >
            Economy profiles survey employers <strong>operating within each economy</strong>{' '}
            (at least 100 local employees and 20 firm responses), whereas the 9 Regional profiles on{' '}
            <Link to="/regions" className="font-semibold text-[var(--accent-primary)] underline">
              Region Explorer
            </Link>{' '}
            survey companies <strong>headquartered in each region</strong>. Other economies are not
            profiled in this dataset and remain marked unavailable (never 0% disruption), and
            regional values are never calculated by averaging economy profiles.
          </StatusBanner>
        </Container>
      </SectionBand>
      <RelatedStoryCallout
        storyId="ST-10"
        slug="workforce-shifts-across-regions-2032"
        title="The Future of Work Around the World"
        reason="Contrast Nigeria, Niger, India, Brazil, and Germany with unprofiled-country caveats."
      />
    </>
  );
}
