import { Briefcase, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DataTableColumn } from '@/components/charts/ChartDataTable';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { DivergingScaleAxis } from '@/components/charts/HorizontalScaleTrack';
import {
  ExplorerDirectoryPagination,
  ExplorerDirectoryToolbar,
  useDirectoryPagination,
  type DirectoryViewMode,
} from '@/components/data/ExplorerDirectoryControls';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { StatusBanner } from '@/components/feedback/FeedbackStates';
import { Button } from '@/components/ui/Button';
import { SearchInput, SegmentedControl, Select } from '@/components/ui/Controls';
import {
  buildDeploymentCohorts,
  buildMergedAiOccupations,
  extractTechMacroJobRows,
  filterAiOccupations,
  type AiDepthFilter,
  type AiJobFilter,
  type AiOccSort,
  type DeploymentCohortRow,
  type MergedAiOccupationRow,
  type TechMacroJobRow,
} from '@/lib/data/stage8aAiAdapter';
import type { Part1DatasetMap } from '@/lib/data/client';
import { formatMetricValue } from '@/lib/formatting/metrics';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

interface AiJobsAndWorkplaceChartsProps {
  aiData: Part1DatasetMap['ai-transformation'];
  macroData: Part1DatasetMap['macrotrends'];
  jobsData: Part1DatasetMap['occupations'];
}

export function AiJobsAndWorkplaceCharts({
  aiData,
  macroData,
  jobsData,
}: AiJobsAndWorkplaceChartsProps) {
  const level = usePreferencesStore((s) => s.explanationLevel);

  // 1. Tech Macrotrends Employment (Fig 2.6)
  const techJobs = useMemo(() => extractTechMacroJobRows(macroData), [macroData]);
  const maxTrendM = useMemo(
    () =>
      Math.max(
        20,
        ...techJobs.rows.map((r) => Math.max(r.createdMillions, r.displacedMillions)),
      ),
    [techJobs.rows],
  );
  const trendBound = Math.ceil(maxTrendM / 5) * 5;
  const trendTicks = useMemo(
    () => [-trendBound, -trendBound / 2, 0, trendBound / 2, trendBound],
    [trendBound],
  );

  // 2. Workplace AI Allocation by Role Outlook (Fig 5.11)
  const deploymentCohorts = useMemo(() => buildDeploymentCohorts(aiData), [aiData]);
  const [selectedCohortKey, setSelectedCohortKey] =
    useState<DeploymentCohortRow['groupKey']>('Global');
  const activeDeployment =
    deploymentCohorts.find((c) => c.groupKey === selectedCohortKey) ?? deploymentCohorts[0]!;

  // 3. Occupations Transformation & AI Deployment Depth (Fig 5.12 + DS-JOBS 158)
  const mergedOccs = useMemo(
    () => buildMergedAiOccupations(jobsData, aiData),
    [jobsData, aiData],
  );
  const [occQuery, setOccQuery] = useState('');
  const [occOutlook, setOccOutlook] = useState<AiJobFilter>('all');
  const [occDepthFilter, setOccDepthFilter] = useState<AiDepthFilter>('all');
  const [occSort, setOccSort] = useState<AiOccSort>('depthDesc');
  const [occDirView, setOccDirView] = useState<DirectoryViewMode>('cards');

  const filteredOccupations = useMemo(
    () =>
      filterAiOccupations(mergedOccs.occupations, {
        query: occQuery,
        outlook: occOutlook,
        depthFilter: occDepthFilter,
        sortBy: occSort,
      }),
    [mergedOccs.occupations, occQuery, occOutlook, occDepthFilter, occSort],
  );

  const occPagination = useDirectoryPagination(
    filteredOccupations,
    12,
    `${occQuery}|${occOutlook}|${occDepthFilter}|${occSort}`,
  );

  const fmtEstM = (v: number) => (Math.round(v * 10) / 10).toFixed(1);

  const techColumns: DataTableColumn<TechMacroJobRow>[] = [
    {
      key: 'trend',
      header: 'Technology Trend (Fig 2.6)',
      render: (r) => (
        <Link to={`/trends/${r.id}`} className="font-medium text-[var(--accent-primary)] hover:underline">
          {r.shortName}
        </Link>
      ),
      sortValue: (r) => r.shortName,
    },
    {
      key: 'cr',
      header: 'Created (est. M)',
      align: 'right',
      render: (r) => <span className="font-tabular text-[var(--data-growth)]">~+{fmtEstM(r.createdMillions)}M</span>,
      sortValue: (r) => r.createdMillions,
    },
    {
      key: 'dp',
      header: 'Displaced (est. M)',
      align: 'right',
      render: (r) => <span className="font-tabular text-[var(--data-decline)]">~−{fmtEstM(r.displacedMillions)}M</span>,
      sortValue: (r) => r.displacedMillions,
    },
    {
      key: 'net',
      header: 'Published Net (M)',
      align: 'right',
      render: (r) => (
        <strong className={`font-tabular ${r.netMillions > 0 ? 'text-[var(--data-growth)]' : 'text-[var(--text-primary)]'}`}>
          {r.netMillions > 0 ? `+${r.netMillions.toFixed(1)}M` : r.netMillions === 0 ? '0.0M' : `−${Math.abs(r.netMillions).toFixed(1)}M`}
        </strong>
      ),
      sortValue: (r) => r.netMillions,
    },
  ];

  const deployTableColumns: DataTableColumn<DeploymentCohortRow['segments'][number]>[] = [
    { key: 'code', header: 'Code', render: (r) => <span className="font-mono text-xs">{r.code}</span> },
    { key: 'cat', header: 'Workplace Deployment Model (Table 5.2)', render: (r) => <span className="font-medium">{r.label}</span> },
    { key: 'pct', header: `${activeDeployment.groupKey} (%)`, align: 'right', render: (r) => <strong className="font-tabular">{r.pct}%</strong>, sortValue: (r) => r.pct },
  ];

  const hasOccFilters =
    occQuery.trim().length > 0 || occOutlook !== 'all' || occDepthFilter !== 'all';

  return (
    <div className="space-y-12">
      {/* Section 4: AI & Technology Employment Impact (Fig 2.6) */}
      <div id="ai-employment-impact" className="scroll-mt-32 lg:scroll-mt-36">
        <ChartFrame
          question="Does AI adoption automatically mean fewer total jobs?"
          takeaway={{
            eli5: 'Employers expect generative AI to bring about 18.7 million new formal jobs while replacing about 18.3 million—a +0.4 million net gain globally. Even when gains and losses almost match overall, workers still face big job shifts.',
            simplified:
              'Generative and Agentic AI links nearly equal expected job creation (~+18.7M) and displacement (~−18.3M) beneath a +0.4M printed net total. Key takeaway: small global net gains can mask ~37M combined role transitions—never individual job security.',
            detailed:
              'Figure 2.6 (p. 29) pairs chart-geometry gross estimates (±0.2M; full 2-decimal geometry retained in technical provenance) with independently published net changes (+0.4M Gen AI, +6.0M Cybersecurity) across ~1.48B scaled formal roles. Because employers could select overlapping trends, trend rows cannot be summed directly into global 217M / 128M / +89M totals; separate non-trend-attributed employment drivers (+67M created, −48M displaced, +19M net) account for baseline shifts.',
          }}
          unitAndHorizon="Millions of covered formal jobs (2027–2032) · Overlapping non-additive trends"
          precision="mixed"
          mixedDetails="Gross Creation (+~M) and Displacement (−~M) bars derive from PDF vector geometry (±0.2M, displayed to 0.1M matching printed Net precision); Net figures (+0.4M GenAI, +6.0M Cybersecurity, etc.) are explicitly printed in Figure 2.6."
          uncertainty="±0.2M geometry bars · Printed Net M"
          provenanceRecords={techJobs.rows.flatMap((r) => r.records).slice(0, 12)}
          accessibleSummary="Diverging bar chart of job creation and displacement attributed to 8 technology trends in Figure 2.6, showing roughly +18.7M created vs -18.3M displaced (+0.4M printed net) for Generative and Agentic AI."
          legend={
            <div className="space-y-1 text-[11px] text-[var(--text-secondary)]">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5 text-[var(--data-decline)]">
                  <span className="inline-block h-2.5 w-3 bg-[var(--data-decline)]" />
                  Displaced jobs (~−M, chart est.)
                </span>
                <span className="inline-flex items-center gap-1.5 text-[var(--data-growth)]">
                  <span className="inline-block h-2.5 w-3 bg-[var(--data-growth)]" />
                  Created jobs (~+M, chart est.)
                </span>
                <span className="text-[var(--text-muted)]">
                  Overlapping trends (never sum rows)
                </span>
              </div>
            </div>
          }
          tableRows={techJobs.rows}
          tableColumns={techColumns}
          getRowKey={(r) => r.id}
        >
          <div className="space-y-4">
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Why positive net change is no personal guarantee:</strong>{' '}
              Underneath Gen &amp; Agentic AI&apos;s published <strong className="font-tabular">+0.4M net</strong> sit roughly{' '}
              <strong className="font-tabular">~37.0M</strong> combined expected creations and displacements (independent rounding explains slight bar-to-net differences). Separate non-trend-attributed employment changes contribute +{techJobs.notAttributed.createdM}M / −{techJobs.notAttributed.displacedM}M (+{techJobs.notAttributed.netM}M net).
            </div>

            <div className="space-y-3">
              <div className="hidden items-center gap-2 sm:grid sm:grid-cols-12">
                <div className="sm:col-span-4" />
                <div className="flex items-center gap-2 sm:col-span-6">
                  <span className="w-16 shrink-0 text-right text-[10px] font-semibold text-[var(--data-decline)]">
                    DISPL.
                  </span>
                  <div className="min-w-0 flex-1">
                    <DivergingScaleAxis
                      negBound={trendBound}
                      posBound={trendBound}
                      unitSuffix="M"
                      ticksOverride={trendTicks}
                    />
                  </div>
                  <span className="w-16 shrink-0 text-left text-[10px] font-semibold text-[var(--data-growth)]">
                    CREAT.
                  </span>
                </div>
                <div className="text-right text-[10px] font-semibold text-[var(--text-muted)] sm:col-span-2">
                  PUB. NET
                </div>
              </div>

              <ul className="divide-y divide-[var(--border-subtle)]">
                {techJobs.rows.map((row) => {
                  const negWidthPct = (row.displacedMillions / (trendBound * 2)) * 100;
                  const posWidthPct = (row.createdMillions / (trendBound * 2)) * 100;
                  const netTxt =
                    Math.abs(row.netMillions) < 0.05
                      ? '0.0M'
                      : row.netMillions > 0
                        ? `+${row.netMillions.toFixed(1)}M`
                        : `−${Math.abs(row.netMillions).toFixed(1)}M`;
                  return (
                    <li
                      key={row.id}
                      className="grid grid-cols-1 gap-2 py-2.5 sm:grid-cols-12 sm:items-center"
                    >
                      <div className="min-w-0 sm:col-span-4">
                        <Link
                          to={`/trends/${row.id}`}
                          className="text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline sm:text-sm"
                        >
                          {row.shortName}
                        </Link>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {row.citationSharePct}% employers citing · {row.netImpactPp > 0 ? `+${row.netImpactPp}` : row.netImpactPp} pp net impact
                        </p>
                      </div>

                      <div className="flex items-center gap-2 sm:col-span-6">
                        <span className="font-tabular w-16 shrink-0 text-right text-[11px] text-[var(--data-decline)]">
                          ~−{fmtEstM(row.displacedMillions)}M
                        </span>
                        <div
                          data-diverging-track="true"
                          className="relative h-4 min-w-0 flex-1 overflow-hidden rounded-[2px] bg-[var(--bg-recessed)]"
                        >
                          {negWidthPct > 0 && (
                            <span
                              style={{ left: `${50 - negWidthPct}%`, width: `${negWidthPct}%` }}
                              className="absolute top-0.5 bottom-0.5 rounded-l-[2px] bg-[var(--data-decline)]"
                            />
                          )}
                          {posWidthPct > 0 && (
                            <span
                              data-creation-bar="true"
                              style={{ left: '50%', width: `${posWidthPct}%` }}
                              className="absolute top-0.5 bottom-0.5 rounded-r-[2px] bg-[var(--data-growth)]"
                            />
                          )}
                          <span
                            data-diverging-zero="true"
                            aria-hidden="true"
                            style={{ left: '50%' }}
                            className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-[var(--border-strong)]"
                          />
                        </div>
                        <span className="font-tabular w-16 shrink-0 text-left text-[11px] text-[var(--data-growth)]">
                          ~+{fmtEstM(row.createdMillions)}M
                        </span>
                      </div>

                      <div className="font-tabular text-right text-xs sm:col-span-2">
                        <span
                          className={`rounded px-2 py-0.5 font-bold ${
                            row.netMillions > 0
                              ? 'text-[var(--data-growth)]'
                              : row.netMillions < 0
                                ? 'text-[var(--data-decline)]'
                                : 'bg-[var(--bg-recessed)] text-[var(--text-primary)]'
                          }`}
                        >
                          Net {netTxt}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </ChartFrame>
      </div>

      {/* Section 5: How Employers Expect Roles to Split Between Human Work and AI by 2032 (Fig 5.11) */}
      <div id="ai-work-allocation" className="scroll-mt-32 lg:scroll-mt-36">
        <ChartFrame
          question="How do employers expect roles to split between human work and AI by 2032?"
          takeaway={{
            eli5: 'Out of 100 expected job roles by 2032, employers expect 79 to use AI tools—and most of those keep humans steering tasks, workflows, or final oversight rather than running without people.',
            simplified:
              'Figure 5.11 measures expected 2027–2032 role allocations across covered jobs (weighted reported roles, not surveyed companies or task hours): human-augmented or limited-AI models outweigh hands-off automation even among declining roles (49%).',
            detailed:
              'WEF Figure 5.11 (p. 96) asks employers how they expect covered formal roles to deploy AI through 2032 (weighted role shares across seven mutually exclusive categories summing to 99%–100% under integer rounding; never observed current practice). Bars preserve published proportions without silently rescaling the printed total to 100%.',
          }}
          unitAndHorizon="% of weighted reported roles (expected 2027–2032 · Fig 5.11 · p. 96)"
          precision="explicitly_published"
          uncertainty="±1 pp integer rounding (Global categories sum to 99%)"
          provenanceRecords={activeDeployment.segments.map((s) => s.record)}
          accessibleSummary={`Workplace AI deployment mix for ${activeDeployment.groupKey}: ${activeDeployment.activeDeploymentSumPct}% active AI deployment across task augmentation, workflow augmentation, oversight automation, and limited-intervention automation.`}
          controls={
            <SegmentedControl
              label="Role outlook cohort"
              value={selectedCohortKey}
              options={[
                { value: 'Global', label: 'All Reported Roles' },
                { value: 'Growing roles', label: 'Growing' },
                { value: 'Stable roles', label: 'Stable' },
                { value: 'Declining roles', label: 'Declining' },
              ]}
              onChange={setSelectedCohortKey}
              size="sm"
            />
          }
          tableRows={activeDeployment.segments}
          tableColumns={deployTableColumns}
          getRowKey={(s) => s.code}
        >
          <div className="space-y-4">
            <div className="space-y-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <span className="font-semibold text-[var(--text-primary)]">
                  {activeDeployment.groupKey} — {activeDeployment.activeDeploymentSumPct}% expected workplace AI deployment (2032)
                </span>
                <span className="font-tabular text-[var(--text-muted)]">
                  Printed total: {activeDeployment.sumPct}% (source integer rounding; displayed to {activeDeployment.sumPct}% scale)
                </span>
              </div>

              <div
                role="img"
                aria-label={`${activeDeployment.groupKey} AI deployment breakdown summing to ${activeDeployment.sumPct}%`}
                className="flex h-7 w-full overflow-hidden rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)]"
              >
                {activeDeployment.segments.map((seg) => (
                  <div
                    key={seg.code}
                    title={`${seg.label}: ${seg.pct}%`}
                    style={{
                      width: `${(seg.pct / Math.max(99, activeDeployment.sumPct)) * 100}%`,
                      backgroundColor: seg.toneColor,
                    }}
                    className="flex items-center justify-center overflow-hidden border-r border-[var(--bg-surface)]/70 last:border-r-0"
                  >
                    {seg.pct >= 12 && (
                      <span className="font-tabular rounded-[2px] bg-[var(--bg-surface)] px-1 py-0.5 text-[10px] font-bold leading-none text-[var(--text-primary)]">
                        {seg.pct}%
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <ul className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-2 lg:grid-cols-4">
                {activeDeployment.segments.map((seg) => (
                  <li
                    key={seg.code}
                    className="flex items-center justify-between gap-2 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: seg.toneColor }}
                        className="h-3 w-3 shrink-0 rounded-[2px]"
                      />
                      <span className="text-[var(--text-secondary)]">{seg.label}</span>
                    </span>
                    <strong className="font-tabular shrink-0 text-[var(--text-primary)]">
                      {seg.pct}%
                    </strong>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-xs text-[var(--text-muted)]">
              <strong className="text-[var(--text-primary)]">Dataset honesty note:</strong>{' '}
              The 2027 edition reports <em>role-share allocations across Table 5.2 deployment models</em> rather than a historical vs. future total task-hour % split, so no artificial task-hour split is fabricated here.
            </p>
          </div>
        </ChartFrame>
      </div>

      {/* Section 6: Occupational Transformation & AI Deployment Depth (Fig 5.12 + 158 Canonical Roles) */}
      <section id="ai-occupations" className="scroll-mt-32 space-y-5 lg:scroll-mt-36">
        <div className="space-y-2">
          <span className="editorial-kicker">
            <Briefcase aria-hidden="true" className="h-3.5 w-3.5" />
            Occupations &amp; AI Depth Index · {mergedOccs.labeledCount} Labeled +{' '}
            {mergedOccs.unlabeledPointsCount} Unlabeled (Fig 5.12 · p. 97)
          </span>
          <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            Which occupations see deeper AI deployment — and does depth equal decline?
          </h2>
          <p className="editorial-measure text-sm text-[var(--text-secondary)]">
            {level === 'eli5'
              ? 'Higher scores mean companies expect deeper AI tool use inside a job—like Software testers (~3.48)—not that every person loses work. Growing jobs like DevOps engineers (~3.32) also use deep AI.'
              : level === 'detailed'
                ? 'Pairs all 158 canonical Ch. 2 occupations (Fig 2.2 net outlook) with the 33 individually named AI Deployment Depth scores (2.07–3.48 on a 0–5 index plotted across 2.0–4.0; ±0.05 depth units). The 45 unnamed points in Figure 5.12 remain anonymous, and unindexed canonical occupations stay explicitly marked unavailable.'
                : 'Key takeaway: expected AI deployment depth cuts across both growing roles (DevOps, EV specialists) and declining clerical roles—high AI depth does not automatically mean decline.'}
          </p>
        </div>

        <StatusBanner tone="info" title="No 'AI-Proof' or 'Doomed Job' Labels">
          Figure 5.12 measures how deeply AI tools are expected to integrate into tasks—never a
          personal risk score or layoff guarantee. Unlabeled roles ({mergedOccs.unlabeledPointsCount} anonymous points in the printed scatter chart and {158 - mergedOccs.labeledCount} unindexed canonical occupations) stay explicitly marked rather than guessed or filled with zero.
        </StatusBanner>

        {/* Visual Bounded 2.0-4.0 Swimlane Strip of Named Occupations */}
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                All {mergedOccs.labeledCount} Named Occupations by AI Deployment Depth (Fig 5.12 · Bounded 2.0–4.0 Axis)
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Grouped into three outlook swimlanes across 15 job families so markers stay separated ({mergedOccs.unlabeledPointsCount} anonymous plot points omitted)
              </p>
            </div>
            <PrecisionBadge precision="geometry_estimated" uncertainty="±0.05 depth units (2.0–4.0 scale)" compact />
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-12 items-center gap-2">
              <div className="col-span-3 sm:col-span-2" />
              <div className="relative col-span-9 h-5 border-b border-[var(--border-subtle)] font-tabular text-[10px] text-[var(--text-muted)] select-none sm:col-span-10">
                {[2.0, 2.5, 3.0, 3.5, 4.0].map((v, i) => {
                  const leftPct = ((v - 2.0) / 2.0) * 100;
                  return (
                    <span
                      key={v}
                      style={{ left: `${leftPct}%` }}
                      className={`absolute top-0 ${i === 0 ? 'translate-x-0' : i === 4 ? '-translate-x-full' : '-translate-x-1/2'}`}
                    >
                      {v.toFixed(1)}
                    </span>
                  );
                })}
              </div>
            </div>

            {(
              [
                { key: 'growing', label: 'Growing net', color: 'var(--data-growth)' },
                { key: 'stable', label: 'Stable net', color: 'var(--accent-primary)' },
                { key: 'declining', label: 'Declining net', color: 'var(--data-decline)' },
              ] as const
            ).map((lane) => {
              const dots = mergedOccs.occupations.filter(
                (o) => o.aiDepthScore !== null && o.outlookGroup === lane.key,
              );
              return (
                <div key={lane.key} className="grid grid-cols-12 items-center gap-2">
                  <span className="col-span-3 text-[11px] font-semibold text-[var(--text-secondary)] sm:col-span-2">
                    {lane.label} ({dots.length})
                  </span>
                  <div className="relative col-span-9 flex h-8 items-center justify-center rounded-[var(--radius-xs)] bg-[var(--bg-recessed)] sm:col-span-10">
                    {dots.length === 0 ? (
                      <span className="text-[10px] italic text-[var(--text-muted)]">
                        No named Fig 5.12 roles in this tier (all stable roles listed below)
                      </span>
                    ) : (
                      dots.map((o, idx) => {
                        const pct = Math.max(0, Math.min(100, (((o.aiDepthScore ?? 2) - 2) / 2) * 100));
                        const yPos = idx % 2 === 0 ? '36%' : '64%';
                        return (
                          <Link
                            key={o.id}
                            to={`/jobs/${o.id}`}
                            title={`${o.name}: ~${o.aiDepthScore?.toFixed(2)} depth · net ${o.netGrowthPct > 0 ? '+' : ''}${o.netGrowthPct.toFixed(1)}%`}
                            style={{ left: `${pct}%`, top: yPos, backgroundColor: lane.color }}
                            className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--bg-surface)] opacity-90 transition-transform hover:z-10 hover:scale-135 hover:opacity-100 focus-visible:z-10 focus-visible:scale-135"
                            aria-label={`${o.name} (${lane.label}): depth index ~${o.aiDepthScore?.toFixed(2)} out of 5`}
                          />
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Search, Filter & Paginated Directory of all 158 Occupations */}
        <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
              Explore Canonical Occupations &amp; AI Context ({filteredOccupations.length} shown)
            </h3>
            {hasOccFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setOccQuery('');
                  setOccOutlook('all');
                  setOccDepthFilter('all');
                }}
              >
                <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                Reset filters
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-4">
              <SearchInput
                label="Search roles or job families"
                placeholder="e.g. Developer, Nurse, Customer, Legal…"
                value={occQuery}
                onChange={(e) => setOccQuery(e.target.value)}
                onClear={() => setOccQuery('')}
              />
            </div>
            <div className="md:col-span-3">
              <Select
                label="Employment outlook"
                value={occOutlook}
                options={[
                  { value: 'all', label: 'All 158 canonical roles' },
                  { value: 'growing', label: 'Growing roles' },
                  { value: 'declining', label: 'Declining roles' },
                  { value: 'stable', label: 'Stable roles' },
                ]}
                onChange={(e) => setOccOutlook(e.target.value as AiJobFilter)}
              />
            </div>
            <div className="md:col-span-3">
              <Select
                label="Fig 5.12 AI depth coverage"
                value={occDepthFilter}
                options={[
                  { value: 'all', label: 'All (33 indexed + 125 unindexed)' },
                  { value: 'indexed', label: 'Labeled on Fig 5.12 (33)' },
                  { value: 'unindexed', label: 'Not individually labeled (125)' },
                ]}
                onChange={(e) => setOccDepthFilter(e.target.value as AiDepthFilter)}
              />
            </div>
            <div className="md:col-span-2">
              <Select
                label="Sort by"
                value={occSort}
                options={[
                  { value: 'depthDesc', label: 'AI depth (high–low)' },
                  { value: 'netDesc', label: 'Net growth %' },
                  { value: 'netAsc', label: 'Net decline %' },
                  { value: 'name', label: 'Name (A–Z)' },
                ]}
                onChange={(e) => setOccSort(e.target.value as AiOccSort)}
              />
            </div>
          </div>

          <ExplorerDirectoryToolbar
            entityPluralLabel="canonical occupations"
            rangeStart={occPagination.rangeStart}
            rangeEnd={occPagination.rangeEnd}
            totalItems={occPagination.totalItems}
            viewMode={occDirView}
            onViewModeChange={setOccDirView}
            showAll={occPagination.showAll}
            onToggleShowAll={() => occPagination.setShowAll((v) => !v)}
            pageSize={12}
          />

          {occDirView === 'cards' ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {occPagination.visibleItems.map((occ: MergedAiOccupationRow) => {
                const netSigned =
                  Math.abs(occ.netGrowthPct) < 0.05
                    ? '0.0%'
                    : occ.netGrowthPct > 0
                      ? `+${occ.netGrowthPct.toFixed(1)}%`
                      : `−${Math.abs(occ.netGrowthPct).toFixed(1)}%`;
                return (
                  <article
                    key={occ.id}
                    className="flex flex-col justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="rounded-[var(--radius-pill)] bg-[var(--bg-recessed)] px-2 py-0.5 text-[10px] font-semibold capitalize text-[var(--text-secondary)]">
                          {occ.outlookGroup} outlook
                        </span>
                        {occ.jobFamily && (
                          <span className="text-[10px] text-[var(--text-muted)]">
                            {occ.jobFamily}
                          </span>
                        )}
                      </div>
                      <h4 className="font-editorial text-base font-semibold leading-snug text-[var(--text-primary)]">
                        <Link to={`/jobs/${occ.id}`} className="no-underline hover:text-[var(--accent-primary)] hover:underline">
                          {occ.name}
                        </Link>
                      </h4>
                    </div>

                    <div className="grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-2.5 text-xs">
                      <div>
                        <span className="block text-[10px] text-[var(--text-muted)]">
                          AI Depth (0–5)
                        </span>
                        {occ.aiDepthScore !== null ? (
                          <strong className="font-tabular text-sm text-[var(--accent-primary)]">
                            {formatMetricValue(occ.aiDepthScore, {
                              precision: 'geometry_estimated',
                              decimals: 2,
                            })}
                          </strong>
                        ) : (
                          <span className="text-[11px] italic text-[var(--text-muted)]">
                            Not labeled
                          </span>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="block text-[10px] text-[var(--text-muted)]">
                          Net Shift (Fig 2.2)
                        </span>
                        <strong
                          className={`font-tabular text-sm ${
                            occ.netGrowthPct > 0
                              ? 'text-[var(--data-growth)]'
                              : occ.netGrowthPct < 0
                                ? 'text-[var(--data-decline)]'
                                : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {netSigned}
                        </strong>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border-subtle)]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-muted)] uppercase">
                  <tr>
                    <th className="p-2.5">Occupation</th>
                    <th className="p-2.5">Outlook</th>
                    <th className="p-2.5 text-right">AI Depth (Fig 5.12)</th>
                    <th className="p-2.5 text-right">Net Shift (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {occPagination.visibleItems.map((occ) => (
                    <tr key={occ.id}>
                      <td className="p-2.5 font-medium">
                        <Link to={`/jobs/${occ.id}`} className="text-[var(--accent-primary)] hover:underline">
                          {occ.name}
                        </Link>
                      </td>
                      <td className="p-2.5 capitalize text-[var(--text-secondary)]">
                        {occ.outlookGroup}
                      </td>
                      <td className="font-tabular p-2.5 text-right">
                        {occ.aiDepthScore !== null ? `~${occ.aiDepthScore.toFixed(2)}` : 'Not labeled'}
                      </td>
                      <td className="font-tabular p-2.5 text-right font-semibold">
                        {occ.netGrowthPct > 0 ? `+${occ.netGrowthPct.toFixed(1)}%` : occ.netGrowthPct < 0 ? `−${Math.abs(occ.netGrowthPct).toFixed(1)}%` : '0.0%'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <ExplorerDirectoryPagination
            page={occPagination.page}
            totalPages={occPagination.totalPages}
            onPageChange={occPagination.setPage}
            showAll={occPagination.showAll}
            entityPluralLabel="canonical occupations"
          />
        </div>
      </section>
    </div>
  );
}
