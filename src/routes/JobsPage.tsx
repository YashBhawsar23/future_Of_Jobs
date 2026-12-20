import { RelatedStoryCallout } from '@/components/navigation/RelatedStoryCallout';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  GitCompareArrows,
  Plane,
  RotateCcw,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { OccupationBarbellList } from '@/components/charts/EditorialVisuals';
import { MissingValueBlock, PrecisionBadge } from '@/components/data/PrecisionBadge';
import { AdaptiveProse } from '@/components/education/ExplanationSystem';
import {
  EmptyState,
  ErrorFallback,
  SkeletonBlock,
  StatusBanner,
} from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { SectionJumpNav } from '@/components/navigation/SectionJumpNav';
import { Button } from '@/components/ui/Button';
import {
  ExplorerDirectoryPagination,
  ExplorerDirectoryToolbar,
  useDirectoryPagination,
  type DirectoryViewMode,
} from '@/components/data/ExplorerDirectoryControls';
import { SearchInput, SegmentedControl, Select } from '@/components/ui/Controls';
import {
  loadPart1Dataset,
  loadPart2SharedDataset,
  type Part1DatasetMap,
  type Part2SharedMap,
} from '@/lib/data/client';
import { normalizeCompareIds, parseCompareParam } from '@/lib/data/compareParams';
import {
  checkOccupationsComparable,
  filterAndSortOccupations,
  getUniqueJobFamilies,
  getUnmatchedAviationRoles,
  toComparisonRow,
  type JobMetricMode,
  type JobOutlookFilter,
  type JobSortKey,
} from '@/lib/data/stage6JobsAdapter';
import { formatMetricValue } from '@/lib/formatting/metrics';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

const OUTLOOK_OPTIONS: JobOutlookFilter[] = ['all', 'growing', 'declining', 'stable'];
const METRIC_OPTIONS: JobMetricMode[] = ['percentage', 'millions'];
const SORT_OPTIONS: JobSortKey[] = ['netDesc', 'netAsc', 'createdDesc', 'displacedDesc', 'name'];
const LIMIT_OPTIONS = ['5', '10', '20', '50', 'all'] as const;

const JUMP_ITEMS = [
  { id: 'jobs-ranking', label: 'Ranking Chart' },
  { id: 'jobs-compare', label: 'Compare Roles' },
  { id: 'jobs-directory', label: 'All 158 Roles' },
  { id: 'aviation-vl018', label: 'Aviation Exclusion Note' },
];

export function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobsData, setJobsData] = useState<Part1DatasetMap['occupations'] | null>(null);
  const [entityLinks, setEntityLinks] = useState<Part2SharedMap['entity-relationships'] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const initialCompare = parseCompareParam(searchParams.get('compare'));
  const [compareIds, setCompareIds] = useState<string[]>(
    initialCompare.length > 0
      ? initialCompare
      : ['nurses', 'agricultural-workers'],
  );
  const [dirView, setDirView] = useState<DirectoryViewMode>('cards');
  const { bookmarks, toggleBookmark } = usePreferencesStore();

  const rawOutlook = searchParams.get('outlook') ?? 'all';
  const outlook: JobOutlookFilter = OUTLOOK_OPTIONS.includes(rawOutlook as JobOutlookFilter)
    ? (rawOutlook as JobOutlookFilter)
    : 'all';

  const rawMetric = searchParams.get('metric') ?? 'percentage';
  const metric: JobMetricMode = METRIC_OPTIONS.includes(rawMetric as JobMetricMode)
    ? (rawMetric as JobMetricMode)
    : 'percentage';

  const rawSort = searchParams.get('sort') ?? 'netDesc';
  const sortBy: JobSortKey = SORT_OPTIONS.includes(rawSort as JobSortKey)
    ? (rawSort as JobSortKey)
    : 'netDesc';

  const rawLimit = searchParams.get('limit') ?? '10';
  const limit = LIMIT_OPTIONS.includes(rawLimit as (typeof LIMIT_OPTIONS)[number]) ? rawLimit : '10';

  const query = searchParams.get('q') ?? '';
  const jobFamily = searchParams.get('family') ?? 'all';

  const updateParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(updates)) {
      if (
        !v ||
        v === 'all' ||
        (k === 'metric' && v === 'percentage') ||
        (k === 'sort' && v === 'netDesc') ||
        (k === 'limit' && v === '10')
      ) {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    }
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      loadPart1Dataset('occupations'),
      loadPart2SharedDataset('entity-relationships'),
    ])
      .then(([j, er]) => {
        if (!active) return;
        setJobsData(j);
        setEntityLinks(er);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load occupations dataset');
      });
    return () => {
      active = false;
    };
  }, []);

  const uniqueFamilies = useMemo(
    () => (jobsData ? getUniqueJobFamilies(jobsData.occupations) : []),
    [jobsData],
  );
  const safeFamily = jobFamily === 'all' || uniqueFamilies.includes(jobFamily) ? jobFamily : 'all';

  const filtered = useMemo(() => {
    if (!jobsData) return [];
    return filterAndSortOccupations(jobsData.occupations, {
      query,
      outlook,
      metric,
      sortBy,
      jobFamily: safeFamily,
    });
  }, [jobsData, query, outlook, metric, sortBy, safeFamily]);

  const limitNum = limit === 'all' ? filtered.length : Number(limit);
  const chartSlice = filtered.slice(0, limitNum);
  const aviationUnmatched = getUnmatchedAviationRoles(entityLinks);

  const comparedRoles = useMemo(() => {
    if (!jobsData) return [];
    const validIds = new Set(jobsData.occupations.map((o) => o.id));
    return normalizeCompareIds(compareIds, validIds, 3)
      .map((id) => jobsData.occupations.find((o) => o.id === id))
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [jobsData, compareIds]);

  const compareCheck = checkOccupationsComparable(comparedRoles);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return normalizeCompareIds([...prev.slice(1), id], undefined, 3);
      return normalizeCompareIds([...prev, id], undefined, 3);
    });
  };

  const resetFilters = () => setSearchParams({}, { replace: true });
  const hasFilters =
    outlook !== 'all' ||
    metric !== 'percentage' ||
    sortBy !== 'netDesc' ||
    query.trim() !== '' ||
    safeFamily !== 'all';

  const counts = useMemo(() => {
    if (!jobsData) {
      return metric === 'millions'
        ? { all: 30, growing: 15, stable: 0, declining: 15 }
        : { all: 158, growing: 128, stable: 4, declining: 26 };
    }
    const scoped = jobsData.occupations.filter((o) => {
      if (safeFamily !== 'all' && o.jobFamily !== safeFamily) return false;
      if (metric === 'millions' && typeof o.absNetMillions?.value !== 'number') return false;
      return true;
    });
    return {
      all: scoped.length,
      growing: scoped.filter((o) => o.outlookGroup === 'growing').length,
      stable: scoped.filter((o) => o.outlookGroup === 'stable').length,
      declining: scoped.filter((o) => o.outlookGroup === 'declining').length,
    };
  }, [jobsData, metric, safeFamily]);

  const dirPagination = useDirectoryPagination(
    filtered,
    12,
    `${query}|${outlook}|${metric}|${sortBy}|${safeFamily}`,
  );

  return (
    <>
      <SectionBand
        surface="primary"
        bordered={false}
        className="bg-[linear-gradient(180deg,var(--bg-hero-wash)_0%,var(--bg-surface)_100%)] py-8 sm:py-12"
      >
        <Container variant="explorer">
          <div className="space-y-5">
            <div className="max-w-4xl space-y-3 sm:space-y-4">
              <span className="editorial-kicker">
                <Briefcase aria-hidden="true" className="h-3.5 w-3.5" />
                Jobs Explorer · 158 Job Roles
              </span>
              <h1 className="font-editorial text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
                Which occupations are growing, shrinking, or shifting the most workers by 2032?
              </h1>
              <AdaptiveProse
                allowLocalOverride
                levels={{
                  eli5: 'Think of percentage growth as how fast a small group multiplies compared to its current size, while number of jobs counts the actual people added or displaced. Search and compare all 158 job roles here.',
                  simplified:
                    'Search, filter, and compare all 158 job roles tracked globally in Figure 2.2 (% rate). Switch cleanly to Figure 2.3 Top-15 Net Changes (Millions) to inspect where the biggest real-world worker shifts happen.',
                  detailed:
                    'Figure 2.2 (p. 24) tracks 158 canonical occupations via calibrated PDF vector geometry (±0.5 pp tolerance, VL-005). Only the Top-15 largest net additions and Top-15 largest net losses report volume in millions (30 roles total, Figure 2.3, p. 26, ±0.2M geometry calibration); the remaining 128 carry null abs* values rather than 0. Two sector-specific Aviation crew roles appear separately (VL-018).',
                }}
                methodologicalWarning="Employer expectations across covered large firms (≥500 staff) never predict local job offers, wages, or personal job security."
              />
            </div>

            {error && <ErrorFallback message={error} />}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <span className="text-xs font-medium text-[var(--text-muted)]">Canonical Roles</span>
                <p className="font-tabular mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {jobsData?.totalOccupationsCount ?? 158}
                </p>
                <span className="text-xs text-[var(--text-secondary)]">2 aviation roles separate</span>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <span className="text-xs font-medium text-[var(--text-muted)]">Net Growing</span>
                <p className="font-tabular mt-1 text-2xl font-bold text-[var(--data-growth)]">
                  {counts.growing}
                </p>
                <span className="text-xs text-[var(--text-secondary)]">Positive net projection</span>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <span className="text-xs font-medium text-[var(--text-muted)]">Net Declining</span>
                <p className="font-tabular mt-1 text-2xl font-bold text-[var(--data-decline)]">
                  {counts.declining}
                </p>
                <span className="text-xs text-[var(--text-secondary)]">{counts.stable} steady / neutral</span>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <span className="text-xs font-medium text-[var(--text-muted)]">Top-15 Headcount Sum</span>
                <p className="font-tabular mt-1 text-2xl font-bold text-[var(--accent-primary)]">
                  +81M / −31M
                </p>
                <span className="text-xs text-[var(--text-secondary)]">Published totals (p. 25)</span>
              </div>
            </div>
          </div>
        </Container>
      </SectionBand>

      <SectionJumpNav items={JUMP_ITEMS} />

      {/* Filter Bar + Interactive Ranking Chart */}
      <SectionBand surface="recessed" id="jobs-ranking" bordered={false}>
        <Container variant="explorer">
          <div className="space-y-6">
            <div className="max-w-3xl space-y-2">
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                Explore &amp; filter occupation rankings
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Filter all 158 occupations by outlook, job family, or search keyword, and toggle between percentage rates (Fig 2.2) and Top-15 headcount shifts (Fig 2.3).
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-4">
                <SearchInput
                  label="Search 158 occupations"
                  placeholder="Search e.g. 'nurse', 'farm', 'developer', 'clerk'..."
                  value={query}
                  onChange={(e) => updateParam({ q: e.target.value })}
                  onClear={() => updateParam({ q: '' })}
                />
              </div>

              <div className="lg:col-span-2">
                <Select
                  label="Outlook"
                  value={outlook}
                  options={[
                    { value: 'all', label: `All outlooks (${counts.all})` },
                    { value: 'growing', label: `Growing (${counts.growing})` },
                    { value: 'declining', label: `Declining (${counts.declining})` },
                    { value: 'stable', label: `Steady (${counts.stable})` },
                  ]}
                  onChange={(e) => updateParam({ outlook: e.target.value })}
                />
              </div>

              <div className="lg:col-span-2">
                <Select
                  label="Sort ranking"
                  value={sortBy}
                  options={[
                    { value: 'netDesc', label: 'Highest net growth' },
                    { value: 'netAsc', label: 'Largest net decline' },
                    { value: 'createdDesc', label: 'Highest job creation' },
                    { value: 'displacedDesc', label: 'Highest job displacement' },
                    { value: 'name', label: 'Alphabetical (A–Z)' },
                  ]}
                  onChange={(e) => updateParam({ sort: e.target.value })}
                />
              </div>

              <div className="lg:col-span-2">
                <Select
                  label="Job family subset"
                  value={safeFamily}
                  options={[
                    { value: 'all', label: 'All (incl. unclassified)' },
                    ...uniqueFamilies.map((f) => ({ value: f, label: f })),
                  ]}
                  onChange={(e) => updateParam({ family: e.target.value })}
                />
              </div>

              <div className="lg:col-span-2">
                <Button
                  variant="subtle"
                  size="md"
                  className="w-full"
                  disabled={!hasFilters && limit === '10'}
                  onClick={resetFilters}
                >
                  <RotateCcw aria-hidden="true" className="h-4 w-4" />
                  Reset
                </Button>
              </div>
            </div>

            {metric === 'millions' && (
              <StatusBanner tone="info" title="Figure 2.3 Scope — Only Top-15 Projected Additions & Top-15 Declines Report Millions">
                Showing the {counts.all} occupations matching Figure 2.3 (Top-15 largest net job gains and Top-15 largest net losses globally, p. 26). Separate gross additions vs. displacements in millions are not published individually in Figure 2.3, and the remaining 128 roles are marked <strong>Unavailable (outside Top 15)</strong> rather than zero.
              </StatusBanner>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
              <p role="status" aria-live="polite">
                Showing <strong className="font-tabular text-[var(--text-primary)]">{chartSlice.length}</strong>{' '}
                {chartSlice.length < filtered.length ? `of ${filtered.length} matching` : ''} job roles
                {metric === 'percentage' ? ' (±0.5 pp vector calibration — adjacent ranks may overlap).' : ' (Fig 2.3 Top-15 net volume, ±0.2M calibration).'}
              </p>

              <SegmentedControl
                label="Display row count"
                value={limit}
                options={[
                  { value: '5', label: 'Top 5' },
                  { value: '10', label: 'Top 10' },
                  { value: '20', label: 'Top 20' },
                  { value: '50', label: 'Top 50' },
                  { value: 'all', label: 'All' },
                ]}
                onChange={(v) => updateParam({ limit: v })}
                size="sm"
              />
            </div>

            {!jobsData ? (
              <SkeletonBlock heightClass="h-96" label="Loading 158 canonical occupations" />
            ) : (
              <ChartFrame
                id="FIG-JOBS-RANKING"
                question={
                  metric === 'percentage'
                    ? 'Occupation Growth vs. Contraction Ranking by Percentage Rate (Fig 2.2)'
                    : 'Largest Projected Net Job Additions & Declines in Millions (Fig 2.3 Top 15)'
                }
                takeaway={
                  metric === 'percentage'
                    ? 'Relative % of current role employment (2027–2032). Small specialized occupations top percentage growth.'
                    : 'Net millions of roles expected to be added or lost among the Top-15 gaining and Top-15 declining job roles globally (p. 26). Separate gross breakdown in millions is not published.'
                }
                unitAndHorizon={
                  metric === 'percentage'
                    ? '% of current role employment · Fig 2.2 · p. 24 · 2027–2032'
                    : 'Net millions of covered roles · Fig 2.3 Top 15 · pp. 25–26'
                }
                precision="geometry_estimated"
                uncertainty={
                  metric === 'millions'
                    ? '±0.2M net volume calibration (VL-005)'
                    : '±0.5 pp vector calibration (VL-005)'
                }
                provenanceRecords={
                  metric === 'millions'
                    ? chartSlice
                        .slice(0, 5)
                        .map((o) => o.absNetMillions)
                        .filter((r): r is NonNullable<typeof r> => Boolean(r))
                    : chartSlice.slice(0, 5).map((o) => o.netGrowthPct)
                }
                accessibleSummary={`Ranked diverging bar chart of ${chartSlice.length} occupations measured by ${metric}.`}
                controls={
                  <SegmentedControl
                    label="Occupation metric mode"
                    value={metric}
                    options={[
                      { value: 'percentage', label: 'Relative Growth (%)' },
                      { value: 'millions', label: 'Absolute Volume (M)' },
                    ]}
                    onChange={(v) => updateParam({ metric: v })}
                    size="sm"
                  />
                }
                isEmpty={chartSlice.length === 0}
                emptyMessage="No canonical occupations matched your current search or filters."
                onResetEmpty={resetFilters}
                tableRows={chartSlice}
                tableColumns={
                  metric === 'millions'
                    ? [
                        {
                          key: 'name',
                          header: 'Occupation',
                          render: (o) => (
                            <Link to={`/jobs/${o.id}`} className="font-medium text-[var(--accent-primary)] hover:underline">
                              {o.name}
                            </Link>
                          ),
                        },
                        { key: 'group', header: 'Outlook', render: (o) => o.outlookGroup },
                        {
                          key: 'netM',
                          header: 'Net Change (M · Fig 2.3)',
                          align: 'right',
                          render: (o) =>
                            formatMetricValue(o.absNetMillions?.value, {
                              unit: 'millions of jobs',
                              precision: 'geometry_estimated',
                              signed: true,
                              decimals: 1,
                            }),
                        },
                        {
                          key: 'netPct',
                          header: 'Net % (Fig 2.2)',
                          align: 'right',
                          render: (o) =>
                            formatMetricValue(o.netGrowthPct.value, {
                              unit: '%',
                              precision: 'geometry_estimated',
                              signed: true,
                              decimals: 1,
                            }),
                        },
                        {
                          key: 'crPct',
                          header: 'Created % (Fig 2.2)',
                          align: 'right',
                          render: (o) => `+${Number(o.jobCreationPct.value ?? 0).toFixed(1)}%`,
                        },
                        {
                          key: 'dpPct',
                          header: 'Displaced % (Fig 2.2)',
                          align: 'right',
                          render: (o) => `−${Math.abs(Number(o.jobDisplacementPct.value ?? 0)).toFixed(1)}%`,
                        },
                      ]
                    : [
                        {
                          key: 'name',
                          header: 'Occupation',
                          render: (o) => (
                            <Link to={`/jobs/${o.id}`} className="font-medium text-[var(--accent-primary)] hover:underline">
                              {o.name}
                            </Link>
                          ),
                        },
                        { key: 'group', header: 'Outlook', render: (o) => o.outlookGroup },
                        {
                          key: 'cr',
                          header: 'Creation (%)',
                          align: 'right',
                          render: (o) =>
                            formatMetricValue(o.jobCreationPct.value, {
                              unit: '%',
                              precision: 'geometry_estimated',
                              signed: true,
                              decimals: 1,
                            }),
                        },
                        {
                          key: 'dp',
                          header: 'Displacement (%)',
                          align: 'right',
                          render: (o) =>
                            formatMetricValue(-Math.abs(Number(o.jobDisplacementPct.value ?? 0)), {
                              unit: '%',
                              precision: 'geometry_estimated',
                              signed: true,
                              decimals: 1,
                            }),
                        },
                        {
                          key: 'net',
                          header: 'Net (%)',
                          align: 'right',
                          render: (o) =>
                            formatMetricValue(o.netGrowthPct.value, {
                              unit: '%',
                              precision: 'geometry_estimated',
                              signed: true,
                              decimals: 1,
                            }),
                        },
                      ]
                }
                getRowKey={(o) => o.id}
              >
                <OccupationBarbellList
                  rows={chartSlice.map(toComparisonRow)}
                  metricMode={metric}
                />
              </ChartFrame>
            )}
          </div>
        </Container>
      </SectionBand>

      {/* Focused Occupation Comparison */}
      <SectionBand surface="primary" id="jobs-compare">
        <Container variant="explorer">
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1">
                <span className="editorial-kicker">
                  <GitCompareArrows aria-hidden="true" className="h-3.5 w-3.5" />
                  Focused Side-by-Side Comparison (Up to 3 Roles)
                </span>
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                  Compare percentage speed and headcount volume side by side
                </h2>
              </div>
            </div>

            {comparedRoles.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {comparedRoles.map((r) => (
                  <span
                    key={r.id}
                    className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-primary)]"
                  >
                    {r.name}
                    <button
                      type="button"
                      onClick={() => toggleCompare(r.id)}
                      aria-label={`Remove ${r.name} from comparison`}
                      className="rounded-full p-0.5 hover:bg-[var(--bg-surface)]"
                    >
                      <X aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {!compareCheck.comparable ? (
              <StatusBanner
                tone="info"
                title={
                  comparedRoles.length === 0
                    ? 'Select 2–3 occupations below to start comparing'
                    : '1 occupation selected — choose at least 1 more to compare'
                }
              >
                {compareCheck.reason} Use the <strong>Compare</strong> buttons in the directory below. Selected roles stay pinned even when you search or change pages.
              </StatusBanner>
            ) : (
              <div className="space-y-4">
                <StatusBanner tone="caution" title="Comparison Compatibility Rules Active">
                  {compareCheck.note}
                </StatusBanner>

                <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-muted)] uppercase">
                      <tr>
                        <th className="p-3.5">Metric (2027–2032)</th>
                        {comparedRoles.map((r) => (
                          <th key={r.id} className="p-3.5">
                            <Link to={`/jobs/${r.id}`} className="text-[var(--accent-primary)] hover:underline">
                              {r.name}
                            </Link>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)] font-tabular">
                      <tr>
                        <td className="p-3.5 font-sans text-xs font-medium text-[var(--text-secondary)]">
                          Net Growth Rate (Fig 2.2, ~ ±0.5 pp)
                        </td>
                        {comparedRoles.map((r) => (
                          <td key={r.id} className="p-3.5 font-bold">
                            {formatMetricValue(r.netGrowthPct.value, {
                              unit: '%',
                              precision: 'geometry_estimated',
                              signed: true,
                              decimals: 1,
                            })}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-3.5 font-sans text-xs font-medium text-[var(--text-secondary)]">
                          Creation % / Displacement %
                        </td>
                        {comparedRoles.map((r) => (
                          <td key={r.id} className="p-3.5 text-xs">
                            <span className="text-[var(--data-growth)]">+{Number(r.jobCreationPct.value ?? 0).toFixed(1)}%</span>
                            {' / '}
                            <span className="text-[var(--data-decline)]">−{Number(r.jobDisplacementPct.value ?? 0).toFixed(1)}%</span>
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-3.5 font-sans text-xs font-medium text-[var(--text-secondary)]">
                          Absolute Net Volume (Fig 2.3 Top 15)
                        </td>
                        {comparedRoles.map((r) => (
                          <td key={r.id} className="p-3.5 text-xs">
                            {typeof r.absNetMillions?.value === 'number' ? (
                              <strong className="text-sm text-[var(--text-primary)]">
                                {formatMetricValue(r.absNetMillions.value, {
                                  unit: 'millions of jobs',
                                  precision: 'geometry_estimated',
                                  signed: true,
                                  decimals: 1,
                                })}
                              </strong>
                            ) : (
                              <span className="italic text-[var(--text-muted)]">Not in Top 15 (unavailable)</span>
                            )}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-3.5 font-sans text-xs font-medium text-[var(--text-secondary)]">
                          AI Depth Index (Fig 5.12, 2.0–4.0 scale)
                        </td>
                        {comparedRoles.map((r) => (
                          <td key={r.id} className="p-3.5 text-xs">
                            {r.aiDeploymentDepthScore?.value !== null && r.aiDeploymentDepthScore?.value !== undefined
                              ? `${r.aiDeploymentDepthScore.value} / 4.0`
                              : 'Unlabeled in Fig 5.12'}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </Container>
      </SectionBand>

      {/* Paginated Searchable Directory (12/page + compact table option) */}
      <SectionBand surface="canvas" id="jobs-directory">
        <Container variant="explorer">
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="space-y-1">
                <span className="editorial-kicker">Complete Occupation Directory</span>
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                  Browse {filtered.length} matching job roles
                </h2>
              </div>
              <PrecisionBadge
                precision="geometry_estimated"
                uncertainty={metric === 'millions' ? '±0.2M' : '±0.5 pp'}
                compact
              />
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                title="No occupations match filters"
                description="Clear your search text or switch Outlook back to All outlooks."
                actionLabel="Reset filters"
                onAction={resetFilters}
              />
            ) : (
              <>
                <ExplorerDirectoryToolbar
                  entityPluralLabel="job roles"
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
                    {dirPagination.visibleItems.map((o) => {
                      const net = Number(o.netGrowthPct.value ?? 0);
                      const inCompare = compareIds.includes(o.id);
                      const isSaved = bookmarks.some((b) => b.id === `job-${o.id}`);
                      return (
                        <article
                          key={o.id}
                          className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-subtle)]"
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <span
                                className={`rounded-[var(--radius-pill)] px-2 py-0.5 text-[10px] font-bold uppercase ${
                                  o.outlookGroup === 'growing'
                                    ? 'bg-[var(--data-growth-soft)] text-[var(--data-growth)]'
                                    : o.outlookGroup === 'declining'
                                      ? 'bg-[var(--data-decline-soft)] text-[var(--data-decline)]'
                                      : 'bg-[var(--bg-recessed)] text-[var(--text-secondary)]'
                                }`}
                              >
                                {o.outlookGroup}
                              </span>
                              <span
                                className={`font-tabular text-sm font-bold ${
                                  net > 0
                                    ? 'text-[var(--data-growth)]'
                                    : net < 0
                                      ? 'text-[var(--data-decline)]'
                                      : 'text-[var(--text-primary)]'
                                }`}
                              >
                                {net > 0 ? `+${net.toFixed(1)}%` : net < 0 ? `−${Math.abs(net).toFixed(1)}%` : '0.0%'}
                              </span>
                            </div>

                            <h3 className="font-editorial text-lg font-semibold leading-snug text-[var(--text-primary)]">
                              <Link to={`/jobs/${o.id}`} className="no-underline hover:text-[var(--accent-primary)] hover:underline">
                                {o.name}
                              </Link>
                            </h3>

                            <div className="flex flex-wrap gap-1.5 text-[11px] text-[var(--text-muted)]">
                              <span>#{o.rankByNetGrowthPct} by net %</span>
                              {typeof o.absNetMillions?.value === 'number' && (
                                <span className="font-semibold text-[var(--accent-primary)]">
                                  · Top-15 shift ({o.absNetMillions.value >= 0 ? '+' : '−'}
                                  {Math.abs(o.absNetMillions.value).toFixed(1)}M)
                                </span>
                              )}
                              {o.jobFamily && <span>· {o.jobFamily}</span>}
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                aria-pressed={inCompare}
                                onClick={() => toggleCompare(o.id)}
                                className={`rounded-[var(--radius-xs)] border px-2 py-1 text-xs font-medium transition-colors ${
                                  inCompare
                                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                                }`}
                              >
                                {inCompare ? 'Comparing' : 'Compare'}
                              </button>
                              <button
                                type="button"
                                aria-pressed={isSaved}
                                aria-label={isSaved ? `Remove ${o.name} bookmark` : `Bookmark ${o.name}`}
                                onClick={() =>
                                  toggleBookmark({
                                    id: `job-${o.id}`,
                                    route: `/jobs/${o.id}`,
                                    title: o.name,
                                    category: 'occupation',
                                  })
                                }
                                className={`rounded-[var(--radius-xs)] border p-1.5 ${
                                  isSaved
                                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                                    : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                                }`}
                              >
                                <Bookmark aria-hidden="true" className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                              </button>
                            </div>

                            <Link
                              to={`/jobs/${o.id}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                            >
                              Details
                              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-muted)] uppercase">
                        <tr>
                          <th className="p-3">Role</th>
                          <th className="p-3">Outlook</th>
                          <th className="p-3 text-right">Net %</th>
                          <th className="p-3 text-right">Fig 2.3 (M)</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {dirPagination.visibleItems.map((o) => {
                          const net = Number(o.netGrowthPct.value ?? 0);
                          const inCompare = compareIds.includes(o.id);
                          return (
                            <tr key={o.id}>
                              <td className="p-3 font-medium">
                                <Link to={`/jobs/${o.id}`} className="text-[var(--accent-primary)] hover:underline">
                                  {o.name}
                                </Link>
                              </td>
                              <td className="p-3 capitalize text-[var(--text-secondary)]">{o.outlookGroup}</td>
                              <td className={`font-tabular p-3 text-right font-semibold ${net > 0 ? 'text-[var(--data-growth)]' : net < 0 ? 'text-[var(--data-decline)]' : ''}`}>
                                {net > 0 ? `+${net.toFixed(1)}%` : net < 0 ? `−${Math.abs(net).toFixed(1)}%` : '0.0%'}
                              </td>
                              <td className="font-tabular p-3 text-right text-[var(--text-muted)]">
                                {typeof o.absNetMillions?.value === 'number'
                                  ? `${o.absNetMillions.value >= 0 ? '+' : '−'}${Math.abs(o.absNetMillions.value).toFixed(1)}M`
                                  : 'Not in Top 15'}
                              </td>
                              <td className="p-3 text-right">
                                <button
                                  type="button"
                                  aria-pressed={inCompare}
                                  onClick={() => toggleCompare(o.id)}
                                  className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] px-2 py-0.5 font-medium hover:border-[var(--accent-primary)]"
                                >
                                  {inCompare ? 'Comparing' : 'Compare'}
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
                  entityPluralLabel="job roles"
                />
              </>
            )}
          </div>
        </Container>
      </SectionBand>

      {/* Isolated Unmatched Aviation Crew Roles (VL-018) */}
      <SectionBand surface="recessed" id="aviation-vl018">
        <Container variant="explorer">
          <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--data-estimated)] uppercase">
              <Plane aria-hidden="true" className="h-4 w-4" />
              Industry-Specific Roles Excluded From Global Ranking (VL-018)
            </div>
            <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
              2 Aviation crew occupations without global Part I benchmarks
            </h2>
            <p className="editorial-measure text-sm text-[var(--text-secondary)]">
              In Part II (Aviation profile, p. 255), two specialized roles fall below the Figure 2.2
              global sample threshold and carry unavailable Global baselines. They are tracked
              separately and never promoted into the 158-role Part I canonical ranking:
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {aviationUnmatched.map((item) => (
                <div
                  key={item.part2Label}
                  className="flex flex-col justify-between rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                >
                  <div>
                    <h3 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
                      {item.part2Label}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Aviation sector net expectation: +22% (p. 255) · Appears in {item.occurrenceCountAcross109Profiles} Part II profile.
                    </p>
                  </div>
                  <div className="mt-3">
                    <MissingValueBlock
                      label="Global Figure 2.2 Benchmark"
                      reason="unavailable"
                      ledgerId="VL-018"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </SectionBand>
      <RelatedStoryCallout
        storyId="ST-12"
        slug="fastest-percent-vs-most-jobs"
        title="Why Fastest Percentage Growth ≠ Most New Jobs"
        reason="Test your intuition on % growth vs total openings before diving into all 158 roles."
      />
    </>
  );
}
