import type { ProfileRecord } from '@schemas/part2';
import { ArrowDownUp, ArrowRight, Factory, GitCompareArrows, Layers, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { DataTableColumn } from '@/components/charts/ChartDataTable';
import { ChartFrame } from '@/components/charts/ChartFrame';
import {
  PercentageAxisTicks,
  PercentageBarTrack,
} from '@/components/charts/HorizontalScaleTrack';
import {
  ExplorerDirectoryPagination,
  ExplorerDirectoryToolbar,
  useDirectoryPagination,
  type DirectoryViewMode,
} from '@/components/data/ExplorerDirectoryControls';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { AdaptiveProse } from '@/components/education/ExplanationSystem';
import {
  EmptyState,
  ErrorFallback,
  SkeletonBlock,
  StatusBanner,
} from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { SectionJumpNav } from '@/components/navigation/SectionJumpNav';
import { ProfileComparisonPanel } from '@/components/profiles/GeoComparisonPanel';
import { SectorClusterRelationshipExplorer } from '@/components/profiles/SectorClusterRelationshipExplorer';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { Button } from '@/components/ui/Button';
import { SearchInput, Select } from '@/components/ui/Controls';
import { loadPart2Profile } from '@/lib/data/client';
import { parseCompareParam } from '@/lib/data/compareParams';
import {
  assignTiedRanks,
  buildAggregateSectorProvenanceRecord,
  CLUSTER_COMPARE_PRESETS,
  computePercentagePointDelta,
  computeSectorHeadlineSummary,
  filterAndSortSectorEntries,
  formatSignedPpDelta,
  GEO_METRIC_SPECS,
  getGeoMetricDisplay,
  getSectorUiVocabulary,
  loadSectorExplorerIndex,
  SECTOR_RANKABLE_METRICS,
  type SectorExplorerIndex,
  type SectorMetricKey,
  type SectorSortKey,
  type SectorSummaryEntry,
} from '@/lib/data/stage7bSectorAdapter';
import { formatMetricValue } from '@/lib/formatting/metrics';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

const JUMP_ITEMS = [
  { id: 'cluster-ecosystem-map', label: '17 Clusters → 28 Industries' },
  { id: 'cluster-rankings', label: 'Cluster Rankings' },
  { id: 'clusters-compare', label: 'Compare (3 Max)' },
  { id: 'cluster-directory', label: '17-Cluster Directory' },
];

export function ClustersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sectorIndex, setSectorIndex] = useState<SectorExplorerIndex | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dirView, setDirView] = useState<DirectoryViewMode>('cards');
  const [loadedCompareMap, setLoadedCompareMap] = useState<Record<string, ProfileRecord>>({});
  const [compareError, setCompareError] = useState<string | null>(null);
  const explanationLevel = usePreferencesStore((s) => s.explanationLevel);
  const vocab = getSectorUiVocabulary(explanationLevel);

  const query = searchParams.get('q') ?? '';
  const rawMetric = (searchParams.get('metric') ?? 'labourChurnPct') as SectorMetricKey;
  const selectedMetric: SectorMetricKey = SECTOR_RANKABLE_METRICS.includes(rawMetric)
    ? rawMetric
    : 'labourChurnPct';
  const rawSort = (searchParams.get('sort') ?? selectedMetric) as SectorSortKey;
  const sortBy: SectorSortKey =
    rawSort === 'name' || rawSort in GEO_METRIC_SPECS ? rawSort : selectedMetric;
  const sortDir: 'asc' | 'desc' = searchParams.get('dir') === 'asc' ? 'asc' : 'desc';
  const rawCompare = searchParams.get('compare') ?? '';

  const validSlugs = useMemo(
    () => (sectorIndex ? new Set(sectorIndex.clusters.map((c) => c.slug)) : undefined),
    [sectorIndex],
  );
  const compareSlugs = useMemo(
    () => parseCompareParam(rawCompare, validSlugs, 3),
    [rawCompare, validSlugs],
  );

  useEffect(() => {
    let active = true;
    loadSectorExplorerIndex()
      .then((idx) => {
        if (!active) return;
        setSectorIndex(idx);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load cluster explorer index');
      });
    return () => {
      active = false;
    };
  }, []);

  const missingCompareSlugs = useMemo(
    () =>
      sectorIndex && compareSlugs.length >= 2
        ? compareSlugs.filter((slug) => !loadedCompareMap[slug])
        : [],
    [sectorIndex, compareSlugs, loadedCompareMap],
  );
  const compareLoading = missingCompareSlugs.length > 0 && !compareError;

  // Lazy-load full Part II cluster JSONs only when 2 or 3 clusters are selected for comparison
  useEffect(() => {
    if (missingCompareSlugs.length === 0) return;

    let active = true;
    Promise.all(missingCompareSlugs.map((slug) => loadPart2Profile('industry_cluster', slug)))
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
        setCompareError(err instanceof Error ? err.message : 'Unable to load compared clusters');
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

  const filteredClusters = useMemo(() => {
    if (!sectorIndex) return [];
    return filterAndSortSectorEntries(sectorIndex.clusters, {
      query,
      sortBy,
      sortDir,
    });
  }, [sectorIndex, query, sortBy, sortDir]);

  const rankedClusters = useMemo(() => {
    if (!sectorIndex) return [];
    return filterAndSortSectorEntries(sectorIndex.clusters, {
      query: '',
      sortBy: selectedMetric,
      sortDir,
    });
  }, [sectorIndex, selectedMetric, sortDir]);

  const dirPagination = useDirectoryPagination(
    filteredClusters,
    17,
    `${query}|${sortBy}|${sortDir}`,
  );

  const comparedProfiles = useMemo(
    () =>
      compareSlugs
        .map((s) => loadedCompareMap[s])
        .filter((x): x is ProfileRecord => Boolean(x)),
    [compareSlugs, loadedCompareMap],
  );

  const headlineSummary = useMemo(
    () => (sectorIndex ? computeSectorHeadlineSummary(sectorIndex.clusters) : null),
    [sectorIndex],
  );

  const activeMetricSpec = GEO_METRIC_SPECS[selectedMetric];
  const activeMetricDisplay = getGeoMetricDisplay(selectedMetric, explanationLevel);

  const hasFilters =
    query.trim() !== '' ||
    selectedMetric !== 'labourChurnPct' ||
    sortBy !== selectedMetric ||
    sortDir !== 'desc';

  const rankTableColumns: DataTableColumn<SectorSummaryEntry>[] = [
    {
      key: 'name',
      header: 'Industry Cluster',
      render: (r) => (
        <Link
          to={`/clusters/${r.slug}`}
          className="font-semibold text-[var(--accent-primary)] no-underline hover:underline"
        >
          {r.name}
        </Link>
      ),
      sortValue: (r) => r.name,
    },
    {
      key: 'members',
      header: 'Constituent Industries',
      align: 'right',
      render: (r) => <span className="font-tabular">{r.relatedIndustrySlugs.length}</span>,
      sortValue: (r) => r.relatedIndustrySlugs.length,
    },
    {
      key: 'val',
      header: `${activeMetricDisplay.label} (%)`,
      align: 'right',
      render: (r) =>
        formatMetricValue(r.metrics[selectedMetric].value, {
          unit: '%',
          precision: activeMetricSpec.precision,
          decimals: activeMetricSpec.precision === 'explicitly_published' ? 0 : 1,
        }),
      sortValue: (r) => r.metrics[selectedMetric].value ?? -1,
    },
    {
      key: 'delta',
      header: 'Vs Global',
      align: 'right',
      render: (r) => {
        const val = r.metrics[selectedMetric].value;
        return val !== null
          ? formatSignedPpDelta(computePercentagePointDelta(val, activeMetricSpec.globalBenchmark))
          : 'Unavailable';
      },
      sortValue: (r) =>
        r.metrics[selectedMetric].value !== null
          ? computePercentagePointDelta(
              r.metrics[selectedMetric].value,
              activeMetricSpec.globalBenchmark,
            )
          : -999,
    },
  ];

  return (
    <>
      <SectionBand
        surface="primary"
        bordered={false}
        className="bg-[linear-gradient(180deg,var(--bg-hero-wash)_0%,var(--bg-surface)_100%)] py-5 sm:py-8"
      >
        <Container variant="explorer">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[var(--tracking-eyebrow)] text-[var(--accent-primary)]">
                <Layers aria-hidden="true" className="h-4 w-4" />
                Industry Cluster Explorer · Annex Table A1 Ecosystems (pp. 306–339)
              </div>
              <Link
                to="/industries"
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:border-[var(--accent-primary)]"
              >
                <Factory aria-hidden="true" className="h-3.5 w-3.5" />
                Explore All 28 Individual Industries
              </Link>
            </div>

            <div className="space-y-2">
              <h1 className="font-editorial editorial-title text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                How do connected industries move together across ecosystems?
              </h1>
              <AdaptiveProse
                levels={{
                  eli5: 'Industry clusters group related businesses together—like putting airlines, shipping, and automotive under wider transport or mobility families. They are survey groups from the report, not geographical regions or city hubs.',
                  simplified:
                    'Inspect all 17 WEF Table A1 Industry Clusters—broad sector ecosystems mapping the 28 individual industries into connected industry families (never geographical clusters and never arithmetic averages of constituent industries).',
                  detailed:
                    'Part II Industry Cluster Profiles (pp. 306–339; Annex Table A1 taxonomy, p. 109). All 17 ecosystems calculate headline and skill-shift rates directly from firm-level Table A1 cluster memberships (VL-002 / VL-023).',
                }}
              />
            </div>

            {headlineSummary && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <p className="text-[11px] font-medium text-[var(--text-muted)]">
                    Table A1 Industry Clusters
                  </p>
                  <p className="font-tabular mt-0.5 text-2xl font-bold text-[var(--text-primary)]">
                    {headlineSummary.total}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    9 multi-sector · 8 single-sector
                  </p>
                </div>

                {headlineSummary.highestChurn && headlineSummary.highestChurn.entries[0] && (
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                    <p className="text-[11px] font-medium text-[var(--text-muted)]">
                      {explanationLevel === 'detailed'
                        ? 'Highest Cluster Churn'
                        : 'Highest Expected Job Changes'}
                    </p>
                    <p className="font-tabular mt-0.5 text-2xl font-bold text-[var(--accent-primary)]">
                      {headlineSummary.highestChurn.value}%
                    </p>
                    <Link
                      to={`/clusters/${headlineSummary.highestChurn.entries[0].slug}`}
                      className="mt-0.5 block text-[11px] font-medium leading-snug break-words text-[var(--text-secondary)] no-underline hover:underline"
                    >
                      {headlineSummary.highestChurn.entries.map((e) => e.name).join(', ')}
                    </Link>
                  </div>
                )}

                {headlineSummary.highestSkillDisruption &&
                  headlineSummary.highestSkillDisruption.entries[0] && (
                    <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                      <p className="text-[11px] font-medium text-[var(--text-muted)]">
                        Highest Skill Shift
                      </p>
                      <p className="font-tabular mt-0.5 text-2xl font-bold text-[var(--accent-primary)]">
                        {headlineSummary.highestSkillDisruption.value}%
                      </p>
                      <Link
                        to={`/clusters/${headlineSummary.highestSkillDisruption.entries[0].slug}`}
                        className="mt-0.5 block text-[11px] font-medium leading-snug break-words text-[var(--text-secondary)] no-underline hover:underline"
                      >
                        {headlineSummary.highestSkillDisruption.entries.map((e) => e.name).join(', ')}
                      </Link>
                    </div>
                  )}

                {headlineSummary.highestAiCitation && headlineSummary.highestAiCitation.entries[0] && (
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                    <p className="text-[11px] font-medium text-[var(--text-muted)]">
                      {explanationLevel === 'detailed'
                        ? 'Highest AI Transformation Citation'
                        : 'Most Employers Citing AI'}
                    </p>
                    <p className="font-tabular mt-0.5 text-2xl font-bold text-[var(--data-growth)]">
                      ~{headlineSummary.highestAiCitation.value.toFixed(1)}%
                    </p>
                    <Link
                      to={`/clusters/${headlineSummary.highestAiCitation.entries[0].slug}`}
                      className="mt-0.5 block text-[11px] font-medium leading-snug break-words text-[var(--text-secondary)] no-underline hover:underline"
                    >
                      {headlineSummary.highestAiCitation.entries.map((e) => e.name).join(', ')}
                    </Link>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="#cluster-ecosystem-map"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-inverse)] no-underline hover:opacity-90"
              >
                Explore Table A1 mapping
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
              <a
                href="#clusters-compare"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)]"
              >
                <GitCompareArrows aria-hidden="true" className="h-3.5 w-3.5" />
                Compare clusters
              </a>
            </div>
          </div>
        </Container>
      </SectionBand>

      <SectionJumpNav items={JUMP_ITEMS} />

      {loadError && (
        <SectionBand surface="canvas">
          <Container variant="explorer">
            <ErrorFallback
              title="Unable to load Cluster Explorer index"
              message={loadError}
              onRetry={() => window.location.reload()}
            />
          </Container>
        </SectionBand>
      )}

      {!loadError && !sectorIndex && (
        <SectionBand surface="canvas">
          <Container variant="explorer">
            <SkeletonBlock heightClass="h-96" label="Loading 17-cluster Table A1 ecosystems" />
          </Container>
        </SectionBand>
      )}

      {sectorIndex && (
        <>
          <SectionBand surface="canvas" className="py-7 sm:py-9">
            <Container variant="explorer">
              <SectorClusterRelationshipExplorer
                id="cluster-ecosystem-map"
                clusters={sectorIndex.clusters}
                industries={sectorIndex.industries}
              />
            </Container>
          </SectionBand>

          <SectionBand surface="recessed" className="py-7 sm:py-9">
            <Container variant="explorer">
              <ChartFrame
                id="cluster-rankings"
                question={`How do all 17 industry clusters compare on ${activeMetricDisplay.label.toLowerCase()}?`}
                takeaway={
                  explanationLevel === 'eli5'
                    ? `${activeMetricDisplay.headlineNote} Dashed line marks the worldwide ${activeMetricSpec.globalBenchmark}% level.`
                    : `${activeMetricSpec.higherInterpretation} Remember: cluster metrics come directly from firm-level Table A1 samples, not averaged from industry cards.`
                }
                unitAndHorizon={`${activeMetricSpec.unit} (${activeMetricSpec.timePeriod})`}
                precision={activeMetricSpec.precision}
                uncertainty={activeMetricSpec.uncertainty}
                provenanceRecords={[
                  buildAggregateSectorProvenanceRecord(
                    'industry_cluster',
                    selectedMetric,
                    rankedClusters.length,
                  ),
                ]}
                accessibleSummary={`Ranked bar chart comparing all 17 WEF Table A1 industry clusters on ${activeMetricDisplay.label} against Global ${activeMetricSpec.globalBenchmark}%.`}
                tableRows={rankedClusters}
                tableColumns={rankTableColumns}
                getRowKey={(r) => r.profileId}
                controls={
                  <div className="flex min-w-0 max-w-full flex-wrap items-end gap-3">
                    <div className="min-w-0 max-w-full">
                      <Select
                        label="Ranking indicator"
                        value={selectedMetric}
                        options={SECTOR_RANKABLE_METRICS.map((key) => ({
                          value: key,
                          label: getGeoMetricDisplay(key, explanationLevel).label,
                        }))}
                        onChange={(e) =>
                          updateParam({
                            metric: e.target.value,
                            sort: e.target.value,
                          })
                        }
                      />
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        updateParam({ dir: sortDir === 'desc' ? 'asc' : 'desc' })
                      }
                    >
                      <ArrowDownUp aria-hidden="true" className="h-3.5 w-3.5" />
                      {sortDir === 'desc' ? 'Highest first' : 'Lowest first'}
                    </Button>
                  </div>
                }
                legend={
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <span>
                      Dashed vertical marker: Global{' '}
                      <strong className="font-tabular text-[var(--text-primary)]">
                        {activeMetricSpec.globalBenchmark}%
                      </strong>
                    </span>
                    <span>
                      Equal values share tied rank (=N); direct Table A1 samples never averaged across subsectors
                    </span>
                  </div>
                }
              >
                <div className="space-y-2.5">
                  {assignTiedRanks(
                    rankedClusters,
                    (r) => r.metrics[selectedMetric].value,
                    activeMetricSpec.precision === 'explicitly_published' ? 0 : 1,
                  ).map(({ item: entry, displayRank, isTied }) => {
                    const val = entry.metrics[selectedMetric].value;
                    const deltaPp =
                      val !== null
                        ? computePercentagePointDelta(val, activeMetricSpec.globalBenchmark)
                        : null;
                    return (
                      <div
                        key={entry.slug}
                        className="grid grid-cols-1 gap-1.5 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 sm:grid-cols-12 sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-2 sm:col-span-4">
                          <span className="font-tabular w-7 shrink-0 text-xs font-medium text-[var(--text-muted)]">
                            {isTied ? `=${displayRank}.` : `${displayRank}.`}
                          </span>
                          <Link
                            to={`/clusters/${entry.slug}`}
                            className="text-xs font-semibold leading-snug break-words text-[var(--accent-primary)] no-underline hover:underline"
                          >
                            {entry.name}
                          </Link>
                        </div>

                        <div className="min-w-0 sm:col-span-6">
                          <PercentageBarTrack
                            value={val}
                            benchmarkPct={activeMetricSpec.globalBenchmark}
                            barColor="var(--accent-primary)"
                          />
                        </div>

                        <div className="font-tabular flex items-baseline justify-end gap-2 text-xs sm:col-span-2">
                          <strong className="text-sm text-[var(--text-primary)]">
                            {val !== null
                              ? formatMetricValue(val, {
                                  unit: '%',
                                  precision: activeMetricSpec.precision,
                                  decimals:
                                    activeMetricSpec.precision === 'explicitly_published' ? 0 : 1,
                                })
                              : 'Unavailable'}
                          </strong>
                          {deltaPp !== null && (
                            <span className="text-[11px] text-[var(--text-muted)]">
                              {formatSignedPpDelta(deltaPp)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  <div className="grid grid-cols-1 gap-1.5 px-3 sm:grid-cols-12">
                    <div className="hidden sm:block sm:col-span-4" />
                    <div className="min-w-0 sm:col-span-6">
                      <PercentageAxisTicks />
                    </div>
                  </div>
                </div>
              </ChartFrame>
            </Container>
          </SectionBand>

          <SectionBand surface="canvas" className="py-7 sm:py-9">
            <Container variant="explorer">
              <ProfileComparisonPanel
                id="clusters-compare"
                profileType="industry_cluster"
                compareSlugs={compareSlugs}
                summaryEntries={sectorIndex.clusters}
                loadedProfiles={comparedProfiles}
                isLoading={compareLoading}
                error={compareError}
                presets={CLUSTER_COMPARE_PRESETS}
                onRemoveSlug={(slug) =>
                  updateParam({
                    compare:
                      compareSlugs.filter((s) => s !== slug).length > 0
                        ? compareSlugs.filter((s) => s !== slug).join(',')
                        : null,
                  })
                }
                onClearAll={() => updateParam({ compare: null })}
              />
            </Container>
          </SectionBand>

          <SectionBand surface="recessed" id="cluster-directory" className="py-7 sm:py-9">
            <Container variant="explorer">
              <div className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                      All 17 Table A1 Industry Cluster Profiles
                    </h2>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Search ecosystems by name, constituent industry, top skill, or growing role.
                    </p>
                  </div>
                  {hasFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        updateParam({ q: null, metric: null, sort: null, dir: null })
                      }
                    >
                      <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                      Reset filters
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:grid-cols-2">
                  <SearchInput
                    label="Search clusters & constituent industries"
                    placeholder="e.g. Healthcare, Transport, Consumer, Electric…"
                    value={query}
                    onChange={(e) => updateParam({ q: e.target.value || null })}
                    onClear={() => updateParam({ q: null })}
                  />

                  <div className="flex min-w-0 items-end gap-2">
                    <div className="min-w-0 flex-1">
                      <Select
                        label="Sort directory by"
                        value={sortBy}
                        options={[
                          { value: 'name', label: 'Alphabetical (A–Z)' },
                          ...SECTOR_RANKABLE_METRICS.map((key) => ({
                            value: key,
                            label: getGeoMetricDisplay(key, explanationLevel).label,
                          })),
                        ]}
                        onChange={(e) => updateParam({ sort: e.target.value })}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      aria-label={sortDir === 'desc' ? 'Switch to ascending order' : 'Switch to descending order'}
                      onClick={() => updateParam({ dir: sortDir === 'desc' ? 'asc' : 'desc' })}
                    >
                      <ArrowDownUp aria-hidden="true" className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <ExplorerDirectoryToolbar
                  entityPluralLabel="industry clusters"
                  rangeStart={dirPagination.rangeStart}
                  rangeEnd={dirPagination.rangeEnd}
                  totalItems={dirPagination.totalItems}
                  viewMode={dirView}
                  onViewModeChange={setDirView}
                  showAll={dirPagination.showAll}
                  onToggleShowAll={() => dirPagination.setShowAll((p) => !p)}
                  pageSize={17}
                />

                {filteredClusters.length === 0 ? (
                  <EmptyState
                    title="No industry clusters matched your search"
                    description="Try clearing your search input to browse all 17 Table A1 clusters."
                    actionLabel="Clear search"
                    onAction={() => updateParam({ q: null })}
                  />
                ) : dirView === 'cards' ? (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {dirPagination.visibleItems.map((entry) => {
                      const isCompared = compareSlugs.includes(entry.slug);
                      return (
                        <article
                          key={entry.profileId}
                          className="flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="inline-block rounded-[var(--radius-pill)] bg-[var(--bg-recessed)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                                  {entry.relatedIndustrySlugs.length}{' '}
                                  {entry.relatedIndustrySlugs.length === 1
                                    ? 'constituent industry'
                                    : 'constituent industries'}
                                </span>
                                <h3 className="font-editorial mt-1.5 text-lg font-semibold leading-snug text-[var(--text-primary)]">
                                  <Link
                                    to={`/clusters/${entry.slug}`}
                                    className="no-underline hover:text-[var(--accent-primary)] hover:underline"
                                  >
                                    {entry.name}
                                  </Link>
                                </h3>
                                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                                  pp. {entry.sourcePages[0]}–{entry.sourcePages[1]}
                                </p>
                              </div>
                              <BookmarkButton
                                id={entry.profileId}
                                category="profile"
                                title={entry.name}
                                route={`/clusters/${entry.slug}`}
                                compact
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-2.5 border-y border-[var(--border-subtle)] py-2.5 text-xs">
                              <div>
                                <p className="text-[11px] text-[var(--text-muted)]">
                                  {getGeoMetricDisplay('labourChurnPct', explanationLevel).label}
                                </p>
                                <p className="font-tabular text-xl font-bold text-[var(--text-primary)]">
                                  {entry.metrics.labourChurnPct.value ?? 'N/A'}%
                                </p>
                              </div>
                              <div>
                                <p className="text-[11px] text-[var(--text-muted)]">
                                  {getGeoMetricDisplay('skillDisruptionPct', explanationLevel).label}
                                </p>
                                <p className="font-tabular text-xl font-bold text-[var(--text-primary)]">
                                  {entry.metrics.skillDisruptionPct.value ?? 'N/A'}%
                                </p>
                              </div>
                            </div>

                            <div className="space-y-1 text-xs text-[var(--text-secondary)]">
                              <p className="line-clamp-2">
                                <strong className="text-[var(--text-primary)]">Covers:</strong>{' '}
                                {entry.relatedIndustryNames.join(' · ')}
                              </p>
                              <p className="leading-snug">
                                <strong className="text-[var(--text-primary)]">Top rising skill:</strong>{' '}
                                {entry.highlights.topRisingSkillName} (~
                                {entry.highlights.topRisingSkillSharePct.toFixed(1)}%)
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <Link
                              to={`/clusters/${entry.slug}`}
                              className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                            >
                              View cluster profile
                              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                            </Link>
                            <div className="flex items-center gap-2">
                              <PrecisionBadge
                                precision="mixed"
                                compact
                                mixedDetails="Expected job changes & skill shift headlines use explicitly published integers; top rising skill share (~±0.5 pp) derives from PDF vector bars."
                              />
                              <Button
                                type="button"
                                size="sm"
                                variant={isCompared ? 'primary' : 'secondary'}
                                onClick={() => toggleCompareSlug(entry.slug)}
                              >
                                {isCompared ? 'Selected' : 'Compare'}
                              </Button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs uppercase text-[var(--text-muted)]">
                        <tr>
                          <th className="p-3">Cluster</th>
                          <th className="p-3 text-right">Industries</th>
                          <th className="p-3 text-right">Job changes</th>
                          <th className="p-3 text-right">Skill shift</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {dirPagination.visibleItems.map((entry) => {
                          const isCompared = compareSlugs.includes(entry.slug);
                          return (
                            <tr key={entry.profileId}>
                              <td className="p-3 font-semibold text-[var(--accent-primary)]">
                                <Link
                                  to={`/clusters/${entry.slug}`}
                                  className="no-underline hover:underline"
                                >
                                  {entry.name}
                                </Link>
                              </td>
                              <td className="font-tabular p-3 text-right text-xs">
                                {entry.relatedIndustrySlugs.length}
                              </td>
                              <td className="font-tabular p-3 text-right font-semibold">
                                {entry.metrics.labourChurnPct.value ?? 'N/A'}%
                              </td>
                              <td className="font-tabular p-3 text-right">
                                {entry.metrics.skillDisruptionPct.value ?? 'N/A'}%
                              </td>
                              <td className="p-3 text-right">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant={isCompared ? 'primary' : 'secondary'}
                                  onClick={() => toggleCompareSlug(entry.slug)}
                                >
                                  {isCompared ? 'Comparing' : 'Compare'}
                                </Button>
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
                  onPageChange={dirPagination.setPage}
                  showAll={dirPagination.showAll}
                  entityPluralLabel="industry clusters"
                />
              </div>
            </Container>
          </SectionBand>

          <SectionBand surface="canvas" className="py-7 sm:py-9">
            <Container variant="explorer">
              <StatusBanner tone="info" title="Table A1 Cluster Policy & Aggregation Rule">
                <p className="text-xs sm:text-sm">{vocab.clusterDistinction}</p>
              </StatusBanner>
            </Container>
          </SectionBand>
        </>
      )}
    </>
  );
}
