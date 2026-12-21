import { ArrowRight, BookOpen, GraduationCap, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DataTableColumn } from '@/components/charts/ChartDataTable';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { PercentageBarTrack } from '@/components/charts/HorizontalScaleTrack';
import { SourceCitation } from '@/components/data/SourceReference';
import { StatusBanner } from '@/components/feedback/FeedbackStates';
import type { Part1DatasetMap } from '@/lib/data/client';
import {
  buildTraining100WorkerModel,
  LEARNING_CONCEPTS_GUIDE,
  type Training100Bucket,
  type TrainingBucketId,
} from '@/lib/data/stage8cWorkforceAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

const PATTERN_LABEL: Record<TrainingBucketId, string> = {
  no_training_needed: '○',
  upskilled_in_post: '●',
  reskilled_redeployed: '◆',
  unlikely_to_receive: '▲',
};

export function WorkforceTraining100Section({
  training,
}: {
  training: Part1DatasetMap['training-and-roi'];
}) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const [selectedBucketId, setSelectedBucketId] = useState<'all' | TrainingBucketId>('all');
  const model = useMemo(() => buildTraining100WorkerModel(training), [training]);

  const cells = useMemo(() => {
    const out: { idx: number; bucket: Training100Bucket }[] = [];
    let idx = 0;
    for (const bucket of model.buckets) {
      for (let i = 0; i < bucket.count; i += 1) {
        out.push({ idx, bucket });
        idx += 1;
      }
    }
    return out;
  }, [model]);

  const activeBucket =
    selectedBucketId === 'all'
      ? null
      : model.buckets.find((b) => b.id === selectedBucketId) ?? null;

  const tableColumns: DataTableColumn<Training100Bucket>[] = [
    { key: 'label', header: 'Expected training category', render: (r) => r.label },
    { key: 'count', header: 'Per 100 covered workers', align: 'right', render: (r) => `${r.count}` },
    {
      key: 'shareOfNeed',
      header: 'Share of 64 needing training (derived)',
      align: 'right',
      render: (r) =>
        r.id === 'no_training_needed'
          ? 'Not applicable'
          : `${((r.count / model.needTrainingCount) * 100).toFixed(1)}%`,
    },
    { key: 'note', header: 'Plain-language meaning', render: (r) => r.standardNote },
  ];

  const histRows = training.historicalSkillDisruption;

  return (
    <div className="space-y-8">
      {/* Interactive 100-Worker Pictogram */}
      <div className="space-y-4">
        <div className="max-w-3xl space-y-2">
          <span className="editorial-kicker">
            <Users aria-hidden="true" className="h-3.5 w-3.5" />
            Section 1 · Figure 3.15 (p. 58) — 100-Worker Training Outlook
          </span>
          <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            Out of 100 covered workers, who is expected to receive training by 2032?
          </h2>
          <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
            {level === 'eli5'
              ? 'Imagine 100 people who work at large companies. Each square stands for 1 person. Pick a button below to highlight each group.'
              : level === 'detailed'
                ? 'Published Figure 3.15 (p. 58) covers large formal employers (≥500 employees globally; raw JSON population/denominator fields null—interpreted per WEF chart unit "workers per 100 covered workers"). Values represent employer expectations, not guaranteed training delivery.'
                : 'Each cell stands for 1 of 100 covered workers at surveyed large employers. These figures show what employers expect to happen through 2032—not guaranteed training outcomes.'}
          </p>
        </div>

        <ChartFrame
          id="FIG-3.15-100-WORKERS"
          question="Expected training outcomes per 100 covered workers (2027–2032)"
          takeaway={{
            eli5: '64 out of 100 workers are expected to need training. Employers expect to train 50 of them, leaving 14 without expected training.',
            simplified:
              'Employers expect 64 of 100 covered workers to need training (31 + 19 + 14), 50 to receive it (31 + 19), and 14 to remain unlikely to receive required training.',
            detailed:
              'Published: 36 no training, 31 upskilled in post, 19 reskilled & redeployed, 14 unlikely to be upskilled (sum = 100). Derived: 64 need training, 50 expected trained, conditional gap = 14/64 = 21.9% of workers needing training.',
          }}
          unitAndHorizon="workers per 100 covered workers · 2027–2032"
          precision="explicitly_published"
          provenanceRecords={model.buckets.map((b) => b.provenance)}
          accessibleSummary="100-worker grouped unit grid showing 36 workers expected not to require training, 31 upskilled in post, 19 reskilled and redeployed, and 14 unlikely to receive required training."
          tableRows={model.buckets}
          tableColumns={tableColumns}
          getRowKey={(r) => r.id}
          controls={
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Highlight training outcome group">
              <button
                type="button"
                aria-pressed={selectedBucketId === 'all'}
                onClick={() => setSelectedBucketId('all')}
                className={`min-h-8 rounded-[var(--radius-pill)] border px-2.5 py-1 text-xs font-medium ${
                  selectedBucketId === 'all'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-semibold text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                All (100)
              </button>
              {model.buckets.map((b) => {
                const active = selectedBucketId === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedBucketId(active ? 'all' : b.id)}
                    className={`inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-pill)] border px-2.5 py-1 text-xs font-medium ${
                      active
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-semibold text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="text-[11px] leading-none"
                      style={{ color: b.id === 'no_training_needed' ? 'var(--text-muted)' : b.colorVar }}
                    >
                      {PATTERN_LABEL[b.id]}
                    </span>
                    <span>
                      {b.shortLabel} ({b.count})
                    </span>
                  </button>
                );
              })}
            </div>
          }
        >
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
            {/* Grouped Non-Focusable 100-Cell Unit Grid (no 100 tab stops) */}
            <div className="lg:col-span-6">
              <div
                role="region"
                aria-label="10 by 10 grid representing 100 covered workers: 36 no training needed, 31 upskilled in role, 19 reskilled and redeployed, 14 unlikely to receive required training."
                className="mx-auto grid max-w-[390px] grid-cols-10 gap-1 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 sm:gap-1.5 sm:p-3 lg:mx-0"
              >
                {cells.map(({ idx, bucket }) => {
                  const dimmed = selectedBucketId !== 'all' && selectedBucketId !== bucket.id;
                  const bgStyle =
                    bucket.id === 'no_training_needed'
                      ? 'var(--bg-recessed)'
                      : bucket.colorVar;
                  return (
                    <button
                      key={idx}
                      type="button"
                      tabIndex={-1}
                      aria-hidden="true"
                      onClick={() =>
                        setSelectedBucketId(selectedBucketId === bucket.id ? 'all' : bucket.id)
                      }
                      title={`${bucket.shortLabel}: ${bucket.count} per 100 covered workers`}
                      style={{
                        backgroundColor: bgStyle,
                        opacity: dimmed ? 0.2 : 1,
                      }}
                      className={`flex aspect-square cursor-pointer items-center justify-center rounded-[3px] border text-[10px] font-bold transition-opacity duration-[var(--motion-fast)] ${
                        bucket.id === 'no_training_needed'
                          ? 'border-[var(--border-strong)] text-[var(--text-muted)]'
                          : 'border-transparent text-[var(--text-inverse)]'
                      }`}
                    >
                      <span>{PATTERN_LABEL[bucket.id]}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 max-w-[390px] text-[11px] text-[var(--text-muted)]">
                Tip: Use the 5 grouped buttons above (keyboard accessible) or tap any square to
                highlight a category. Shapes supplement colour: ○ none · ● upskilled · ◆ reskilled · ▲ gap.
              </p>
            </div>

            {/* Detail + Derived Arithmetic Panel */}
            <div className="space-y-3 lg:col-span-6">
              <div
                aria-live="polite"
                className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-2"
              >
                {activeBucket ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                        Selected group
                      </span>
                      <span className="font-tabular text-xl font-bold text-[var(--text-primary)]">
                        {activeBucket.count} / 100
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {activeBucket.label}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {level === 'eli5'
                        ? activeBucket.easyNote
                        : level === 'detailed'
                          ? activeBucket.detailedNote
                          : activeBucket.standardNote}
                    </p>
                    <SourceCitation records={[activeBucket.provenance]} label="Fig 3.15 · p. 58" />
                  </>
                ) : (
                  <>
                    <p className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                      All 100 covered workers (derived arithmetic)
                    </p>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
                        <span className="text-[var(--text-secondary)]">
                          Expected to <strong>need training</strong> (31 + 19 + 14)
                        </span>
                        <span className="font-tabular font-bold text-[var(--text-primary)]">
                          {model.needTrainingCount} / 100
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
                        <span className="text-[var(--text-secondary)]">
                          Expected to <strong>receive training</strong> (31 + 19)
                        </span>
                        <span className="font-tabular font-bold text-[var(--data-growth)]">
                          {model.expectedTrainedCount} / 100
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[var(--text-secondary)]">
                          Expected <strong>access gap</strong> (all covered workers)
                        </span>
                        <span className="font-tabular font-bold text-[var(--data-decline)]">
                          {model.unmetCount} / 100
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-recessed)] p-3 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                <strong>Do not confuse the two denominators:</strong>{' '}
                <span className="font-tabular font-semibold text-[var(--text-primary)]">
                  14%
                </span>{' '}
                is 14 of <strong>all 100 covered workers</strong> (published).{' '}
                <span className="font-tabular font-semibold text-[var(--text-primary)]">
                  ~{model.conditionalUnmetSharePct}%
                </span>{' '}
                is derived as <strong>14 ÷ 64</strong> — the share of workers{' '}
                <em>expected to require training</em> who are unlikely to receive it.
              </div>
            </div>
          </div>
        </ChartFrame>
      </div>

      {/* Historical Core Skill Disruption (Fig 3.1) */}
      <ChartFrame
        id="FIG-3.1-SKILL-DISRUPTION"
        question="Why does training keep coming up? Core skill disruption across WEF editions (2016–2027)"
        takeaway="In 2027, surveyed employers expect 40% of workers’ core skills to change by 2032 while 60% stay broadly the same."
        unitAndHorizon="% of worker core skills · 5-year outlook per edition"
        precision="explicitly_published"
        provenanceRecords={histRows}
        accessibleSummary="Bar chart comparing core skill disruption percentages across 6 Future of Jobs report editions from 2016 to 2027."
        tableRows={histRows}
        tableColumns={[
          { key: 'edition', header: 'Edition & horizon', render: (r) => `${(r.methodologicalNotes ?? '').split(';')[0]} (${r.timePeriod})` },
          { key: 'change', header: 'Skills changing (%)', align: 'right', render: (r) => `${r.value}%` },
          { key: 'same', header: 'Skills staying same', align: 'right', render: (r) => `${100 - Number(r.value ?? 0)}%` },
        ]}
        getRowKey={(r) => r.recordId}
      >
        <div className="space-y-3">
          {histRows.map((row) => {
            const editionLabel = (row.methodologicalNotes ?? '').split(';')[0] ?? row.timePeriod;
            const val = Number(row.value ?? 0);
            const isCurrent = row.recordId === 'TRAIN-HIST-2027';
            return (
              <div key={row.recordId} className="space-y-1">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className={isCurrent ? 'font-bold text-[var(--text-primary)]' : 'font-medium text-[var(--text-secondary)]'}>
                    {editionLabel} <span className="text-[var(--text-muted)]">({row.timePeriod})</span>
                  </span>
                  <span className="font-tabular font-semibold text-[var(--text-primary)]">
                    {val}% shifting · {100 - val}% stable
                  </span>
                </div>
                <PercentageBarTrack
                  value={val}
                  barColor={isCurrent ? 'var(--accent-primary)' : 'var(--text-muted)'}
                  size="sm"
                />
              </div>
            );
          })}
          <p className="pt-1 text-[11px] text-[var(--text-muted)]">
            Note: Report editions survey overlapping but non-identical samples of large employers.
            In Chapter 3’s adaptability analysis (Figure 3.2, pp. 36 &amp; 105; 1,250 organizations,
            R²=0.13), higher workforce adaptability is associated with lower expected disruption
            (~4 percentage points per SD; observational, not causal).
          </p>
        </div>
      </ChartFrame>
    </div>
  );
}

export function WorkforceConceptsSection() {
  const level = usePreferencesStore((s) => s.explanationLevel);

  return (
    <div className="space-y-5">
      <div className="max-w-3xl space-y-2">
        <span className="editorial-kicker">
          <GraduationCap aria-hidden="true" className="h-3.5 w-3.5" />
          Section 2 · Plain-Language Learning Guide
        </span>
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
          Upskilling, reskilling, and redeployment — what do these words actually mean?
        </h2>
        <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
          {level === 'eli5'
            ? 'You do not have to learn a brand-new job every few years. Here is a quick guide to the everyday words used throughout this report.'
            : 'Training words are often used interchangeably in headlines. Understanding the difference helps explain why most expected training happens inside existing jobs.'}
        </p>
      </div>

      <StatusBanner tone="info" title="Illustrative everyday examples — not guarantees of employment or pay">
        The examples below explain common workforce concepts across retail, manufacturing,
        healthcare, logistics, agriculture, and administration. They do not imply that completing
        any course guarantees a job offer, promotion, or wage increase.
      </StatusBanner>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {LEARNING_CONCEPTS_GUIDE.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <BookOpen aria-hidden="true" className="h-4 w-4 text-[var(--accent-primary)]" />
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{item.term}</h3>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {item.plainDefinition}
              </p>
              <div className="rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-2.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">{item.sectorContext}:</strong>{' '}
                {item.everydayExample}
              </div>
            </div>

            {item.linkedRoute.startsWith('#') ? (
              <a
                href={item.linkedRoute}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
              >
                {item.linkedLabel}
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            ) : (
              <Link
                to={item.linkedRoute}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
              >
                {item.linkedLabel}
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
