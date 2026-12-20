import { RelatedStoryCallout } from '@/components/navigation/RelatedStoryCallout';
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
import { IndustryLandscapeScatter } from '@/components/charts/IndustryLandscapeScatter';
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
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { Button } from '@/components/ui/Button';
import { SearchInput, Select } from '@/components/ui/Controls';
import { loadPart2Profile } from '@/lib/data/client';
import { parseCompareParam } from '@/lib/data/compareParams';
import {
  assignTiedRanks,
  buildAggregateSectorProvenanceRecord,
  computePercentagePointDelta,
  computeSectorHeadlineSummary,
  filterAndSortSectorEntries,
  formatSignedPpDelta,
  GEO_METRIC_SPECS,
  getGeoMetricDisplay,
  getSectorUiVocabulary,
  INDUSTRY_COMPARE_PRESETS,
  loadSectorExplorerIndex,
  SECTOR_RANKABLE_METRICS,
  type SectorExplorerIndex,
  type SectorMetricKey,
  type SectorSortKey,
  type SectorSummaryEntry,
} from '@/lib/data/stage7bSectorAdapter';
import { formatMetricValue, formatThresholdOperators } from '@/lib/formatting/metrics';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

const JUMP_ITEMS = [
  { id: 'industry-landscape', label: 'Jobs vs Skills Map' },
  { id: 'industry-rankings', label: 'Industry Rankings' },
  { id: 'industries-compare', label: 'Compare (3 Max)' },
  { id: 'industry-directory', label: '28-Industry Directory' },
  { id: 'industry-methodology', label: 'Scope & Limits' },
];

export function IndustriesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sectorIndex, setSectorIndex] = useState<SectorExplorerIndex | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [dirView, setDirView] = useState<DirectoryViewMode>('cards');
  const [showAllRanked, setShowAllRanked] = useState(false);
  const [loadedCompareMap, setLoadedCompareMap] = useState<Record<string, ProfileRecord>>({});
  const [compareError, setCompareError] = useState<string | null>(null);
  const explanationLevel = usePreferencesStore((s) => s.explanationLevel);
  const vocab = getSectorUiVocabulary(explanationLevel);

  const query = searchParams.get('q') ?? '';
  const rawMetric = (searchParams.get('metric') ?? 'labourChurnPct') as SectorMetricKey;
  const selectedMetric: SectorMetricKey = SECTOR_RANKABLE_METRICS.includes(rawMetric)
    ? rawMetric
    : 'labourChurnPct';
  const categoryFilter = searchParams.get('category') ?? 'all';
  const clusterFilter = searchParams.get('cluster') ?? 'all';
  const rawSort = (searchParams.get('sort') ?? selectedMetric) as SectorSortKey;
  const sortBy: SectorSortKey =
    rawSort === 'name' || rawSort in GEO_METRIC_SPECS ? rawSort : selectedMetric;
  const sortDir: 'asc' | 'desc' = searchParams.get('dir') === 'asc' ? 'asc' : 'desc';
  const selectedSlug = searchParams.get('selected') || null;
  const rawCompare = searchParams.get('compare') ?? '';

  const validSlugs = useMemo(
    () => (sectorIndex ? new Set(sectorIndex.industries.map((i) => i.slug)) : undefined),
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
        setLoadError(err instanceof Error ? err.message : 'Unable to load industry explorer index');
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

  // Lazy-load full Part II industry profile JSONs ONLY when 2 or 3 industries are compared
  useEffect(() => {
    if (missingCompareSlugs.length === 0) return;

    let active = true;
    Promise.all(missingCompareSlugs.map((slug) => loadPart2Profile('industry', slug)))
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
        setCompareError(err instanceof Error ? err.message : 'Unable to load compared industries');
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

  const categoryOptions = useMemo(() => {
    if (!sectorIndex) return [];
    const set = new Set<string>();
    for (const e of sectorIndex.industries) set.add(e.categoryGroup);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [sectorIndex]);

  const safeCategory =
    categoryFilter === 'all' || categoryOptions.includes(categoryFilter) ? categoryFilter : 'all';

  const safeCluster =
    clusterFilter === 'all' ||
    (sectorIndex?.clusters.some((c) => c.slug === clusterFilter) ?? false)
      ? clusterFilter
      : 'all';

  const filteredIndustries = useMemo(() => {
    if (!sectorIndex) return [];
    return filterAndSortSectorEntries(sectorIndex.industries, {
      query,
      categoryGroup: safeCategory,
      clusterSlug: safeCluster,
      sortBy,
      sortDir,
    });
  }, [sectorIndex, query, safeCategory, safeCluster, sortBy, sortDir]);

  const rankedIndustries = useMemo(() => {
    if (!sectorIndex) return [];
    return filterAndSortSectorEntries(sectorIndex.industries, {
      query: '',
      categoryGroup: safeCategory,
      sortBy: selectedMetric,
      sortDir,
    });
  }, [sectorIndex, safeCategory, selectedMetric, sortDir]);

  const dirPagination = useDirectoryPagination(
    filteredIndustries,
    12,
    `${query}|${safeCategory}|${safeCluster}|${sortBy}|${sortDir}`,
  );

  const comparedProfiles = useMemo(
    () =>
      compareSlugs
        .map((s) => loadedCompareMap[s])
        .filter((x): x is ProfileRecord => Boolean(x)),
    [compareSlugs, loadedCompareMap],
  );

  const headlineSummary = useMemo(
    () => (sectorIndex ? computeSectorHeadlineSummary(sectorIndex.industries) : null),
    [sectorIndex],
  );

  const activeMetricSpec = GEO_METRIC_SPECS[selectedMetric];
  const activeMetricDisplay = getGeoMetricDisplay(selectedMetric, explanationLevel);

  const hasFilters =
    query.trim() !== '' ||
    safeCategory !== 'all' ||
    safeCluster !== 'all' ||
    selectedMetric !== 'labourChurnPct' ||
    sortBy !== selectedMetric ||
    sortDir !== 'desc';

  const rankTableColumns: DataTableColumn<SectorSummaryEntry>[] = [
    {
      key: 'name',
      header: 'Industry',
      render: (r) => (
        <Link
          to={`/industries/${r.slug}`}
          className="font-semibold text-[var(--accent-primary)] no-underline hover:underline"
        >
          {r.name}
        </Link>
      ),
      sortValue: (r) => r.name,
    },
    {
      key: 'cluster',
      header: 'Table A1 Cluster',
      render: (r) =>
        r.relatedClusterSlugs[0] ? (
          <Link
            to={`/clusters/${r.relatedClusterSlugs[0]}`}
            className="text-xs text-[var(--text-secondary)] no-underline hover:underline"
          >
            {r.relatedClusterNames[0]}
          </Link>
        ) : (
          '—'
        ),
      sortValue: (r) => r.relatedClusterNames[0] ?? '',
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
                <Factory aria-hidden="true" className="h-4 w-4" />
                Industry Explorer · Part II Industry Profiles (pp. 249–304)
              </div>
              <Link
                to="/clusters"
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:border-[var(--accent-primary)]"
              >
                <Layers aria-hidden="true" className="h-3.5 w-3.5" />
                Explore 17 Table A1 Clusters
              </Link>
            </div>

            <div className="space-y-2">
              <h1 className="font-editorial editorial-title text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                How will different industries change by 2032?
              </h1>
              <AdaptiveProse
                levels={{
                  eli5: 'Not every business changes at the same speed. Here you can inspect all 28 industries in the report—showing how much employers expect jobs, skills, and AI use to shift, rather than promising what will definitely happen.',
                  simplified:
                    'Explore employer outlook profiles across all 28 WEF-profiled industries—comparing expected job changes, shifting skills, talent barriers, and AI expectations against Global benchmarks (surveyed employer expectations, not guaranteed outcomes).',
                  detailed:
                    'Interactive explorer covering all 28 Part II Industry Profiles (WEF Future of Jobs Report 2027, pp. 249–304). Surveyed cohorts reflect employers meeting the ≥20-response threshold; industry headcounts cited in Annex p. 110 are omitted here (VL-002).',
                }}
              />
            </div>

            {headlineSummary && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <p className="text-[11px] font-medium text-[var(--text-muted)]">
                    Published Industry Profiles
                  </p>
                  <p className="font-tabular mt-0.5 text-2xl font-bold text-[var(--text-primary)]">
                    {headlineSummary.total}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">Part II (pp. 249–304)</p>
                </div>

                {headlineSummary.highestChurn && headlineSummary.highestChurn.entries[0] && (
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                    <p className="text-[11px] font-medium text-[var(--text-muted)]">
                      Highest Expected Job Changes
                    </p>
                    <p className="font-tabular mt-0.5 text-2xl font-bold text-[var(--accent-primary)]">
                      {headlineSummary.highestChurn.value}%
                    </p>
                    <Link
                      to={`/industries/${headlineSummary.highestChurn.entries[0].slug}`}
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
                        to={`/industries/${headlineSummary.highestSkillDisruption.entries[0].slug}`}
                        className="mt-0.5 block text-[11px] font-medium leading-snug break-words text-[var(--text-secondary)] no-underline hover:underline"
                      >
                        {headlineSummary.highestSkillDisruption.entries.map((e) => e.name).join(', ')}
                      </Link>
                    </div>
                  )}

                {headlineSummary.highestExpansion && headlineSummary.highestExpansion.entries[0] && (
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                    <p className="text-[11px] font-medium text-[var(--text-muted)]">
                      {explanationLevel === 'detailed'
                        ? 'Highest Net Expansion Share'
                        : 'Most Firms Expecting Growth'}
                    </p>
                    <p className="font-tabular mt-0.5 text-2xl font-bold text-[var(--data-growth)]">
                      {headlineSummary.highestExpansion.value}%
                    </p>
                    <Link
                      to={`/industries/${headlineSummary.highestExpansion.entries[0].slug}`}
                      className="mt-0.5 block text-[11px] font-medium leading-snug break-words text-[var(--text-secondary)] no-underline hover:underline"
                    >
                      {headlineSummary.highestExpansion.entries.map((e) => e.name).join(', ')}
                    </Link>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="#industry-directory"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-inverse)] no-underline hover:opacity-90"
              >
                Explore 28 industries
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
              <a
                href="#industries-compare"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)]"
              >
                <GitCompareArrows aria-hidden="true" className="h-3.5 w-3.5" />
                Compare industries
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
              title="Unable to load Industry Explorer index"
              message={loadError}
              onRetry={() => window.location.reload()}
            />
          </Container>
        </SectionBand>
      )}

      {!loadError && !sectorIndex && (
        <SectionBand surface="canvas">
          <Container variant="explorer">
            <SkeletonBlock heightClass="h-96" label="Loading 28-industry datasets" />
          </Container>
        </SectionBand>
      )}

      {sectorIndex && (
        <>
          <SectionBand surface="canvas" className="py-7 sm:py-9">
            <Container variant="explorer">
              <h2 className="sr-only">28-Industry Jobs vs. Skills Landscape Scatter</h2>
              <IndustryLandscapeScatter
                id="industry-landscape"
                entries={sectorIndex.industries}
                globalChurnPct={sectorIndex.globalBenchmarks.labourChurnPct}
                globalSkillDisruptionPct={sectorIndex.globalBenchmarks.skillDisruptionPct}
                selectedSlug={selectedSlug}
                onSelectSlug={(slug) => updateParam({ selected: slug })}
                compareSlugs={compareSlugs}
                onToggleCompare={toggleCompareSlug}
                activeCategoryFilter={safeCategory}
                onCategoryFilterChange={(cat) => updateParam({ category: cat })}
              />
            </Container>
          </SectionBand>

          <SectionBand surface="recessed" className="py-7 sm:py-9">
            <Container variant="explorer">
              <h2 className="sr-only">Industry Rankings Across All 7 Metrics</h2>
              <ChartFrame
                id="industry-rankings"
                question={`How do all 28 industries rank on ${activeMetricDisplay.label.toLowerCase()}?`}
                takeaway={
                  explanationLevel === 'eli5'
                    ? `${activeMetricDisplay.headlineNote} Dashed line marks the worldwide ${activeMetricSpec.globalBenchmark}% level.`
                    : `${activeMetricSpec.higherInterpretation} Dashed reference marks the Global benchmark (${activeMetricSpec.globalBenchmark}%).`
                }
                unitAndHorizon={`${activeMetricSpec.unit} (${activeMetricSpec.timePeriod})`}
                precision={activeMetricSpec.precision}
                uncertainty={activeMetricSpec.uncertainty}
                provenanceRecords={[
                  buildAggregateSectorProvenanceRecord(
                    'industry',
                    selectedMetric,
                    rankedIndustries.length,
                    safeCategory,
                  ),
                ]}
                accessibleSummary={`Ranked bar chart of industries on ${activeMetricDisplay.label} compared against Global ${activeMetricSpec.globalBenchmark}%.`}
                tableRows={rankedIndustries}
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
                    {rankedIndustries.length > 10 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowAllRanked((prev) => !prev)}
                      >
                        {showAllRanked
                          ? 'Show Top 10'
                          : `Show all ${rankedIndustries.length} industries`}
                      </Button>
                    )}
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
                      Equal values share tied rank (=N); A–Z tie-break only orders visually{' '}
                      {activeMetricSpec.precision !== 'explicitly_published'
                        ? '(differences within extraction tolerance do not imply confirmed rank gaps)'
                        : '(neutral bar colour avoids good/bad score judgment)'}
                    </span>
                  </div>
                }
              >
                <div className="space-y-2.5">
                  {assignTiedRanks(
                    rankedIndustries,
                    (r) => r.metrics[selectedMetric].value,
                    activeMetricSpec.precision === 'explicitly_published' ? 0 : 1,
                  )
                    .slice(0, showAllRanked ? rankedIndustries.length : 10)
                    .map(({ item: entry, displayRank, isTied }) => {
                      const metricVal = entry.metrics[selectedMetric];
                      const val = metricVal.value;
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
                              to={`/industries/${entry.slug}`}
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
                id="industries-compare"
                profileType="industry"
                compareSlugs={compareSlugs}
                summaryEntries={sectorIndex.industries}
                loadedProfiles={comparedProfiles}
                isLoading={compareLoading}
                error={compareError}
                presets={INDUSTRY_COMPARE_PRESETS}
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

          <SectionBand surface="recessed" id="industry-directory" className="py-7 sm:py-9">
            <Container variant="explorer">
              <div className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                      Complete 28-Industry Directory
                    </h2>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Search across industry names, aliases, core skills, and growing roles, or filter
                      by Table A1 Cluster.
                    </p>
                  </div>
                  {hasFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        updateParam({
                          q: null,
                          category: null,
                          cluster: null,
                          metric: null,
                          sort: null,
                          dir: null,
                        })
                      }
                    >
                      <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                      Reset filters
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="min-w-0">
                    <SearchInput
                      label="Search industries, roles & skills"
                      placeholder="e.g. Aviation, Energy, AI, Nursing…"
                      value={query}
                      onChange={(e) => updateParam({ q: e.target.value || null })}
                      onClear={() => updateParam({ q: null })}
                    />
                  </div>

                  <div className="min-w-0">
                    <Select
                      label="Sector group"
                      value={safeCategory}
                      options={[
                        { value: 'all', label: `All groups (${sectorIndex.industries.length})` },
                        ...categoryOptions.map((c) => ({ value: c, label: c })),
                      ]}
                      onChange={(e) => updateParam({ category: e.target.value })}
                    />
                  </div>

                  <div className="min-w-0">
                    <Select
                      label="Table A1 Cluster"
                      value={safeCluster}
                      options={[
                        { value: 'all', label: 'All 17 Table A1 clusters' },
                        ...sectorIndex.clusters.map((c) => ({
                          value: c.slug,
                          label: `${c.name} (${c.relatedIndustrySlugs.length})`,
                        })),
                      ]}
                      onChange={(e) => updateParam({ cluster: e.target.value })}
                    />
                  </div>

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
                  entityPluralLabel="industries"
                  rangeStart={dirPagination.rangeStart}
                  rangeEnd={dirPagination.rangeEnd}
                  totalItems={dirPagination.totalItems}
                  viewMode={dirView}
                  onViewModeChange={setDirView}
                  showAll={dirPagination.showAll}
                  onToggleShowAll={() => dirPagination.setShowAll((p) => !p)}
                  pageSize={12}
                />

                {filteredIndustries.length === 0 ? (
                  <EmptyState
                    title="No industries match your active filters"
                    description="Try clearing the search query or selecting all Table A1 clusters."
                    actionLabel="Reset filters"
                    onAction={() =>
                      updateParam({ q: null, category: null, cluster: null })
                    }
                  />
                ) : dirView === 'cards' ? (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {dirPagination.visibleItems.map((entry) => {
                      const isCompared = compareSlugs.includes(entry.slug);
                      return (
                        <article
                          key={entry.profileId}
                          className="flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 transition-colors hover:border-[var(--border-accent-soft)]"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <span className="inline-block rounded-[var(--radius-pill)] bg-[var(--bg-recessed)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                                  UI Group: {entry.categoryGroup}
                                </span>
                                <h3 className="font-editorial mt-1.5 text-lg font-semibold leading-snug text-[var(--text-primary)]">
                                  <Link
                                    to={`/industries/${entry.slug}`}
                                    className="no-underline hover:text-[var(--accent-primary)] hover:underline"
                                  >
                                    {entry.name}
                                  </Link>
                                </h3>
                                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                                  Cluster:{' '}
                                  {entry.relatedClusterSlugs[0] ? (
                                    <Link
                                      to={`/clusters/${entry.relatedClusterSlugs[0]}`}
                                      className="text-[var(--accent-primary)] underline decoration-[var(--accent-primary)]/40 underline-offset-2 hover:decoration-[var(--accent-primary)]"
                                    >
                                      {entry.relatedClusterNames[0]}
                                    </Link>
                                  ) : (
                                    'Unmapped'
                                  )}{' '}
                                  · pp. {entry.sourcePages[0]}–{entry.sourcePages[1]}
                                </p>
                              </div>

                              <BookmarkButton
                                id={entry.profileId}
                                category="profile"
                                title={entry.name}
                                route={`/industries/${entry.slug}`}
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
                              <div>
                                <p className="text-[11px] text-[var(--text-muted)]">
                                  {getGeoMetricDisplay('aiMacrotrendPct', explanationLevel).shortLabel} (~±0.5 pp)
                                </p>
                                <p className="font-tabular font-semibold text-[var(--text-primary)]">
                                  {formatMetricValue(entry.metrics.aiMacrotrendPct.value, {
                                    unit: '%',
                                    precision: entry.metrics.aiMacrotrendPct.precision,
                                    decimals: 1,
                                  })}
                                </p>
                              </div>
                              <div>
                                <p className="text-[11px] text-[var(--text-muted)]">
                                  {getGeoMetricDisplay('workforceIncreasePct', explanationLevel).shortLabel}
                                </p>
                                <p className="font-tabular font-semibold text-[var(--text-primary)]">
                                  {entry.metrics.workforceIncreasePct.value ?? 'N/A'}%
                                </p>
                              </div>
                            </div>

                            <div className="space-y-1 text-xs text-[var(--text-secondary)]">
                              <p className="leading-snug">
                                <strong className="text-[var(--text-primary)]">Top rising skill:</strong>{' '}
                                {entry.highlights.topRisingSkillName} (~
                                {entry.highlights.topRisingSkillSharePct.toFixed(1)}%)
                              </p>
                              <p className="leading-snug">
                                <strong className="text-[var(--text-primary)]">Top published key role:</strong>{' '}
                                {entry.highlights.topRoleName} (
                                {entry.highlights.topRoleNetGrowthPp > 0
                                  ? `+${entry.highlights.topRoleNetGrowthPp}%`
                                  : entry.highlights.topRoleNetGrowthPp < 0
                                    ? `−${Math.abs(entry.highlights.topRoleNetGrowthPp)}%`
                                    : '0%'}
                                )
                              </p>
                            </div>

                            {(entry.keyRolesCount < 6 || entry.hasMissingRoleBenchmarks) && (
                              <p className="text-[11px] text-[var(--data-warning)]">
                                Note:{' '}
                                {entry.keyRolesCount < 6
                                  ? `${entry.keyRolesCount} published key roles (<6 standard threshold). `
                                  : ''}
                                {entry.hasMissingRoleBenchmarks
                                  ? 'Some role Global benchmarks not published in source.'
                                  : ''}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <Link
                              to={`/industries/${entry.slug}`}
                              className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                            >
                              View profile
                              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                            </Link>
                            <div className="flex items-center gap-2">
                              <PrecisionBadge
                                precision="mixed"
                                compact
                                mixedDetails="Card combines published headline integers (job changes, skill shift, workforce growth) with PDF vector-calibrated estimates (~±0.5 pp for AI transformation and top rising skill)."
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
                          <th className="p-3">Industry</th>
                          <th className="p-3">Cluster</th>
                          <th className="p-3 text-right">Job changes</th>
                          <th className="p-3 text-right">Skill shift</th>
                          <th className="p-3 text-right">AI trend</th>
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
                                  to={`/industries/${entry.slug}`}
                                  className="no-underline hover:underline"
                                >
                                  {entry.name}
                                </Link>
                              </td>
                              <td className="p-3 text-xs text-[var(--text-secondary)]">
                                {entry.relatedClusterSlugs[0] ? (
                                  <Link
                                    to={`/clusters/${entry.relatedClusterSlugs[0]}`}
                                    className="no-underline hover:underline"
                                  >
                                    {entry.relatedClusterNames[0]}
                                  </Link>
                                ) : (
                                  '—'
                                )}
                              </td>
                              <td className="font-tabular p-3 text-right font-semibold">
                                {entry.metrics.labourChurnPct.value ?? 'N/A'}%
                              </td>
                              <td className="font-tabular p-3 text-right">
                                {entry.metrics.skillDisruptionPct.value ?? 'N/A'}%
                              </td>
                              <td className="font-tabular p-3 text-right">
                                {entry.metrics.aiMacrotrendPct.value ?? 'N/A'}%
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
                  entityPluralLabel="industries"
                />
              </div>
            </Container>
          </SectionBand>

          <SectionBand surface="canvas" id="industry-methodology" className="py-7 sm:py-9">
            <Container variant="explorer">
              <div className="space-y-4">
                <StatusBanner tone="info" title="About survey respondents vs. metric denominators">
                  <p className="text-xs sm:text-sm">
                    {formatThresholdOperators(vocab.headcountRule, explanationLevel)}{' '}
                    Survey respondents are employers operating in each sector (multi-industry firms
                    could respond across up to three sectors where they held{' '}
                    {formatThresholdOperators('>=100', explanationLevel)} staff). Metric denominators
                    remain separate: job changes measure{' '}
                    <strong>covered roles</strong>, skill shifts measure{' '}
                    <strong>evaluated core skills</strong>, and AI/expansion/constraint cards measure{' '}
                    <strong>surveyed employers</strong> (VL-023).
                  </p>
                </StatusBanner>

                <details className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <summary className="cursor-pointer text-xs font-semibold text-[var(--accent-primary)] sm:text-sm">
                    {explanationLevel === 'detailed'
                      ? 'Technical Scope, Extraction Caveats & Ledger Coverage (VL-002, VL-017, VL-018, VL-020, VL-021, VL-023)'
                      : 'About missing role benchmarks, rounding & survey limits'}
                  </summary>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs text-[var(--text-secondary)]">
                    <li>
                      <strong>No sector worker headcounts (VL-002):</strong> Part II industry dossiers
                      omit total employee headcount numbers per industry, so percentage shares must not
                      be summed into global worker totals.
                    </li>
                    <li>
                      <strong>Shorter role lists (VL-017):</strong> Institutional and private investors
                      publishes 4 key roles and Water and waste management publishes 3 key roles rather
                      than 6.
                    </li>
                    <li>
                      <strong>Missing Aviation role benchmarks (VL-018):</strong> Commercial pilots
                      and Flight attendants lack Global net growth benchmarks in the PDF (rendered as
                      Unavailable, never 0%).
                    </li>
                    <li>
                      <strong>0.0% AI productivity buckets (VL-020) &amp; rounding (VL-021):</strong>{' '}
                      Government/non-profit, Media/entertainment/sport, and Insurance/asset management
                      contain 0.0% AI productivity response buckets; some stacked workforce training bars
                      sum to 99%–101% due to WEF whole-percentage rounding.
                    </li>
                  </ul>
                </details>
              </div>
            </Container>
          </SectionBand>
        </>
      )}
      <RelatedStoryCallout
        storyId="ST-14"
        slug="retail-manufacturing-green-transition"
        title="How Retail, Factories & Clean Energy Adapt Together"
        reason="A plain-language tour of churn, upskilling, and climate shifts across non-office sectors."
      />
    </>
  );
}
