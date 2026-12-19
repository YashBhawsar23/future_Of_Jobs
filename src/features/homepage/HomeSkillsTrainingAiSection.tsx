import { ArrowRight, Bot, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { AiDeploymentDepthSvg, SkillCore40Strip } from '@/components/charts/EditorialVisuals';
import { Waffle100Chart, type WaffleCohort } from '@/components/charts/primitives/Waffle100Chart';
import { AdaptiveProse } from '@/components/education/ExplanationSystem';
import { SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { SegmentedControl } from '@/components/ui/Controls';
import { useProgressiveVisible } from '@/hooks/useProgressiveVisible';
import { loadPart1Dataset, type Part1DatasetMap } from '@/lib/data/client';

const ILLUSTRATIVE_AI_ROLES = [
  {
    id: 'nurse',
    role: 'Registered Nurse',
    wefDepthNote: 'Task-level support under human oversight',
    beforeTasks: 'Late-shift clinical charting, shift-handoff summaries, intake transcription.',
    withAiTasks: 'Drafting admin notes faster frees time for direct bedside assessment and patient care.',
  },
  {
    id: 'support',
    role: 'Customer Service Specialist',
    wefDepthNote: 'Task & workflow augmentation model',
    beforeTasks: 'Manual ticket tagging, repetitive FAQ drafting, searching internal docs.',
    withAiTasks: 'AI drafts standard replies and summaries; humans handle upset customers and exceptions.',
  },
  {
    id: 'trades',
    role: 'Construction & Skilled Trades',
    wefDepthNote: 'Planning assistance alongside hands-on craft work',
    beforeTasks: 'After-hours material counts, permit checklists, reading long code updates.',
    withAiTasks: 'Apps speed up supply estimates while on-site wiring, framing, and safety stay hands-on.',
  },
  {
    id: 'developer',
    role: 'Software Developer',
    wefDepthNote: 'Human-guided workflow design',
    beforeTasks: 'Drafting repetitive starter setup, simple test templates, and error explanations.',
    withAiTasks: 'Developers focus on system design, security review, testing checks, and reliability.',
  },
];

export function HomeSkillsTrainingAiSections() {
  const { ref, visible } = useProgressiveVisible('350px');
  const [skillsData, setSkillsData] = useState<Part1DatasetMap['skills'] | null>(null);
  const [trainingData, setTrainingData] = useState<Part1DatasetMap['training-and-roi'] | null>(null);
  const [aiData, setAiData] = useState<Part1DatasetMap['ai-transformation'] | null>(null);

  const [skillView, setSkillView] = useState<'rising' | 'core'>('rising');
  const [simRoleId, setSimRoleId] = useState<string>('nurse');

  useEffect(() => {
    if (!visible || (skillsData && trainingData && aiData)) return;
    let active = true;
    Promise.all([
      loadPart1Dataset('skills'),
      loadPart1Dataset('training-and-roi'),
      loadPart1Dataset('ai-transformation'),
    ])
      .then(([sk, tr, ai]) => {
        if (!active) return;
        setSkillsData(sk);
        setTrainingData(tr);
        setAiData(ai);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [visible, skillsData, trainingData, aiData]);

  const disruptionRec = trainingData?.historicalSkillDisruption.find(
    (h) => h.timePeriod === '2027-2032' || h.recordId.includes('2027'),
  );
  const disruptionPct = Number(disruptionRec?.value ?? 40);

  const topSkills = skillsData
    ? [...skillsData.skills]
        .sort((a, b) =>
          skillView === 'rising'
            ? Number(b.netIncrease2027to2032Pp.value ?? 0) -
              Number(a.netIncrease2027to2032Pp.value ?? 0)
            : Number(b.coreShare2027Pct.value ?? 0) - Number(a.coreShare2027Pct.value ?? 0),
        )
        .slice(0, 6)
    : [];

  const waffleCohorts: WaffleCohort[] = trainingData
    ? [
        {
          id: 'no-train',
          label: 'Workers not requiring training',
          count: Number(trainingData.globalUpskilling100Workers[0]?.value ?? 36),
          tone: 'neutral',
          description: 'Core skills expected to remain sufficient through 2032.',
        },
        {
          id: 'upskilled',
          label: 'Upskilled in current role',
          count: Number(trainingData.globalUpskilling100Workers[1]?.value ?? 31),
          tone: 'growth',
          description: 'Receive training to perform updated tasks inside their existing profession.',
        },
        {
          id: 'reskilled',
          label: 'Reskilled and redeployed',
          count: Number(trainingData.globalUpskilling100Workers[2]?.value ?? 19),
          tone: 'accent',
          description: 'Retrained to move into a different occupation internally.',
        },
        {
          id: 'unreached',
          label: 'Requiring training, unlikely to receive it',
          count: Number(trainingData.globalUpskilling100Workers[3]?.value ?? 14),
          tone: 'decline',
          description: 'Face a skill-investment gap without proactive employer or policy action.',
        },
      ]
    : [];

  const globalAiRows = aiData
    ? aiData.deploymentDepthByRoleOutlook.filter((r) => r.geography === 'Global')
    : [];

  const aiRolesDeployedPct = globalAiRows.length
    ? globalAiRows
        .filter((r) =>
          ['AI-511-global-C2', 'AI-511-global-C3', 'AI-511-global-C4', 'AI-511-global-C5', 'AI-511-global-C6'].includes(
            r.recordId,
          ),
        )
        .reduce((acc, r) => acc + Number(r.value ?? 0), 0)
    : 79;

  const findDepthPct = (id: string, fallback: number) =>
    Number(globalAiRows.find((r) => r.recordId === id)?.value ?? fallback);

  const aiDepthSegments = [
    { label: 'No AI tools yet', pct: findDepthPct('AI-511-global-C0', 16), fill: 'var(--border-strong)' },
    { label: 'Planned only', pct: findDepthPct('AI-511-global-C1', 4), fill: 'var(--data-neutral)' },
    { label: 'Task augmentation', pct: findDepthPct('AI-511-global-C2', 15), fill: 'var(--accent-primary)' },
    { label: 'Workflow augmentation', pct: findDepthPct('AI-511-global-C3', 25), fill: 'var(--data-growth)' },
    { label: 'Human-oversight AI', pct: findDepthPct('AI-511-global-C4', 22), fill: 'var(--accent-secondary)' },
    { label: 'Limited oversight', pct: findDepthPct('AI-511-global-C5', 16), fill: 'var(--data-warning-graphic)' },
  ];

  const simRole =
    ILLUSTRATIVE_AI_ROLES.find((r) => r.id === simRoleId) ?? ILLUSTRATIVE_AI_ROLES[0]!;

  return (
    <div ref={ref}>
      {/* Section 5: Skills Revolution */}
      <SectionBand surface="recessed" id="skills-preview">
        <Container variant="explorer">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-5">
              <span className="editorial-kicker">
                The Changing Skills Landscape
              </span>
              <p className="editorial-anchor-num text-6xl font-bold text-[var(--accent-primary)] sm:text-7xl">
                {disruptionPct}%
              </p>
              <h2 className="font-editorial text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                of workers&apos; core skills are expected to change inside existing jobs by 2032
              </h2>
              <AdaptiveProse
                levels={{
                  eli5: 'Even if your job title stays the same, roughly 4 out of 10 skills you rely on will update—just like learning a new app alongside staying great with people.',
                  simplified:
                    'Changing skills do not always mean switching careers. AI literacy surges alongside human strengths like analytical thinking, resilience, and leadership.',
                  detailed:
                    'Figure 3.1 (p. 35) projects 40% expected core skill disruption by 2032, while Figures 3.3 and 3.6 contrast 2027 baseline core skills with 2027–2032 net rising demand.',
                }}
              />
              <SkillCore40Strip disruptionPct={disruptionPct} unchangedPct={100 - disruptionPct} />
              <Link
                to="/skills"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
              >
                Explore All 34 Skills &amp; Industry Heatmaps
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {skillView === 'rising'
                      ? 'Fastest-Rising Skills (Net Increase, pp)'
                      : 'Core Skills Needed Today (2027 Share)'}
                  </p>
                  <SegmentedControl
                    label="Skills view toggle"
                    value={skillView}
                    options={[
                      { value: 'rising', label: 'Rising 2027–2032' },
                      { value: 'core', label: 'Core Today 2027' },
                    ]}
                    onChange={setSkillView}
                    size="sm"
                  />
                </div>

                {topSkills.length === 0 ? (
                  <div className="pt-4">
                    <SkeletonBlock heightClass="h-56" label="Loading top skills" />
                  </div>
                ) : (
                  <ul className="mt-3 divide-y divide-[var(--border-subtle)]">
                    {topSkills.map((sk) => {
                      const val =
                        skillView === 'rising'
                          ? Number(sk.netIncrease2027to2032Pp.value ?? 0)
                          : Number(sk.coreShare2027Pct.value ?? 0);
                      const barFill =
                        skillView === 'rising' ? 'var(--data-growth)' : 'var(--accent-primary)';
                      const barW = Math.min(112, (Math.abs(val) / 100) * 112);

                      return (
                        <li key={sk.id} className="flex items-center justify-between gap-3 py-3">
                          <div className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-[var(--text-primary)]">
                              {sk.name}
                            </span>
                            <span className="text-xs text-[var(--text-muted)]">{sk.category}</span>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <svg width="112" height="10" viewBox="0 0 112 10" aria-hidden="true">
                              <rect x={0} y={1} width={112} height={8} rx={4} fill="var(--bg-recessed)" />
                              <rect x={0} y={1} width={Math.max(4, barW)} height={8} rx={4} fill={barFill} />
                            </svg>
                            <span className="font-tabular w-14 text-right text-sm font-bold text-[var(--text-primary)]">
                              {skillView === 'rising' ? `+${val} pp` : `${val}%`}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </Container>
      </SectionBand>

      {/* Section 6: The Signature 100-Worker Pictogram Story */}
      <SectionBand surface="primary" id="workers-100">
        <Container variant="explorer">
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-3xl space-y-2">
                <span className="editorial-kicker">
                  <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
                  Imagine 100 Everyday Workers · Training &amp; Reskilling Outlook
                </span>
                <h2 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                  64 in 100 workers will need training by 2032—yet 14 may be left behind
                </h2>
              </div>
              <Link
                to="/workforce"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
              >
                Training &amp; Employer Strategies (Upcoming Module)
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>

            {trainingData ? (
              <ChartFrame
                id="FIG-3.15-HOME"
                question="Out of 100 Workers Today, How Do Employers Expect Training Needs to Play Out?"
                takeaway={{
                  eli5: 'Imagine 100 workers standing in a hall: 36 stay ready as-is, 50 get trained at work, and 14 need training their employer probably will not fund.',
                  simplified:
                    'Employers plan to upskill 31 workers in their current role and reskill 19 into new roles, leaving 14 of every 100 facing an unmet training need.',
                  detailed:
                    'Figure 3.15 (p. 58): 36% require no training, 31% upskilled in-post, 19% reskilled and redeployed, and 14% requiring training unlikely to receive it (reconciles 64% needing training).',
                }}
                unitAndHorizon="Workers per 100 · Fig 3.15 · p. 58 · 2027–2032"
                precision="explicitly_published"
                provenanceRecords={trainingData.globalUpskilling100Workers}
                accessibleSummary="100-worker pictogram: 36 require no training, 31 upskilled in current role, 19 reskilled and redeployed, 14 unlikely to receive training."
                tableRows={waffleCohorts}
                tableColumns={[
                  { key: 'label', header: 'Training Cohort', render: (c) => c.label },
                  {
                    key: 'count',
                    header: 'Out of 100',
                    align: 'right',
                    render: (c) => `${c.count}/100 (${c.count}%)`,
                  },
                ]}
                getRowKey={(c) => c.id}
              >
                <Waffle100Chart
                  cohorts={waffleCohorts}
                  ariaLabel="Interactive 100-worker training grid"
                />
              </ChartFrame>
            ) : (
              <SkeletonBlock heightClass="h-96" label="Loading 100-worker pictogram" />
            )}
          </div>
        </Container>
      </SectionBand>

      {/* Section 7: AI & Human Work */}
      <SectionBand surface="canvas" id="ai-preview">
        <Container variant="explorer">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="space-y-5 lg:col-span-6">
              <span className="editorial-kicker">
                <Bot aria-hidden="true" className="h-3.5 w-3.5" />
                AI &amp; Human Work · Reshaping Tasks vs. Replacing Jobs
              </span>
              <h2 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                {aiRolesDeployedPct}% of roles expect AI tools—mostly assisting humans rather than
                replacing whole jobs
              </h2>
              <AdaptiveProse
                levels={{
                  eli5: 'AI acts more like a power tool than an empty robot taking your desk. Most employers use AI to speed up parts of jobs while keeping people in charge.',
                  simplified:
                    '60% of employers expect AI transformation and 82% expect rising AI literacy use. Even inside AI-exposed jobs, task and workflow augmentation far outpace full autonomy.',
                  detailed:
                    'Figure 5.11 (p. 96) reports 79% of roles associated with workplace AI deployment (15% task augmentation, 25% workflow augmentation, 22% human-oversight end-to-end, 16% limited intervention, 1% other). Productivity expectations reflect employer survey projections rather than guaranteed realized gains.',
                }}
              />

              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-subtle)]">
                <AiDeploymentDepthSvg segments={aiDepthSegments} />
              </div>

              <div className="grid grid-cols-3 gap-3 border-y border-[var(--border-subtle)] py-4">
                <div>
                  <span className="font-tabular block text-2xl font-bold text-[var(--accent-primary)]">
                    60%
                  </span>
                  <span className="text-xs text-[var(--text-secondary)]">Cite AI as driver</span>
                </div>
                <div>
                  <span className="font-tabular block text-2xl font-bold text-[var(--data-growth)]">
                    82%
                  </span>
                  <span className="text-xs text-[var(--text-secondary)]">Rising AI literacy</span>
                </div>
                <div>
                  <span className="font-tabular block text-2xl font-bold text-[var(--text-primary)]">
                    {aiRolesDeployedPct}%
                  </span>
                  <span className="text-xs text-[var(--text-secondary)]">Roles deploying AI</span>
                </div>
              </div>

              <Link
                to="/ai"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
              >
                Explore Full AI &amp; Automation Explorer
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-3.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] lg:col-span-6">
              <StatusBanner tone="info" title="Illustrative Example — Educational Task Preview">
                The scenarios below illustrate how workplace tasks can shift under augmentation;
                they are educational examples, not official WEF role predictions.
              </StatusBanner>

              <div role="tablist" aria-label="Illustrative AI workflow roles" className="flex flex-wrap gap-1.5">
                {ILLUSTRATIVE_AI_ROLES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={item.id === simRole.id}
                    onClick={() => setSimRoleId(item.id)}
                    className={`min-h-9 rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      item.id === simRole.id
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.role}
                  </button>
                ))}
              </div>

              <div className="space-y-3 pt-1 text-sm">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Illustrative focus: {simRole.wefDepthNote}
                </p>
                <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-3.5">
                  <span className="text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                    Routine Tasks Shifted
                  </span>
                  <p className="mt-1 text-[var(--text-secondary)]">{simRole.beforeTasks}</p>
                </div>
                <div className="rounded-[var(--radius-sm)] border border-[var(--data-growth)]/40 bg-[var(--data-growth-soft)] p-3.5">
                  <span className="text-[11px] font-bold tracking-wider text-[var(--data-growth)] uppercase">
                    Human Judgment &amp; Oversight Focus
                  </span>
                  <p className="mt-1 text-[var(--text-primary)]">{simRole.withAiTasks}</p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </SectionBand>
    </div>
  );
}
