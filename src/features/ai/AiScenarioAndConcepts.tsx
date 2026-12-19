import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Eye,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Workflow,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DataTableColumn } from '@/components/charts/ChartDataTable';
import { ChartFrame } from '@/components/charts/ChartFrame';
import {
  PercentageAxisTicks,
  PercentageBarTrack,
} from '@/components/charts/HorizontalScaleTrack';
import { StatusBanner } from '@/components/feedback/FeedbackStates';
import { SearchInput } from '@/components/ui/Controls';
import type { Part1DatasetMap } from '@/lib/data/client';
import {
  AI_MISCONCEPTIONS,
  buildTable51Groups,
  ILLUSTRATIVE_AI_SCENARIOS,
  type ScenarioSectorCategory,
  type Table51GroupSummary,
} from '@/lib/data/stage8aAiAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

interface AiAutomationConceptsProps {
  aiData: Part1DatasetMap['ai-transformation'];
}

export function AiAutomationAndAugmentationSection({ aiData }: AiAutomationConceptsProps) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const [selectedModelCode, setSelectedModelCode] = useState<number>(2);

  const selectedModel =
    aiData.deploymentModelsTaxonomy.find((m) => m.code === selectedModelCode) ??
    aiData.deploymentModelsTaxonomy[1]!;

  const table51 = useMemo(() => buildTable51Groups(aiData), [aiData]);

  const modelPlainSummary: Record<number, { eli5: string; example: string }> = {
    1: {
      eli5: 'Teams work without AI tools or use only tiny manual digital shortcuts.',
      example: 'Face-to-face clinical counseling or hands-on craft work without AI assistance.',
    },
    2: {
      eli5: 'AI works like a fast pocket helper for one small chore while the worker runs the whole job.',
      example: 'A nurse dictates notes into an AI summarizer or a developer asks AI to draft one unit test.',
    },
    3: {
      eli5: 'Several connected steps run with AI drafts or routing, while a person checks the outputs.',
      example: 'Support bots gather order details and draft solutions before handing off to a human specialist.',
    },
    4: {
      eli5: 'Automated workflows execute routine processes start-to-finish while humans steer design, relationships, and exceptions.',
      example: 'Warehouse robotics or financial reconciliation rules run continuously under human supervision.',
    },
    5: {
      eli5: 'Systems run nearly independently; people step in mainly when rare problems or edge cases occur.',
      example: 'High-volume automated anomaly screening or standardized back-office sorting queues.',
    },
  };

  const taskCols: DataTableColumn<Table51GroupSummary>[] = [
    { key: 'grp', header: 'Human-AI Work Pillar', render: (r) => <strong className="text-[var(--text-primary)]">{r.group}</strong> },
    { key: 'share', header: '% Surveyed Employers Citing', align: 'right', render: (r) => <strong className="font-tabular">{r.groupSharePct}%</strong>, sortValue: (r) => r.groupSharePct },
    { key: 'tasks', header: 'Emerging Tasks (Table 5.1)', render: (r) => <span className="text-xs text-[var(--text-secondary)]">{r.tasks.map((t) => `${t.task} (${t.taskSharePct}%)`).join('; ')}</span> },
  ];

  return (
    <section id="ai-automation-vs-augmentation" className="scroll-mt-32 space-y-8 lg:scroll-mt-36">
      <div className="space-y-2">
        <span className="editorial-kicker">
          <Workflow aria-hidden="true" className="h-3.5 w-3.5" />
          Core Framework · Table 5.2 (p. 95) &amp; Table 5.1 (p. 93)
        </span>
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
          What is the difference between AI automation and augmentation?
        </h2>
        <p className="editorial-measure text-sm text-[var(--text-secondary)]">
          {level === 'eli5'
            ? 'Jobs are bundles of different tasks. Automating one repetitive step (like typing notes) does not erase the whole job—many companies plan to start by adding AI helpers alongside people.'
            : level === 'detailed'
              ? 'WEF Table 5.2 defines five operational deployment models ranging from human-led work (1) and task/workflow augmentation (2–3) to regular-oversight (4) and limited-intervention (5) automation. Table 5.1 categorizes non-additive emerging human roles from open-ended employer descriptions (47% machine-translated into English; 3-pass LLM coding).'
              : 'Automating a task is not the same as replacing an entire occupation. Key takeaway: employers expect AI to multiply human task oversight, coordination, and governance alongside workflow automation.'}
        </p>
      </div>

      {/* Interactive 5-Stage Spectrum (Table 5.2) */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
          <h3 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
            1. Five Deployment Levels: From Human-Led Support to Full Automation (Table 5.2)
          </h3>
          <span className="text-xs text-[var(--text-muted)]">Select a level to inspect definition</span>
        </div>

        <div
          role="tablist"
          aria-label="Table 5.2 workplace AI deployment models"
          className="grid grid-cols-1 gap-2 sm:grid-cols-5"
        >
          {aiData.deploymentModelsTaxonomy.map((model) => {
            const active = model.code === selectedModel.code;
            const kindTag =
              model.code === 1
                ? 'Human-Led'
                : model.code <= 3
                  ? 'Augmentation'
                  : 'Automation';
            return (
              <button
                key={model.code}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedModelCode(model.code)}
                className={`flex flex-col justify-between rounded-[var(--radius-sm)] border p-3 text-left transition-colors ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] font-bold uppercase">
                  <span className="text-[var(--accent-primary)]">Level {model.code}</span>
                  <span className="text-[var(--text-muted)]">{kindTag}</span>
                </div>
                <span className="mt-1.5 text-xs font-semibold leading-snug text-[var(--text-primary)]">
                  {model.model}
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          className="mt-4 grid grid-cols-1 gap-4 rounded-[var(--radius-sm)] border border-[var(--border-accent-soft)] bg-[var(--bg-canvas)] p-4 md:grid-cols-12"
        >
          <div className="space-y-2 md:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[var(--accent-primary)] px-2 py-0.5 text-[11px] font-bold text-[var(--text-inverse)]">
                Model {selectedModel.code}
              </span>
              <h4 className="text-base font-bold text-[var(--text-primary)]">
                {selectedModel.model}
              </h4>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-primary)]">
              {level === 'eli5'
                ? modelPlainSummary[selectedModel.code]?.eli5 ?? selectedModel.description
                : selectedModel.description}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Workplace illustration:</strong>{' '}
              {modelPlainSummary[selectedModel.code]?.example}
            </p>
          </div>
          <div className="flex flex-col justify-between gap-2 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs md:col-span-4">
            <span className="font-semibold text-[var(--text-primary)]">
              Key Concept Distinction
            </span>
            <p className="leading-relaxed text-[var(--text-secondary)]">
              {selectedModel.code <= 3
                ? 'Task transformation changes how workers execute steps inside their role without eliminating the job itself.'
                : 'Even at Level 4–5, organizations keep human checkpoints for workflow design, governance, and exception handling.'}
            </p>
            <span className="text-[11px] text-[var(--text-muted)]">
              WEF Table 5.2 · Source p. {selectedModel.sourcePage}
            </span>
          </div>
        </div>
      </div>

      {/* Table 5.1 Emerging Human Tasks with AI */}
      <ChartFrame
        question="2. What new human tasks emerge alongside AI adoption? (Table 5.1)"
        takeaway={{
          eli5: 'Employers describe four main jobs people still do with AI: turn AI data into decisions (Exploit 44%), steer AI tools (Run 30%), train and shape systems (Shape 28%), and double-check safety (Assure 28%).',
          simplified:
            'Independent bars show how often employers mention each emerging human-AI work role in open-ended responses. Because companies could name more than one role, bars overlap and do not add to 100%.',
          detailed:
            'Table 5.1 (p. 93) categorizes open-ended employer responses (47% machine-translated into English, clustered via three-pass LLM evaluation with 92%/94% agreement) across four core roles—Exploit, Run, Shape, and Assure—plus Unclassified.',
        }}
        unitAndHorizon="% of surveyed employers citing pillar (non-additive multiple-response · Table 5.1 · p. 93)"
        precision="explicitly_published"
        uncertainty="Open-ended text classification (92%/94% coder agreement)"
        provenanceRecords={[table51.provenanceRecord]}
        accessibleSummary="Table 5.1 emerging AI work roles: Exploit 44%, Run 30%, Shape 28%, Assure 28%, Unclassified 12% (independent overlapping categories)."
        tableRows={table51.groups}
        tableColumns={taskCols}
        getRowKey={(r) => r.group}
      >
        <div className="space-y-4">
          <div className="space-y-3">
            {table51.groups.map((grp) => (
              <div
                key={grp.group}
                className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center">
                  <div className="sm:col-span-4">
                    <span className="text-sm font-bold text-[var(--text-primary)]">{grp.group}</span>
                    <p className="text-xs text-[var(--text-secondary)]">{grp.headlineSummary}</p>
                  </div>
                  <div className="min-w-0 sm:col-span-6">
                    <PercentageBarTrack
                      value={grp.groupSharePct}
                      barColor={
                        grp.group === 'Unclassified' ? 'var(--text-muted)' : 'var(--accent-primary)'
                      }
                    />
                  </div>
                  <div className="font-tabular text-right text-sm font-bold text-[var(--text-primary)] sm:col-span-2">
                    {grp.groupSharePct}%
                  </div>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-2">
                  {grp.tasks.map((t) => (
                    <span
                      key={t.task}
                      className="inline-flex items-center gap-1 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                      title={t.description}
                    >
                      <strong className="text-[var(--text-primary)]">{t.task}</strong>
                      <span className="font-tabular">({t.taskSharePct}%)</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="border border-transparent px-3.5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <div className="hidden sm:block sm:col-span-4" />
              <div className="min-w-0 sm:col-span-6">
                <PercentageAxisTicks />
              </div>
              <div className="hidden sm:block sm:col-span-2" />
            </div>
          </div>
        </div>
      </ChartFrame>
    </section>
  );
}

const SCENARIO_CATEGORIES: ('All' | ScenarioSectorCategory)[] = [
  'All',
  'Care & Education',
  'Frontline & Trades',
  'Service & Operations',
  'Office & Tech',
];

export function AiInteractiveScenarioSection() {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const [categoryFilter, setCategoryFilter] = useState<'All' | ScenarioSectorCategory>('All');
  const [scenarioQuery, setScenarioQuery] = useState('');
  const [roleId, setRoleId] = useState<string>(ILLUSTRATIVE_AI_SCENARIOS[0]!.id);
  const [modeId, setModeId] = useState<
    'task-augmentation' | 'workflow-augmentation' | 'human-oversight'
  >('task-augmentation');

  const visibleScenarios = useMemo(() => {
    const q = scenarioQuery.trim().toLowerCase();
    return ILLUSTRATIVE_AI_SCENARIOS.filter((s) => {
      if (categoryFilter !== 'All' && s.sectorCategory !== categoryFilter) return false;
      if (!q) return true;
      return (
        s.roleTitle.toLowerCase().includes(q) ||
        s.sectorCategory.toLowerCase().includes(q) ||
        s.contextNote.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, scenarioQuery]);

  const scenarioRole =
    ILLUSTRATIVE_AI_SCENARIOS.find((r) => r.id === roleId) ??
    visibleScenarios[0] ??
    ILLUSTRATIVE_AI_SCENARIOS[0]!;
  const activeMode =
    scenarioRole.modes.find((m) => m.modeId === modeId) ?? scenarioRole.modes[0]!;

  const handleRoleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (visibleScenarios.length === 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = visibleScenarios[(idx + 1) % visibleScenarios.length]!;
      setRoleId(next.id);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = visibleScenarios[(idx - 1 + visibleScenarios.length) % visibleScenarios.length]!;
      setRoleId(prev.id);
    }
  };

  return (
    <section id="ai-task-scenario" className="scroll-mt-32 space-y-5 lg:scroll-mt-36">
      <div className="space-y-2">
        <span className="editorial-kicker">
          <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
          Interactive Learning Tool · Qualitative Role Walkthrough ({ILLUSTRATIVE_AI_SCENARIOS.length} Everyday Sectors)
        </span>
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
          How might AI change the tasks inside a job?
        </h2>
        <p className="editorial-measure text-sm text-[var(--text-secondary)]">
          {level === 'eli5'
            ? 'Pick any everyday job below—from nursing, farming, and construction trades to teaching, retail, and coding—and compare how AI assists parts of the work while people keep judgment and care.'
            : 'Explore qualitatively across frontline, care, service, trades, and office work how routine steps, human judgment, collaboration, and safety oversight can separate across Table 5.2 deployment modes.'}
        </p>
      </div>

      <StatusBanner
        tone="caution"
        title="Illustrative educational example — not an occupation-level forecast from the report."
      >
        This interactive tool teaches task-vs-job concepts qualitatively. It contains{' '}
        <strong>no job-loss probabilities, personal risk scores, predicted salaries, or invented task percentages</strong>.
      </StatusBanner>

      <div className="space-y-5 rounded-[var(--radius-md)] border border-[var(--border-accent-soft)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)] sm:p-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
              Step 1 · Filter &amp; pick an illustrative occupation ({visibleScenarios.length} of{' '}
              {ILLUSTRATIVE_AI_SCENARIOS.length})
            </p>
            <div className="w-full sm:w-64">
              <SearchInput
                label="Filter illustrative AI scenarios by job or sector"
                placeholder="Search farm, nurse, retail, driver..."
                value={scenarioQuery}
                onChange={(e) => setScenarioQuery(e.target.value)}
                onClear={() => setScenarioQuery('')}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter scenarios by sector category">
            {SCENARIO_CATEGORIES.map((cat) => {
              const active = categoryFilter === cat;
              const count =
                cat === 'All'
                  ? ILLUSTRATIVE_AI_SCENARIOS.length
                  : ILLUSTRATIVE_AI_SCENARIOS.filter((s) => s.sectorCategory === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCategoryFilter(cat);
                    const firstInCat =
                      cat === 'All'
                        ? ILLUSTRATIVE_AI_SCENARIOS[0]
                        : ILLUSTRATIVE_AI_SCENARIOS.find((s) => s.sectorCategory === cat);
                    if (firstInCat && cat !== 'All' && scenarioRole.sectorCategory !== cat) {
                      setRoleId(firstInCat.id);
                    }
                  }}
                  className={`min-h-8 rounded-[var(--radius-pill)] border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-semibold text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          {visibleScenarios.length === 0 ? (
            <p className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs text-[var(--text-secondary)]">
              No illustrative scenarios matched &ldquo;{scenarioQuery}&rdquo;. Try clearing your filter.
            </p>
          ) : (
            <div
              role="tablist"
              aria-label="Illustrative occupation scenarios"
              className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3"
            >
              {visibleScenarios.map((r, idx) => {
                const selected = r.id === scenarioRole.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setRoleId(r.id)}
                    onKeyDown={(e) => handleRoleKeyDown(e, idx)}
                    className={`flex min-h-11 flex-col items-start justify-between gap-0.5 rounded-[var(--radius-sm)] border px-3 py-2 text-left transition-colors ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)] shadow-[var(--shadow-subtle)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--state-hover)]'
                    }`}
                  >
                    <span className="text-xs font-semibold leading-snug">{r.roleTitle}</span>
                    <span
                      className={`text-[11px] ${
                        selected ? 'text-[var(--text-inverse)]/85' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {r.sectorCategory}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
            Step 2 · Compare workplace AI mode (WEF Table 5.2 qualitative tiers)
          </p>
          <div role="tablist" aria-label="Deployment workflow modes" className="flex flex-wrap gap-2">
            {scenarioRole.modes.map((m) => {
              const selected = m.modeId === activeMode.modeId;
              return (
                <button
                  key={m.modeId}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setModeId(m.modeId)}
                  className={`min-h-9 rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium transition-colors ${
                    selected
                      ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] font-semibold text-[var(--accent-secondary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {m.modeLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="text-[var(--text-primary)]">{scenarioRole.roleTitle}</strong>
              <span className="rounded-[var(--radius-pill)] bg-[var(--bg-recessed)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                {scenarioRole.sectorCategory}
              </span>
            </div>
            <p className="text-[var(--text-secondary)]">{scenarioRole.contextNote}</p>
          </div>
          <Link
            to={`/jobs/${scenarioRole.linkedOccupationId}`}
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-[var(--accent-primary)] no-underline hover:underline"
          >
            Explore this occupation
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <article className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent-primary)] uppercase">
              <Bot aria-hidden="true" className="h-4 w-4" />
              {activeMode.modeId === 'task-augmentation'
                ? 'Tasks AI Might Assist or Draft'
                : 'Routine Workflow Steps Technology May Automate'}
            </div>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[var(--text-secondary)]">
              {activeMode.aiAssistedTasks.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </article>

          <article className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--data-growth)] uppercase">
              <UserCheck aria-hidden="true" className="h-4 w-4" />
              Human Judgment, Physical &amp; Interpersonal Work
            </div>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[var(--text-secondary)]">
              {activeMode.humanJudgmentTasks.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </article>

          <article className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent-secondary)] uppercase">
              <Workflow aria-hidden="true" className="h-4 w-4" />
              Human–AI Collaborative Tasks
            </div>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[var(--text-secondary)]">
              {activeMode.collaborativeTasks.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </article>

          <article className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--data-estimated)] uppercase">
              <ShieldCheck aria-hidden="true" className="h-4 w-4" />
              Oversight &amp; Accountability Checkpoints
            </div>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[var(--text-secondary)]">
              {activeMode.oversightCheckpoints.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </article>
        </div>

        <div className="grid grid-cols-1 gap-2 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-3 text-xs text-[var(--text-secondary)] md:grid-cols-2">
          <p>
            <strong className="text-[var(--text-primary)]">Changing tasks vs. whole job:</strong>{' '}
            {scenarioRole.taskVsJobTakeaway}
          </p>
          <p>
            <strong className="text-[var(--text-primary)]">Contextual limits:</strong>{' '}
            {scenarioRole.contextualLimit}
          </p>
        </div>

        {level === 'detailed' && activeMode.detailedTechnicalNote && (
          <p className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-secondary)]">
            {activeMode.detailedTechnicalNote}
          </p>
        )}

        <p className="text-[11px] text-[var(--text-muted)]">
          Mode framing note: {activeMode.wefTable52Ref} (Illustrative qualitative example; not an official role forecast.)
        </p>
      </div>
    </section>
  );
}

export function AiMisconceptionsSection({
  conceptsData,
}: {
  conceptsData: Part1DatasetMap['educational-concepts'] | null;
}) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const conceptAi = conceptsData?.concepts.find((c) => c.id === 'CONCEPT-AI-JOBS');

  return (
    <section id="ai-misconceptions" className="scroll-mt-32 space-y-6 lg:scroll-mt-36">
      <div className="space-y-2">
        <span className="editorial-kicker">
          <Lightbulb aria-hidden="true" className="h-3.5 w-3.5" />
          Research Literacy · Separating Signal from Hype
        </span>
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
          Six common AI claims vs. what the data actually shows
        </h2>
        <p className="editorial-measure text-sm text-[var(--text-secondary)]">
          {conceptAi
            ? level === 'eli5'
              ? conceptAi.level1Eli5
              : level === 'detailed'
                ? conceptAi.level3Detailed
                : conceptAi.level2Simplified
            : 'Each card below separates what the report measures and supports from what it does not establish and how readers can interpret it responsibly.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {AI_MISCONCEPTIONS.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
          >
            <div className="space-y-2.5">
              <div className="flex items-start gap-2">
                <AlertTriangle
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--data-estimated)]"
                />
                <h3 className="font-editorial text-base font-semibold leading-snug text-[var(--text-primary)]">
                  {item.myth}
                </h3>
              </div>

              <div className="space-y-2 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs leading-relaxed">
                <p className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">What the source measures:</strong>{' '}
                  {item.whatSourceMeasures}
                </p>
                <div>
                  <span className="inline-flex items-center gap-1 font-bold text-[var(--data-growth)] uppercase">
                    <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                    What it supports ({item.reportBasis})
                  </span>
                  <p className="mt-1 text-[var(--text-primary)]">
                    {item.whatSourceSupports[level]}
                  </p>
                </div>
                <p className="border-t border-[var(--border-subtle)] pt-1.5 text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">What it does not establish:</strong>{' '}
                  {item.whatSourceDoesNotEstablish}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 border-t border-[var(--border-subtle)] pt-2.5 text-xs text-[var(--text-secondary)]">
              <Eye aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
              <span>
                <strong className="text-[var(--text-primary)]">Independent interpretation:</strong>{' '}
                {item.independentTakeaway}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
