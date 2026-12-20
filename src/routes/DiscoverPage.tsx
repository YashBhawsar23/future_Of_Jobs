import storiesSpec from '@design/stories.json';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  FileSearch,
  GitBranch,
  Globe2,
  GraduationCap,
  Layers,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeadlineWaterfallSvg } from '@/components/charts/EditorialVisuals';
import { SourceCitation } from '@/components/data/SourceReference';
import { AdaptiveProse } from '@/components/education/ExplanationSystem';
import { EmptyState, SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { SearchInput, SegmentedControl } from '@/components/ui/Controls';
import { loadPart1Dataset, type Part1DatasetMap } from '@/lib/data/client';
import {
  DISCOVER_CATEGORIES,
  filterDiscoverCategories,
  GUIDED_TRACKS,
} from '@/lib/data/stage5Adapters';

const CATEGORY_ICON: Record<string, typeof Globe2> = {
  'cat-overview': TrendingUp,
  'cat-trends': Layers,
  'cat-jobs': Briefcase,
  'cat-skills': GraduationCap,
  'cat-economies': Globe2,
  'cat-industries': Building2,
  'cat-ai': Bot,
  'cat-transitions': GitBranch,
  'cat-workforce': GraduationCap,
  'cat-stories': BookOpen,
  'cat-navigator': Compass,
  'cat-sources': FileSearch,
};

const TRACK_ICON: Record<string, typeof GraduationCap> = {
  'track-overview': Sparkles,
  'track-student': GraduationCap,
  'track-switcher': Compass,
  'track-ai': Bot,
  'track-country': Globe2,
};

const QUICK_SEARCH_CHIPS = ['AI', 'Jobs', 'Skills', 'Countries', 'Climate', 'Reskilling'];

export function DiscoverPage() {
  const [conceptsData, setConceptsData] = useState<Part1DatasetMap['educational-concepts'] | null>(null);
  const [globalEmp, setGlobalEmp] = useState<Part1DatasetMap['global-employment'] | null>(null);
  const [query, setQuery] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'upcoming'>('all');
  const [activeTrackId, setActiveTrackId] = useState<string>(GUIDED_TRACKS[0]!.id);

  useEffect(() => {
    let active = true;
    Promise.all([
      loadPart1Dataset('educational-concepts'),
      loadPart1Dataset('global-employment'),
    ])
      .then(([ec, ge]) => {
        if (!active) return;
        setConceptsData(ec);
        setGlobalEmp(ge);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filteredCategories = filterDiscoverCategories(
    DISCOVER_CATEGORIES,
    query,
    availabilityFilter,
  );
  const activeTrack = GUIDED_TRACKS.find((t) => t.id === activeTrackId) ?? GUIDED_TRACKS[0]!;
  const featuredConcepts = conceptsData?.concepts.slice(0, 4) ?? [];
  const featuredStories = storiesSpec.stories.slice(0, 3);
  const waffle = globalEmp?.waffleSummary;

  const liveCategories = filteredCategories.filter((c) => c.status === 'available');
  const upcomingCategories = filteredCategories.filter((c) => c.status === 'upcoming');

  return (
    <>
      {/* 1. Prominent Question-Led Header + Discovery Search */}
      <SectionBand
        surface="primary"
        bordered={false}
        className="bg-[linear-gradient(180deg,var(--bg-hero-wash)_0%,var(--bg-surface)_100%)] pb-12"
      >
        <Container variant="explorer">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-7">
              <span className="editorial-kicker">
                <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
                Discover Hub · Question-Led Exploration
              </span>
              <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
                Not sure where to start? Pick a question about work in 2032.
              </h1>
              <AdaptiveProse
                levels={{
                  eli5: 'You do not need to know economics or tech words to explore this report. Type a topic or pick a question you care about below.',
                  simplified:
                    'Instead of reading 345 pages chapter by chapter, browse key questions below. Interactive modules marked Live Now are ready to explore today, while upcoming tools show clear previews.',
                  detailed:
                    'Routes topics strictly against validated Part I datasets while deferring dense Part II individual profiles and heatmaps to dedicated explorer modules.',
                }}
              />

              {/* Prominent Discovery Search + Quick Keyword Chips */}
              <div className="space-y-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 shadow-[var(--shadow-subtle)]">
                <SearchInput
                  label="Filter Discover topics by question or keyword"
                  placeholder="Try 'Healthcare', 'Countries', 'Skills', 'Reskilling', or 'Climate'..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onClear={() => setQuery('')}
                />
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="mr-1 font-medium text-[var(--text-muted)]">Popular topics:</span>
                  {QUICK_SEARCH_CHIPS.map((chip) => {
                    const active = query.toLowerCase() === chip.toLowerCase();
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setQuery(active ? '' : chip)}
                        className={`rounded-[var(--radius-pill)] border px-2.5 py-0.5 font-medium transition-colors ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Featured Live Research Spotlight Card */}
            <aside className="rounded-[var(--radius-md)] border border-[var(--border-accent-soft)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] bg-[var(--data-growth-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--data-growth)]">
                  <CheckCircle2 aria-hidden="true" className="h-3 w-3" />
                  Featured Live Explorer
                </span>
                <span className="text-xs text-[var(--text-muted)]">2027–2032 Horizon</span>
              </div>

              <h2 className="font-editorial mt-3 text-2xl font-semibold text-[var(--text-primary)]">
                Global Employment Overview
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                Test how <strong>+217M</strong> new roles and <strong>−128M</strong> displaced roles
                combine in an interactive math sandbox alongside global labour context.
              </p>

              {waffle && (
                <div className="mt-4 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                  <HeadlineWaterfallSvg
                    createdMillions={waffle.jobsCreatedMillions}
                    displacedMillions={waffle.jobsDisplacedMillions}
                    netMillions={waffle.netGrowthMillions}
                    mode="net"
                  />
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  to="/overview"
                  className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary)] px-4 text-sm font-semibold text-[var(--text-inverse)] no-underline shadow-[var(--shadow-subtle)] hover:bg-[var(--accent-primary-hover)]"
                >
                  Open Live Overview
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </aside>
          </div>
        </Container>
      </SectionBand>

      {/* 2. Guided Starting Points */}
      <SectionBand surface="recessed" id="guided-tracks">
        <Container variant="explorer">
          <div className="space-y-5">
            <div className="space-y-1">
              <span className="editorial-kicker">Start From Your Goal</span>
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                Guided starting points
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Directional reading paths based on what brings you here today (not personal assessments or career scores).
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Choose your starting intention"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
            >
              {GUIDED_TRACKS.map((track) => {
                const selected = track.id === activeTrack.id;
                const Icon = TRACK_ICON[track.id] ?? Compass;
                return (
                  <button
                    key={track.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTrackId(track.id)}
                    className={`flex flex-col items-start gap-2 rounded-[var(--radius-md)] border p-4 text-left transition-all ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)] shadow-[var(--shadow-card)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--state-hover)]'
                    }`}
                  >
                    <Icon
                      aria-hidden="true"
                      className={`h-5 w-5 ${
                        selected ? 'text-[var(--text-inverse)]' : 'text-[var(--accent-primary)]'
                      }`}
                    />
                    <span className="text-sm font-semibold leading-snug">{track.personaPrompt}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-subtle)] md:flex-row md:items-center">
              <p className="editorial-measure text-base text-[var(--text-primary)]">
                {activeTrack.explanation}
              </p>
              <div className="flex shrink-0 flex-wrap gap-2.5">
                {activeTrack.recommendedRoutes.map((r) => (
                  <Link
                    key={r.to}
                    to={r.to}
                    className={`inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-sm)] px-4 text-xs font-semibold no-underline ${
                      r.available
                        ? 'border border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)] shadow-[var(--shadow-subtle)] hover:bg-[var(--accent-primary-hover)]'
                        : 'border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--state-hover)]'
                    }`}
                  >
                    {r.label}
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </SectionBand>

      {/* 3. Varied Exploration Directory */}
      <SectionBand surface="canvas" id="categories">
        <Container variant="explorer">
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <span className="editorial-kicker">Explore By Question</span>
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                  Explore by topic &amp; question
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Compare what is interactive right now alongside upcoming report explorers.
                </p>
              </div>
              <SegmentedControl
                label="Filter modules by availability"
                value={availabilityFilter}
                options={[
                  { value: 'all', label: `All (${DISCOVER_CATEGORIES.length})` },
                  { value: 'available', label: 'Available Now' },
                  { value: 'upcoming', label: 'Upcoming Modules' },
                ]}
                onChange={setAvailabilityFilter}
                size="sm"
              />
            </div>

            {filteredCategories.length === 0 ? (
              <EmptyState
                title="No matching discovery topics"
                description={`Nothing in the topic directory matched "${query}". Try resetting filters or using Global Search (Ctrl/⌘ + K).`}
                actionLabel="Reset discovery filters"
                onAction={() => {
                  setQuery('');
                  setAvailabilityFilter('all');
                }}
              />
            ) : (
              <div className="space-y-8">
                {/* Live Now Highlight Banner Cards */}
                {liveCategories.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-xs font-bold tracking-wider text-[var(--data-growth)] uppercase">
                      Interactive Now ({liveCategories.length})
                    </p>
                    <div className="grid grid-cols-1 gap-4">
                      {liveCategories.map((cat) => {
                        const Icon = CATEGORY_ICON[cat.id] ?? TrendingUp;
                        return (
                          <article
                            key={cat.id}
                            className="editorial-card-lift flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--data-growth)]/40 bg-[var(--bg-surface)] p-6 md:flex-row md:items-center"
                          >
                            <div className="max-w-2xl space-y-2">
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] bg-[var(--data-growth-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--data-growth)]">
                                  <CheckCircle2 aria-hidden="true" className="h-3 w-3" />
                                  Available Now
                                </span>
                                <span className="text-xs font-semibold text-[var(--accent-primary)]">
                                  {cat.title}
                                </span>
                              </div>
                              <h3 className="font-editorial flex items-center gap-2 text-2xl font-semibold text-[var(--text-primary)]">
                                <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-[var(--data-growth)]" />
                                <span>{cat.question}</span>
                              </h3>
                              <p className="text-sm text-[var(--text-secondary)]">{cat.summary}</p>
                              <p className="text-xs text-[var(--text-muted)]">
                                <strong>Why it matters:</strong> {cat.whyItMatters}
                              </p>
                            </div>
                            <Link
                              to={cat.route}
                              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary)] px-5 text-sm font-semibold text-[var(--text-inverse)] no-underline shadow-[var(--shadow-subtle)] hover:bg-[var(--accent-primary-hover)]"
                            >
                              Explore live module
                              <ArrowRight aria-hidden="true" className="h-4 w-4" />
                            </Link>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Upcoming Topic Grid */}
                {upcomingCategories.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                      Upcoming Explorers &amp; Report Hubs ({upcomingCategories.length})
                    </p>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {upcomingCategories.map((cat) => {
                        const Icon = CATEGORY_ICON[cat.id] ?? Compass;
                        return (
                          <article
                            key={cat.id}
                            className="editorial-card-lift flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                          >
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--bg-recessed)] text-[var(--accent-primary)]">
                                  <Icon aria-hidden="true" className="h-4 w-4" />
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] bg-[var(--bg-recessed)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                                  <Clock aria-hidden="true" className="h-3 w-3" />
                                  Coming soon
                                </span>
                              </div>

                              <h3 className="font-editorial text-xl font-semibold leading-snug text-[var(--text-primary)]">
                                {cat.question}
                              </h3>
                              <p className="text-xs font-semibold text-[var(--accent-primary)]">
                                {cat.title}
                              </p>
                              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                                {cat.summary}
                              </p>
                              <p className="text-xs text-[var(--text-muted)]">
                                <strong>Why it matters:</strong> {cat.whyItMatters}
                              </p>
                            </div>

                            <Link
                              to={cat.route}
                              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                            >
                              Preview topic scope
                              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                            </Link>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </Container>
      </SectionBand>

      {/* 4. Featured Findings + Editorial Story Previews */}
      <SectionBand surface="primary" id="featured-findings">
        <Container variant="explorer">
          <div className="space-y-10">
            <div className="space-y-5">
              <div className="space-y-1">
                <span className="editorial-kicker">Verified Core Insights</span>
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                  Four foundational takeaways in plain language
                </h2>
              </div>

              {featuredConcepts.length === 0 ? (
                <SkeletonBlock heightClass="h-48" label="Loading verified findings" />
              ) : (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  {featuredConcepts.map((c) => (
                    <article
                      key={c.id}
                      className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 shadow-[var(--shadow-subtle)]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <h3 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                          {c.title}
                        </h3>
                        {globalEmp && (
                          <SourceCitation
                            records={globalEmp.headlineProjections.slice(0, 1)}
                            label={`WEF 2027 · pp. ${c.sourcePages.join(', ')}`}
                          />
                        )}
                      </div>
                      <div className="mt-3">
                        <AdaptiveProse
                          allowLocalOverride
                          levels={{
                            eli5: c.level1Eli5,
                            simplified: c.level2Simplified,
                            detailed: c.level3Detailed,
                          }}
                          methodologicalWarning={c.methodologicalWarning}
                        />
                      </div>
                      <p className="mt-3 border-t border-[var(--border-subtle)] pt-2.5 text-xs text-[var(--text-secondary)]">
                        <strong>Everyday example:</strong> {c.everydayExample}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Editorial Story Previews inside Discover Hub */}
            <div className="space-y-4 border-t border-[var(--border-subtle)] pt-8">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-1">
                  <span className="editorial-kicker">Interactive Visual Essays</span>
                  <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                    Guided visual essays (Live Now)
                  </h2>
                </div>
                <Link
                  to="/stories"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                >
                  Browse all 14 interactive stories
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {featuredStories.map((st) => (
                  <article
                    key={st.storyId}
                    className="editorial-card-lift flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5"
                  >
                    <div className="space-y-2">
                      <span className="text-xs font-medium text-[var(--text-muted)]">
                        {st.theme} · {st.readingTimeMin} min read
                      </span>
                      <h3 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
                        {st.title}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Highlights: {st.keyStats.join(' · ')}
                      </p>
                    </div>
                    <Link
                      to={`/stories/${st.slug}`}
                      className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                    >
                      Read story
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </Link>
                  </article>
                ))}
              </div>
            </div>

            <StatusBanner tone="info" title="Module Coverage Scope">
              Discover Hub filters the 11 report domains and verified educational concepts immediately
              without preloading all 158 occupations, 34 skills, or 109 economy and sector profiles.
            </StatusBanner>
          </div>
        </Container>
      </SectionBand>
    </>
  );
}
