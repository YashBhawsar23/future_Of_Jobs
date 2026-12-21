import { ArrowRight, BookOpen, Clock, Compass, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { StoryPreviewArtwork } from '@/features/stories/StoryPreviewArtwork';
import {
  filterStoryCatalog,
  findStoryById,
  GUIDED_READING_PATH,
  STORY_CATALOG,
  STORY_CATEGORIES,
} from '@/lib/stories/storyCatalog';
import type { StoryCategory } from '@/lib/stories/storyTypes';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

export default function StoriesPage() {
  useEffect(() => {
    document.title = 'Interactive Stories — FutureWork 2032';
  }, []);

  const level = usePreferencesStore((s) => s.explanationLevel);
  const [selectedCategory, setSelectedCategory] = useState<'All' | StoryCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const featured = findStoryById('ST-01') ?? STORY_CATALOG[0]!;
  const guidedEntries = useMemo(
    () =>
      GUIDED_READING_PATH.map((id) => findStoryById(id)).filter(
        (entry): entry is NonNullable<typeof entry> => Boolean(entry),
      ),
    [],
  );

  const filteredStories = useMemo(
    () => filterStoryCatalog(STORY_CATALOG, selectedCategory, searchQuery),
    [selectedCategory, searchQuery],
  );

  const resetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  const introText =
    level === 'eli5'
      ? 'Short, visual stories that turn a huge 345-page jobs report into plain questions and interactive charts.'
      : level === 'detailed'
        ? '14 source-traceable visual essays grounded in validated WEF Future of Jobs Report 2027 datasets (1.48B formal baseline, Part I & Part II indices, isolated partner research). Each story carries Easy, Standard, and Detailed prose, live interactive views, and explicit methodological caveats.'
        : 'Explore 14 guided visual essays that turn the 345-page Future of Jobs Report 2027 into clear questions, interactive charts, and honest takeaways—without assuming a technical or economics background.';

  return (
    <div className="min-w-0">
      <SectionBand surface="canvas" className="border-b border-[var(--border-subtle)] py-10 sm:py-14">
        <Container>
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--accent-primary)]">
              <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
              Interactive Stories · 14 Visual Essays
            </div>
            <h1 className="font-editorial text-4xl font-bold leading-[1.06] tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
              Big questions about the future of work, explained clearly
            </h1>
            <p className="font-editorial-body editorial-measure text-[var(--text-secondary)]">
              {introText}
            </p>
          </div>

          {/* Featured Story Spotlight (Magazine Lead) */}
          <article className="editorial-rule-double mt-8 grid gap-6 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <StoryPreviewArtwork motif={featured.previewMotif} heightClass="h-44 sm:h-52" />
            </div>
            <div className="space-y-3 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)]">
                  Start here · Featured story ({featured.storyId})
                </span>
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                    {featured.estimatedMinutes} min read
                  </span>
                  <BookmarkButton
                    id={`story-${featured.storyId}`}
                    route={`/stories/${featured.slug}`}
                    title={featured.title}
                    category="story"
                    compact
                  />
                </div>
              </div>
              <h2 className="font-editorial text-2xl font-semibold leading-snug text-[var(--text-primary)] sm:text-3xl">
                {featured.title}
              </h2>
              <p className="text-sm font-medium text-[var(--text-primary)]">{featured.question}</p>
              <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
                {featured.shortDescription}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={`/stories/${featured.slug}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-4 text-sm font-semibold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)]"
                >
                  Read featured story
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <span className="text-xs text-[var(--text-muted)]">
                  Interactive chart · Easy / Standard / Detailed
                </span>
              </div>
            </div>
          </article>
        </Container>
      </SectionBand>

      {/* Optional Guided Reading Path */}
      <SectionBand surface="primary" className="border-b border-[var(--border-subtle)] py-8 sm:py-10">
        <Container className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Compass aria-hidden="true" className="h-4 w-4 text-[var(--accent-primary)]" />
            <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
              Optional guided reading path
            </h2>
            <span className="text-xs text-[var(--text-muted)]">
              7 essays in suggested order (~29 min total)
            </span>
          </div>
          <ol className="grid gap-0 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)] sm:grid-cols-2 sm:divide-y-0 sm:gap-4 lg:grid-cols-4">
            {guidedEntries.map((entry, idx) => (
              <li key={entry.storyId}>
                <Link
                  to={`/stories/${entry.slug}`}
                  className="group flex h-full flex-col justify-between py-3.5 transition-colors hover:border-[var(--accent-primary)] sm:border-l sm:border-[var(--border-subtle)] sm:py-2 sm:pl-4"
                >
                  <div className="space-y-1">
                    <span className="font-tabular text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)]">
                      {String(idx + 1).padStart(2, '0')} · {entry.estimatedMinutes} min
                    </span>
                    <p className="font-editorial text-base font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                      {entry.title}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </SectionBand>

      {/* Filterable Catalog */}
      <SectionBand surface="canvas" className="py-10 sm:py-14">
        <Container className="space-y-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-1">
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                Browse all {STORY_CATALOG.length} stories
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Stories may appear in more than one topic category. Use search or filters to jump to a question.
              </p>
            </div>

            <div className="w-full max-w-sm">
              <label htmlFor="stories-search-input" className="sr-only">
                Search stories by title, question, or topic
              </label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                />
                <input
                  id="stories-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search questions (e.g. AI, nursing, wages)..."
                  className="min-h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-9 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear story search"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter stories by category"
            className="flex flex-wrap gap-2"
          >
            {(['All', ...STORY_CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-9 rounded-[var(--radius-sm)] border px-3 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span aria-live="polite">
              Showing {filteredStories.length} of {STORY_CATALOG.length} stories
            </span>
            {filteredStories.length > 0 && (selectedCategory !== 'All' || searchQuery.trim() !== '') && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-[var(--accent-primary)] underline-offset-4 hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>

          {filteredStories.length === 0 ? (
            <EmptyState
              title="No matching stories"
              description="Try a broader word like AI, training, farming, or countries—or reset all filters."
              actionLabel="Reset filters"
              onAction={resetFilters}
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredStories.map((story) => (
                <article
                  key={story.storyId}
                  className="flex h-full flex-col rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-strong)]"
                >
                  <StoryPreviewArtwork motif={story.previewMotif} />
                  <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <span className="font-medium text-[var(--accent-primary)]">
                      {story.storyId} · {story.estimatedMinutes} min read
                    </span>
                    <BookmarkButton
                      id={`story-${story.storyId}`}
                      route={`/stories/${story.slug}`}
                      title={story.title}
                      category="story"
                      compact
                    />
                  </div>
                  <h3 className="mt-2 font-editorial text-xl font-semibold leading-snug text-[var(--text-primary)]">
                    <Link
                      to={`/stories/${story.slug}`}
                      className="hover:text-[var(--accent-primary)] focus:outline-none focus:underline"
                    >
                      {story.title}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    {story.question}
                  </p>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {story.shortDescription}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {story.categories[0]}
                    </span>
                    <Link
                      to={`/stories/${story.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      Read story
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Container>
      </SectionBand>
    </div>
  );
}
