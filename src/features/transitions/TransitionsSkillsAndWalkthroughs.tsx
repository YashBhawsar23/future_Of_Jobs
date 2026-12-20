import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Building2,
  Compass,
  Lightbulb,
  Scale,
  Sparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DataTableColumn } from '@/components/charts/ChartDataTable';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { PercentageBarTrack } from '@/components/charts/HorizontalScaleTrack';
import { StatusBanner } from '@/components/feedback/FeedbackStates';
import type { Part1DatasetMap } from '@/lib/data/client';
import {
  buildGapDriverItems,
  ILLUSTRATIVE_TRANSFER_WALKTHROUGHS,
  resolveTransitionSkillId,
  type GapDriverFlow,
  type TransitionGapDriverItem,
} from '@/lib/data/stage8bTransitionsAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

export function TransitionsGapDriversSection({
  transitions,
  skills,
}: {
  transitions: Part1DatasetMap['job-transitions'];
  skills: Part1DatasetMap['skills'];
}) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const [flow, setFlow] = useState<GapDriverFlow>('decliningToGrowing');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const allItems = useMemo(
    () => buildGapDriverItems(transitions, skills, flow),
    [transitions, skills, flow],
  );

  const categories = useMemo(() => {
    const uniq = new Set(allItems.map((i) => i.row.category));
    return ['All', ...Array.from(uniq)];
  }, [allItems]);

  const visible = useMemo(
    () =>
      categoryFilter === 'All'
        ? allItems
        : allItems.filter((i) => i.row.category === categoryFilter),
    [allItems, categoryFilter],
  );

  const maxAbs = useMemo(
    () => Math.max(...visible.map((i) => Math.max(i.narrows, i.widens)), 10),
    [visible],
  );

  const excludedSkills = useMemo(
    () =>
      transitions.methodologyRules.onetExcludedSkills.map((name) => ({
        name,
        skillId: resolveTransitionSkillId(name, skills.skills),
      })),
    [transitions, skills],
  );

  const columns: DataTableColumn<TransitionGapDriverItem>[] = [
    { key: 'skill', header: 'Skill', render: (r) => r.row.skill },
    { key: 'cat', header: 'Category', render: (r) => r.row.category },
    { key: 'narrows', header: 'Pathways narrowed (+)', align: 'right', render: (r) => String(r.narrows) },
    { key: 'widens', header: 'Pathways widened (−)', align: 'right', render: (r) => String(r.widens) },
    {
      key: 'net',
      header: 'Net count',
      align: 'right',
      render: (r) => (r.netEffect > 0 ? `+${r.netEffect}` : String(r.netEffect)),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="max-w-3xl space-y-2">
        <span className="editorial-kicker">
          <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
          Section 5 · Figure 4.10 (p. 78) &amp; Excluded Skills
        </span>
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
          Which skills pull jobs closer together — or push them further apart?
        </h2>
        <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
          {level === 'eli5'
            ? 'Green bars show skills that help bring more jobs within reach by 2032. Red bars show skills where growing gaps make switching harder without extra training.'
            : 'Compare all 25 modeled skills by how many origin-to-destination pathways they narrow (bring closer together) versus widen (pull further apart) between 2027 and 2032.'}
        </p>
      </div>

      <ChartFrame
        id="FIG-4.10-GAP-DRIVERS"
        question="Pathways narrowed vs. widened by skill (2027–2032)"
        takeaway="Curiosity, analytical thinking, creative thinking, and leadership narrow the most declining-to-growing pathways, while design/UX and operations gaps widen several moves."
        unitAndHorizon="count of role pathways · 2027–2032"
        precision="explicitly_published"
        provenanceRecords={allItems[0]?.provenanceRecord ? [allItems[0].provenanceRecord] : []}
        accessibleSummary="Diverging bar chart of 25 modeled skills showing how many role pathways each skill narrows or widens between 2027 and 2032."
        tableRows={visible}
        tableColumns={columns}
        getRowKey={(r) => r.skillId}
        controls={
          <div className="flex flex-wrap gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setFlow('decliningToGrowing')}
              className={`rounded-[var(--radius-sm)] border px-2.5 py-1 font-medium ${
                flow === 'decliningToGrowing'
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-semibold text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              Declining → Growing
            </button>
            <button
              type="button"
              onClick={() => setFlow('growingToGrowing')}
              className={`rounded-[var(--radius-sm)] border px-2.5 py-1 font-medium ${
                flow === 'growingToGrowing'
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-semibold text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              Growing → Growing
            </button>
          </div>
        }
        legend={
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--data-decline)]" aria-hidden="true" />
              Widens gap (harder move)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--data-growth)]" aria-hidden="true" />
              Narrows gap (closer move)
            </span>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter gap drivers by skill category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={categoryFilter === cat}
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-[var(--radius-pill)] border px-2.5 py-1 text-[11px] font-medium ${
                  categoryFilter === cat
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-semibold text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-3 py-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
            <strong>How to read these counts:</strong> Each figure counts modeled O*NET
            origin-to-destination role pairs—not percentages, probabilities, or unique workers.
            Because the same role pair can be affected by multiple skills, counts are{' '}
            <strong>not additive</strong> across skills. Right-hand values show{' '}
            <strong>−Widens / +Narrows</strong> separately (open Data Table for Net = Narrows −
            Widens).
          </div>

          <div className="hidden grid-cols-12 items-center gap-3 border-b border-[var(--border-subtle)] pb-1.5 text-[11px] font-semibold text-[var(--text-muted)] sm:grid">
            <span className="col-span-5">Skill</span>
            <span className="col-span-5 flex items-center justify-between">
              <span>← Widens gap</span>
              <span>Narrows gap →</span>
            </span>
            <span className="col-span-2 text-right">−Widens / +Narrows</span>
          </div>

          <div className="space-y-2">
            {visible.map((item) => {
              const leftW = (item.widens / maxAbs) * 50;
              const rightW = (item.narrows / maxAbs) * 50;
              return (
                <div
                  key={item.skillId}
                  className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-12 sm:gap-3"
                >
                  <div className="sm:col-span-5">
                    <Link
                      to={`/skills/${item.skillId}`}
                      className="text-xs font-medium text-[var(--text-primary)] no-underline hover:text-[var(--accent-primary)] hover:underline"
                    >
                      {item.row.skill}
                    </Link>
                  </div>
                  <div className="sm:col-span-5">
                    <div className="relative h-3.5 w-full rounded-[3px] bg-[var(--bg-recessed)]">
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-1/2 z-10 w-px bg-[var(--border-strong)]"
                      />
                      {leftW > 0 && (
                        <div
                          style={{ left: `${50 - leftW}%`, width: `${leftW}%`, backgroundColor: 'var(--data-decline)' }}
                          className="absolute inset-y-0 rounded-l-[2px]"
                        />
                      )}
                      {rightW > 0 && (
                        <div
                          style={{ left: '50%', width: `${rightW}%`, backgroundColor: 'var(--data-growth)' }}
                          className="absolute inset-y-0 rounded-r-[2px]"
                        />
                      )}
                    </div>
                  </div>
                  <div className="font-tabular text-xs sm:col-span-2 sm:text-right">
                    <span className={item.widens > 0 ? 'text-[var(--data-decline)]' : 'text-[var(--text-muted)]'}>
                      {item.widens > 0 ? `−${item.widens}` : '0'}
                    </span>{' '}
                    <span className="text-[var(--text-muted)]">/</span>{' '}
                    <span className={item.narrows > 0 ? 'font-semibold text-[var(--data-growth)]' : 'text-[var(--text-muted)]'}>
                      {item.narrows > 0 ? `+${item.narrows}` : '0'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ChartFrame>

      {/* VL-008 Excluded Skills Box */}
      <StatusBanner
        tone="caution"
        title={
          level === 'detailed'
            ? '5 Emerging AI & Energy Skills Excluded from O*NET Modeling (VL-008)'
            : 'Important missing piece: 5 fast-growing AI & green skills are left out of this chart'
        }
      >
        <p className="text-xs leading-relaxed">
          Standard O*NET occupation ratings do not yet score these 5 emerging skills, so they could
          not be added to the 29-skill Chapter 4 pathway math. Explore their separate employer
          demand directly in Skills Explorer:
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {excludedSkills.map((sk) => (
            <Link
              key={sk.skillId}
              to={`/skills/${sk.skillId}`}
              className="rounded-[var(--radius-pill)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              {sk.name} →
            </Link>
          ))}
        </div>
      </StatusBanner>
    </div>
  );
}

export function TransitionsLinkedInBoxSection({
  extData,
}: {
  extData: Part1DatasetMap['external-research'];
}) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const linkedin = useMemo(
    () => extData.partners.find((p) => p.partnerId === 'PARTNER-LINKEDIN'),
    [extData],
  );

  if (!linkedin) return null;

  const sortedMetrics = [...linkedin.metrics].sort(
    (a, b) => Number(b.value ?? 0) - Number(a.value ?? 0),
  );

  return (
    <div className="space-y-5">
      <div className="max-w-3xl space-y-2">
        <span className="editorial-kicker">
          <Building2 aria-hidden="true" className="h-3.5 w-3.5" />
          Section 6 · Isolated Partner Research · Box 4.1 (pp. 73–74)
        </span>
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
          Which industries actually hire workers switching from other fields?
        </h2>
        <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
          {level === 'eli5'
            ? 'Separate real-world hiring records across 4 big countries show factories, shops, and shipping open their doors to career switchers most often—even more than offices or schools.'
            : linkedin.methodologicalCaveat}
        </p>
      </div>

      <ChartFrame
        id="BOX-4.1-LINKEDIN"
        question="Share of hires coming from a different industry (4-country average, 2025)"
        takeaway="Manufacturing (28.8%), retail & consumer goods (28.4%), and logistics (26.3%) lead observed cross-industry hiring across the US, India, UK, and Brazil."
        unitAndHorizon="% of hires (4-country mean) · 2025"
        precision="explicitly_published"
        provenanceRecords={sortedMetrics[0] ? [sortedMetrics[0]] : []}
        accessibleSummary="Ranked bar chart of 14 industries showing LinkedIn cross-industry hiring shares across US, India, UK, and Brazil."
        tableRows={sortedMetrics}
        tableColumns={[
          { key: 'industry', header: 'Destination industry', render: (r) => r.industry ?? '' },
          { key: 'value', header: 'Cross-industry hire %', align: 'right', render: (r) => `${r.value}%` },
          { key: 'note', header: '4-country range & largest origins', render: (r) => r.methodologicalNotes ?? '' },
        ]}
        getRowKey={(r) => r.recordId}
      >
        <div className="space-y-3">
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-recessed)] px-3 py-2 text-[11px] font-medium text-[var(--text-secondary)]">
            <strong>Isolated dataset{level === 'detailed' ? ' (VL-009)' : ''}:</strong>{' '}
            {linkedin.samplePopulation} · {linkedin.geographyScope} ({linkedin.timePeriod}). Never
            combined on the same axis with the 55-economy WEF employer survey.
          </div>

          <div className="space-y-2.5">
            {sortedMetrics.map((m) => (
              <div key={m.recordId} className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--text-primary)]">{m.industry}</span>
                  <span className="font-tabular font-bold text-[var(--accent-primary)]">
                    {m.value}%
                  </span>
                </div>
                <PercentageBarTrack
                  value={Number(m.value ?? 0)}
                  barColor="var(--accent-primary)"
                  size="sm"
                />
                {m.methodologicalNotes && (
                  <p className="text-[11px] text-[var(--text-muted)]">{m.methodologicalNotes}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </ChartFrame>
    </div>
  );
}

export function TransitionsWalkthroughsAndSupportSection({
  trainingData,
  strategiesData,
}: {
  trainingData: Part1DatasetMap['training-and-roi'];
  strategiesData: Part1DatasetMap['workforce-strategies'];
}) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const [selectedWtId, setSelectedWtId] = useState<string>(
    ILLUSTRATIVE_TRANSFER_WALKTHROUGHS[0]!.id,
  );
  const activeWt =
    ILLUSTRATIVE_TRANSFER_WALKTHROUGHS.find((w) => w.id === selectedWtId) ??
    ILLUSTRATIVE_TRANSFER_WALKTHROUGHS[0]!;

  const fig53Redeploy = useMemo(
    () =>
      strategiesData.workforceStrategies.filter(
        (s) =>
          s.sourceFigure === 'Figure 5.3' &&
          (s.methodologicalNotes ?? '').includes('(Redeployment)'),
      ),
    [strategiesData],
  );

  return (
    <div className="space-y-10">
      {/* Diverse Frontline & Cross-Sector Qualitative Walkthroughs (GA-015) */}
      <div className="space-y-5">
        <div className="max-w-3xl space-y-2">
          <span className="editorial-kicker">
            <Lightbulb aria-hidden="true" className="h-3.5 w-3.5" />
            Section 7 · Everyday Skills-Transfer Walkthroughs
          </span>
          <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            Do you have to start from zero when changing jobs?
          </h2>
          <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
            Explore 7 everyday examples across retail, warehousing, skilled trades, craft work,
            sales, office administration, and technology—showing how existing strengths connect to
            broader skill areas without assuming a college degree or a specific country.
          </p>
        </div>

        <StatusBanner tone="caution" title="Illustrative educational walkthrough — not an official WEF destination match or career forecast">
          Individual destination role lists, salaries, licensing costs, and personal hiring odds are
          not published in the report. Every example below pairs real Figure 4.7 roles with real
          Figure 4.3 / 4.10 skill categories solely to explain transferable-skill thinking.
        </StatusBanner>

        <div
          role="tablist"
          aria-label="Choose an illustrative career-transition walkthrough"
          className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"
        >
          {ILLUSTRATIVE_TRANSFER_WALKTHROUGHS.map((wt) => {
            const active = wt.id === activeWt.id;
            return (
              <button
                key={wt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedWtId(wt.id)}
                className={`flex min-h-12 flex-col items-start justify-between gap-0.5 rounded-[var(--radius-sm)] border p-3 text-left transition-colors ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)] shadow-[var(--shadow-subtle)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span className="text-xs font-semibold leading-snug">{wt.roleTitle}</span>
                <span
                  className={`text-[11px] ${
                    active ? 'text-[var(--text-inverse)]/85' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {wt.sectorTag}
                </span>
              </button>
            );
          })}
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-[var(--accent-primary)]">
                {activeWt.sectorTag} · {activeWt.pathTier} (Fig 4.7)
              </span>
              <h3 className="font-editorial mt-1 text-xl font-semibold text-[var(--text-primary)]">
                {activeWt.roleTitle}
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{activeWt.whyIncluded}</p>
            </div>
            <Link
              to={`/jobs/${activeWt.canonicalOccupationId}`}
              className="inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              Inspect role profile
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>

          <p className="editorial-measure text-sm leading-relaxed text-[var(--text-primary)]">
            {level === 'eli5' ? activeWt.easySummary : activeWt.standardSummary}
          </p>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2">
              <p className="text-xs font-bold text-[var(--data-growth)] uppercase tracking-wide">
                Strengths you likely already use
              </p>
              <div className="flex flex-wrap gap-1.5">
                {activeWt.existingCrossCuttingSkills.map((sk) => (
                  <Link
                    key={sk.skillId}
                    to={`/skills/${sk.skillId}`}
                    className="rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)]"
                  >
                    {sk.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2">
              <p className="text-xs font-bold text-[var(--accent-primary)] uppercase tracking-wide">
                Common bridging areas to explore
              </p>
              <div className="flex flex-wrap gap-1.5">
                {activeWt.helpfulBridgeAreas.map((sk) => (
                  <Link
                    key={sk.skillId}
                    to={`/skills/${sk.skillId}`}
                    className="rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)]"
                  >
                    {sk.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <p className="flex items-start gap-2 rounded-[var(--radius-sm)] bg-[var(--bg-recessed)] px-3 py-2.5 text-xs text-[var(--text-secondary)]">
            <AlertTriangle aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--data-warning)]" />
            <span>
              <strong>Real-world context:</strong> {activeWt.realWorldConstraint}
            </span>
          </p>
        </div>
      </div>

      {/* Employer Support Strip */}
      <div className="space-y-4">
        <div className="max-w-3xl space-y-1">
          <span className="editorial-kicker">
            <Briefcase aria-hidden="true" className="h-3.5 w-3.5" />
            Section 8 · Supporting Data (Figures 3.15 &amp; 5.3)
          </span>
          <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
            How do employers plan to help workers move between roles?
          </h2>
          <p className="editorial-measure text-xs leading-relaxed text-[var(--text-secondary)]">
            These figures reflect surveyed employers’ stated expectations and plans—not guaranteed
            training, redeployment, or job-placement outcomes.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Expected Training per 100 Covered Workers (Fig 3.15, p. 58)
            </h3>
            <p className="text-[11px] text-[var(--text-muted)]">
              Projected employer expectations out of every 100 covered workers (2027–2032).
            </p>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {trainingData.globalUpskilling100Workers.map((r) => (
                <div
                  key={r.recordId}
                  className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                >
                  <span className="font-tabular text-xl font-bold text-[var(--text-primary)]">
                    {r.value} / 100
                  </span>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    {r.methodologicalNotes}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Surveyed Employers’ Redeployment Plans (Fig 5.3, p. 83)
            </h3>
            <p className="text-[11px] text-[var(--text-muted)]">
              Share of surveyed employers expecting to use each redeployment strategy (not guaranteed outcomes).
            </p>
            <div className="space-y-2.5">
              {fig53Redeploy.map((s) => (
                <div key={s.recordId} className="space-y-1 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium text-[var(--text-primary)]">
                      {(s.methodologicalNotes ?? '').replace(' (Redeployment)', '')}
                    </span>
                    <span className="font-tabular font-bold text-[var(--accent-primary)]">
                      {s.value}%
                    </span>
                  </div>
                  <PercentageBarTrack
                    value={Number(s.value ?? 0)}
                    barColor="var(--accent-secondary)"
                    size="sm"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* What This Research Can & Cannot Establish */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-2">
          <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--data-growth)]">
            <Scale aria-hidden="true" className="h-4 w-4" />
            What this chapter can establish
          </p>
          <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[var(--text-secondary)]">
            <li>Structural skill overlap across 119 occupations and 29 modeled skills.</li>
            <li>How many growing vs. declining adjacent roles exist for 27 declining occupations.</li>
            <li>Which human, business, technical, and maker skills narrow or widen pathways by 2032.</li>
            <li>Observed cross-industry hiring shares across 4 economies (isolated LinkedIn box).</li>
          </ul>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-2">
          <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--data-decline)]">
            <Compass aria-hidden="true" className="h-4 w-4" />
            What it cannot establish
          </p>
          <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[var(--text-secondary)]">
            <li>Individual job offers, personal probability of success, or local pay rates.</li>
            <li>Exact named destination pairs missing from Figure 4.7 or unlabeled scatter dots.</li>
            <li>Informal work, micro-businesses, or local safety/licensing rules across countries.</li>
            <li>AI literacy and green-resource skill gap scores (excluded from O*NET baseline).</li>
          </ul>
        </div>
      </div>

      {/* Clean Cross-Links */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          to="/jobs"
          className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs no-underline hover:border-[var(--accent-primary)]"
        >
          <strong className="block text-[var(--text-primary)]">Jobs Explorer (158 roles) →</strong>
          <span className="mt-0.5 block text-[var(--text-secondary)]">Compare percentage growth vs. hiring volume</span>
        </Link>
        <Link
          to="/skills"
          className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs no-underline hover:border-[var(--accent-primary)]"
        >
          <strong className="block text-[var(--text-primary)]">Skills Explorer (34 skills) →</strong>
          <span className="mt-0.5 block text-[var(--text-secondary)]">Inspect industry heatmaps and AI/green skills</span>
        </Link>
        <Link
          to="/ai"
          className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs no-underline hover:border-[var(--accent-primary)]"
        >
          <strong className="block text-[var(--text-primary)]">AI &amp; Automation Explorer →</strong>
          <span className="mt-0.5 block text-[var(--text-secondary)]">Explore how tools change tasks inside 11 roles</span>
        </Link>
        <Link
          to="/workforce"
          className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs no-underline hover:border-[var(--accent-primary)]"
        >
          <strong className="block text-[var(--text-primary)]">Workforce Training &amp; Strategies →</strong>
          <span className="mt-0.5 block text-[var(--text-secondary)]">100-worker outlook, employer plans &amp; policies</span>
        </Link>
      </div>
    </div>
  );
}
