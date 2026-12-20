import { Clock, Globe2, GraduationCap, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DataTableColumn } from '@/components/charts/ChartDataTable';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { PercentageBarTrack } from '@/components/charts/HorizontalScaleTrack';
import { MissingValueBlock, PrecisionBadge } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { SearchInput } from '@/components/ui/Controls';
import { loadPart2Profile, type Part1DatasetMap } from '@/lib/data/client';
import { normalizeCompareIds } from '@/lib/data/compareParams';
import type { GeoExplorerIndex } from '@/lib/data/stage7aGeoAdapter';
import type { SectorExplorerIndex } from '@/lib/data/stage7bSectorAdapter';
import {
  buildIndustryUpskillingRows,
  buildRoiVsTrainingRows,
  buildSkillAssessmentRows,
  type IndustryUpskillingRow,
  type RoiVsTrainingPoint,
  type SkillAssessmentPivotRow,
} from '@/lib/data/stage8cWorkforceAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { ProfileRecord } from '@/types';

export function WorkforceDeliveryAndRoiSection({
  training,
  strategies,
  extData,
}: {
  training: Part1DatasetMap['training-and-roi'];
  strategies: Part1DatasetMap['workforce-strategies'];
  extData: Part1DatasetMap['external-research'];
}) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const [indView, setIndView] = useState<'completion' | 'outlook' | 'roi'>('completion');

  const completionRows = useMemo(
    () => [...training.trainingCompletionByIndustry].sort((a, b) => Number(b.value ?? 0) - Number(a.value ?? 0)),
    [training],
  );
  const indUpskilling = useMemo(
    () =>
      [...buildIndustryUpskillingRows(training)].sort(
        (a, b) => b.unlikelyToBeUpskilledPct - a.unlikelyToBeUpskilledPct,
      ),
    [training],
  );
  const roiTimeframes = training.roiTimeframesGlobal;
  const roiScatter = useMemo(() => buildRoiVsTrainingRows(training), [training]);
  const assessRows = useMemo(() => buildSkillAssessmentRows(strategies), [strategies]);

  const indeed = useMemo(
    () => extData.partners.find((p) => p.partnerId === 'PARTNER-INDEED'),
    [extData],
  );

  const indUpCols: DataTableColumn<IndustryUpskillingRow>[] = [
    { key: 'ind', header: 'Industry', render: (r) => r.industry },
    { key: 'no', header: 'No training', align: 'right', render: (r) => `${r.doNotRequireTrainingPct}` },
    { key: 'up', header: 'Upskilled', align: 'right', render: (r) => `${r.upskilledInPostPct}` },
    { key: 're', header: 'Reskilled', align: 'right', render: (r) => `${r.reskilledAndRedeployedPct}` },
    { key: 'un', header: 'Unlikely', align: 'right', render: (r) => `${r.unlikelyToBeUpskilledPct}` },
    { key: 'sum', header: 'PDF sum', align: 'right', render: (r) => `${r.sumPct}%` },
  ];

  const roiCols: DataTableColumn<RoiVsTrainingPoint>[] = [
    { key: 'ind', header: 'Industry', render: (r) => r.industry },
    { key: 'tr', header: 'Share trained (% workforce, est.)', align: 'right', render: (r) => `~${r.shareBeingTrainedPct}%` },
    { key: 'roi', header: 'ROI >1 yr (% employers, est.)', align: 'right', render: (r) => `~${r.shareRoiOver1YearPct}%` },
  ];

  const assessCols: DataTableColumn<SkillAssessmentPivotRow>[] = [
    { key: 'app', header: 'Assessment approach', render: (r) => r.approach },
    { key: 'y23', header: '2023', align: 'right', render: (r) => (r.y2023 !== null ? `${r.y2023}%` : 'Not reported') },
    { key: 'y25', header: '2025', align: 'right', render: (r) => (r.y2025 !== null ? `${r.y2025}%` : 'Not reported') },
    { key: 'y27', header: '2027', align: 'right', render: (r) => (r.y2027 !== null ? `${r.y2027}%` : 'Not reported') },
  ];

  return (
    <div className="space-y-8">
      <div className="max-w-3xl space-y-2">
        <span className="editorial-kicker">
          <Clock aria-hidden="true" className="h-3.5 w-3.5" />
          Section 6 · Figures 3.14, 3.16–3.18, 5.8 &amp; Box 3.5 — Training Delivery &amp; Assessment
        </span>
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
          How much training happens today — and how are skills evaluated?
        </h2>
        <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
          The report does <strong>not</strong> publish training prices, course durations, or
          certification pass rates. Below are the published completion rates, payback windows, and
          changing employer assessment methods.
        </p>
      </div>

      {/* Industry Training Switcher */}
      {indView === 'completion' && (
        <ChartFrame
          id="FIG-3.14-COMPLETION"
          question="Reported workforce training completion by industry (Fig 3.14, 2026–2027)"
          takeaway="Reported training completion ranges from 48% (Chemicals) to 67% (Aerospace and defense)."
          unitAndHorizon="% of workforce completing training · 2026–2027"
          precision="explicitly_published"
          provenanceRecords={completionRows.slice(0, 2)}
          accessibleSummary="Ranked bar chart of workforce training completion across industries."
          tableRows={completionRows}
          tableColumns={[
            { key: 'ind', header: 'Industry', render: (r) => r.industry ?? 'Global' },
            { key: 'val', header: '% of workforce', align: 'right', render: (r) => `${r.value}%` },
          ]}
          getRowKey={(r) => r.recordId}
          controls={
            <div className="flex flex-wrap gap-1.5 text-xs">
              <button
                type="button"
                aria-pressed={true}
                onClick={() => setIndView('completion')}
                className="rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-2.5 py-1 font-semibold text-[var(--accent-primary)]"
              >
                Completion (Fig 3.14)
              </button>
              <button
                type="button"
                aria-pressed={false}
                onClick={() => setIndView('outlook')}
                className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-medium text-[var(--text-secondary)]"
              >
                100-Worker Split (Fig 3.16)
              </button>
              <button
                type="button"
                aria-pressed={false}
                onClick={() => setIndView('roi')}
                className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-medium text-[var(--text-secondary)]"
              >
                ROI &gt;1 yr (Fig 3.18)
              </button>
            </div>
          }
        >
          <div className="space-y-2">
            {completionRows.map((row) => (
              <div key={row.recordId} className="grid grid-cols-1 items-center gap-1 sm:grid-cols-12 sm:gap-3">
                <span className="truncate text-xs font-medium text-[var(--text-primary)] sm:col-span-5">
                  {row.industry ?? 'Global'}
                </span>
                <div className="sm:col-span-6">
                  <PercentageBarTrack value={Number(row.value ?? 0)} barColor="var(--accent-primary)" size="sm" />
                </div>
                <span className="font-tabular text-xs font-semibold text-[var(--text-primary)] sm:col-span-1 sm:text-right">
                  {row.value}%
                </span>
              </div>
            ))}
          </div>
        </ChartFrame>
      )}

      {indView === 'outlook' && (
        <ChartFrame
          id="FIG-3.16-INDUSTRY-100"
          question="Expected 100-worker training outlook across 28 industries (Fig 3.16, p. 59)"
          takeaway="Sorted by workers unlikely to receive required training—ranging widely across industries. Printed integers sum 99%–101% and are never normalized."
          unitAndHorizon="workers per 100 covered workers · 2027–2032"
          precision="explicitly_published"
          provenanceRecords={indUpskilling.slice(0, 2).map((r) => r.provenance)}
          accessibleSummary="Stacked horizontal bar chart of 100-worker expected training categories across 28 industries."
          tableRows={indUpskilling}
          tableColumns={indUpCols}
          getRowKey={(r) => r.industry}
          controls={
            <div className="flex flex-wrap gap-1.5 text-xs">
              <button type="button" aria-pressed={false} onClick={() => setIndView('completion')} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-medium text-[var(--text-secondary)]">
                Completion (Fig 3.14)
              </button>
              <button type="button" aria-pressed={true} onClick={() => setIndView('outlook')} className="rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-2.5 py-1 font-semibold text-[var(--accent-primary)]">
                100-Worker Split (Fig 3.16)
              </button>
              <button type="button" aria-pressed={false} onClick={() => setIndView('roi')} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-medium text-[var(--text-secondary)]">
                ROI &gt;1 yr (Fig 3.18)
              </button>
            </div>
          }
          legend={
            <div className="flex flex-wrap gap-3 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--border-strong)]" />No training</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--accent-primary)]" />Upskilled</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--data-growth)]" />Reskilled</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--data-decline)]" />Unlikely to receive</span>
            </div>
          }
        >
          <div className="space-y-2">
            {indUpskilling.map((r) => (
              <div key={r.industry} className="grid grid-cols-1 items-center gap-1 sm:grid-cols-12 sm:gap-3">
                <span className="truncate text-xs font-medium text-[var(--text-primary)] sm:col-span-4">{r.industry}</span>
                <div className="flex h-3.5 w-full overflow-hidden rounded-[3px] bg-[var(--bg-recessed)] sm:col-span-6">
                  <div style={{ width: `${r.doNotRequireTrainingPct}%`, backgroundColor: 'var(--border-strong)' }} />
                  <div style={{ width: `${r.upskilledInPostPct}%`, backgroundColor: 'var(--accent-primary)' }} />
                  <div style={{ width: `${r.reskilledAndRedeployedPct}%`, backgroundColor: 'var(--data-growth)' }} />
                  <div style={{ width: `${r.unlikelyToBeUpskilledPct}%`, backgroundColor: 'var(--data-decline)' }} />
                </div>
                <span className="font-tabular text-[11px] font-semibold text-[var(--data-decline)] sm:col-span-2 sm:text-right">
                  {r.unlikelyToBeUpskilledPct} gap / 100
                </span>
              </div>
            ))}
          </div>
        </ChartFrame>
      )}

      {indView === 'roi' && (
        <ChartFrame
          id="FIG-3.18-ROI-VS-TRAIN"
          question="Share of workforce trained vs. employers expecting payback beyond 1 year (Fig 3.18, p. 62)"
          takeaway="Vector-estimated scatter values (±0.5 pp). Note the two columns use distinct denominators: % of workforce vs % of employers."
          unitAndHorizon="estimated % (±0.5 pp vector calibration) · 2027–2032"
          precision="geometry_estimated"
          uncertainty="±0.5 pp"
          provenanceRecords={roiScatter.slice(0, 2).flatMap((r) => [r.trainedRecord, r.roiRecord])}
          accessibleSummary="28-industry comparison of estimated workforce share being trained and estimated employer share expecting ROI beyond 1 year."
          tableRows={roiScatter}
          tableColumns={roiCols}
          getRowKey={(r) => r.industry}
          controls={
            <div className="flex flex-wrap gap-1.5 text-xs">
              <button type="button" aria-pressed={false} onClick={() => setIndView('completion')} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-medium text-[var(--text-secondary)]">
                Completion (Fig 3.14)
              </button>
              <button type="button" aria-pressed={false} onClick={() => setIndView('outlook')} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-medium text-[var(--text-secondary)]">
                100-Worker Split (Fig 3.16)
              </button>
              <button type="button" aria-pressed={true} onClick={() => setIndView('roi')} className="rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-2.5 py-1 font-semibold text-[var(--accent-primary)]">
                ROI &gt;1 yr (Fig 3.18)
              </button>
            </div>
          }
        >
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-secondary)]">
              <PrecisionBadge precision="geometry_estimated" uncertainty="±0.5 pp" />
              <span>Distinct denominators: training bar = % of workforce; ROI value = % of employers.</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-xs">
                <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2 pr-3 text-left font-semibold">Industry</th>
                    <th className="py-2 pr-3 text-right font-semibold">~Trained (% workforce)</th>
                    <th className="py-2 text-right font-semibold">~ROI &gt;1 yr (% employers)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] font-tabular">
                  {roiScatter.slice(0, 12).map((r) => (
                    <tr key={r.industry}>
                      <td className="py-2 pr-3 font-sans font-medium text-[var(--text-primary)]">{r.industry}</td>
                      <td className="py-2 pr-3 text-right">~{r.shareBeingTrainedPct}%</td>
                      <td className="py-2 text-right text-[var(--accent-primary)] font-semibold">~{r.shareRoiOver1YearPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Showing first 12 of 28 industries — toggle <strong>Data Table</strong> above for all 28 rows.
            </p>
          </div>
        </ChartFrame>
      )}

      {/* ROI Timeframe Global (Fig 3.17) + Isolated Indeed Box 3.5 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3 lg:col-span-6">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Expected Training Payback Window (Fig 3.17, p. 61)
            </h3>
            <SourceCitation records={roiTimeframes.slice(0, 1)} label="Fig 3.17 · p. 61" />
          </div>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Expected timeframe to see return on training investment (% of employers; not dollar ROI).
          </p>
          <div className="space-y-2">
            {roiTimeframes.map((r) => (
              <div key={r.recordId} className="space-y-0.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-[var(--text-primary)]">{r.methodologicalNotes}</span>
                  <span className="font-tabular font-bold">{r.value}%</span>
                </div>
                <PercentageBarTrack
                  value={Number(r.value ?? 0)}
                  barColor={r.recordId.includes('difficult') ? 'var(--text-muted)' : 'var(--accent-primary)'}
                  size="sm"
                />
              </div>
            ))}
          </div>
        </div>

        {indeed && (
          <div className="rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3 lg:col-span-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                Isolated Partner Data · Indeed Box 3.5 (pp. 59–60)
              </span>
              <SourceCitation records={indeed.metrics.slice(0, 1)} label="Box 3.5 · pp. 59–60" />
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              US job postings advertising paid or on-the-job training · {indeed.timePeriod}.{' '}
              {indeed.methodologicalCaveat}
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: '2018 baseline', val: '3.2%' },
                { label: '2024 peak → mid-2026', val: '8.4% → 8%' },
                { label: 'Security postings', val: '31%' },
                { label: 'Tech postings', val: '1%' },
              ].map((s) => (
                <div key={s.label} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                  <span className="font-tabular text-base font-bold text-[var(--text-primary)]">{s.val}</span>
                  <p className="text-[11px] text-[var(--text-secondary)]">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-2.5 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                Share advertising training by AI exposure (Fig B3.4 endpoints):
              </p>
              {[
                { label: 'Low AI exposure', val: 10.1 },
                { label: 'Medium AI exposure', val: 7.5 },
                { label: 'High AI exposure', val: 3.9 },
              ].map((item) => (
                <div key={item.label} className="grid grid-cols-12 items-center gap-2">
                  <span className="col-span-5 text-[11px] text-[var(--text-secondary)]">{item.label}</span>
                  <div className="col-span-5">
                    <PercentageBarTrack value={item.val * 4} barColor="var(--accent-secondary)" size="sm" />
                  </div>
                  <span className="col-span-2 text-right font-tabular text-[11px] font-semibold">
                    {item.val}%
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-[var(--text-muted)]">
              US postings only — never mixed with WEF’s 55-economy employer survey. Monthly polyline omitted
              {level === 'detailed' ? ' (VL-009, VL-014)' : ''}.
            </p>
          </div>
        )}
      </div>

      {/* Skills Assessment Approaches (Fig 5.8) */}
      <ChartFrame
        id="FIG-5.8-ASSESSMENT"
        question="How are employers checking candidates’ skills? (2023 → 2025 → 2027 editions)"
        takeaway="Reliance on university degree completion fell from 45% (2023) to 23% (2027), while in-house skill assessments rose to 52%. Professional certifications (42%) are newly tracked in 2027."
        unitAndHorizon="% of surveyed employers (multi-select) · 2023 / 2025 / 2027"
        precision="explicitly_published"
        provenanceRecords={assessRows.flatMap((r) => r.records).slice(0, 4)}
        accessibleSummary="Grouped edition comparison of 8 skills assessment approaches across 2023, 2025, and 2027 report editions."
        tableRows={assessRows}
        tableColumns={assessCols}
        getRowKey={(r) => r.approach}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-xs">
            <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
              <tr>
                <th className="py-2 pr-3 text-left font-semibold">Assessment approach</th>
                <th className="py-2 pr-3 text-right font-semibold">2023</th>
                <th className="py-2 pr-3 text-right font-semibold">2025</th>
                <th className="py-2 pr-3 text-right font-semibold text-[var(--accent-primary)]">2027</th>
                <th className="py-2 text-right font-semibold">2023 → 2027</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] font-tabular">
              {assessRows.map((row) => (
                <tr key={row.approach}>
                  <td className="py-2.5 pr-3 font-sans font-medium text-[var(--text-primary)]">{row.approach}</td>
                  <td className="py-2.5 pr-3 text-right text-[var(--text-secondary)]">
                    {row.y2023 !== null ? `${row.y2023}%` : <MissingValueBlock label="" reason="not_reported" />}
                  </td>
                  <td className="py-2.5 pr-3 text-right text-[var(--text-secondary)]">
                    {row.y2025 !== null ? `${row.y2025}%` : <MissingValueBlock label="" reason="not_reported" />}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-bold text-[var(--accent-primary)]">
                    {row.y2027 !== null ? `${row.y2027}%` : 'N/A'}
                  </td>
                  <td className="py-2.5 text-right font-semibold">
                    {row.delta23to27 !== null ? (
                      <span
                        className={
                          row.delta23to27 > 0
                            ? 'text-[var(--data-growth)]'
                            : row.delta23to27 < 0
                              ? 'text-[var(--data-decline)]'
                              : 'text-[var(--text-muted)]'
                        }
                      >
                        {row.delta23to27 > 0 ? `+${row.delta23to27} pp` : `${row.delta23to27} pp`}
                      </span>
                    ) : (
                      <span className="text-[var(--text-muted)]">New in 2027</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartFrame>
    </div>
  );
}

/**
 * Neutral Lazy Part II Economy / Industry Comparison Panel.
 * Separate mode tabs prevent mixing economy-level and industry-level data.
 * Loads individual JSON profiles strictly on user selection (max 3).
 */
export function WorkforceProfileComparisonSection({
  geoIndex,
  sectorIndex,
}: {
  geoIndex: GeoExplorerIndex;
  sectorIndex: SectorExplorerIndex;
}) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const [mode, setMode] = useState<'industry' | 'economy'>('industry');
  const [search, setSearch] = useState('');
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [loadedProfiles, setLoadedProfiles] = useState<Record<string, ProfileRecord>>({});

  const validSet = useMemo(
    () =>
      new Set(
        mode === 'economy'
          ? geoIndex.economies.map((e) => e.slug)
          : sectorIndex.industries.map((i) => i.slug),
      ),
    [mode, geoIndex, sectorIndex],
  );

  const directoryItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list =
      mode === 'economy'
        ? geoIndex.economies.map((e) => ({
            slug: e.slug,
            name: e.name,
            sub: e.reportRegion ?? 'Economy',
            disrupt: e.metrics.skillDisruptionPct.value,
            upskill: e.metrics.upskillingPlannedPct.value,
            constraints: e.metrics.hcConstraintsPct.value,
          }))
        : sectorIndex.industries.map((i) => ({
            slug: i.slug,
            name: i.name,
            sub: i.categoryGroup ?? 'Industry',
            disrupt: i.metrics.skillDisruptionPct.value,
            upskill: i.metrics.upskillingPlannedPct.value,
            constraints: i.metrics.hcConstraintsPct.value,
          }));
    const filtered = q
      ? list.filter((item) => item.name.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q))
      : list;
    return filtered.slice(0, 12);
  }, [mode, search, geoIndex, sectorIndex]);

  const missingSlugs = useMemo(
    () => selectedSlugs.filter((s) => !loadedProfiles[`${mode}:${s}`]),
    [mode, selectedSlugs, loadedProfiles],
  );
  const loading = missingSlugs.length > 0;

  useEffect(() => {
    if (missingSlugs.length === 0) return;
    let active = true;
    Promise.all(
      missingSlugs.map((slug) =>
        loadPart2Profile(mode, slug).then((prof) => ({ key: `${mode}:${slug}`, prof })),
      ),
    )
      .then((results) => {
        if (!active) return;
        setLoadedProfiles((prev) => {
          const next = { ...prev };
          for (const r of results) next[r.key] = r.prof;
          return next;
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [mode, missingSlugs]);

  const switchMode = (nextMode: 'industry' | 'economy') => {
    setMode(nextMode);
    setSelectedSlugs([]);
    setSearch('');
  };

  const toggleSlug = (slug: string) => {
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      return normalizeCompareIds([...prev, slug], validSet, 3);
    });
  };

  const activeProfiles = selectedSlugs
    .map((slug) => loadedProfiles[`${mode}:${slug}`])
    .filter((p): p is ProfileRecord => Boolean(p));

  return (
    <div className="space-y-5">
      <div className="max-w-3xl space-y-2">
        <span className="editorial-kicker">
          <Globe2 aria-hidden="true" className="h-3.5 w-3.5" />
          Section 7 · Part II Profiles — Compare Industries or Economies
        </span>
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
          How do workforce priorities differ across industries or countries?
        </h2>
        <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
          Nothing is preselected for you. Choose up to 3 <strong>industries</strong> or up to 3{' '}
          <strong>economies</strong> to lazy-load their detailed training splits, top talent
          practices, and policy priorities. Industries and economies stay on separate tabs so their
          denominators are never mixed.
        </p>
      </div>

      <StatusBanner tone="info" title="Neutral selection & population separation">
        {mode === 'economy'
          ? 'Economy profiles survey employers operating in each country (55 covered economies; ~140+ nations remain unavailable). They are never mixed with industry-level or regional HQ figures.'
          : 'Industry profiles report percentage-based expectations across 28 sectors. Total sector employee headcounts are not published in the source report' +
            (level === 'detailed' ? ' (VL-002).' : '.')}
      </StatusBanner>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Choose comparison entity type">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'industry'}
          onClick={() => switchMode('industry')}
          className={`min-h-9 rounded-[var(--radius-sm)] border px-3.5 text-xs font-semibold ${
            mode === 'industry'
              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
          }`}
        >
          Compare Industries (28)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'economy'}
          onClick={() => switchMode('economy')}
          className={`min-h-9 rounded-[var(--radius-sm)] border px-3.5 text-xs font-semibold ${
            mode === 'economy'
              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
          }`}
        >
          Compare Economies (55)
        </button>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-4">
        <SearchInput
          label={`Search ${mode === 'economy' ? '55 economies' : '28 industries'} (pick up to 3)`}
          placeholder={
            mode === 'economy'
              ? 'Search e.g. Brazil, Germany, Nigeria, Singapore, Egypt...'
              : 'Search e.g. Healthcare, Retail, Manufacturing, Agriculture...'
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
        />

        {selectedSlugs.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {selectedSlugs.map((slug) => {
              const name =
                (mode === 'economy'
                  ? geoIndex.economies.find((e) => e.slug === slug)?.name
                  : sectorIndex.industries.find((i) => i.slug === slug)?.name) ?? slug;
              return (
                <button
                  key={slug}
                  type="button"
                  onClick={() => toggleSlug(slug)}
                  className="inline-flex min-h-8 items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-primary)]"
                >
                  {name}
                  <X aria-hidden="true" className="h-3 w-3" />
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSelectedSlugs([])}
              className="text-xs font-medium text-[var(--text-muted)] underline hover:text-[var(--text-primary)]"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {directoryItems.map((item) => {
            const selected = selectedSlugs.includes(item.slug);
            const disabled = !selected && selectedSlugs.length >= 3;
            return (
              <button
                key={item.slug}
                type="button"
                aria-pressed={selected}
                disabled={disabled}
                onClick={() => toggleSlug(item.slug)}
                className={`flex flex-col gap-1 rounded-[var(--radius-sm)] border p-3 text-left transition-colors ${
                  selected
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                    : disabled
                      ? 'cursor-not-allowed border-[var(--border-subtle)] bg-[var(--bg-recessed)] opacity-55'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span className="text-xs font-semibold text-[var(--text-primary)]">{item.name}</span>
                <span className="text-[11px] text-[var(--text-muted)]">{item.sub}</span>
                <span className="font-tabular pt-1 text-[11px] text-[var(--text-secondary)]">
                  Skill shift: <strong>{item.disrupt ?? 'N/A'}%</strong> · Constraints:{' '}
                  <strong>{item.constraints ?? 'N/A'}%</strong>
                </span>
              </button>
            );
          })}
        </div>

        {loading && <SkeletonBlock heightClass="h-28" label="Loading selected profiles" />}

        {activeProfiles.length > 0 && (
          <div className="grid grid-cols-1 gap-4 pt-2 lg:grid-cols-3">
            {activeProfiles.map((prof) => {
              const detailHref =
                mode === 'economy' ? `/economies/${prof.slug}` : `/industries/${prof.slug}`;
              return (
                <article
                  key={prof.slug}
                  className="rounded-[var(--radius-md)] border border-[var(--accent-primary)]/40 bg-[var(--bg-canvas)] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">{prof.name}</h3>
                    <Link
                      to={detailHref}
                      className="shrink-0 text-[11px] font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                    >
                      Full profile →
                    </Link>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <p className="font-semibold text-[var(--text-muted)] uppercase text-[10px]">
                      Top Workforce Strategy Priorities
                    </p>
                    <ul className="space-y-1">
                      {prof.workforceStrategyPriorities.slice(0, 3).map((item) => (
                        <li key={item.strategyName} className="flex justify-between gap-2">
                          <span className="truncate text-[var(--text-secondary)]">{item.strategyName}</span>
                          <span className="font-tabular font-semibold">{item.entitySharePct.value}%</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-2 text-xs">
                    <p className="font-semibold text-[var(--text-muted)] uppercase text-[10px]">
                      Top Talent Practices (Top 3)
                    </p>
                    <ul className="space-y-1">
                      {prof.talentManagementPractices.slice(0, 3).map((item) => (
                        <li key={item.practiceName} className="flex justify-between gap-2">
                          <span className="truncate text-[var(--text-secondary)]">{item.practiceName}</span>
                          <span className="font-tabular font-semibold">{item.entitySharePct.value}%</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-1">
                    <SourceCitation
                      records={prof.workforceUpskillingOutlook.slice(0, 1).map((u) => u.entityPct)}
                      label={`pp. ${prof.sourcePages.join('–')}`}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {selectedSlugs.length === 0 && (
          <p className="rounded-[var(--radius-sm)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
            <GraduationCap aria-hidden="true" className="mr-1.5 inline h-3.5 w-3.5 text-[var(--accent-primary)]" />
            Select any {mode === 'economy' ? 'economy' : 'industry'} card above to lazy-load its
            detailed Part II strategy &amp; talent priorities. No entity is preselected.
          </p>
        )}
      </div>
    </div>
  );
}
