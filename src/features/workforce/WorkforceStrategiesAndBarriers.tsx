import { AlertTriangle, Briefcase, MapPin, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { DataTableColumn } from '@/components/charts/ChartDataTable';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { PercentageBarTrack } from '@/components/charts/HorizontalScaleTrack';
import { MissingValueBlock } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { Select } from '@/components/ui/Controls';
import type { Part1DatasetMap } from '@/lib/data/client';
import {
  buildAdpPracticeRankPairs,
  buildStrategyRows,
  buildTalentLocationByTrendMatrix,
  buildTalentManagementPractices,
  buildWorkforceSizeRows,
  type AdpRankPair,
  type StrategyRow,
  type TalentPracticeRow,
  type WorkforceSizeRow,
} from '@/lib/data/stage8cWorkforceAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

const STRATEGY_CATS = ['All', 'Redeployment', 'Expansion', 'Contraction'] as const;
const PRACTICE_THEMES = [
  'All',
  'Career & learning',
  'Conditions & wellbeing',
  'Flexibility',
  'Inclusion & fairness',
  'Voice & retirement',
] as const;

export function WorkforceStrategiesSection({
  strategies,
}: {
  strategies: Part1DatasetMap['workforce-strategies'];
}) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const [catFilter, setCatFilter] = useState<(typeof STRATEGY_CATS)[number]>('All');
  const [sortBy, setSortBy] = useState<'pct' | 'alpha'>('pct');
  const [sizeSort, setSizeSort] = useState<'increase' | 'decrease' | 'alpha'>('increase');

  const allStrategies = useMemo(() => buildStrategyRows(strategies), [strategies]);
  const visibleStrategies = useMemo(() => {
    const filtered =
      catFilter === 'All'
        ? allStrategies
        : allStrategies.filter((r) => r.category === catFilter);
    return [...filtered].sort((a, b) =>
      sortBy === 'alpha' ? a.label.localeCompare(b.label) : b.valuePct - a.valuePct,
    );
  }, [allStrategies, catFilter, sortBy]);

  const sizeRows = useMemo(() => {
    const rows = buildWorkforceSizeRows(strategies);
    return [...rows].sort((a, b) => {
      if (a.isGlobal !== b.isGlobal) return a.isGlobal ? -1 : 1;
      if (sizeSort === 'decrease') return b.totalDecreasePct - a.totalDecreasePct;
      if (sizeSort === 'alpha') return a.entity.localeCompare(b.entity);
      return b.totalIncreasePct - a.totalIncreasePct;
    });
  }, [strategies, sizeSort]);

  const stratCols: DataTableColumn<StrategyRow>[] = [
    { key: 'label', header: 'Planned strategy', render: (r) => r.label },
    { key: 'category', header: 'Category', render: (r) => r.category },
    { key: 'pct', header: '% of surveyed employers', align: 'right', render: (r) => `${r.valuePct}%` },
    { key: 'note', header: 'Meaning', render: (r) => r.plainDescription },
  ];

  const sizeCols: DataTableColumn<WorkforceSizeRow>[] = [
    { key: 'entity', header: 'Sector / Benchmark', render: (r) => r.entity },
    { key: 'dec', header: 'Decrease (sig + mod %)', align: 'right', render: (r) => `${r.totalDecreasePct}%` },
    { key: 'stable', header: 'Broadly stable (%)', align: 'right', render: (r) => `${r.remainBroadlyStablePct}%` },
    { key: 'inc', header: 'Increase (mod + sig %)', align: 'right', render: (r) => `${r.totalIncreasePct}%` },
    { key: 'sum', header: 'PDF rounded sum', align: 'right', render: (r) => `${r.sumPct}%` },
  ];

  return (
    <div className="space-y-8">
      <div className="max-w-3xl space-y-2">
        <span className="editorial-kicker">
          <Briefcase aria-hidden="true" className="h-3.5 w-3.5" />
          Section 3 · Figures 5.3 &amp; 5.1 (pp. 79–83) — Employer Strategies
        </span>
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
          How do employers expect to adjust teams between 2027 and 2032?
        </h2>
        <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
          {level === 'eli5'
            ? 'Companies can pick more than one plan at the same time—for example, retraining some teams while hiring in others. Plans are not final decisions.'
            : 'Surveyed employers prioritize reshaping jobs and moving staff internally (59% and 50%) over downsizing (17%). Because organizations could select multiple options, shares do not add up to 100%.'}
        </p>
      </div>

      <ChartFrame
        id="FIG-5.3-STRATEGIES"
        question="Planned workforce deployment strategies (multi-select, 2027–2032)"
        takeaway="Job restructuring (59%) and transitioning staff from declining to growing roles (50%) lead all surveyed employer plans—ahead of hiring freezes (22%) or downsizing (17%)."
        unitAndHorizon="% of surveyed employers · multi-select (exceeds 100%) · 2027–2032"
        precision="explicitly_published"
        provenanceRecords={allStrategies.map((s) => s.provenance)}
        accessibleSummary="Horizontal bar chart of 9 employer workforce strategies across Redeployment, Expansion, and Contraction categories. Multi-select percentages do not sum to 100%."
        tableRows={visibleStrategies}
        tableColumns={stratCols}
        getRowKey={(r) => r.recordId}
        controls={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter strategies by category">
              {STRATEGY_CATS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={catFilter === cat}
                  onClick={() => setCatFilter(cat)}
                  className={`min-h-8 rounded-[var(--radius-pill)] border px-2.5 py-1 text-xs font-medium ${
                    catFilter === cat
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-semibold text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSortBy((s) => (s === 'pct' ? 'alpha' : 'pct'))}
              className="min-h-8 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Sort: {sortBy === 'pct' ? 'Highest %' : 'A–Z'}
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-recessed)] px-3 py-2 text-[11px] text-[var(--text-secondary)]">
            <strong>Multi-select survey question:</strong> Employers could select several strategies at
            once, so these percentages <strong>need not sum to 100%</strong>. Planned reductions or
            hiring intentions are not confirmed layoffs or guaranteed job openings.
          </div>

          <div className="space-y-3">
            {visibleStrategies.map((s) => {
              const barColor =
                s.category === 'Redeployment'
                  ? 'var(--accent-primary)'
                  : s.category === 'Expansion'
                    ? 'var(--data-growth)'
                    : 'var(--data-decline)';
              return (
                <div key={s.recordId} className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">{s.label}</span>
                      <span className="rounded-[var(--radius-pill)] bg-[var(--bg-recessed)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                        {s.category}
                      </span>
                    </div>
                    <span className="font-tabular font-bold text-[var(--text-primary)]">
                      {s.valuePct}%
                    </span>
                  </div>
                  <PercentageBarTrack value={s.valuePct} barColor={barColor} size="sm" />
                  <p className="text-[11px] text-[var(--text-muted)]">{s.plainDescription}</p>
                </div>
              );
            })}
          </div>
        </div>
      </ChartFrame>

      {/* Fig 5.1 Workforce Size Evolution */}
      <ChartFrame
        id="FIG-5.1-WORKFORCE-SIZE"
        question="Which industries expect larger, stable, or smaller overall teams by 2032?"
        takeaway="Globally, 49% of surveyed employers expect workforce growth (34% moderate + 15% significant), 24% expect stability, and 27% expect decreases."
        unitAndHorizon="% of surveyed employers · Global + 28 industries · 2027–2032"
        precision="explicitly_published"
        provenanceRecords={sizeRows.slice(0, 3).map((r) => r.provenance)}
        accessibleSummary="Stacked horizontal bar chart showing expected workforce size decreases, stability, and increases across Global and 28 industries."
        tableRows={sizeRows}
        tableColumns={sizeCols}
        getRowKey={(r) => r.entity}
        controls={
          <Select
            label="Sort industries"
            value={sizeSort}
            onChange={(e) => setSizeSort(e.target.value as 'increase' | 'decrease' | 'alpha')}
            options={[
              { value: 'increase', label: 'Highest % expecting increase' },
              { value: 'decrease', label: 'Highest % expecting decrease' },
              { value: 'alpha', label: 'Alphabetical (A–Z)' },
            ]}
          />
        }
        legend={
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--data-decline)]" aria-hidden="true" />
              Decrease (sig + mod)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--border-strong)]" aria-hidden="true" />
              Broadly stable
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--data-growth)]" aria-hidden="true" />
              Increase (mod + sig)
            </span>
          </div>
        }
      >
        <div className="space-y-2.5">
          {sizeRows.map((row) => (
            <div
              key={row.entity}
              className={`grid grid-cols-1 items-center gap-1 sm:grid-cols-12 sm:gap-3 ${
                row.isGlobal ? 'rounded-[var(--radius-sm)] bg-[var(--bg-recessed)] p-2' : ''
              }`}
            >
              <span
                className={`truncate text-xs sm:col-span-4 ${
                  row.isGlobal ? 'font-bold text-[var(--text-primary)]' : 'font-medium text-[var(--text-secondary)]'
                }`}
              >
                {row.entity}
              </span>
              <div className="flex h-3.5 w-full overflow-hidden rounded-[3px] bg-[var(--bg-recessed)] sm:col-span-6">
                <div
                  style={{ width: `${row.totalDecreasePct}%`, backgroundColor: 'var(--data-decline)' }}
                  title={`Decrease: ${row.totalDecreasePct}%`}
                />
                <div
                  style={{ width: `${row.remainBroadlyStablePct}%`, backgroundColor: 'var(--border-strong)' }}
                  title={`Stable: ${row.remainBroadlyStablePct}%`}
                />
                <div
                  style={{ width: `${row.totalIncreasePct}%`, backgroundColor: 'var(--data-growth)' }}
                  title={`Increase: ${row.totalIncreasePct}%`}
                />
              </div>
              <span className="font-tabular text-[11px] text-[var(--text-secondary)] sm:col-span-2 sm:text-right">
                <span className="text-[var(--data-decline)]">{row.totalDecreasePct}%</span> ·{' '}
                <span>{row.remainBroadlyStablePct}%</span> ·{' '}
                <strong className="text-[var(--data-growth)]">{row.totalIncreasePct}%</strong>
              </span>
            </div>
          ))}
          <p className="pt-1 text-[11px] text-[var(--text-muted)]">
            Note: Printed integer bars sum between 98% and 101% across industries due to PDF rounding
            {level === 'detailed' ? ' (VL-013)' : ''} and are never artificially normalized to 100%.
            These are qualitative employer expectations, not total job counts.
          </p>
        </div>
      </ChartFrame>
    </div>
  );
}

export function WorkforceBarriersAndTalentSection({
  strategies,
  extData,
}: {
  strategies: Part1DatasetMap['workforce-strategies'];
  extData: Part1DatasetMap['external-research'];
}) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const [practiceTheme, setPracticeTheme] = useState<(typeof PRACTICE_THEMES)[number]>('All');

  const constraints = strategies.humanCapitalConstraints;
  const locationFactors = strategies.talentLocationFactors;
  const locationMatrix = useMemo(() => buildTalentLocationByTrendMatrix(strategies), [strategies]);
  const [selectedDriver, setSelectedDriver] = useState<string>(locationMatrix.drivers[0] ?? 'Gen AI');

  const practices = useMemo(() => buildTalentManagementPractices(strategies), [strategies]);
  const visiblePractices = useMemo(
    () =>
      practiceTheme === 'All' ? practices : practices.filter((p) => p.theme === practiceTheme),
    [practices, practiceTheme],
  );

  const workhumanPartner = useMemo(
    () => extData.partners.find((p) => p.partnerId === 'PARTNER-WORKHUMAN'),
    [extData],
  );
  const workhumanB51 = useMemo(
    () => workhumanPartner?.metrics.filter((m) => m.sourceBox === 'Box 5.1') ?? [],
    [workhumanPartner],
  );

  const adpPartner = useMemo(
    () => extData.partners.find((p) => p.partnerId === 'PARTNER-ADP'),
    [extData],
  );
  const adpPairs = useMemo(() => buildAdpPracticeRankPairs(extData), [extData]);

  const practiceCols: DataTableColumn<TalentPracticeRow>[] = [
    { key: 'label', header: 'Talent practice', render: (r) => r.label },
    { key: 'theme', header: 'Focus area', render: (r) => r.theme },
    { key: 'pct', header: '% of surveyed employers', align: 'right', render: (r) => `${r.valuePct}%` },
  ];

  const adpCols: DataTableColumn<AdpRankPair>[] = [
    { key: 'practice', header: 'Workplace practice', render: (r) => r.practice },
    { key: 'emp', header: 'Employee rank (ADP, 1=top)', align: 'right', render: (r) => `#${r.employeeRank}` },
    { key: 'org', header: 'Employer rank (WEF, 1=top)', align: 'right', render: (r) => `#${r.employerRank}` },
    {
      key: 'diff',
      header: 'Gap (org − emp rank)',
      align: 'right',
      render: (r) => (r.employeePriorityLead > 0 ? `+${r.employeePriorityLead}` : String(r.employeePriorityLead)),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Barriers (Fig 5.2) */}
      <div className="space-y-4">
        <div className="max-w-3xl space-y-2">
          <span className="editorial-kicker">
            <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5" />
            Section 4 · Figure 5.2 (pp. 81–82) &amp; Box 5.1 — Workforce Barriers
          </span>
          <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            How big a barrier is finding workers with the right skills?
          </h2>
          <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
            {level === 'eli5'
              ? 'Most surveyed companies say finding people with the skills they need is a big challenge for their plans.'
              : 'Figure 5.2 shows employer-reported importance ratings for human-capital availability constraints—not an independent measurement of labour shortages.'}
          </p>
        </div>

        <ChartFrame
          id="FIG-5.2-BARRIERS"
          question="Importance of human-capital availability as a transformation constraint (2027–2032)"
          takeaway="23% rate human-capital constraints very high and 49% rate them high (72% rounded component sum; Part II profiles print a 71% global benchmark)."
          unitAndHorizon="% of surveyed employers (mutually exclusive, sum = 100%) · 2027–2032"
          precision="explicitly_published"
          provenanceRecords={constraints}
          accessibleSummary="Distribution of 5 importance ratings for human-capital constraints summing to 100%."
          tableRows={constraints}
          tableColumns={[
            { key: 'rating', header: 'Importance rating', render: (r) => r.methodologicalNotes ?? r.recordId },
            { key: 'pct', header: '% of employers', align: 'right', render: (r) => `${r.value}%` },
          ]}
          getRowKey={(r) => r.recordId}
        >
          <div className="space-y-3">
            <div className="flex h-6 w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)]">
              {constraints.map((c) => {
                const bg =
                  c.recordId === 'STRAT-HC-VHIGH'
                    ? 'var(--data-decline)'
                    : c.recordId === 'STRAT-HC-HIGH'
                      ? 'var(--data-warning-graphic)'
                      : c.recordId === 'STRAT-HC-MED'
                        ? 'var(--accent-primary)'
                        : 'var(--border-strong)';
                return (
                  <div
                    key={c.recordId}
                    style={{ width: `${c.value}%`, backgroundColor: bg }}
                    title={`${c.methodologicalNotes}: ${c.value}%`}
                  />
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {constraints.map((c) => (
                <div
                  key={c.recordId}
                  className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs"
                >
                  <span className="font-tabular text-lg font-bold text-[var(--text-primary)]">
                    {c.value}%
                  </span>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    {(c.methodologicalNotes ?? '').replace(' (prose p.81)', '')}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Rounding note{level === 'detailed' ? ' (VL-021)' : ''}: Very high (23%) + High (49%)
              rounds to 72% in Figure 5.2, while Part II economy/industry profiles print an unrounded
              global benchmark of 71%.
            </p>
          </div>
        </ChartFrame>

        {/* Isolated Workhuman Box 5.1 */}
        {workhumanPartner && workhumanB51.length > 0 && (
          <div className="rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                Isolated Partner Research · Workhuman Box 5.1 (pp. 80–81)
              </span>
              <SourceCitation records={workhumanB51.slice(0, 2)} label="Box 5.1 · pp. 80–81" />
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              In a separate sample of Workhuman client recognition messages ({workhumanPartner.timePeriod}),
              work-design strain appears higher in smaller organizations (<strong>18.4%</strong> at
              ≤1,000 staff vs <strong>12.8%</strong> at &gt;50,000 staff) and among individual
              contributors (<strong>15.6%</strong>) than managers (<strong>13.2%</strong>). Never
              combined on the same axis with the WEF 55-economy survey.
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {workhumanB51
                .filter((m) => m.recordId.includes('STRAIN-'))
                .map((m) => (
                  <div
                    key={m.recordId}
                    className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs"
                  >
                    <span className="font-tabular text-base font-bold text-[var(--text-primary)]">
                      {m.value}%
                    </span>
                    <p className="mt-0.5 text-[11px] capitalize text-[var(--text-secondary)]">
                      {m.recordId.split('STRAIN-')[1]?.replace(/-/g, ' ')}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Talent Location Factors (Figs 5.4 & 5.5) */}
      <div className="space-y-4">
        <div className="max-w-3xl space-y-2">
          <span className="editorial-kicker">
            <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
            Section 5 · Figures 5.4 &amp; 5.5 (pp. 84–85) — Talent Availability &amp; Location
          </span>
          <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            What shapes where employers hire and locate work?
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3 lg:col-span-6">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                Global Location Factors (Fig 5.4, p. 84)
              </h3>
              <SourceCitation records={locationFactors.slice(0, 1)} label="Fig 5.4 · p. 84" />
            </div>
            <div className="space-y-2.5">
              {locationFactors.map((f) => (
                <div key={f.recordId} className="space-y-1">
                  <div className="flex justify-between gap-2 text-xs">
                    <span className="font-medium text-[var(--text-primary)]">
                      {f.methodologicalNotes}
                    </span>
                    <span className="font-tabular font-bold text-[var(--accent-primary)]">
                      {f.value}%
                    </span>
                  </div>
                  <PercentageBarTrack value={Number(f.value ?? 0)} barColor="var(--accent-primary)" size="sm" />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3 lg:col-span-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                By Macrotrend Driver (Fig 5.5, p. 85)
              </h3>
              <span className="text-[11px] text-[var(--text-muted)]">
                {strategies.talentLocationByTrend.length} of {locationMatrix.totalPossiblePairs} pairs published
              </span>
            </div>
            <Select
              label="Choose macrotrend driver"
              value={selectedDriver}
              onChange={(e) => setSelectedDriver(e.target.value)}
              options={locationMatrix.drivers.map((d) => ({ value: d, label: d }))}
            />
            <div className="space-y-2 pt-1">
              {locationMatrix.factors.map((factor) => {
                const v = locationMatrix.values[selectedDriver]?.[factor] ?? null;
                return (
                  <div key={factor} className="space-y-0.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-[var(--text-secondary)]">{factor}</span>
                      {v !== null ? (
                        <span className="font-tabular font-semibold text-[var(--text-primary)]">
                          {v}%
                        </span>
                      ) : (
                        <MissingValueBlock label="" reason="not_reported" />
                      )}
                    </div>
                    {v !== null && (
                      <PercentageBarTrack value={v} barColor="var(--accent-secondary)" size="sm" />
                    )}
                  </div>
                );
              })}
            </div>
            {locationMatrix.missingPairsCount > 0 && (
              <p className="text-[11px] text-[var(--text-muted)]">
                Note: {locationMatrix.missingPairsCount} driver–factor combinations are not printed in
                the dataset and remain unavailable rather than zero.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Talent Management Practices (Fig 5.6) */}
      <ChartFrame
        id="FIG-5.6-PRACTICES"
        question="Which talent attraction & retention practices do employers prioritize? (16 practices)"
        takeaway="Career progression (47%), effective reskilling & upskilling (46%), health & well-being (41%), and higher wages (38%) top employer-reported priorities."
        unitAndHorizon="% of surveyed employers (multi-select) · 2027–2032"
        precision="explicitly_published"
        provenanceRecords={practices.slice(0, 3).map((p) => p.provenance)}
        accessibleSummary="Filterable bar chart of 16 employer-reported talent management practices."
        tableRows={visiblePractices}
        tableColumns={practiceCols}
        getRowKey={(r) => r.recordId}
        controls={
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter talent practices by theme">
            {PRACTICE_THEMES.map((theme) => (
              <button
                key={theme}
                type="button"
                role="tab"
                aria-selected={practiceTheme === theme}
                onClick={() => setPracticeTheme(theme)}
                className={`min-h-8 rounded-[var(--radius-pill)] border px-2.5 py-1 text-[11px] font-medium ${
                  practiceTheme === theme
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-semibold text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                }`}
              >
                {theme}
              </button>
            ))}
          </div>
        }
      >
        <div className="space-y-2.5">
          {visiblePractices.map((p) => (
            <div key={p.recordId} className="space-y-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--text-primary)]">{p.label}</span>
                <span className="font-tabular font-bold text-[var(--text-primary)]">
                  {p.valuePct}%
                </span>
              </div>
              <PercentageBarTrack value={p.valuePct} barColor="var(--accent-primary)" size="sm" />
            </div>
          ))}
          <p className="pt-1 text-[11px] text-[var(--text-muted)]">
            These represent employer-intended practices, not direct employee satisfaction ratings.
            Compare against worker priorities in the isolated ADP survey below.
          </p>
        </div>
      </ChartFrame>

      {/* Isolated ADP Box 5.2 Employee vs Employer Rank Dumbbell */}
      {adpPartner && adpPairs.length > 0 && (
        <ChartFrame
          id="BOX-5.2-ADP-RANKS"
          question="Do workers and employers rank workplace priorities the same way? (Isolated ADP Box 5.2)"
          takeaway="In ADP’s 37-country employee survey, workers rank higher wages #1 (employers #4) and working hours #3 (#7), while employers rank diverse talent pools #5 (workers #14)."
          unitAndHorizon="priority rank (1 = highest, 15 = lowest) · 2026"
          precision="explicitly_published"
          provenanceRecords={adpPairs.slice(0, 2).flatMap((p) => [p.employeeRecord, p.employerRecord])}
          accessibleSummary="Dumbbell rank chart comparing 14 talent practices ranked by employees in ADP's 37-country survey versus employers in WEF's 55-economy survey."
          tableRows={adpPairs}
          tableColumns={adpCols}
          getRowKey={(r) => r.practice}
          legend={
            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Users aria-hidden="true" className="h-3.5 w-3.5 text-[var(--data-growth)]" />
                Employees (ADP · 39,049 across 37 countries)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Briefcase aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                Employers (WEF · 55 economies)
              </span>
            </div>
          }
        >
          <div className="space-y-3">
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-recessed)] px-3 py-2 text-[11px] text-[var(--text-secondary)]">
              <strong>Isolated partner comparison{level === 'detailed' ? ' (VL-009)' : ''}:</strong>{' '}
              Ranks compare two separate surveys (ADP employees vs WEF employers). Show rank order
              only—never subtract or merge raw survey percentages across samples.
            </div>
            <div className="hidden grid-cols-12 items-center gap-3 border-b border-[var(--border-subtle)] pb-1 text-[11px] font-semibold text-[var(--text-muted)] sm:grid">
              <span className="col-span-5">Workplace practice</span>
              <span className="col-span-5 flex justify-between">
                <span>#1 (Top priority)</span>
                <span>#15</span>
              </span>
              <span className="col-span-2 text-right">Emp vs Org</span>
            </div>
            <div className="space-y-2">
              {adpPairs.map((pair) => {
                const posEmp = ((pair.employeeRank - 1) / 14) * 100;
                const posOrg = ((pair.employerRank - 1) / 14) * 100;
                const left = Math.min(posEmp, posOrg);
                const width = Math.abs(posOrg - posEmp);
                return (
                  <div
                    key={pair.practice}
                    className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-12 sm:gap-3"
                  >
                    <span className="truncate text-xs font-medium text-[var(--text-primary)] sm:col-span-5">
                      {pair.practice}
                    </span>
                    <div className="sm:col-span-5">
                      <div className="relative h-5 w-full">
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[var(--border-subtle)]"
                        />
                        {width > 0 && (
                          <span
                            aria-hidden="true"
                            style={{ left: `${left}%`, width: `${width}%` }}
                            className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-[var(--border-strong)]"
                          />
                        )}
                        <span
                          aria-hidden="true"
                          style={{ left: `${posOrg}%` }}
                          title={`Employer rank #${pair.employerRank}`}
                          className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-[2px] bg-[var(--accent-primary)]"
                        />
                        <span
                          aria-hidden="true"
                          style={{ left: `${posEmp}%` }}
                          title={`Employee rank #${pair.employeeRank}`}
                          className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--data-growth)]"
                        />
                      </div>
                    </div>
                    <span className="font-tabular text-xs sm:col-span-2 sm:text-right">
                      <strong className="text-[var(--data-growth)]">#{pair.employeeRank}</strong>{' '}
                      <span className="text-[var(--text-muted)]">vs</span>{' '}
                      <strong className="text-[var(--accent-primary)]">#{pair.employerRank}</strong>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </ChartFrame>
      )}
    </div>
  );
}
