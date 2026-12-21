import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Lightbulb,
  ShieldAlert,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState, ErrorFallback, SkeletonBlock } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { StoryReadingProgress } from '@/features/stories/StoryReadingProgress';
import { StoryScrollySection } from '@/features/stories/StoryScrollySection';
import { StoryVisualRenderer } from '@/features/stories/StoryVisualRenderer';
import {
  findStoryById,
  findStoryBySlug,
  getAdjacentStories,
} from '@/lib/stories/storyCatalog';
import { STORY_CONTENT_BY_ID } from '@/lib/stories/storyContent';
import { pickLevelText } from '@/lib/stories/storyTypes';
import { loadStoryDatasets, type LoadedStoryDataBundle } from '@/lib/stories/storyVisualData';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

export default function StoryDetailPage() {
  const { storySlug } = useParams<{ storySlug: string }>();
  const story = useMemo(() => findStoryBySlug(storySlug), [storySlug]);
  const content = story ? STORY_CONTENT_BY_ID[story.storyId] : undefined;
  const level = usePreferencesStore((s) => s.explanationLevel);

  const [bundle, setBundle] = useState<LoadedStoryDataBundle | null>(null);
  const [loadedStoryId, setLoadedStoryId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [trainingBucketOverride, setTrainingBucketOverride] = useState<string | null>(null);
  const [showMisconception, setShowMisconception] = useState(false);

  const customChartFilterLabel = useMemo(() => {
    if (!story || story.visualKind !== 'training_100_step' || !trainingBucketOverride) return null;
    const labels: Record<string, string> = {
      all: 'All 100 workers shown',
      no_training_needed: 'No training needed (36)',
      upskilled_in_post: 'Upskilled in role (31)',
      reskilled_redeployed: 'Reskilled & moved (19)',
      unlikely_to_receive: 'Unlikely to receive (14)',
    };
    return labels[trainingBucketOverride] ?? 'Custom group';
  }, [story, trainingBucketOverride]);

  const handleStepChange = useCallback((index: number, source: 'scroll' | 'user' = 'user') => {
    setActiveStep(index);
    if (source === 'user') {
      setTrainingBucketOverride(null);
    }
  }, []);

  useEffect(() => {
    document.title = story
      ? `${story.title} — FutureWork 2032`
      : 'Story Not Found — FutureWork 2032';
  }, [story]);

  useEffect(() => {
    if (!story) return;
    let cancelled = false;
    loadStoryDatasets(story.requiredDatasets)
      .then((loaded) => {
        if (cancelled) return;
        setBundle(loaded);
        setLoadedStoryId(story.storyId);
        setLoadError(null);
        setActiveStep(0);
        setTrainingBucketOverride(null);
        setShowMisconception(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Could not load validated story data.');
        setLoadedStoryId(story.storyId);
      });
    return () => {
      cancelled = true;
    };
  }, [story, retryToken]);

  if (!story || !content) {
    return (
      <SectionBand surface="canvas" className="py-16">
        <Container className="max-w-2xl">
          <EmptyState
            title="Story not found"
            description="We could not find an interactive story at that address. Browse all 14 visual essays to continue reading."
          />
          <div className="mt-6 text-center">
            <Link
              to="/stories"
              className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-4 text-sm font-semibold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)]"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Back to all stories
            </Link>
          </div>
        </Container>
      </SectionBand>
    );
  }

  const isLoading = loadedStoryId !== story.storyId || (!bundle && !loadError);
  const { prev, next } = getAdjacentStories(story.storyId);
  const relatedStories = story.relatedStoryIds
    .map((id) => findStoryById(id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  return (
    <div className="min-w-0">
      <StoryReadingProgress />

      {/* Header & Hook */}
      <SectionBand surface="canvas" className="border-b border-[var(--border-subtle)] py-8 sm:py-12">
        <Container className="space-y-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-medium text-[var(--accent-primary)]">
                  <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
                  {story.categories[0]}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                  {story.estimatedMinutes} min read
                </span>
                <span>{content.sourceContextLabel}</span>
              </div>

              <h1 className="font-editorial text-3xl font-bold leading-[1.08] tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
                {story.title}
              </h1>
              <p className="font-editorial text-lg italic leading-snug text-[var(--text-secondary)] sm:text-xl">
                {story.question}
              </p>
              <p className="editorial-drop-cap font-editorial-body editorial-measure text-[var(--text-primary)]">
                {pickLevelText(content.openingHook, level)}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <BookmarkButton
                id={`story-${story.storyId}`}
                route={`/stories/${story.slug}`}
                title={story.title}
                category="story"
                size="md"
              />
            </div>
          </div>

          <aside
            aria-label="Why this matters"
            className="editorial-pullquote border-t border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] py-4 pr-5 pl-5 sm:py-5"
          >
            <p className="font-sans text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--accent-primary)]">
              Why this matters
            </p>
            <p className="mt-1.5 editorial-measure text-base leading-relaxed text-[var(--text-primary)] not-italic">
              {pickLevelText(content.whyItMatters, level)}
            </p>
          </aside>
        </Container>
      </SectionBand>

      {/* Interactive Scrollytelling Section */}
      <SectionBand surface="canvas" className="py-10 sm:py-12">
        <Container className="space-y-6">
          {loadError ? (
            <ErrorFallback
              title="Unable to load validated story dataset"
              message={loadError}
              onRetry={() => {
                setLoadError(null);
                setLoadedStoryId(null);
                setRetryToken((n) => n + 1);
              }}
            />
          ) : isLoading || !bundle ? (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <SkeletonBlock heightClass="h-32" label="Loading story beat" />
                <SkeletonBlock heightClass="h-32" label="Loading story beat" />
                <SkeletonBlock heightClass="h-32" label="Loading story beat" />
              </div>
              <div className="lg:col-span-7">
                <SkeletonBlock heightClass="h-80" label="Loading interactive visualization" />
              </div>
            </div>
          ) : (
            <StoryScrollySection
              beats={content.beats}
              activeStep={activeStep}
              onChangeStep={handleStepChange}
              level={level}
              customChartFilterLabel={customChartFilterLabel}
              onResetChartFilter={() => setTrainingBucketOverride(null)}
              visual={
                <StoryVisualRenderer
                  key={`${story.storyId}-${story.visualKind}`}
                  kind={story.visualKind}
                  storyId={story.storyId}
                  activeStep={activeStep}
                  bundle={bundle}
                  trainingBucketOverride={trainingBucketOverride}
                  onTrainingBucketOverride={setTrainingBucketOverride}
                />
              }
            />
          )}
        </Container>
      </SectionBand>

      {/* Misconception Reveal + Illustrative Scenario */}
      <SectionBand surface="primary" className="border-y border-[var(--border-subtle)] py-10 sm:py-12">
        <Container className="grid gap-6 lg:grid-cols-2">
          <section
            aria-labelledby="story-misconception-heading"
            className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 sm:p-6"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)]">
              <Lightbulb aria-hidden="true" className="h-4 w-4" />
              <h2 id="story-misconception-heading">Test a misconception</h2>
            </div>
            <p className="mt-3 font-editorial text-xl font-semibold leading-snug text-[var(--text-primary)]">
              {content.misconception.claim}
            </p>
            <button
              type="button"
              aria-expanded={showMisconception}
              onClick={() => setShowMisconception((v) => !v)}
              className="mt-4 inline-flex min-h-9 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-3.5 text-xs font-semibold text-[var(--accent-primary)]"
            >
              {showMisconception ? (
                <>
                  <EyeOff aria-hidden="true" className="h-3.5 w-3.5" />
                  Hide evidence check
                </>
              ) : (
                <>
                  <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                  Check against the report
                </>
              )}
            </button>
            {showMisconception && (
              <div className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-3 text-sm" aria-live="polite">
                <p className="font-semibold text-[var(--text-primary)]">
                  {content.misconception.realityShort}
                </p>
                <p className="leading-relaxed text-[var(--text-secondary)]">
                  {pickLevelText(content.misconception.explanation, level)}
                </p>
              </div>
            )}
          </section>

          <section
            aria-labelledby="story-scenario-heading"
            className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="story-scenario-heading"
                className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]"
              >
                {content.scenario.label}
              </h2>
              <span className="rounded-[var(--radius-xs)] bg-[var(--bg-recessed)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                {content.scenario.sectorContext}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-primary)]">
              {pickLevelText(content.scenario.description, level)}
            </p>
            <p className="mt-3 text-xs text-[var(--text-muted)]">
              <AlertCircle aria-hidden="true" className="mr-1 inline h-3.5 w-3.5" />
              {content.scenario.limitationNote}
            </p>
          </section>
        </Container>
      </SectionBand>

      {/* Takeaways, Limitations & Prohibited Conclusions */}
      <SectionBand surface="canvas" className="border-b border-[var(--border-subtle)] py-10 sm:py-12">
        <Container className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <section
              aria-labelledby="story-takeaways-heading"
              className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
            >
              <h2
                id="story-takeaways-heading"
                className="flex items-center gap-2 font-editorial text-xl font-semibold text-[var(--text-primary)]"
              >
                <CheckCircle2 aria-hidden="true" className="h-5 w-5 text-[var(--data-growth)]" />
                What the report supports
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {content.supportedTakeaways.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--data-growth)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="story-must-not-conclude-heading"
              className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
            >
              <h2
                id="story-must-not-conclude-heading"
                className="flex items-center gap-2 font-editorial text-xl font-semibold text-[var(--text-primary)]"
              >
                <ShieldAlert aria-hidden="true" className="h-5 w-5 text-[var(--data-decline)]" />
                What we must not conclude
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {content.prohibitedConclusions.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--data-decline)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside
            aria-label="Scope and methodology limitations"
            className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)]/60 p-4 text-sm text-[var(--text-secondary)]"
          >
            <strong className="text-[var(--text-primary)]">Scope &amp; limitations:</strong>{' '}
            {pickLevelText(content.limitationsNote, level)}{' '}
            <span className="text-xs text-[var(--text-muted)]">
              (Ledger refs: {story.caveats.join(', ')})
            </span>
          </aside>
        </Container>
      </SectionBand>

      {/* Explore Further, Related Stories & Prev/Next */}
      <SectionBand surface="primary" className="py-10 sm:py-12">
        <Container className="space-y-8">
          <div className="space-y-3">
            <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
              Explore the data directly
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {content.relatedExplorers.map((exp) => (
                <Link
                  key={exp.to}
                  to={exp.to}
                  className="group flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 transition-colors hover:border-[var(--accent-primary)]"
                >
                  <div className="space-y-1">
                    <p className="font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                      {exp.label}
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {exp.description}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]">
                    Open explorer
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {relatedStories.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                Related stories
              </h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {relatedStories.map((rel) => (
                  <Link
                    key={rel.storyId}
                    to={`/stories/${rel.slug}`}
                    className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 transition-colors hover:border-[var(--accent-primary)]"
                  >
                    <span className="text-[11px] font-semibold text-[var(--accent-primary)]">
                      {rel.storyId} · {rel.estimatedMinutes} min
                    </span>
                    <p className="mt-1 font-editorial text-base font-semibold leading-snug text-[var(--text-primary)]">
                      {rel.title}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <nav
            aria-label="Adjacent stories"
            className="flex flex-col justify-between gap-3 border-t border-[var(--border-subtle)] pt-6 sm:flex-row"
          >
            {prev ? (
              <Link
                to={`/stories/${prev.slug}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Previous: {prev.title}</span>
              </Link>
            ) : (
              <Link
                to="/stories"
                className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>All stories</span>
              </Link>
            )}

            {next ? (
              <Link
                to={`/stories/${next.slug}`}
                className="inline-flex min-h-10 items-center justify-end gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <span>Next: {next.title}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
              </Link>
            ) : (
              <Link
                to="/stories"
                className="inline-flex min-h-10 items-center justify-end gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <span>Back to all stories</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
              </Link>
            )}
          </nav>
        </Container>
      </SectionBand>
    </div>
  );
}
