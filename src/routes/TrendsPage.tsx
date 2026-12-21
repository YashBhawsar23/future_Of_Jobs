import { RelatedStoryCallout } from '@/components/navigation/RelatedStoryCallout';
import {
  ArrowDownUp,
  ArrowRight,
  Cpu,
  Globe,
  Layers,
  Leaf,
  RotateCcw,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { AdaptiveProse } from '@/components/education/ExplanationSystem';
import {
  EmptyState,
  ErrorFallback,
  SkeletonBlock,
  StatusBanner,
} from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { SectionJumpNav } from '@/components/navigation/SectionJumpNav';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { Button } from '@/components/ui/Button';
import {
  ExplorerDirectoryPagination,
  ExplorerDirectoryToolbar,
  useDirectoryPagination,
  type DirectoryViewMode,
} from '@/components/data/ExplorerDirectoryControls';
import { SearchInput, SegmentedControl, Select } from '@/components/ui/Controls';
import { loadPart1Dataset, type Part1DatasetMap } from '@/lib/data/client';
import {
  filterAndSortMacrotrends,
  getFamilyPlainExplanation,
  type SortDirection,
  type TrendMetricView,
  type TrendSortKey,
} from '@/lib/data/stage6TrendsAdapter';
import { formatMetricValue } from '@/lib/formatting/metrics';

const VALID_FAMILIES = ['all', 'tech', 'demographics', 'geopolitics', 'macroeconomics', 'climate'] as const;
const VALID_SORTS: TrendSortKey[] = ['citation', 'impact', 'netJobs', 'created', 'name'];
const VALID_METRICS: TrendMetricView[] = ['citation', 'impact', 'jobs'];

const FAMILY_ICONS: Record<string, typeof Cpu> = {
  tech: Cpu,
  demographics: Users,
  geopolitics: Globe,
  macroeconomics: TrendingUp,
  climate: Leaf,
};

const JUMP_ITEMS = [
  { id: 'families', label: '5 Trend Families' },
  { id: 'ranking-chart', label: 'Compare All 25 Trends' },
  { id: 'directory', label: 'Searchable Directory' },
  { id: 'combinations', label: 'How Trends Combine' },
  { id: 'nvidia-spotlight', label: 'NVIDIA Startup Box' },
];

export function TrendsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [macroData, setMacroData] = useState<Part1DatasetMap['macrotrends'] | null>(null);
  const [partnersData, setPartnersData] = useState<Part1DatasetMap['external-research'] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [chartLimit, setChartLimit] = useState<'10' | 'all'>('10');
  const [dirView, setDirView] = useState<DirectoryViewMode>('cards');

  const rawFam = searchParams.get('family') ?? 'all';
  const familyId = VALID_FAMILIES.includes(rawFam as (typeof VALID_FAMILIES)[number]) ? rawFam : 'all';

  const rawSort = searchParams.get('sort') ?? 'citation';
  const sortBy: TrendSortKey = VALID_SORTS.includes(rawSort as TrendSortKey)
    ? (rawSort as TrendSortKey)
    : 'citation';

  const rawDir = searchParams.get('dir');
  const direction: SortDirection = rawDir === 'asc' ? 'asc' : 'desc';

  const rawMetric = searchParams.get('metric') ?? 'citation';
  const metricView: TrendMetricView = VALID_METRICS.includes(rawMetric as TrendMetricView)
    ? (rawMetric as TrendMetricView)
    : 'citation';

  const query = searchParams.get('q') ?? '';

  const updateParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(updates)) {
      if (!v || v === 'all' || (k === 'sort' && v === 'citation') || (k === 'dir' && v === 'desc') || (k === 'metric' && v === 'citation')) {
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
      loadPart1Dataset('macrotrends'),
      loadPart1Dataset('external-research'),
    ])
      .then(([m, p]) => {
        if (!active) return;
        setMacroData(m);
        setPartnersData(p);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load macrotrends dataset');
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredTrends = useMemo(() => {
    if (!macroData) return [];
    return filterAndSortMacrotrends(macroData.trends, {
      familyId,
      query,
      sortBy,
      direction,
    });
  }, [macroData, familyId, query, sortBy, direction]);

  const activeFamilyObj = macroData?.families.find((f) => f.id === familyId) ?? null;
  const nvidiaBox = partnersData?.partners.find((p) => p.partnerId === 'PARTNER-NVIDIA') ?? null;

  const visibleChartTrends = chartLimit === '10' ? filteredTrends.slice(0, 10) : filteredTrends;
  const dirPagination = useDirectoryPagination(
    filteredTrends,
    9,
    `${familyId}|${query}|${sortBy}|${direction}`,
  );

  const hasActiveFilters =
    familyId !== 'all' || query.trim() !== '' || sortBy !== 'citation' || direction !== 'desc';

  const resetAllFilters = () => {
    setSearchParams({}, { replace: true });
  };

  return (
    <>
      {/* Editorial Intro */}
      <SectionBand
        surface="primary"
        bordered={false}
        className="bg-[linear-gradient(180deg,var(--bg-hero-wash)_0%,var(--bg-surface)_100%)] py-8 sm:py-12"
      >
        <Container variant="explorer">
          <div className="space-y-5">
            <div className="max-w-4xl space-y-3 sm:space-y-4">
              <span className="editorial-kicker">
                <Layers aria-hidden="true" className="h-3.5 w-3.5" />
                Forces of Change · 25 Trends Across 5 Groups
              </span>
              <h1 className="font-editorial text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
                Why work is changing: 25 forces reshaping global jobs through 2032
              </h1>
              <AdaptiveProse
                allowLocalOverride
                levels={{
                  eli5: 'Think of five big forces pushing businesses to change: new digital helpers like AI, workers growing older or younger, rising living costs, trade rules between nations, and clean energy. Here, "%" means how many firms out of 100 expect a trend, while "percentage points (pp)" compares positive minus negative expectations.',
                  simplified:
                    'Explore all 25 trends grouped into five major forces of change. Compare how many surveyed employers expect each trend to transform business, whether they view its net impact positively or negatively, and how many formal jobs they tie to it.',
                  detailed:
                    'Synthesizes Chapter 1 employer citation shares (Fig 1.1, p. 13), derived business impact balances among selecting firms (Fig 1.2, p. 14), country-income demographic splits (Fig 1.3, p. 17), 21 overlapping family combinations (Fig 1.4, p. 21), and Chapter 2.3 individual-trend job attributions (Figs 2.6–2.10, pp. 29–33, leaving 116M gross churn unattributed).',
                }}
                methodologicalWarning="Employer citation shares show what portion of 1,568 large surveyed firms select a force—not the percentage of workers whose jobs change."
              />
            </div>

            {error && <ErrorFallback message={error} />}

            {macroData && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <span className="text-xs font-medium text-[var(--text-muted)]">Macrotrends</span>
                  <p className="font-tabular mt-1 text-2xl font-bold text-[var(--text-primary)]">
                    {macroData.trends.length}
                  </p>
                  <span className="text-xs text-[var(--text-secondary)]">Across 5 families</span>
                </div>
                <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <span className="text-xs font-medium text-[var(--text-muted)]">Top-Cited Driver</span>
                  <p className="font-tabular mt-1 text-2xl font-bold text-[var(--accent-primary)]">89%</p>
                  <span className="text-xs text-[var(--text-secondary)]">Technological transformation</span>
                </div>
                <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <span className="text-xs font-medium text-[var(--text-muted)]">Unattributed Churn</span>
                  <p className="font-tabular mt-1 text-2xl font-bold text-[var(--data-estimated)]">
                    {macroData.notAttributedToTrend.grossChurnMillions.value}M
                  </p>
                  <span className="text-xs text-[var(--text-secondary)]">Not tied to single trend (p. 28)</span>
                </div>
                <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <span className="text-xs font-medium text-[var(--text-muted)]">Multi-Force Firms</span>
                  <p className="font-tabular mt-1 text-2xl font-bold text-[var(--text-primary)]">89%</p>
                  <span className="text-xs text-[var(--text-secondary)]">Select 2–5 families at once (p. 20)</span>
                </div>
              </div>
            )}
          </div>
        </Container>
      </SectionBand>

      <SectionJumpNav items={JUMP_ITEMS} />

      {/* 5-Family Interactive Overview */}
      <SectionBand surface="recessed" id="families" bordered={false}>
        <Container variant="explorer">
          {!macroData ? (
            <SkeletonBlock heightClass="h-64" label="Loading five macrotrend families" />
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-1">
                  <span className="editorial-kicker">Filter By Family</span>
                  <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                    Five macrotrend families at a glance
                  </h2>
                </div>
                {familyId !== 'all' && (
                  <Button variant="secondary" size="sm" onClick={() => updateParam({ family: 'all' })}>
                    Show all 5 families
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
                {macroData.families.map((fam) => {
                  const Icon = FAMILY_ICONS[fam.id] ?? Layers;
                  const active = fam.id === familyId;
                  const netM = Number(fam.jobsNetMillions.value ?? 0);
                  return (
                    <button
                      key={fam.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => updateParam({ family: active ? 'all' : fam.id })}
                      className={`editorial-card-lift flex flex-col justify-between rounded-[var(--radius-md)] border p-4 text-left transition-all ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] ring-1 ring-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--bg-recessed)] text-[var(--accent-primary)]">
                            <Icon aria-hidden="true" className="h-4 w-4" />
                          </span>
                          <span
                            className={`font-tabular font-bold ${
                              fam.anyTrendSelectedPct.value !== null
                                ? 'text-lg text-[var(--text-primary)]'
                                : 'text-xs text-[var(--text-muted)]'
                            }`}
                          >
                            {fam.anyTrendSelectedPct.value !== null
                              ? `${fam.anyTrendSelectedPct.value}%`
                              : 'Not reported'}
                          </span>
                        </div>
                        <h3 className="font-editorial text-lg font-semibold leading-snug text-[var(--text-primary)]">
                          {fam.name}
                        </h3>
                      </div>

                      <div className="mt-4 space-y-1 border-t border-[var(--border-subtle)] pt-2.5 text-xs">
                        <div className="flex justify-between">
                          <span className="text-[var(--text-muted)]">Attributed net:</span>
                          <strong
                            className={`font-tabular ${
                              netM >= 0 ? 'text-[var(--data-growth)]' : 'text-[var(--data-decline)]'
                            }`}
                          >
                            {netM >= 0 ? '+' : '−'}
                            {Math.abs(netM)}M
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[var(--text-muted)]">Added / Ending:</span>
                          <span className="font-tabular text-[var(--text-secondary)]">
                            +{fam.jobsCreatedMillions.value}M / −{Math.abs(Number(fam.jobsDisplacedMillions.value ?? 0))}M
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {activeFamilyObj && (
                <div className="rounded-[var(--radius-md)] border border-[var(--border-accent-soft)] bg-[var(--bg-surface)] p-4">
                  <p className="text-xs font-bold tracking-wider text-[var(--accent-primary)] uppercase">
                    Selected Family Context · {activeFamilyObj.name}
                  </p>
                  <div className="mt-2">
                    <AdaptiveProse levels={getFamilyPlainExplanation(activeFamilyObj.id)} />
                  </div>
                </div>
              )}
            </div>
          )}
        </Container>
      </SectionBand>

      {/* Interactive Macrotrend Explorer Controls + Multi-Metric Ranking Chart */}
      <SectionBand surface="primary" id="ranking-chart">
        <Container variant="explorer">
          <div className="space-y-6">
            {/* Search, Sort & Filter Toolbar */}
            <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-5">
                <SearchInput
                  label="Search all 25 macrotrends"
                  placeholder="Search trends e.g. 'AI', 'inflation', 'ageing', 'climate'..."
                  value={query}
                  onChange={(e) => updateParam({ q: e.target.value })}
                  onClear={() => updateParam({ q: '' })}
                />
              </div>

              <div className="lg:col-span-3">
                <Select
                  label="Sort trends by"
                  value={sortBy}
                  options={[
                    { value: 'citation', label: 'Employer citation share (%)' },
                    { value: 'impact', label: 'Net business impact (pp)' },
                    { value: 'netJobs', label: 'Attributed net jobs (M)' },
                    { value: 'created', label: 'Attributed jobs added (M)' },
                    { value: 'name', label: 'Alphabetical (A–Z)' },
                  ]}
                  onChange={(e) => updateParam({ sort: e.target.value })}
                />
              </div>

              <div className="lg:col-span-2">
                <Button
                  variant="secondary"
                  size="md"
                  className="w-full"
                  onClick={() => updateParam({ dir: direction === 'desc' ? 'asc' : 'desc' })}
                >
                  <ArrowDownUp aria-hidden="true" className="h-4 w-4" />
                  {direction === 'desc' ? 'High → Low' : 'Low → High'}
                </Button>
              </div>

              <div className="lg:col-span-2">
                <Button
                  variant="subtle"
                  size="md"
                  className="w-full"
                  disabled={!hasActiveFilters}
                  onClick={resetAllFilters}
                >
                  <RotateCcw aria-hidden="true" className="h-4 w-4" />
                  Reset
                </Button>
              </div>
            </div>

            {/* Active Filter Status */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
              <p role="status" aria-live="polite">
                Showing <strong className="font-tabular text-[var(--text-primary)]">{filteredTrends.length}</strong> of{' '}
                <strong>{macroData?.trends.length ?? 25}</strong> macrotrends
                {activeFamilyObj ? ` in ${activeFamilyObj.name}` : ''}
                {query.trim() ? ` matching "${query.trim()}"` : ''}.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  Clear all active filters
                </button>
              )}
            </div>

            {macroData && (
              <ChartFrame
                id="FIG-MACRO-EXPLORER"
                question={
                  metricView === 'citation'
                    ? 'Which Forces Do Surveyed Employers Expect to Transform Workplaces?'
                    : metricView === 'impact'
                      ? 'Among Employers Selecting Each Force, Is Expected Business Impact Net Positive or Negative?'
                      : 'How Many Formal Jobs Do Employers Link to Each Force?'
                }
                takeaway={
                  metricView === 'citation'
                    ? 'Denominator: % of all 1,568 surveyed employers selecting each trend (Fig 1.1, p. 13).'
                    : metricView === 'impact'
                      ? 'Derived difference (positive − negative %) among only the employers that selected that trend (Fig 1.2, p. 14).'
                      : 'Individual-trend additions and displacements scaled to Figures 2.6–2.10 (pp. 29–33, millions). 116M gross churn remains unattributed.'
                }
                unitAndHorizon={
                  metricView === 'citation'
                    ? '% of surveyed employers · Fig 1.1 · p. 13 · 2027–2032'
                    : metricView === 'impact'
                      ? 'Net pp (% positive − % negative among selectors) · Fig 1.2 · p. 14'
                      : 'Millions of covered formal roles · Figs 2.6–2.10 · pp. 29–33'
                }
                precision={
                  metricView === 'citation'
                    ? 'explicitly_published'
                    : metricView === 'impact'
                      ? 'derived'
                      : 'geometry_estimated'
                }
                uncertainty={
                  metricView === 'impact'
                    ? 'Net = positive − negative share (pp)'
                    : metricView === 'jobs'
                      ? '±0.5–0.7M bar geometry vs. rounded net labels (VL-005)'
                      : undefined
                }
                provenanceRecords={visibleChartTrends.slice(0, 6).flatMap((t) =>
                  metricView === 'citation'
                    ? [t.citationSharePct]
                    : metricView === 'impact'
                      ? [t.netImpactPp]
                      : [t.jobsNetMillions, t.jobsCreatedMillions],
                )}
                accessibleSummary="Interactive ranking of WEF macrotrends across employer citation %, net business impact balance, and Figures 2.6–2.10 attributed formal jobs."
                controls={
                  <div className="flex flex-wrap items-center gap-2">
                    <SegmentedControl
                      label="Macrotrend chart metric"
                      value={metricView}
                      options={[
                        { value: 'citation', label: 'Employer Share (%)' },
                        { value: 'impact', label: 'Expected Impact (pp)' },
                        { value: 'jobs', label: 'Attributed Jobs (M)' },
                      ]}
                      onChange={(v) => updateParam({ metric: v })}
                      size="sm"
                    />
                    {filteredTrends.length > 10 && (
                      <SegmentedControl
                        label="Chart display limit"
                        value={chartLimit}
                        options={[
                          { value: '10', label: 'Top 10' },
                          { value: 'all', label: `All ${filteredTrends.length}` },
                        ]}
                        onChange={setChartLimit}
                        size="sm"
                      />
                    )}
                  </div>
                }
                isEmpty={filteredTrends.length === 0}
                emptyMessage="No macrotrends matched your active family or search query."
                onResetEmpty={resetAllFilters}
                tableRows={filteredTrends}
                tableColumns={[
                  {
                    key: 'name',
                    header: 'Macrotrend',
                    render: (r) => (
                      <Link to={`/trends/${r.id}`} className="font-medium text-[var(--accent-primary)] hover:underline">
                        {r.name}
                      </Link>
                    ),
                  },
                  { key: 'family', header: 'Family', render: (r) => r.familyName },
                  {
                    key: 'cite',
                    header: 'Citing (%)',
                    align: 'right',
                    render: (r) => `${r.citationSharePct.value ?? 'N/A'}%`,
                  },
                  {
                    key: 'impact',
                    header: 'Net Impact (pp)',
                    align: 'right',
                    render: (r) =>
                      formatMetricValue(r.netImpactPp.value, {
                        unit: 'percentage points',
                        signed: true,
                      }),
                  },
                  {
                    key: 'jobs',
                    header: 'Net Jobs (M)',
                    align: 'right',
                    render: (r) =>
                      formatMetricValue(r.jobsNetMillions.value, {
                        unit: 'millions of jobs',
                        signed: true,
                      }),
                  },
                ]}
                getRowKey={(r) => r.id}
              >
                <div className="space-y-2">
                  <ul className="divide-y divide-[var(--border-subtle)]">
                    {visibleChartTrends.map((tr) => {
                      const cite = Number(tr.citationSharePct.value ?? 0);
                      const pos = Number(tr.netPositivePct.value ?? 0);
                      const neg = Number(tr.netNegativePct.value ?? 0);
                      const netImp = Number(tr.netImpactPp.value ?? 0);
                      const crM = Number(tr.jobsCreatedMillions.value ?? 0);
                      const dpM = Math.abs(Number(tr.jobsDisplacedMillions.value ?? 0));
                      const netM = Number(tr.jobsNetMillions.value ?? 0);

                      return (
                        <li key={tr.id} className="grid grid-cols-1 gap-3 py-3 lg:grid-cols-12 lg:items-center">
                          <div className="lg:col-span-5">
                            <Link
                              to={`/trends/${tr.id}`}
                              className="text-sm font-semibold text-[var(--text-primary)] no-underline hover:text-[var(--accent-primary)] hover:underline"
                            >
                              {tr.name}
                            </Link>
                            <span className="block text-xs text-[var(--text-muted)]">
                              {tr.familyName}
                            </span>
                          </div>

                          <div className="lg:col-span-7">
                            {metricView === 'citation' && (
                              <div className="flex items-center gap-3">
                                <svg viewBox="0 0 240 14" className="h-3.5 min-w-0 flex-1" preserveAspectRatio="none" aria-hidden="true">
                                  <rect x={0} y={2} width={240} height={10} rx={3} fill="var(--bg-recessed)" />
                                  <rect
                                    x={0}
                                    y={2}
                                    width={Math.max(3, (cite / 70) * 240)}
                                    height={10}
                                    rx={3}
                                    fill="var(--accent-primary)"
                                  />
                                </svg>
                                <span className="font-tabular w-24 shrink-0 text-right text-xs font-bold text-[var(--text-primary)]">
                                  {cite}% of firms
                                </span>
                              </div>
                            )}

                            {metricView === 'impact' && (
                              <div className="flex items-center gap-3">
                                <svg viewBox="0 0 240 14" className="h-3.5 min-w-0 flex-1" preserveAspectRatio="none" aria-hidden="true">
                                  <rect x={0} y={2} width={(pos / 100) * 240} height={10} rx={2} fill="var(--data-growth)" />
                                  <rect
                                    x={(pos / 100) * 240}
                                    y={2}
                                    width={(neg / 100) * 240}
                                    height={10}
                                    rx={2}
                                    fill="var(--data-decline)"
                                  />
                                </svg>
                                <span
                                  className={`font-tabular w-28 shrink-0 text-right text-xs font-bold ${
                                    netImp >= 0 ? 'text-[var(--data-growth)]' : 'text-[var(--data-decline)]'
                                  }`}
                                >
                                  {netImp >= 0 ? `+${netImp}` : `−${Math.abs(netImp)}`} pp (+{pos}% / −{neg}%)
                                </span>
                              </div>
                            )}

                            {metricView === 'jobs' && (
                              <div className="flex items-center gap-2">
                                <span className="font-tabular w-12 shrink-0 text-right text-[11px] text-[var(--data-decline)]">
                                  −{dpM}M
                                </span>
                                <svg viewBox="0 0 240 14" className="h-3.5 min-w-0 flex-1" preserveAspectRatio="none" aria-hidden="true">
                                  <rect x={0} y={2} width={119} height={10} rx={2} fill="var(--bg-recessed)" />
                                  <rect x={121} y={2} width={119} height={10} rx={2} fill="var(--bg-recessed)" />
                                  {dpM > 0 && (
                                    <rect
                                      x={119 - Math.min(119, (dpM / 40) * 119)}
                                      y={2}
                                      width={Math.max(3, Math.min(119, (dpM / 40) * 119))}
                                      height={10}
                                      rx={2}
                                      fill="var(--data-decline)"
                                    />
                                  )}
                                  {crM > 0 && (
                                    <rect
                                      x={121}
                                      y={2}
                                      width={Math.max(3, Math.min(119, (crM / 40) * 119))}
                                      height={10}
                                      rx={2}
                                      fill="var(--data-growth)"
                                    />
                                  )}
                                  <line x1={120} x2={120} y1={0} y2={14} stroke="var(--border-strong)" strokeWidth={1.5} />
                                </svg>
                                <span
                                  className={`font-tabular w-28 shrink-0 text-left text-xs font-bold ${
                                    netM >= 0 ? 'text-[var(--data-growth)]' : 'text-[var(--data-decline)]'
                                  }`}
                                >
                                  +{crM}M ({netM >= 0 ? '+' : '−'}{Math.abs(netM)}M net)
                                </span>
                              </div>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </ChartFrame>
            )}
          </div>
        </Container>
      </SectionBand>

      {/* Searchable & Paginated Trend Directory (9/page + compact list view) */}
      <SectionBand surface="canvas" id="directory">
        <Container variant="explorer">
          <div className="space-y-5">
            <div className="space-y-1">
              <span className="editorial-kicker">Individual Trend Profiles</span>
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                Browse {filteredTrends.length} matching trends in detail
              </h2>
            </div>

            {filteredTrends.length === 0 ? (
              <EmptyState
                title="No matching macrotrends"
                description="Reset your search query or family filter to view all 25 report macrotrends."
                actionLabel="Reset filters"
                onAction={resetAllFilters}
              />
            ) : (
              <>
                <ExplorerDirectoryToolbar
                  entityPluralLabel="trends"
                  rangeStart={dirPagination.rangeStart}
                  rangeEnd={dirPagination.rangeEnd}
                  totalItems={dirPagination.totalItems}
                  viewMode={dirView}
                  onViewModeChange={setDirView}
                  showAll={dirPagination.showAll}
                  onToggleShowAll={() => dirPagination.setShowAll((v) => !v)}
                  pageSize={9}
                />

                {dirView === 'cards' ? (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {dirPagination.visibleItems.map((tr) => {
                      const netImp = Number(tr.netImpactPp.value ?? 0);
                      const netM = Number(tr.jobsNetMillions.value ?? 0);
                      return (
                        <article
                          key={tr.id}
                          className="editorial-card-lift flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold tracking-wider text-[var(--accent-primary)] uppercase">
                                {tr.familyName}
                              </span>
                              <PrecisionBadge precision={tr.citationSharePct.precision} compact />
                            </div>
                            <h3 className="font-editorial text-lg font-semibold leading-snug text-[var(--text-primary)]">
                              <Link
                                to={`/trends/${tr.id}`}
                                className="no-underline hover:text-[var(--accent-primary)] hover:underline"
                              >
                                {tr.name}
                              </Link>
                            </h3>
                            <dl className="grid grid-cols-3 gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
                              <div>
                                <dt className="text-[var(--text-muted)]">Citing</dt>
                                <dd className="font-tabular font-bold text-[var(--text-primary)]">
                                  {tr.citationSharePct.value}%
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[var(--text-muted)]">Expected balance</dt>
                                <dd
                                  className={`font-tabular font-bold ${
                                    netImp >= 0 ? 'text-[var(--data-growth)]' : 'text-[var(--data-decline)]'
                                  }`}
                                >
                                  {netImp >= 0 ? `+${netImp}` : `−${Math.abs(netImp)}`} pp
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[var(--text-muted)]">Net jobs</dt>
                                <dd
                                  className={`font-tabular font-bold ${
                                    netM >= 0 ? 'text-[var(--data-growth)]' : 'text-[var(--data-decline)]'
                                  }`}
                                >
                                  {netM >= 0 ? '+' : '−'}
                                  {Math.abs(netM)}M
                                </dd>
                              </div>
                            </dl>
                          </div>

                          <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                            <BookmarkButton
                              id={`trend-${tr.id}`}
                              route={`/trends/${tr.id}`}
                              title={tr.name}
                              category="trend"
                              compact
                            />
                            <Link
                              to={`/trends/${tr.id}`}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                            >
                              Full trend profile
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
                          <th className="p-3">Trend</th>
                          <th className="p-3">Force</th>
                          <th className="p-3 text-right">Citing</th>
                          <th className="p-3 text-right">Impact (pp)</th>
                          <th className="p-3 text-right">Net Jobs</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {dirPagination.visibleItems.map((tr) => {
                          const netImp = Number(tr.netImpactPp.value ?? 0);
                          const netM = Number(tr.jobsNetMillions.value ?? 0);
                          return (
                            <tr key={tr.id}>
                              <td className="p-3 font-medium">
                                <Link to={`/trends/${tr.id}`} className="text-[var(--accent-primary)] hover:underline">
                                  {tr.name}
                                </Link>
                              </td>
                              <td className="p-3 text-[var(--text-secondary)]">{tr.familyName}</td>
                              <td className="font-tabular p-3 text-right">{tr.citationSharePct.value}%</td>
                              <td className={`font-tabular p-3 text-right font-semibold ${netImp >= 0 ? 'text-[var(--data-growth)]' : 'text-[var(--data-decline)]'}`}>
                                {netImp >= 0 ? `+${netImp}` : `−${Math.abs(netImp)}`} pp
                              </td>
                              <td className="font-tabular p-3 text-right font-semibold">
                                {netM >= 0 ? '+' : '−'}{Math.abs(netM)}M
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
                  entityPluralLabel="trends"
                />
              </>
            )}
          </div>
        </Container>
      </SectionBand>

      {/* Trend Combinations (Fig 1.4) + Count Distribution + Demographic Split */}
      {macroData && (
        <SectionBand surface="recessed" id="combinations">
          <Container variant="explorer">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              <div className="space-y-4 lg:col-span-5">
                <span className="editorial-kicker">Converging Forces · Fig 1.4 (pp. 20–21)</span>
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                  89% of surveyed employers select multiple macrotrend families together
                </h2>
                <AdaptiveProse
                  levels={{
                    eli5: 'Most companies do not see just one wave—they feel two, three, four, or even all five waves hitting their business together.',
                    simplified:
                      '31% of employers expect three trend families to transform operations simultaneously, and 11% select all five categories at once. Because employers choose overlapping forces, individual percentages cannot simply be added together.',
                    detailed:
                      'Figure 1.4 (p. 21) reports the top 20 specific multi-family combinations selected by firms (plus 22% All Other combinations), alongside Figure 1.3 (p. 17) contrasting demographic pressures across country income groups.',
                  }}
                />

                <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <p className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                    How Many Families Employers Select Simultaneously (p. 20)
                  </p>
                  <ul className="mt-3 space-y-2 text-xs">
                    {macroData.macrofamilyCountDistribution.map((rec) => (
                      <li key={rec.recordId} className="flex items-center justify-between gap-3">
                        <span className="font-medium text-[var(--text-secondary)]">
                          {rec.recordId.replace('MACRO-CNT-', '')} macrotrend{' '}
                          {rec.recordId.endsWith('-1') ? 'family' : 'families'}
                        </span>
                        <div className="flex items-center gap-2">
                          <svg width="96" height="8" viewBox="0 0 96 8" aria-hidden="true">
                            <rect x={0} y={0} width={96} height={8} rx={4} fill="var(--bg-recessed)" />
                            <rect
                              x={0}
                              y={0}
                              width={(Number(rec.value ?? 0) / 40) * 96}
                              height={8}
                              rx={4}
                              fill="var(--accent-secondary)"
                            />
                          </svg>
                          <strong className="font-tabular w-8 text-right text-[var(--text-primary)]">
                            {rec.originalDisplayedValue ?? `${rec.value}%`}
                          </strong>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-4 lg:col-span-7">
                <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                    <h3 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                      Top Multi-Family Combinations Reported by Firms (Fig 1.4, p. 21)
                    </h3>
                    <span className="text-xs text-[var(--text-muted)]">% of employers</span>
                  </div>
                  <ul className="mt-3 divide-y divide-[var(--border-subtle)] text-xs">
                    {macroData.trendCombinations.slice(0, 8).map((combo) => (
                      <li key={combo.rank} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                        <span className="font-medium text-[var(--text-primary)]">
                          {combo.isAllOtherGroup
                            ? 'All other combinations combined'
                            : combo.familiesActive.join(' + ')}
                        </span>
                        <span className="font-tabular rounded-[var(--radius-pill)] bg-[var(--accent-primary-soft)] px-2.5 py-0.5 font-bold text-[var(--accent-primary)]">
                          {combo.employerSharePct}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Container>
        </SectionBand>
      )}

      {/* Isolated Partner Research Spotlight: NVIDIA Inception Box 1.1 */}
      {nvidiaBox && (
        <SectionBand surface="primary" id="nvidia-spotlight">
          <Container variant="explorer">
            <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="editorial-kicker text-[var(--accent-secondary)]">
                  External Partner Collaboration · Box 1.1 ({nvidiaBox.partnerName})
                </span>
                <SourceCitation records={nvidiaBox.metrics.slice(0, 3)} label="Inspect Box 1.1 provenance (pp. 15–16)" />
              </div>
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                Where new AI-native startups are clustering across sectors and world regions
              </h2>
              <StatusBanner tone="caution" title="Isolated Partner Population (VL-009)">
                {nvidiaBox.methodologicalCaveat} ({nvidiaBox.samplePopulation}; {nvidiaBox.geographyScope}).
                Not combined with WEF surveyed employer averages.
              </StatusBanner>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {nvidiaBox.metrics.slice(0, 6).map((m) => (
                  <div
                    key={m.recordId}
                    className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs"
                  >
                    <span className="font-tabular block text-xl font-bold text-[var(--text-primary)]">
                      {m.originalDisplayedValue ?? `${m.value}%`}
                    </span>
                    <span className="mt-0.5 block font-semibold text-[var(--accent-primary)]">
                      {m.industry}
                    </span>
                    <span className="block text-[var(--text-muted)]">{m.geography}</span>
                  </div>
                ))}
              </div>
            </div>
          </Container>
        </SectionBand>
      )}
      <RelatedStoryCallout
        storyId="ST-04"
        slug="why-new-jobs-are-emerging"
        title="What Is Driving New Jobs?"
        reason="Compare all five macrotrend families in a plain-language visual essay."
      />
    </>
  );
}
