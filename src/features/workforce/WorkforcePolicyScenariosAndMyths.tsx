import { ArrowRight, HelpCircle, Landmark, Lightbulb, Scale, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { DataTableColumn } from '@/components/charts/ChartDataTable';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { PercentageBarTrack } from '@/components/charts/HorizontalScaleTrack';
import { StatusBanner } from '@/components/feedback/FeedbackStates';
import { Accordion } from '@/components/ui/Disclosure';
import type { Part1DatasetMap } from '@/lib/data/client';
import {
  EVERYDAY_WORKFORCE_SCENARIOS,
  WORKFORCE_MISCONCEPTIONS,
} from '@/lib/data/stage8cWorkforceAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { ProvenanceRecord } from '@/types';

export function WorkforcePolicyAndInclusionSection({
  strategies,
}: {
  strategies: Part1DatasetMap['workforce-strategies'];
}) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const policies = [...strategies.publicPolicies].sort((a, b) => Number(b.value ?? 0) - Number(a.value ?? 0));
  const pools = [...strategies.strategicTalentPools].sort((a, b) => Number(b.value ?? 0) - Number(a.value ?? 0));

  const recCols: DataTableColumn<ProvenanceRecord>[] = [
    { key: 'label', header: 'Measure / Talent pool', render: (r) => r.methodologicalNotes ?? r.recordId },
    { key: 'val', header: '% of surveyed employers', align: 'right', render: (r) => `${r.value}%` },
  ];

  return (
    <div className="space-y-8">
      {/* Public Policy (Fig 5.9) */}
      <div className="space-y-4">
        <div className="max-w-3xl space-y-2">
          <span className="editorial-kicker">
            <Landmark aria-hidden="true" className="h-3.5 w-3.5" />
            Section 8 · Figure 5.9 (p. 90) — Public Policy &amp; Institutional Support
          </span>
          <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            What public policies do surveyed employers prioritize most?
          </h2>
          <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
            These represent <strong>employer preferences</strong> surveyed by WEF—not enacted laws,
            verified government budgets, or programs that visitors are automatically eligible to
            claim.
          </p>
        </div>

        <ChartFrame
          id="FIG-5.9-PUBLIC-POLICY"
          question="Public policy priorities cited by surveyed employers (multi-select, 2027–2032)"
          takeaway="Reskilling provision (41%), government-funded training (37%), hiring/firing flexibility (36%), wage flexibility (31%), and public education (30%) lead employer preferences."
          unitAndHorizon="% of surveyed employers (preferences, multi-select) · 2027–2032"
          precision="explicitly_published"
          provenanceRecords={policies.slice(0, 3)}
          accessibleSummary="Ranked bar chart of 11 public policy priorities preferred by surveyed large employers."
          tableRows={policies}
          tableColumns={recCols}
          getRowKey={(r) => r.recordId}
        >
          <div className="space-y-2.5">
            {policies.map((p) => (
              <div key={p.recordId} className="space-y-1">
                <div className="flex justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--text-primary)]">
                    {p.methodologicalNotes}
                  </span>
                  <span className="font-tabular font-bold text-[var(--accent-primary)]">
                    {p.value}%
                  </span>
                </div>
                <PercentageBarTrack value={Number(p.value ?? 0)} barColor="var(--accent-primary)" size="sm" />
              </div>
            ))}
            <p className="pt-1 text-[11px] text-[var(--text-muted)]">
              Non-partisan note: Surveys large formal employers only. Workers, unions, educators,
              and policymakers often prioritize different policy balances across countries.
            </p>
          </div>
        </ChartFrame>
      </div>

      {/* Workforce Inclusion & Strategic Talent Pools (Fig 5.7) */}
      <div className="space-y-4">
        <div className="max-w-3xl space-y-2">
          <span className="editorial-kicker">
            <Users aria-hidden="true" className="h-3.5 w-3.5" />
            Section 9 · Figure 5.7 (p. 88) — Workforce Inclusion &amp; Access
          </span>
          <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            Which talent pools are employers looking to reach more broadly?
          </h2>
          <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
            {level === 'detailed'
              ? 'Published global bar values only from Figure 5.7 (regional dot overlays omitted in PDF extraction, VL-014). Reflects employer-reported targeting intent, not achieved hiring equity or demographic wage outcomes.'
              : 'These shares reflect which groups surveyed employers say they plan to tap into—not measured hiring results or proof that barriers have been removed.'}
          </p>
        </div>

        <ChartFrame
          id="FIG-5.7-TALENT-POOLS"
          question="Strategic talent pools targeted by surveyed employers (Fig 5.7, global bars)"
          takeaway="Early-career workers (49%) and people from non-traditional education pathways (35%) lead targeted talent pools, followed by emerging-market pools (30%) and workers over 55 (28%)."
          unitAndHorizon="% of surveyed employers (multi-select, intent) · 2027–2032"
          precision="explicitly_published"
          provenanceRecords={pools.slice(0, 3)}
          accessibleSummary="Ranked bar chart of 11 strategic talent pools targeted by surveyed employers globally."
          tableRows={pools}
          tableColumns={recCols}
          getRowKey={(r) => r.recordId}
        >
          <div className="space-y-2.5">
            {pools.map((p) => (
              <div key={p.recordId} className="space-y-1">
                <div className="flex justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--text-primary)]">
                    {p.methodologicalNotes}
                  </span>
                  <span className="font-tabular font-bold text-[var(--accent-secondary)]">
                    {p.value}%
                  </span>
                </div>
                <PercentageBarTrack value={Number(p.value ?? 0)} barColor="var(--accent-secondary)" size="sm" />
              </div>
            ))}
          </div>
        </ChartFrame>
      </div>
    </div>
  );
}

export function WorkforceScenariosAndMythsSection() {
  const [activeId, setActiveId] = useState<string>(EVERYDAY_WORKFORCE_SCENARIOS[0]!.id);
  const active =
    EVERYDAY_WORKFORCE_SCENARIOS.find((s) => s.id === activeId) ??
    EVERYDAY_WORKFORCE_SCENARIOS[0]!;

  return (
    <div className="space-y-10">
      {/* 10 Balanced Everyday Workforce Scenarios (GA-015) */}
      <div className="space-y-5">
        <div className="max-w-3xl space-y-2">
          <span className="editorial-kicker">
            <Lightbulb aria-hidden="true" className="h-3.5 w-3.5" />
            Section 10 · 10 Everyday Workforce Scenarios (Illustrative)
          </span>
          <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            What can workforce preparation look like in everyday jobs?
          </h2>
          <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
            Browse 10 balanced qualitative examples spanning agriculture, manufacturing, skilled
            trades, healthcare, education, retail, transport, hospitality, administration, and
            technology (1 of 10).
          </p>
        </div>

        <StatusBanner
          tone="caution"
          title="Illustrative educational scenarios — not official report predictions or personal career advice"
        >
          Each scenario links verified canonical report roles, industries, and skills to explain how
          training concepts apply in everyday life. Zero salaries, individual job probabilities, or
          guaranteed outcomes are invented.
        </StatusBanner>

        <div
          role="tablist"
          aria-label="Select an everyday workforce scenario"
          className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5"
        >
          {EVERYDAY_WORKFORCE_SCENARIOS.map((sc) => {
            const selected = sc.id === active.id;
            return (
              <button
                key={sc.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(sc.id)}
                className={`flex min-h-12 flex-col items-start justify-center rounded-[var(--radius-sm)] border p-2.5 text-left transition-colors ${
                  selected
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span className="text-xs font-semibold leading-tight">{sc.sectorLabel}</span>
                <span
                  className={`mt-0.5 truncate w-full text-[10px] ${
                    selected ? 'text-[var(--text-inverse)]/85' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {sc.roleTitle}
                </span>
              </button>
            );
          })}
        </div>

        <article className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-[var(--accent-primary)]">
                {active.sectorLabel} · Illustrative scenario
              </span>
              <h3 className="font-editorial mt-1 text-xl font-semibold text-[var(--text-primary)]">
                {active.roleTitle}
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to={`/jobs/${active.canonicalOccupationId}`}
                className="inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)]"
              >
                Role profile →
              </Link>
              <Link
                to={`/industries/${active.canonicalIndustrySlug}`}
                className="inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)]"
              >
                Industry profile →
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-3 text-xs space-y-1">
              <p className="font-bold text-[var(--text-primary)]">1. Plausible workplace change</p>
              <p className="leading-relaxed text-[var(--text-secondary)]">{active.workplaceChange}</p>
            </div>
            <div className="rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-3 text-xs space-y-1">
              <p className="font-bold text-[var(--text-primary)]">2. Why training becomes relevant</p>
              <p className="leading-relaxed text-[var(--text-secondary)]">{active.whyTrainingMatters}</p>
            </div>
            <div className="rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-3 text-xs space-y-1">
              <p className="font-bold text-[var(--text-primary)]">3. Upskilling vs. reskilling</p>
              <p className="leading-relaxed text-[var(--text-secondary)]">{active.upskillingVsReskilling}</p>
            </div>
            <div className="rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-3 text-xs space-y-1">
              <p className="font-bold text-[var(--text-primary)]">4. Possible employer support</p>
              <p className="leading-relaxed text-[var(--text-secondary)]">{active.possibleEmployerSupport}</p>
            </div>
            <div className="rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-3 text-xs space-y-1">
              <p className="font-bold text-[var(--text-primary)]">5. Practical barriers</p>
              <p className="leading-relaxed text-[var(--text-secondary)]">{active.practicalBarriers}</p>
            </div>
            <div className="rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-3 text-xs space-y-1">
              <p className="font-bold text-[var(--text-primary)]">6. Important limitations</p>
              <p className="leading-relaxed text-[var(--text-secondary)]">{active.importantLimitations}</p>
            </div>
          </div>

          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-3 text-xs space-y-2">
            <p className="text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">7. Related report context:</strong>{' '}
              {active.relatedReportFinding}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[var(--text-primary)]">8. Explore linked skills:</span>
              {active.linkedSkills.map((sk) => (
                <Link
                  key={sk.id}
                  to={`/skills/${sk.id}`}
                  className="rounded-[var(--radius-pill)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  {sk.label} →
                </Link>
              ))}
            </div>
          </div>
        </article>
      </div>

      {/* Misconceptions & Research Literacy */}
      <div className="space-y-4">
        <div className="max-w-3xl space-y-2">
          <span className="editorial-kicker">
            <HelpCircle aria-hidden="true" className="h-3.5 w-3.5" />
            Section 11 · Common Misunderstandings
          </span>
          <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            Seven myths about training, skills gaps, and employer plans
          </h2>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-6">
          {WORKFORCE_MISCONCEPTIONS.map((myth, idx) => (
            <Accordion key={myth.id} title={myth.question} defaultOpen={idx === 0}>
              <div className="space-y-2 text-xs leading-relaxed">
                <p className="font-semibold text-[var(--text-primary)]">{myth.shortAnswer}</p>
                <p className="text-[var(--text-secondary)]">{myth.evidenceSummary}</p>
                <a
                  href={myth.relatedAnchor}
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                >
                  {myth.relatedLabel}
                  <ArrowRight aria-hidden="true" className="h-3 w-3" />
                </a>
              </div>
            </Accordion>
          ))}
        </div>
      </div>

      {/* Clean Cross-Module Links */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
        <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-primary)]">
          <Scale aria-hidden="true" className="h-4 w-4 text-[var(--accent-primary)]" />
          Continue exploring connected modules
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { to: '/skills', title: 'Skills Explorer (34)', desc: 'Core skills, rising demand & 34×28 heatmaps' },
            { to: '/transitions', title: 'Career Transitions', desc: '27 declining-role pathways & gap drivers' },
            { to: '/ai', title: 'AI & Automation', desc: 'Task augmentation, deployment models & risks' },
            { to: '/industries', title: 'Industries (28)', desc: 'Sector workforce expectations & benchmarks' },
          ].map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="flex flex-col justify-between gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 no-underline hover:border-[var(--accent-primary)]"
            >
              <span className="text-xs font-bold text-[var(--text-primary)]">{link.title} →</span>
              <span className="text-[11px] text-[var(--text-secondary)]">{link.desc}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
