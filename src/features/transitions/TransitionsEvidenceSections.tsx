import { ArrowRight, Compass, Info, Layers, Target } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DataTableColumn } from '@/components/charts/ChartDataTable';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { PercentageBarTrack } from '@/components/charts/HorizontalScaleTrack';
import { SourceCitation } from '@/components/data/SourceReference';
import type { Part1DatasetMap } from '@/lib/data/client';
import {
  buildFig45ScatterPoints,
  buildFig46Rows,
  buildSkillBundlePairs,
  resolveTransitionSkillId,
  type Fig45ScatterPoint,
  type Fig46StackedRow,
  type ResolvedDecliningPathway,
  type TransitionSkillBundlePair,
} from '@/lib/data/stage8bTransitionsAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

interface Props {
  transitions: Part1DatasetMap['job-transitions'];
  jobs: Part1DatasetMap['occupations'];
  skills: Part1DatasetMap['skills'];
  resolvedPathways: ResolvedDecliningPathway[];
  onSelectRole: (canonicalId: string) => void;
}

export function TransitionsSkillProfilesSection({
  transitions,
  skills,
  onSelectRole: _onSelectRole,
}: Omit<Props, 'jobs' | 'resolvedPathways'>) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const bundles = useMemo(() => buildSkillBundlePairs(transitions), [transitions]);
  const [skillView, setSkillView] = useState<'gaps' | 'expansion'>('gaps');

  const bundleColumns: DataTableColumn<TransitionSkillBundlePair>[] = [
    {
      key: 'label',
      header: 'Skill bundle combination',
      render: (r) => (level === 'detailed' ? r.label : r.plainLabel),
    },
    {
      key: 'growingPct',
      header: 'Growing jobs (N=120)',
      align: 'right',
      render: (r) => `${r.growingPct.toFixed(1)}%`,
    },
    {
      key: 'decliningPct',
      header: 'Declining jobs (N=28)',
      align: 'right',
      render: (r) => `${r.decliningPct.toFixed(1)}%`,
    },
  ];

  const fig43Rows = useMemo(
    () =>
      transitions.skillImportanceGaps.labeledSkills.map((rec) => {
        const note = rec.methodologicalNotes ?? '';
        const gMatch = note.match(/Growing=(\d+(?:\.\d+)?)%/);
        const dMatch = note.match(/Declining=(\d+(?:\.\d+)?)%/);
        const skillName = rec.skill ?? '';
        return {
          id: rec.recordId,
          skillName,
          skillId: resolveTransitionSkillId(skillName, skills.skills),
          gapPp: typeof rec.value === 'number' ? rec.value : Number(rec.value ?? 0),
          growingPct: gMatch ? Number(gMatch[1]) : null,
          decliningPct: dMatch ? Number(dMatch[1]) : null,
          record: rec,
        };
      }),
    [transitions, skills],
  );

  const fig44Rows = useMemo(
    () =>
      transitions.skillExpansionGrowingVsDeclining.labeledSkills.map((rec) => {
        const note = rec.methodologicalNotes ?? '';
        const xMatch = note.match(/x=(-?\d+(?:\.\d+)?)%/);
        const skillName = rec.skill ?? '';
        return {
          id: rec.recordId,
          skillName,
          skillId: resolveTransitionSkillId(skillName, skills.skills),
          growingExpPct: typeof rec.value === 'number' ? rec.value : Number(rec.value ?? 0),
          decliningExpPct: xMatch ? Number(xMatch[1]) : 0,
          record: rec,
        };
      }),
    [transitions, skills],
  );

  const crossCuttingLinks = useMemo(
    () =>
      transitions.skillImportanceGaps.crossCuttingSkills.map((name) => ({
        name,
        skillId: resolveTransitionSkillId(name, skills.skills),
      })),
    [transitions, skills],
  );

  const growBothLinks = useMemo(
    () =>
      transitions.skillExpansionGrowingVsDeclining.expectedToGrowInBoth.map((name) => ({
        name,
        skillId: resolveTransitionSkillId(name, skills.skills),
      })),
    [transitions, skills],
  );

  return (
    <div className="space-y-8">
      <div className="max-w-3xl space-y-2">
        <span className="editorial-kicker">
          <Layers aria-hidden="true" className="h-3.5 w-3.5" />
          Section 1 · Figures 4.1–4.4 (pp. 65–68)
        </span>
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
          How do skills differ between growing and declining jobs?
        </h2>
        <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
          {level === 'eli5'
            ? 'Declining jobs often rely on a smaller mix of everyday people-and-office skills. Growing jobs more often combine people skills with technology, energy, or planning skills—yet core habits like reliability and communication matter almost everywhere.'
            : level === 'detailed'
              ? 'Cross-tabulates O*NET skill bundles (Fig 4.1; N=120 growing, N=28 declining), skill breadth/depth medians (Fig 4.2; 280 anonymous dots preserved), current importance gaps (Fig 4.3; ±1.5 pp), and 2027–2032 net expansion expectations (Fig 4.4; ±2 pp). Unlabeled scatter points are never imputed.'
              : 'Most declining roles cluster into narrower skill combinations, whereas expanding roles more frequently mix human strengths with technology or energy skills. Seven core human skills remain important on both sides.'}
        </p>
      </div>

      {/* Fig 4.1: Skill Bundles */}
      <ChartFrame
        id="FIG-4.1-BUNDLES"
        question="Do growing jobs combine more types of skills than declining jobs?"
        takeaway="78.6% of declining jobs rely on people & business skills only, compared with 39.2% of growing jobs."
        unitAndHorizon="% of modeled jobs · Current (O*NET)"
        precision="explicitly_published"
        provenanceRecords={bundles[0]?.growingRecord ? [bundles[0].growingRecord] : []}
        accessibleSummary="Comparison of 9 O*NET skill bundles across growing jobs (N=120) and declining jobs (N=28)."
        tableRows={bundles}
        tableColumns={bundleColumns}
        getRowKey={(r) => r.id}
        legend={
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--data-growth)]" aria-hidden="true" />
              Growing jobs (N=120)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--data-decline)]" aria-hidden="true" />
              Declining jobs (N=28)
            </span>
          </div>
        }
      >
        <div className="space-y-3.5">
          {bundles.map((b) => (
            <div key={b.id} className="space-y-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--text-primary)]">
                  {level === 'detailed' ? b.label : b.plainLabel}
                </span>
                <span className="font-tabular text-[var(--text-secondary)]">
                  <strong className="text-[var(--data-growth)]">{b.growingPct.toFixed(1)}%</strong>{' '}
                  growing ·{' '}
                  <strong className="text-[var(--data-decline)]">{b.decliningPct.toFixed(1)}%</strong>{' '}
                  declining
                </span>
              </div>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 sm:gap-3">
                <PercentageBarTrack
                  value={b.growingPct}
                  barColor="var(--data-growth)"
                  size="sm"
                />
                <PercentageBarTrack
                  value={b.decliningPct}
                  barColor="var(--data-decline)"
                  size="sm"
                />
              </div>
            </div>
          ))}
        </div>
      </ChartFrame>

      {/* Fig 4.2 Compact Breadth & Depth Snapshot + Labeled Extremes */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
              Skill breadth &amp; depth: published medians and labeled examples (Figure 4.2)
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Breadth counts how many core skills a job uses; depth counts how many reach high proficiency (level 4 or above).
            </p>
          </div>
          {transitions.breadthAndDepth.summaryMedians[0] && (
            <SourceCitation
              records={[transitions.breadthAndDepth.summaryMedians[0]]}
              label="Fig 4.2 · p. 66"
            />
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {transitions.breadthAndDepth.summaryMedians.map((m) => (
            <div
              key={m.recordId}
              className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
            >
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                {m.methodologicalNotes}
              </span>
              <p className="font-tabular mt-1 text-2xl font-bold text-[var(--text-primary)]">
                {m.value}
              </p>
              <span className="text-[11px] text-[var(--text-secondary)]">{m.unit}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-secondary)]">
          <div className="flex items-start gap-2">
            <Info aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
            <p>
              <strong>Anonymous points preserved:</strong> Figure 4.2 plots{' '}
              {transitions.breadthAndDepth.labeledRoles.length} labeled example roles (including{' '}
              <em>Handicraft workers</em>, <em>Sheet &amp; structural metal workers</em>,{' '}
              <em>Gardeners</em>, <em>Garment workers</em>, <em>Chefs &amp; cooks</em>, and{' '}
              <em>Hotel &amp; restaurant managers</em>) alongside{' '}
              <strong>{transitions.breadthAndDepth.unlabeledPointsCount} unlabeled points</strong>{' '}
              whose job names are not printed in the source
              {level === 'detailed' ? ' (VL-004, partially_extracted ±0.3 units)' : ''}. Unnamed
              dots are never guessed.
            </p>
          </div>
        </div>
      </div>

      {/* Fig 4.3 & Fig 4.4 Switcher: Skill Importance Gaps vs Expected Expansion */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
              {skillView === 'gaps'
                ? 'Which skills stand out most in growing vs. declining jobs today? (Figure 4.3)'
                : 'Which skills are growing inside both declining and expanding jobs? (Figure 4.4)'}
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {skillView === 'gaps'
                ? `Showing ${fig43Rows.length} named skills (±1.5 pp geometry estimate); ${transitions.skillImportanceGaps.unlabeledPointsCount} unnamed points stay anonymous.`
                : `Showing ${fig44Rows.length} named skills (±2 pp geometry estimate); ${transitions.skillExpansionGrowingVsDeclining.unlabeledPointsCount} unnamed points stay anonymous.`}
            </p>
          </div>
          <div role="tablist" aria-label="Skill comparison view" className="inline-flex rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-0.5 text-xs">
            <button
              type="button"
              role="tab"
              aria-selected={skillView === 'gaps'}
              onClick={() => setSkillView('gaps')}
              className={`rounded-[var(--radius-pill)] px-3 py-1 font-medium transition-colors ${
                skillView === 'gaps'
                  ? 'bg-[var(--bg-surface)] font-semibold text-[var(--accent-primary)] shadow-[var(--shadow-subtle)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Today&apos;s Gaps (Fig 4.3)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={skillView === 'expansion'}
              onClick={() => setSkillView('expansion')}
              className={`rounded-[var(--radius-pill)] px-3 py-1 font-medium transition-colors ${
                skillView === 'expansion'
                  ? 'bg-[var(--bg-surface)] font-semibold text-[var(--accent-primary)] shadow-[var(--shadow-subtle)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              2027–2032 Growth (Fig 4.4)
            </button>
          </div>
        </div>

        {skillView === 'gaps' ? (
          <div className="space-y-4">
            <div className="space-y-2.5">
              {[...fig43Rows]
                .sort((a, b) => b.gapPp - a.gapPp)
                .map((row) => {
                  const pct = Math.min(100, (Math.abs(row.gapPp) / 60) * 100);
                  const pos = row.gapPp >= 0;
                  return (
                    <div
                      key={row.id}
                      className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-12 sm:gap-3"
                    >
                      <div className="sm:col-span-5">
                        <Link
                          to={`/skills/${row.skillId}`}
                          className="text-xs font-medium text-[var(--text-primary)] no-underline hover:text-[var(--accent-primary)] hover:underline"
                        >
                          {row.skillName}
                        </Link>
                      </div>
                      <div className="sm:col-span-5">
                        <div className="relative h-3 w-full rounded-[3px] bg-[var(--bg-recessed)]">
                          <span
                            aria-hidden="true"
                            className="absolute inset-y-0 left-1/2 w-px bg-[var(--border-strong)]"
                          />
                          <div
                            style={{
                              width: `${pct / 2}%`,
                              left: pos ? '50%' : `${50 - pct / 2}%`,
                              backgroundColor: pos ? 'var(--data-growth)' : 'var(--data-decline)',
                            }}
                            className="absolute inset-y-0 rounded-[2px]"
                          />
                        </div>
                      </div>
                      <div className="font-tabular text-left text-xs font-semibold sm:col-span-2 sm:text-right">
                        <span className={pos ? 'text-[var(--data-growth)]' : 'text-[var(--data-decline)]'}>
                          {pos ? `+${row.gapPp.toFixed(1)}` : row.gapPp.toFixed(1)} pp
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>

            <div className="rounded-[var(--radius-sm)] border border-[var(--border-accent-soft)] bg-[var(--accent-primary-soft)]/50 p-3.5">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                7 Cross-Cutting Skills Useful Across Both Growing &amp; Declining Roles (p. 67)
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {crossCuttingLinks.map((sk) => (
                  <Link
                    key={sk.skillId}
                    to={`/skills/${sk.skillId}`}
                    className="rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                  >
                    {sk.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-xs">
                <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Named skill (Fig 4.4)</th>
                    <th className="px-3 py-2 text-right font-semibold">In declining roles</th>
                    <th className="py-2 pl-3 text-right font-semibold">In growing roles</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {[...fig44Rows]
                    .sort((a, b) => b.growingExpPct - a.growingExpPct)
                    .map((row) => (
                      <tr key={row.id}>
                        <td className="py-2 pr-3">
                          <Link
                            to={`/skills/${row.skillId}`}
                            className="font-medium text-[var(--text-primary)] no-underline hover:text-[var(--accent-primary)] hover:underline"
                          >
                            {row.skillName}
                          </Link>
                        </td>
                        <td className="font-tabular px-3 py-2 text-right font-medium text-[var(--text-secondary)]">
                          {row.decliningExpPct > 0 ? `+${row.decliningExpPct.toFixed(1)}%` : `${row.decliningExpPct.toFixed(1)}%`}
                        </td>
                        <td className="font-tabular py-2 pl-3 text-right font-semibold text-[var(--accent-primary)]">
                          {row.growingExpPct > 0 ? `+${row.growingExpPct.toFixed(1)}%` : `${row.growingExpPct.toFixed(1)}%`}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-[var(--radius-sm)] border border-[var(--border-accent-soft)] bg-[var(--accent-primary-soft)]/50 p-3.5">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                8 Skills Expected to Grow Inside Both Declining &amp; Growing Jobs (p. 68)
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {growBothLinks.map((sk) => (
                  <Link
                    key={sk.skillId}
                    to={`/skills/${sk.skillId}`}
                    className="rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                  >
                    {sk.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function TransitionsMeasurementAndScatterSection({
  transitions,
  jobs,
  resolvedPathways,
  onSelectRole,
}: Omit<Props, 'skills'>) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const [ruleTab, setRuleTab] = useState<'closeness' | 'types' | 'future'>('closeness');
  const [selectedScatterId, setSelectedScatterId] = useState<string | null>(null);

  const fig46Rows = useMemo(() => buildFig46Rows(transitions), [transitions]);
  const scatterPoints = useMemo(
    () => buildFig45ScatterPoints(transitions, jobs, resolvedPathways),
    [transitions, jobs, resolvedPathways],
  );

  const selectedPoint =
    scatterPoints.find((p) => p.canonicalId === selectedScatterId) ?? null;

  const fig46Cols: DataTableColumn<Fig46StackedRow>[] = [
    { key: 'originType', header: 'Origin outlook', render: (r) => r.originType },
    { key: 'closeness', header: 'Closeness tier', render: (r) => r.closeness },
    { key: 'decliningPct', header: 'Declining (%)', align: 'right', render: (r) => `${r.decliningPct}%` },
    { key: 'growingBelowPct', header: 'Growing <9.2% (%)', align: 'right', render: (r) => `${r.growingBelowPct}%` },
    { key: 'growingAbovePct', header: 'Growing ≥9.2% (%)', align: 'right', render: (r) => `${r.growingAbovePct}%` },
  ];

  const scatterCols: DataTableColumn<Fig45ScatterPoint>[] = [
    { key: 'occupationName', header: 'Labeled declining role', render: (r) => r.occupationName },
    { key: 'originNetGrowthPct', header: 'Own net growth (%)', align: 'right', render: (r) => `${r.originNetGrowthPct.toFixed(1)}%` },
    { key: 'closeDestAvgNetGrowthPct', header: 'Close dest. avg (%)', align: 'right', render: (r) => `${r.closeDestAvgNetGrowthPct > 0 ? '+' : ''}${r.closeDestAvgNetGrowthPct.toFixed(1)}%` },
  ];

  // SVG plot scale for Fig 4.5 (-34% to 0% X, -22% to +24% Y)
  const plotW = 640;
  const plotH = 300;
  const padL = 52;
  const padR = 24;
  const padT = 20;
  const padB = 42;
  const xToPx = (v: number) => padL + ((v - -34) / (0 - -34)) * (plotW - padL - padR);
  const yToPx = (v: number) => padT + ((24 - v) / (24 - -22)) * (plotH - padT - padB);
  const tierColor = (tier: Fig45ScatterPoint['tier']) => {
    if (tier === 'Clear pathways') return 'var(--data-growth)';
    if (tier === 'Stretch pathways') return 'var(--data-warning-graphic)';
    return 'var(--data-decline)';
  };

  return (
    <div className="space-y-8">
      <div className="max-w-3xl space-y-2">
        <span className="editorial-kicker">
          <Compass aria-hidden="true" className="h-3.5 w-3.5" />
          Section 2 · Table 4.1 &amp; Figures 4.5–4.6 (pp. 69–71)
        </span>
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
          How does the report judge whether a job move is realistic?
        </h2>
        <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
          {level === 'eli5'
            ? 'Not every move between jobs takes the same effort. Think of stepping to a nearby job that uses most of your current skills versus taking a bigger leap that needs extra training.'
            : 'The report groups nearby destination roles using O*NET skill similarity ranks and checks whether those destinations are actually growing fast enough (at least 9.2% median net growth).'}
        </p>
      </div>

      {/* Interactive Table 4.1 Rules */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-4">
        <div role="tablist" aria-label="Chapter 4 classification rules" className="flex flex-wrap gap-2">
          {[
            { id: 'closeness' as const, label: 'How Close Are Roles? (p. 69)' },
            { id: 'types' as const, label: '3 Declining-Role Types (p. 71)' },
            { id: 'future' as const, label: '2027 → 2032 Shifts (p. 75)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={ruleTab === tab.id}
              onClick={() => setRuleTab(tab.id)}
              className={`min-h-9 rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium transition-colors ${
                ruleTab === tab.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-semibold text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {ruleTab === 'closeness' &&
            transitions.methodologyRules.closenessTiers.map((t) => (
              <div
                key={t.tier}
                className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-1.5"
              >
                <p className="text-sm font-bold text-[var(--text-primary)]">{t.tier}</p>
                <p className="text-[11px] font-semibold text-[var(--accent-primary)]">{t.rankRule}</p>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{t.implication}</p>
              </div>
            ))}
          {ruleTab === 'types' &&
            transitions.methodologyRules.decliningRoleTypes.map((t) => (
              <div
                key={t.type}
                className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-1.5"
              >
                <p className="text-sm font-bold text-[var(--text-primary)]">{t.type}</p>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{t.definition}</p>
                <p className="text-[11px] font-medium text-[var(--text-muted)]">{t.implication}</p>
              </div>
            ))}
          {ruleTab === 'future' &&
            transitions.methodologyRules.futureChangeFramework.map((f) => (
              <div
                key={f.expectedChange}
                className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-1.5"
              >
                <p className="text-sm font-bold text-[var(--text-primary)]">{f.expectedChange}</p>
                <p className="text-[11px] font-semibold text-[var(--accent-primary)]">
                  Skill gap: {f.skillGapImpact}
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{f.implication}</p>
              </div>
            ))}
        </div>
      </div>

      {/* Fig 4.6: Destination Outlook by Closeness */}
      <ChartFrame
        id="FIG-4.6-CLOSENESS"
        question="If you move to a very similar job, is it usually growing?"
        takeaway="For declining jobs, 44% of 'very close' destination roles are also declining—making 'close' moves (40% fast-growing) a stronger source of expanding options."
        unitAndHorizon="% of destination roles · 2027–2032"
        precision="explicitly_published"
        provenanceRecords={fig46Rows[0]?.records ?? []}
        accessibleSummary="100% stacked destination growth shares by origin outlook and O*NET closeness tier."
        tableRows={fig46Rows}
        tableColumns={fig46Cols}
        getRowKey={(r) => `${r.originType}-${r.closeness}`}
        legend={
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--data-decline)]" aria-hidden="true" />
              Declining destination
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--data-warning-graphic)]" aria-hidden="true" />
              Growing (&lt;9.2% median)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--data-growth)]" aria-hidden="true" />
              Fast-growing (≥9.2% median)
            </span>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {(['Declining origin', 'Growing origin'] as const).map((origin) => (
            <div key={origin} className="space-y-3">
              <h4 className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                Starting from a {origin.toLowerCase()}
              </h4>
              {fig46Rows
                .filter((r) => r.originType === origin)
                .map((r) => (
                  <div key={r.closeness} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--text-primary)]">{r.closeness}</span>
                      <span className="font-tabular text-[var(--text-muted)]">
                        {r.decliningPct}% / {r.growingBelowPct}% / {r.growingAbovePct}%
                      </span>
                    </div>
                    <div className="flex h-6 w-full overflow-hidden rounded-[4px] border border-[var(--border-subtle)] text-[10px] font-bold">
                      {r.decliningPct > 0 && (
                        <div
                          style={{ width: `${r.decliningPct}%`, backgroundColor: 'var(--data-decline)' }}
                          className="flex items-center justify-center text-[var(--text-inverse)]"
                        >
                          {r.decliningPct >= 10 ? `${r.decliningPct}%` : ''}
                        </div>
                      )}
                      {r.growingBelowPct > 0 && (
                        <div
                          style={{ width: `${r.growingBelowPct}%`, backgroundColor: 'var(--data-estimated)' }}
                          className="flex items-center justify-center text-[var(--text-inverse)]"
                        >
                          {r.growingBelowPct >= 10 ? `${r.growingBelowPct}%` : ''}
                        </div>
                      )}
                      {r.growingAbovePct > 0 && (
                        <div
                          style={{ width: `${r.growingAbovePct}%`, backgroundColor: 'var(--data-growth)' }}
                          className="flex items-center justify-center text-[var(--text-inverse)]"
                        >
                          {r.growingAbovePct >= 10 ? `${r.growingAbovePct}%` : ''}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          ))}
        </div>
      </ChartFrame>

      {/* Fig 4.5: Origin vs Close Destinations Scatter */}
      <ChartFrame
        id="FIG-4.5-SCATTER"
        question="How fast are the closest nearby jobs growing for each of the 27 declining roles?"
        takeaway="Select any plotted role to inspect its own projected outlook versus the average growth of its closest O*NET matches."
        unitAndHorizon="% net growth · 2027–2032"
        precision="geometry_estimated"
        uncertainty="±1 percentage point"
        provenanceRecords={scatterPoints[0]?.record ? [scatterPoints[0].record] : []}
        accessibleSummary="Interactive scatter plot of 27 labeled declining roles comparing own net growth against average close destination growth."
        tableRows={scatterPoints}
        tableColumns={scatterCols}
        getRowKey={(r) => r.canonicalId}
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <svg
              viewBox={`0 0 ${plotW} ${plotH}`}
              role="group"
              aria-label="Scatter plot comparing own net growth against average close destination growth across 27 labeled declining roles"
              className="h-auto w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
            >
              {/* Grid lines */}
              {[-20, -10, 0, 10, 20].map((yv) => (
                <g key={`y-${yv}`}>
                  <line
                    x1={padL}
                    x2={plotW - padR}
                    y1={yToPx(yv)}
                    y2={yToPx(yv)}
                    stroke={yv === 0 ? 'var(--border-strong)' : 'var(--border-subtle)'}
                    strokeDasharray={yv === 0 ? '4 3' : undefined}
                    strokeWidth={yv === 0 ? 1.2 : 0.7}
                  />
                  <text
                    x={padL - 8}
                    y={yToPx(yv) + 4}
                    textAnchor="end"
                    fill="var(--text-muted)"
                    fontSize={10}
                  >
                    {yv > 0 ? `+${yv}%` : `${yv}%`}
                  </text>
                </g>
              ))}
              {[-30, -20, -10, 0].map((xv) => (
                <g key={`x-${xv}`}>
                  <line
                    x1={xToPx(xv)}
                    x2={xToPx(xv)}
                    y1={padT}
                    y2={plotH - padB}
                    stroke="var(--border-subtle)"
                    strokeWidth={0.7}
                  />
                  <text
                    x={xToPx(xv)}
                    y={plotH - padB + 16}
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontSize={10}
                  >
                    {`${xv}%`}
                  </text>
                </g>
              ))}
              <text
                x={(padL + plotW - padR) / 2}
                y={plotH - 8}
                textAnchor="middle"
                fill="var(--text-secondary)"
                fontSize={10.5}
                fontWeight={600}
              >
                Role&apos;s own projected net growth (2027–2032, %)
              </text>

              {scatterPoints.map((pt) => {
                const isSelected = pt.canonicalId === selectedScatterId;
                return (
                  <circle
                    key={pt.canonicalId}
                    cx={xToPx(pt.originNetGrowthPct)}
                    cy={yToPx(pt.closeDestAvgNetGrowthPct)}
                    r={isSelected ? 7.5 : 5.5}
                    fill={tierColor(pt.tier)}
                    stroke={isSelected ? 'var(--text-primary)' : 'var(--bg-surface)'}
                    strokeWidth={isSelected ? 2.2 : 1.2}
                    tabIndex={0}
                    role="button"
                    aria-label={`${pt.occupationName}: own ${pt.originNetGrowthPct.toFixed(1)}%, close destination average ${pt.closeDestAvgNetGrowthPct > 0 ? '+' : ''}${pt.closeDestAvgNetGrowthPct.toFixed(1)}%`}
                    onClick={() => setSelectedScatterId(pt.canonicalId)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedScatterId(pt.canonicalId);
                      }
                    }}
                    className="cursor-pointer transition-transform focus:outline-none"
                  >
                    <title>{`${pt.occupationName}: own ${pt.originNetGrowthPct.toFixed(1)}% | close dest avg ${pt.closeDestAvgNetGrowthPct > 0 ? '+' : ''}${pt.closeDestAvgNetGrowthPct.toFixed(1)}%`}</title>
                  </circle>
                );
              })}
            </svg>
            <p className="mt-2 text-[11px] text-[var(--text-muted)]">
              Displays {scatterPoints.length} labeled declining roles only.{' '}
              {transitions.originVsDestinationGrowth.unlabeledPointsCount} additional unlabeled
              points appear anonymously in the published PDF{level === 'detailed' ? ' (VL-004)' : ''} and are never guessed.
            </p>
          </div>

          <aside className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 lg:col-span-4 flex flex-col justify-between gap-3">
            {selectedPoint ? (
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                  <Target aria-hidden="true" className="h-3 w-3 text-[var(--accent-primary)]" />
                  {selectedPoint.tier ?? 'Declining role'}
                </span>
                <h4 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
                  {selectedPoint.occupationName}
                </h4>
                <dl className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded bg-[var(--bg-surface)] p-2">
                    <dt className="text-[var(--text-muted)]">Own outlook</dt>
                    <dd className="font-tabular mt-0.5 text-base font-bold text-[var(--data-decline)]">
                      {selectedPoint.originNetGrowthPct.toFixed(1)}%
                    </dd>
                  </div>
                  <div className="rounded bg-[var(--bg-surface)] p-2">
                    <dt className="text-[var(--text-muted)]">Close dest. avg</dt>
                    <dd
                      className={`font-tabular mt-0.5 text-base font-bold ${
                        selectedPoint.closeDestAvgNetGrowthPct >= 0
                          ? 'text-[var(--data-growth)]'
                          : 'text-[var(--data-decline)]'
                      }`}
                    >
                      {selectedPoint.closeDestAvgNetGrowthPct > 0 ? '+' : ''}
                      {selectedPoint.closeDestAvgNetGrowthPct.toFixed(1)}%
                    </dd>
                  </div>
                </dl>
                <div className="flex flex-col gap-1.5 pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => onSelectRole(selectedPoint.canonicalId)}
                    className="inline-flex min-h-8 items-center justify-center gap-1 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-3 py-1.5 font-semibold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)]"
                  >
                    Inspect 9-bucket pathway map
                  </button>
                  <Link
                    to={`/jobs/${selectedPoint.canonicalId}`}
                    className="inline-flex items-center justify-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    Open occupation dossier
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-xs text-[var(--text-secondary)]">
                <p className="font-semibold text-[var(--text-primary)]">
                  No role selected yet
                </p>
                <p>
                  Select any plotted circle (or press Enter after tabbing to it) to inspect how a
                  declining role compares against its closest related occupations.
                </p>
              </div>
            )}
            <div className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-2 text-[11px] text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--data-growth)]" aria-hidden="true" />
                Clear
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--data-warning-graphic)]" aria-hidden="true" />
                Stretch
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--data-decline)]" aria-hidden="true" />
                Limited
              </span>
            </div>
          </aside>
        </div>
      </ChartFrame>
    </div>
  );
}
