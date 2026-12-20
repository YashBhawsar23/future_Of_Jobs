import { ArrowRight, ArrowUpRight, GitBranch, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DataTableColumn } from '@/components/charts/ChartDataTable';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { MissingValueBlock } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { SearchInput, Select } from '@/components/ui/Controls';
import { buildCompareHref, pickFallbackCompareSlug } from '@/lib/data/compareParams';
import type { Part1DatasetMap } from '@/lib/data/client';
import {
  buildFig48Rows,
  type Fig48FlowPair,
  type Fig48StackedRow,
  type ResolvedDecliningPathway,
  type TransitionTier,
} from '@/lib/data/stage8bTransitionsAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

interface PathwayExplorerProps {
  pathways: ResolvedDecliningPathway[];
  allOccupationIds: ReadonlySet<string>;
  selectedRoleId: string | null;
  onSelectRole: (canonicalId: string | null) => void;
}

const TIER_FILTERS: ('All' | TransitionTier)[] = [
  'All',
  'Clear pathways',
  'Stretch pathways',
  'Limited pathways',
];

function tierBadgeClass(tier: TransitionTier): string {
  if (tier === 'Clear pathways') {
    return 'bg-[var(--data-growth-soft)] text-[var(--data-growth)]';
  }
  if (tier === 'Stretch pathways') {
    return 'bg-[var(--data-estimated-soft)] text-[var(--data-estimated)]';
  }
  return 'bg-[var(--data-decline-soft)] text-[var(--data-decline)]';
}

export function TransitionsPathwayExplorerSection({
  pathways,
  allOccupationIds,
  selectedRoleId,
  onSelectRole,
}: PathwayExplorerProps) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const [tierFilter, setTierFilter] = useState<'All' | TransitionTier>('All');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'alpha' | 'decline' | 'viable2032' | 'gain'>('alpha');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = pathways.filter((item) => {
      if (tierFilter !== 'All' && item.row.tier !== tierFilter) return false;
      if (!q) return true;
      return (
        item.canonicalName.toLowerCase().includes(q) ||
        item.row.role.toLowerCase().includes(q) ||
        item.everydayAliases.some((a) => a.toLowerCase().includes(q)) ||
        (item.jobFamily?.toLowerCase().includes(q) ?? false)
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'decline') {
        return (a.netGrowthPct ?? 0) - (b.netGrowthPct ?? 0);
      }
      if (sortBy === 'viable2032') {
        return (b.row.viable2032 ?? -1) - (a.row.viable2032 ?? -1);
      }
      if (sortBy === 'gain') {
        return (b.viableDelta ?? -999) - (a.viableDelta ?? -999);
      }
      return a.canonicalName.localeCompare(b.canonicalName);
    });
  }, [pathways, tierFilter, query, sortBy]);

  const activeItem =
    pathways.find((p) => p.canonicalId === selectedRoleId) ?? null;

  const activeFig49Provenance = useMemo(() => {
    if (!activeItem) return null;
    const hasBoth = activeItem.row.viable2027 !== null && activeItem.row.viable2032 !== null;
    return {
      ...activeItem.provenanceRecord,
      recordId: `REC-TRANS-FIG4-9-${activeItem.canonicalId}`,
      metricId: 'viable_pathways_2027_2032',
      value: activeItem.row.viable2032,
      originalDisplayedValue: hasBoth
        ? `${activeItem.row.viable2027} → ${activeItem.row.viable2032} viable fast-growing pathways`
        : 'Not published in Figure 4.9 (omitted, not zero)',
      unit: 'viable fast-growing pathways (modeled O*NET pairs)',
      sourceFigure: 'Figure 4.9',
      sourcePage: 75,
      sourceSection: 'Chapter 4 — Future Transition Pathways (pp. 75–76)',
      methodologicalNotes: hasBoth
        ? 'Counts modeled O*NET destination pairs meeting the ≥9.2% fast-growth median cutoff. A count of 0 means zero modeled pairs met those criteria—not zero real-world career opportunities. Excludes 5 emerging AI/energy skills lacking standard O*NET ratings.'
        : 'Omitted from Figure 4.9 in the source PDF and kept unavailable rather than zero. Excludes 5 emerging AI/energy skills lacking standard O*NET ratings.',
      missingReason: hasBoth ? null : ('not_reported' as const),
    };
  }, [activeItem]);

  const fallbackCompareSlug = activeItem
    ? pickFallbackCompareSlug(
        activeItem.canonicalId,
        ['nurses', 'agricultural-workers', 'shop-salespersons'],
        allOccupationIds,
      )
    : null;

  const tableCols: DataTableColumn<ResolvedDecliningPathway>[] = [
    { key: 'role', header: 'Declining role', render: (r) => r.canonicalName },
    { key: 'tier', header: 'Pathway tier', render: (r) => r.row.tier },
    {
      key: 'veryClose',
      header: 'Very close (D / G< / G≥)',
      align: 'right',
      render: (r) =>
        `${r.row.veryCloseDeclining} / ${r.row.veryCloseGrowingBelow} / ${r.row.veryCloseGrowingAbove}`,
    },
    {
      key: 'close',
      header: 'Close (D / G< / G≥)',
      align: 'right',
      render: (r) =>
        `${r.row.closeDeclining} / ${r.row.closeGrowingBelow} / ${r.row.closeGrowingAbove}`,
    },
    {
      key: 'distant',
      header: 'Distant (D / G< / G≥)',
      align: 'right',
      render: (r) =>
        `${r.row.distantDeclining} / ${r.row.distantGrowingBelow} / ${r.row.distantGrowingAbove}`,
    },
    {
      key: 'viable2027',
      header: 'Viable 2027',
      align: 'right',
      render: (r) => (r.row.viable2027 !== null ? String(r.row.viable2027) : 'N/A'),
    },
    {
      key: 'viable2032',
      header: 'Viable 2032',
      align: 'right',
      render: (r) => (r.row.viable2032 !== null ? String(r.row.viable2032) : 'N/A'),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="max-w-3xl space-y-2">
        <span className="editorial-kicker">
          <GitBranch aria-hidden="true" className="h-3.5 w-3.5" />
          Section 3 · Figure 4.7 (p. 72) — Interactive 27-Role Explorer
        </span>
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
          How many related job options exist for each declining role?
        </h2>
        <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
          {level === 'eli5'
            ? 'Pick any job below to count how many nearby jobs are shrinking or growing. The report shares counts, not a list of guaranteed next jobs.'
            : 'Filter all 27 declining roles mapped in Chapter 4 by pathway tier, everyday keyword (such as "cashier", "warehouse", "metalworker", or "street vendor"), or sorting criterion. Select any role to inspect its 9-bucket destination count grid.'}
        </p>
      </div>

      {/* Controls Bar */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter declining roles by pathway tier">
          {TIER_FILTERS.map((tf) => {
            const count =
              tf === 'All'
                ? pathways.length
                : pathways.filter((p) => p.row.tier === tf).length;
            const active = tierFilter === tf;
            return (
              <button
                key={tf}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTierFilter(tf)}
                className={`min-h-9 rounded-[var(--radius-pill)] border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-semibold text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tf} ({count})
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-7">
            <SearchInput
              label="Filter 27 declining roles by name or everyday word"
              placeholder="Search e.g. 'cashier', 'warehouse', 'postal', 'metalworker', 'retail', 'clerk'..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClear={() => setQuery('')}
            />
          </div>
          <div className="sm:col-span-5">
            <Select
              label="Sort roles"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'alpha' | 'decline' | 'viable2032' | 'gain')
              }
              options={[
                { value: 'alpha', label: 'Alphabetical (A–Z)' },
                { value: 'decline', label: 'Largest projected decline first' },
                { value: 'viable2032', label: 'Most viable pathways in 2032' },
                { value: 'gain', label: 'Biggest 2027 → 2032 gain' },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Inline Selected Role Dossier */}
      {activeItem ? (
        <div
          id="selected-role-dossier"
          className="rounded-[var(--radius-md)] border border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] p-4 sm:p-6 shadow-[var(--shadow-card)] space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-[var(--radius-pill)] px-2.5 py-0.5 text-[11px] font-semibold ${tierBadgeClass(
                    activeItem.row.tier,
                  )}`}
                >
                  {activeItem.row.tier}
                </span>
                {activeItem.netGrowthPct !== null && (
                  <span className="font-tabular text-xs font-semibold text-[var(--data-decline)]">
                    Own outlook: {activeItem.netGrowthPct.toFixed(1)}%
                  </span>
                )}
              </div>
              <h3 className="font-editorial text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
                {activeItem.canonicalName}
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Exact destination role names are not published in Figure 4.7—counts below show how
                many related O*NET roles fall in each closeness and growth bucket.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to={`/jobs/${activeItem.canonicalId}`}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-3 text-xs font-semibold text-[var(--text-inverse)] no-underline hover:bg-[var(--accent-primary-hover)]"
              >
                Open role profile
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
              {fallbackCompareSlug && (
                <Link
                  to={buildCompareHref(
                    '/jobs',
                    [activeItem.canonicalId, fallbackCompareSlug],
                    'jobs-compare',
                    allOccupationIds,
                  )}
                  className="inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)]"
                >
                  Compare in Jobs
                </Link>
              )}
              <button
                type="button"
                onClick={() => onSelectRole(null)}
                className="min-h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Clear selection
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="overflow-x-auto lg:col-span-8">
              <table className="w-full min-w-[420px] rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs">
                <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold">Closeness tier</th>
                    <th className="px-3 py-2 text-right font-semibold text-[var(--data-decline)]">Declining</th>
                    <th className="px-3 py-2 text-right font-semibold">Growing (&lt;9.2%)</th>
                    <th className="px-3 py-2 text-right font-semibold text-[var(--data-growth)]">Fast-growing (≥9.2%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] font-tabular">
                  <tr>
                    <td className="px-3 py-2.5 font-sans font-medium text-[var(--text-primary)]">Very close (rank ≤5)</td>
                    <td className="px-3 py-2.5 text-right">{activeItem.row.veryCloseDeclining}</td>
                    <td className="px-3 py-2.5 text-right">{activeItem.row.veryCloseGrowingBelow}</td>
                    <td className="px-3 py-2.5 text-right font-bold text-[var(--data-growth)]">{activeItem.row.veryCloseGrowingAbove}</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-sans font-medium text-[var(--text-primary)]">Close (rank 6–10)</td>
                    <td className="px-3 py-2.5 text-right">{activeItem.row.closeDeclining}</td>
                    <td className="px-3 py-2.5 text-right">{activeItem.row.closeGrowingBelow}</td>
                    <td className="px-3 py-2.5 text-right font-bold text-[var(--data-growth)]">{activeItem.row.closeGrowingAbove}</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-sans font-medium text-[var(--text-primary)]">Distant (rank &gt;10)</td>
                    <td className="px-3 py-2.5 text-right">{activeItem.row.distantDeclining}</td>
                    <td className="px-3 py-2.5 text-right">{activeItem.row.distantGrowingBelow}</td>
                    <td className="px-3 py-2.5 text-right font-bold text-[var(--data-growth)]">{activeItem.row.distantGrowingAbove}</td>
                  </tr>
                </tbody>
              </table>
              <div className="mt-2 flex justify-end">
                <SourceCitation records={[activeItem.provenanceRecord]} label="Fig 4.7 · p. 72" />
              </div>
            </div>

            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 lg:col-span-4 space-y-2 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                Viable pathways 2027 → 2032 (Fig 4.9)
              </p>
              {activeItem.row.viable2027 !== null && activeItem.row.viable2032 !== null ? (
                <>
                  <div className="flex items-baseline gap-2 font-tabular">
                    <span className="text-2xl font-bold text-[var(--text-primary)]">
                      {activeItem.row.viable2027}
                    </span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4 text-[var(--text-muted)]" />
                    <span className="text-2xl font-bold text-[var(--accent-primary)]">
                      {activeItem.row.viable2032}
                    </span>
                    {activeItem.viableDelta !== null && (
                      <span
                        className={`text-xs font-semibold ${
                          activeItem.viableDelta > 0
                            ? 'text-[var(--data-growth)]'
                            : activeItem.viableDelta < 0
                              ? 'text-[var(--data-decline)]'
                              : 'text-[var(--text-muted)]'
                        }`}
                      >
                        ({activeItem.viableDelta > 0 ? `+${activeItem.viableDelta}` : activeItem.viableDelta})
                      </span>
                    )}
                  </div>
                  {(activeItem.row.viable2027 === 0 || activeItem.row.viable2032 === 0) && (
                    <p className="rounded-[var(--radius-sm)] bg-[var(--bg-recessed)] px-2.5 py-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                      <strong>Note:</strong> 0 modeled viable pathways does not mean zero real-world
                      career opportunities. It means no O*NET-paired roles met the report’s closeness
                      and fast-growth (≥9.2%) cutoff; local demand, lateral moves, apprenticeships, and
                      5 excluded AI/green skills are outside this model.
                    </p>
                  )}
                </>
              ) : (
                <MissingValueBlock
                  label="Fig 4.9 count"
                  reason="not_reported"
                />
              )}
              {activeFig49Provenance && (
                <SourceCitation records={[activeFig49Provenance]} label="Fig 4.9 · p. 75" />
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-[var(--radius-sm)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-3 text-xs text-[var(--text-secondary)]">
          Choose any role card below to open its full 9-bucket destination breakdown (no occupation is
          pre-assumed for you).
        </div>
      )}

      {/* Full Grid + ChartDataTable Parity */}
      <ChartFrame
        id="FIG-4.7-PATHWAYS"
        question={`Showing ${filtered.length} of ${pathways.length} declining roles with mapped O*NET pathways`}
        takeaway="Clear pathways have at least one very close/close fast-growing role; Stretch roles have 3+ slower-growing/distant roles; Limited roles have 2 or fewer."
        unitAndHorizon="role count · 2027–2032"
        precision="explicitly_published"
        provenanceRecords={pathways[0]?.provenanceRecord ? [pathways[0].provenanceRecord] : []}
        accessibleSummary="Filterable grid and data table of all 27 declining occupations mapped across 9 O*NET destination outlook buckets."
        tableRows={filtered}
        tableColumns={tableCols}
        getRowKey={(r) => r.canonicalId}
      >
        {filtered.length === 0 ? (
          <p className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs text-[var(--text-secondary)]">
            No mapped declining roles matched &ldquo;{query}&rdquo;. Clear the search box or switch tier filter to All (27).
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const selected = item.canonicalId === selectedRoleId;
              return (
                <button
                  key={item.canonicalId}
                  type="button"
                  onClick={() => onSelectRole(item.canonicalId)}
                  aria-pressed={selected}
                  className={`flex flex-col justify-between gap-2 rounded-[var(--radius-sm)] border p-3.5 text-left transition-colors ${
                    selected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] shadow-[var(--shadow-subtle)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] hover:bg-[var(--state-hover)]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-[var(--radius-pill)] px-2 py-0.5 text-[10px] font-semibold ${tierBadgeClass(
                          item.row.tier,
                        )}`}
                      >
                        {item.row.tier}
                      </span>
                      <span className="font-tabular text-[11px] text-[var(--text-muted)]">
                        {item.totalMappedDestinations} mapped
                      </span>
                    </div>
                    <p className="text-sm font-semibold leading-snug text-[var(--text-primary)]">
                      {item.canonicalName}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2 text-[11px] text-[var(--text-secondary)]">
                    <span className="font-tabular">
                      2027→2032:{' '}
                      {item.row.viable2027 !== null && item.row.viable2032 !== null ? (
                        <strong>
                          {item.row.viable2027} → {item.row.viable2032}
                        </strong>
                      ) : (
                        <span className="text-[var(--text-muted)]">Not published</span>
                      )}
                    </span>
                    <span className="font-semibold text-[var(--accent-primary)]">Inspect →</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </ChartFrame>
    </div>
  );
}

export function TransitionsFutureShiftsSection({
  transitions,
  pathways,
  onSelectRole,
}: {
  transitions: Part1DatasetMap['job-transitions'];
  pathways: ResolvedDecliningPathway[];
  onSelectRole: (canonicalId: string) => void;
}) {
  const [flowPair, setFlowPair] = useState<Fig48FlowPair>('From declining into growing roles');
  const [shiftSort, setShiftSort] = useState<'gain' | 'alpha'>('gain');

  const fig49Rows = useMemo(() => {
    const withData = pathways.filter(
      (p) => p.row.viable2027 !== null && p.row.viable2032 !== null,
    );
    return [...withData].sort((a, b) => {
      if (shiftSort === 'alpha') return a.canonicalName.localeCompare(b.canonicalName);
      return (b.viableDelta ?? 0) - (a.viableDelta ?? 0);
    });
  }, [pathways, shiftSort]);

  const omittedRoles = useMemo(
    () => pathways.filter((p) => p.row.viable2027 === null || p.row.viable2032 === null),
    [pathways],
  );

  const fig49Provenance = useMemo(
    () => ({
      ...(fig49Rows[0]?.provenanceRecord ?? pathways[0]!.provenanceRecord),
      recordId: 'REC-TRANS-FIG4-9-VIABLE',
      sourceFigure: 'Figure 4.9',
      sourcePage: 75,
      originalDisplayedValue: '24 declining roles (2027 → 2032 viable pathway counts)',
      methodologicalNotes:
        '3 roles (Insurance underwriters, Title examiners, abstractors, and searchers, Handicraft workers) are omitted from Figure 4.9 and remain marked unavailable rather than zero.',
    }),
    [fig49Rows, pathways],
  );

  const fig48All = useMemo(() => buildFig48Rows(transitions), [transitions]);
  const fig48Visible = useMemo(
    () => fig48All.filter((r) => r.flowPair === flowPair),
    [fig48All, flowPair],
  );

  const maxViable = Math.max(
    ...fig49Rows.map((r) => Math.max(r.row.viable2027 ?? 0, r.row.viable2032 ?? 0)),
    12,
  );

  const fig48Cols: DataTableColumn<Fig48StackedRow>[] = [
    { key: 'tier', header: 'Pathway tier', render: (r) => r.tier },
    { key: 'convergingPct', header: 'Converging (%)', align: 'right', render: (r) => `${r.convergingPct}%` },
    { key: 'stablePct', header: 'Stable (%)', align: 'right', render: (r) => `${r.stablePct}%` },
    { key: 'divergingPct', header: 'Diverging (%)', align: 'right', render: (r) => `${r.divergingPct}%` },
    { key: 'noSurveyDataPct', header: 'No survey data (%)', align: 'right', render: (r) => `${r.noSurveyDataPct}%` },
  ];

  return (
    <div className="space-y-8">
      <div className="max-w-3xl space-y-2">
        <span className="editorial-kicker">
          <TrendingUp aria-hidden="true" className="h-3.5 w-3.5" />
          Section 4 · Figures 4.8 &amp; 4.9 (pp. 75–76)
        </span>
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
          Are career transition doors opening wider or closing by 2032?
        </h2>
        <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
          As skills evolve, some jobs move closer to fast-growing options while others pull further
          apart. Below, compare the {fig49Rows.length} roles with published 2027→2032 pathway counts.
          A count of 0 means no modeled O*NET pairs met the closeness and fast-growth (≥9.2%)
          cutoff—it does not mean zero real-world career opportunities.
        </p>
      </div>

      {/* Fig 4.9 Dumbbell Chart */}
      <ChartFrame
        id="FIG-4.9-DUMBBELL"
        question="How do viable pathways change from 2027 to 2032? (24 mapped roles)"
        takeaway="Administrative, executive, financial, and stock-clerk roles gain pathways, whereas survey researchers, web developers, and software testers narrow."
        unitAndHorizon="count of viable pathways · 2027 → 2032"
        precision="explicitly_published"
        provenanceRecords={[fig49Provenance]}
        accessibleSummary="Dumbbell slope chart comparing 2027 vs 2032 viable pathway counts across 24 declining roles."
        controls={
          <div className="flex gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setShiftSort('gain')}
              className={`rounded-[var(--radius-sm)] border px-2.5 py-1 font-medium ${
                shiftSort === 'gain'
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              Sort by change
            </button>
            <button
              type="button"
              onClick={() => setShiftSort('alpha')}
              className={`rounded-[var(--radius-sm)] border px-2.5 py-1 font-medium ${
                shiftSort === 'alpha'
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              A–Z
            </button>
          </div>
        }
        legend={
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-[var(--text-muted)] bg-[var(--bg-surface)]" aria-hidden="true" />
              2027 count
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--data-growth)]" aria-hidden="true" />
              2032 expanded
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--data-decline)]" aria-hidden="true" />
              2032 narrowed
            </span>
          </div>
        }
        tableRows={fig49Rows}
        tableColumns={[
          { key: 'name', header: 'Role', render: (r) => r.canonicalName },
          { key: 'v27', header: '2027', align: 'right', render: (r) => String(r.row.viable2027) },
          { key: 'v32', header: '2032', align: 'right', render: (r) => String(r.row.viable2032) },
          {
            key: 'delta',
            header: 'Change',
            align: 'right',
            render: (r) =>
              r.viableDelta !== null && r.viableDelta > 0
                ? `+${r.viableDelta}`
                : String(r.viableDelta ?? 0),
          },
        ]}
        getRowKey={(r) => r.canonicalId}
      >
        <div className="space-y-2">
          {fig49Rows.map((item) => {
            const v27 = item.row.viable2027 ?? 0;
            const v32 = item.row.viable2032 ?? 0;
            const delta = v32 - v27;
            const leftPct = (Math.min(v27, v32) / maxViable) * 100;
            const widthPct = (Math.abs(v32 - v27) / maxViable) * 100;
            const strokeColor =
              delta > 0
                ? 'var(--data-growth)'
                : delta < 0
                  ? 'var(--data-decline)'
                  : 'var(--text-muted)';
            return (
              <div
                key={item.canonicalId}
                className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-12 sm:gap-3"
              >
                <button
                  type="button"
                  onClick={() => onSelectRole(item.canonicalId)}
                  className="truncate text-left text-xs font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)] hover:underline sm:col-span-5"
                >
                  {item.canonicalName}
                </button>
                <div className="sm:col-span-5">
                  <div className="relative h-5 w-full">
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[var(--border-subtle)]"
                    />
                    {widthPct > 0 && (
                      <span
                        aria-hidden="true"
                        style={{
                          left: `${leftPct}%`,
                          width: `${widthPct}%`,
                          backgroundColor: strokeColor,
                        }}
                        className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      style={{ left: `${(v27 / maxViable) * 100}%` }}
                      className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--text-muted)] bg-[var(--bg-surface)]"
                    />
                    <span
                      aria-hidden="true"
                      style={{ left: `${(v32 / maxViable) * 100}%`, backgroundColor: strokeColor }}
                      className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
                    />
                  </div>
                </div>
                <div className="font-tabular text-xs sm:col-span-2 sm:text-right">
                  <span className="text-[var(--text-secondary)]">
                    {v27} → {v32}
                  </span>{' '}
                  <strong style={{ color: strokeColor }}>
                    ({delta > 0 ? `+${delta}` : delta})
                  </strong>
                </div>
              </div>
            );
          })}
          {omittedRoles.length > 0 && (
            <p className="mt-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[11px] text-[var(--text-secondary)]">
              <strong>3 roles omitted from Figure 4.9 (not zero):</strong>{' '}
              {omittedRoles.map((o) => o.canonicalName).join(', ')} do not have published 2027→2032
              pathway counts in Figure 4.9 and remain marked unavailable.
            </p>
          )}
        </div>
      </ChartFrame>

      {/* Fig 4.8 Stacked Convergence Summary */}
      <ChartFrame
        id="FIG-4.8-CONVERGENCE"
        question="Overall, do pathways move closer together or further apart?"
        takeaway="For declining-to-growing moves in the 'Stretch' tier, 67% of pathways are converging (narrowing skill gaps) by 2032."
        unitAndHorizon="% of modeled pathways · 2027–2032"
        precision="explicitly_published"
        provenanceRecords={fig48Visible[0]?.records ?? []}
        accessibleSummary="Stacked shares of converging, stable, diverging, and no-survey-data pathways across Clear, Stretch, and Limited tiers."
        tableRows={fig48Visible}
        tableColumns={fig48Cols}
        getRowKey={(r) => `${r.flowPair}-${r.tier}`}
        controls={
          <Select
            label="Flow group"
            value={flowPair}
            onChange={(e) => setFlowPair(e.target.value as Fig48FlowPair)}
            options={[
              { value: 'From declining into growing roles', label: 'Declining → Growing' },
              { value: 'From declining into declining roles', label: 'Declining → Declining' },
              { value: 'From growing into growing roles', label: 'Growing → Growing' },
            ]}
          />
        }
        legend={
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--data-growth)]" aria-hidden="true" />
              Converging
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--data-neutral)]" aria-hidden="true" />
              Stable
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--data-decline)]" aria-hidden="true" />
              Diverging
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--border-strong)]" aria-hidden="true" />
              No survey data
            </span>
          </div>
        }
      >
        <div className="space-y-3">
          {fig48Visible.map((r) => (
            <div key={r.tier} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text-primary)]">{r.tier}</span>
                <span className="font-tabular text-[var(--text-muted)]">
                  {r.convergingPct}% / {r.stablePct}% / {r.divergingPct}% / {r.noSurveyDataPct}%
                </span>
              </div>
              <div className="flex h-7 w-full overflow-hidden rounded-[4px] border border-[var(--border-subtle)] text-[10px] font-bold">
                {r.convergingPct > 0 && (
                  <div
                    style={{ width: `${r.convergingPct}%`, backgroundColor: 'var(--data-growth)' }}
                    className="flex items-center justify-center text-[var(--text-inverse)]"
                  >
                    {r.convergingPct >= 10 ? `${r.convergingPct}%` : ''}
                  </div>
                )}
                {r.stablePct > 0 && (
                  <div
                    style={{ width: `${r.stablePct}%`, backgroundColor: 'var(--data-neutral)' }}
                    className="flex items-center justify-center text-[var(--text-inverse)]"
                  >
                    {r.stablePct >= 10 ? `${r.stablePct}%` : ''}
                  </div>
                )}
                {r.divergingPct > 0 && (
                  <div
                    style={{ width: `${r.divergingPct}%`, backgroundColor: 'var(--data-decline)' }}
                    className="flex items-center justify-center text-[var(--text-inverse)]"
                  >
                    {r.divergingPct >= 10 ? `${r.divergingPct}%` : ''}
                  </div>
                )}
                {r.noSurveyDataPct > 0 && (
                  <div
                    style={{ width: `${r.noSurveyDataPct}%`, backgroundColor: 'var(--text-muted)' }}
                    className="flex items-center justify-center text-[var(--text-inverse)]"
                  >
                    {r.noSurveyDataPct >= 10 ? `${r.noSurveyDataPct}%` : ''}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </ChartFrame>
    </div>
  );
}
