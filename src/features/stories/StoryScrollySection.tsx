import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { pickLevelText, type StoryBeat } from '@/lib/stories/storyTypes';
import type { ExplanationLevel } from '@/types';

interface StoryScrollySectionProps {
  beats: StoryBeat[];
  activeStep: number;
  onChangeStep: (index: number, source?: 'scroll' | 'user') => void;
  level: ExplanationLevel;
  visual: ReactNode;
  customChartFilterLabel?: string | null;
  onResetChartFilter?: () => void;
}

/**
 * Accessible scrollytelling container:
 * - Desktop (`lg+`): sticky data visual beside readable narrative beats synced via IntersectionObserver.
 * - Mobile / reduced-motion / keyboard: explicit inline visual + deterministic Step/Prev/Next controls.
 * - Clearly distinguishes independent chart exploration from narrative-step highlighting.
 * - Never traps scroll, hijacks wheels, or hides text behind scroll animations.
 */
export function StoryScrollySection({
  beats,
  activeStep,
  onChangeStep,
  level,
  visual,
  customChartFilterLabel = null,
  onResetChartFilter,
}: StoryScrollySectionProps) {
  const beatRefs = useRef<(HTMLElement | null)[]>([]);
  const isProgrammaticScrollRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);
  const total = beats.length;
  const activeBeat = beats[Math.min(Math.max(0, activeStep), total - 1)] ?? beats[0]!;

  const suppressObserverBriefly = (ms: number) => {
    isProgrammaticScrollRef.current = true;
    if (suppressTimerRef.current !== null) {
      window.clearTimeout(suppressTimerRef.current);
    }
    suppressTimerRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
      suppressTimerRef.current = null;
    }, ms);
  };

  useEffect(() => {
    return () => {
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reducedMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isProgrammaticScrollRef.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length === 0) return;
        const idxAttr = visible[0]!.target.getAttribute('data-beat-index');
        if (idxAttr === null) return;
        const idx = Number(idxAttr);
        if (Number.isInteger(idx) && idx >= 0 && idx < total) {
          onChangeStep(idx, 'scroll');
        }
      },
      {
        rootMargin: '-22% 0px -48% 0px',
        threshold: [0.25, 0.5, 0.75],
      },
    );

    for (const el of beatRefs.current) {
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [onChangeStep, total]);

  const jumpToBeat = (index: number) => {
    const clamped = Math.min(Math.max(0, index), total - 1);
    suppressObserverBriefly(700);
    onChangeStep(clamped, 'user');
    const el = beatRefs.current[clamped];
    if (el && typeof el.scrollIntoView === 'function') {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    }
  };

  return (
    <div className="space-y-5">
      {/* Deterministic manual step controls — visible on all viewports & screen readers */}
      <div
        role="region"
        aria-label="Story chapter steps"
        className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {beats.map((beat, idx) => {
            const active = idx === activeStep;
            return (
              <button
                key={beat.id}
                type="button"
                aria-pressed={active}
                onClick={() => jumpToBeat(idx)}
                className={`inline-flex min-h-8 items-center rounded-[var(--radius-sm)] border px-2.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {idx + 1}. {beat.kicker}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={activeStep <= 0}
            onClick={() => jumpToBeat(activeStep - 1)}
            className="inline-flex min-h-8 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Prev<span className="sr-only">ious story step</span></span>
          </button>
          <span className="text-xs font-tabular text-[var(--text-muted)]" aria-live="polite">
            Step {activeStep + 1} of {total}
          </span>
          <button
            type="button"
            disabled={activeStep >= total - 1}
            onClick={() => jumpToBeat(activeStep + 1)}
            className="inline-flex min-h-8 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>Next <span className="sr-only">story step</span></span>
            <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Responsive layout: Mobile inline visual above beats; Desktop sticky visual beside beats */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 lg:col-span-5">
          {beats.map((beat, idx) => {
            const active = idx === activeStep;
            return (
              <article
                key={beat.id}
                ref={(node) => {
                  beatRefs.current[idx] = node;
                }}
                data-beat-index={idx}
                data-active={active ? 'true' : 'false'}
                className={`border-l-2 p-5 transition-colors ${
                  active
                    ? 'border-l-[var(--accent-primary)] bg-[var(--bg-surface)] border-t border-r border-b border-[var(--border-subtle)]'
                    : 'border-l-transparent border-b border-b-[var(--border-subtle)] bg-transparent'
                }`}
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)]">
                  Step {idx + 1} · {beat.kicker}
                </p>
                <h2 className="mt-1.5 font-editorial text-xl font-semibold leading-snug text-[var(--text-primary)]">
                  {beat.heading}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {pickLevelText(beat.body, level)}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    suppressObserverBriefly(500);
                    onChangeStep(idx, 'user');
                  }}
                  aria-pressed={active && !customChartFilterLabel}
                  className="mt-3 text-xs font-medium text-[var(--accent-primary)] underline-offset-4 hover:underline"
                >
                  {active && !customChartFilterLabel
                    ? 'Highlighted on chart'
                    : active && customChartFilterLabel
                      ? 'Sync chart to this step'
                      : 'Highlight on chart'}
                </button>
              </article>
            );
          })}
        </div>

        <div className="space-y-3 lg:sticky lg:top-20 lg:col-span-7">
          <div
            role="status"
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--accent-primary-soft)]/50 px-3.5 py-2 text-xs text-[var(--text-primary)]"
          >
            <span>
              {customChartFilterLabel ? (
                <>
                  <span className="font-semibold">Exploring chart independently:</span>{' '}
                  {customChartFilterLabel} (reading Step {activeStep + 1})
                </>
              ) : (
                <>
                  <span className="font-semibold">Step {activeStep + 1} focus:</span>{' '}
                  {activeBeat.highlightNote}
                </>
              )}
            </span>
            {customChartFilterLabel && onResetChartFilter && (
              <button
                type="button"
                onClick={onResetChartFilter}
                className="shrink-0 font-semibold text-[var(--accent-primary)] underline-offset-4 hover:underline"
              >
                Reset to Step {activeStep + 1}
              </button>
            )}
          </div>
          {visual}
        </div>
      </div>
    </div>
  );
}
