import { ArrowDown, BookOpen, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { EmptyState, ErrorFallback, SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { InteractiveStatExamples } from '@/components/stage11/InteractiveStatExamples';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { loadPart1Dataset, type Part1DatasetMap } from '@/lib/data/client';
import {
  EDITORIAL_GLOSSARY_TERMS,
  GLOSSARY_TOPIC_EASY_LABELS,
  GLOSSARY_TOPICS,
  mapCanonicalCategoryToTopic,
  type GlossaryTopic,
  type UnifiedGlossaryEntry,
} from '@/lib/stage11/glossaryEditorial';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

export default function GlossaryPage() {
  const { hash } = useLocation();
  const level = usePreferencesStore((s) => s.explanationLevel);

  const [glossaryData, setGlossaryData] = useState<Part1DatasetMap['glossary'] | null>(null);
  const [conceptsData, setConceptsData] = useState<Part1DatasetMap['educational-concepts'] | null>(
    null,
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const [query, setQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState<GlossaryTopic>('All');
  const [letterFilter, setLetterFilter] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string | null>(
    hash ? hash.replace('#', '') : null,
  );

  useEffect(() => {
    document.title = 'Glossary — FutureWork 2032';
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadPart1Dataset('glossary'), loadPart1Dataset('educational-concepts')])
      .then(([gl, ec]) => {
        if (cancelled) return;
        setGlossaryData(gl);
        setConceptsData(ec);
        setLoadError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load glossary terms.');
      });
    return () => {
      cancelled = true;
    };
  }, [retryToken]);

  const allEntries: UnifiedGlossaryEntry[] = useMemo(() => {
    if (!glossaryData) return EDITORIAL_GLOSSARY_TERMS;
    const canonical: UnifiedGlossaryEntry[] = glossaryData.terms.map((t) => ({
      id: t.id,
      term: t.term,
      origin: 'canonical',
      topic: mapCanonicalCategoryToTopic(t.category),
      originalCategory: t.category,
      easy: t.level1Eli5,
      standard: t.level2Simplified,
      detailed: t.level3Detailed,
      sourcePages: t.sourcePages,
      relatedIds: t.relatedTermIds,
    }));
    return [...canonical, ...EDITORIAL_GLOSSARY_TERMS].sort((a, b) =>
      a.term.localeCompare(b.term),
    );
  }, [glossaryData]);

  const targetHashId = hash && hash !== '#stat-examples' ? hash.slice(1) : null;
  const invalidHashTerm = Boolean(
    glossaryData && targetHashId && !allEntries.some((e) => e.id === targetHashId),
  );

  useEffect(() => {
    if (!targetHashId || !glossaryData) return;
    const el = document.getElementById(targetHashId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [targetHashId, glossaryData]);

  const letters = useMemo(() => {
    const s = new Set(allEntries.map((e) => e.term.charAt(0).toUpperCase()));
    return ['All', ...Array.from(s).sort()];
  }, [allEntries]);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEntries.filter((e) => {
      if (topicFilter !== 'All' && e.topic !== topicFilter) return false;
      if (letterFilter !== 'All' && e.term.charAt(0).toUpperCase() !== letterFilter) return false;
      if (!q) return true;
      return (
        e.term.toLowerCase().includes(q) ||
        (e.easyTerm?.toLowerCase().includes(q) ?? false) ||
        (e.abbreviation?.toLowerCase().includes(q) ?? false) ||
        (e.aliases?.some((a) => a.toLowerCase().includes(q)) ?? false) ||
        e.easy.toLowerCase().includes(q) ||
        e.standard.toLowerCase().includes(q) ||
        e.detailed.toLowerCase().includes(q)
      );
    });
  }, [allEntries, query, topicFilter, letterFilter]);

  const isLoading = !glossaryData && !loadError;

  return (
    <div className="min-w-0">
      {/* Hero */}
      <SectionBand surface="canvas" className="border-b border-[var(--border-subtle)] py-10 sm:py-14">
        <Container className="space-y-4">
          <span className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--accent-primary)]">
            <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
            {level === 'eli5'
              ? 'Glossary & Understanding Statistics'
              : 'Glossary & Statistical Literacy'}
          </span>
          <h1 className="font-editorial text-4xl font-bold leading-[1.06] tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
            Plain-language guide to report terms
          </h1>
          <p className="editorial-measure text-base leading-relaxed text-[var(--text-secondary)]">
            {level === 'eli5'
              ? `Look up ${glossaryData?.terms.length ?? 48} terms from the original report plus ${EDITORIAL_GLOSSARY_TERMS.length} additional explanations in everyday words—with interactive examples for percentages, missing data, and estimates.`
              : level === 'detailed'
                ? `Search ${glossaryData?.terms.length ?? 48} canonical report glossary terms plus ${EDITORIAL_GLOSSARY_TERMS.length} clearly labelled editorial guides to statistical literacy and provenance.`
                : `Search ${glossaryData?.terms.length ?? 48} terms from the original report plus ${EDITORIAL_GLOSSARY_TERMS.length} clearly labelled additional explanations for reading statistics responsibly.`}
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href="#stat-examples"
              onClick={(e) => {
                e.preventDefault();
                const target = document.getElementById('stat-examples');
                if (!target) return;
                const prefersReduced = window.matchMedia?.(
                  '(prefers-reduced-motion: reduce)',
                ).matches;
                target.scrollIntoView({
                  behavior: prefersReduced ? 'auto' : 'smooth',
                  block: 'start',
                });
                target.focus({ preventScroll: true });
              }}
              className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline sm:text-sm"
            >
              Learn how to read statistics
              <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
            <span className="text-xs text-[var(--text-muted)]">
              6 interactive examples below
            </span>
          </div>
        </Container>
      </SectionBand>

      {loadError ? (
        <SectionBand surface="primary" className="py-10">
          <Container>
            <ErrorFallback
              title="Unable to load glossary"
              message={loadError}
              onRetry={() => {
                setLoadError(null);
                setRetryToken((n) => n + 1);
              }}
            />
          </Container>
        </SectionBand>
      ) : isLoading ? (
        <SectionBand surface="primary" className="py-10">
          <Container>
            <SkeletonBlock heightClass="h-64" label="Loading glossary definitions" />
          </Container>
        </SectionBand>
      ) : (
        <>
          <SectionBand surface="primary" className="border-b border-[var(--border-subtle)] py-10">
            <Container className="space-y-5">
              {invalidHashTerm && (
                <StatusBanner tone="caution" title="Glossary term not found">
                  “{targetHashId}” is not in the glossary catalog. Search below to browse available
                  terms.
                </StatusBanner>
              )}

              {/* Search & Topics */}
              <div className="space-y-3">
                <div className="relative max-w-xl">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  />
                  <label htmlFor="glossary-search" className="sr-only">
                    Search glossary terms
                  </label>
                  <input
                    id="glossary-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search report terms..."
                    className="min-h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] pl-9 pr-8 text-sm text-[var(--text-primary)] [&::-webkit-search-cancel-button]:hidden"
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Clear glossary search"
                      onClick={() => setQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                    >
                      <X aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Glossary topics">
                  {GLOSSARY_TOPICS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      aria-pressed={topicFilter === topic}
                      onClick={() => setTopicFilter(topic)}
                      className={`min-h-9 rounded-[var(--radius-sm)] border px-3 text-xs font-medium ${
                        topicFilter === topic
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {level === 'eli5' ? GLOSSARY_TOPIC_EASY_LABELS[topic] : topic}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by first letter">
                  {letters.map((ltr) => (
                    <button
                      key={ltr}
                      type="button"
                      aria-pressed={letterFilter === ltr}
                      onClick={() => setLetterFilter(ltr)}
                      className={`min-h-8 min-w-8 rounded border px-2 text-xs font-medium ${
                        letterFilter === ltr
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]'
                      }`}
                    >
                      {ltr}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-xs text-[var(--text-muted)]">
                Showing <strong className="text-[var(--text-primary)]">{filteredEntries.length}</strong>{' '}
                of {allEntries.length} terms (
                {level === 'detailed'
                  ? '48 canonical report glossary terms + 8 editorial guides'
                  : '48 terms from the original report + 8 additional explanations'}
                )
              </p>

              {filteredEntries.length === 0 ? (
                <EmptyState
                  title="No matching glossary terms"
                  description="Try a simpler word or clear your topic and letter filters."
                  actionLabel="Clear filters"
                  onAction={() => {
                    setQuery('');
                    setTopicFilter('All');
                    setLetterFilter('All');
                  }}
                />
              ) : (
                <div className="grid min-w-0 gap-3 md:grid-cols-2">
                  {filteredEntries.map((entry) => {
                    const activeDef =
                      level === 'eli5'
                        ? entry.easy
                        : level === 'detailed'
                          ? entry.detailed
                          : entry.standard;
                    const isExpanded = expandedId === entry.id || targetHashId === entry.id;
                    return (
                      <article
                        key={entry.id}
                        id={entry.id}
                        className={`scroll-mt-24 space-y-2 rounded-[var(--radius-md)] border p-4 ${
                          targetHashId === entry.id
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/25'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h2 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
                              {level === 'eli5' && entry.easyTerm ? entry.easyTerm : entry.term}
                              {entry.abbreviation && (
                                <span className="ml-1.5 font-mono text-xs text-[var(--text-muted)]">
                                  ({entry.abbreviation})
                                </span>
                              )}
                            </h2>
                            <p className="text-[11px] text-[var(--text-muted)]">
                              {level === 'eli5' ? GLOSSARY_TOPIC_EASY_LABELS[entry.topic] : entry.topic} ·{' '}
                              {entry.origin === 'editorial'
                                ? level === 'detailed'
                                  ? 'Editorial guide (not WEF wording)'
                                  : 'Additional explanation (not report wording)'
                                : level === 'detailed'
                                  ? 'Canonical report glossary term'
                                  : 'Term from the original report'}
                            </p>
                          </div>
                          <BookmarkButton
                            id={`gloss-${entry.id}`}
                            route={`/glossary#${entry.id}`}
                            title={entry.term}
                            category="report"
                          />
                        </div>

                        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                          {activeDef}
                        </p>

                        {(entry.example || entry.commonMisunderstanding || entry.relatedIds.length > 0 || entry.sourcePages.length > 0 || entry.relatedHref) && (
                          <div className="space-y-1.5 pt-1 text-xs">
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                              className="font-medium text-[var(--accent-primary)] hover:underline"
                            >
                              {isExpanded ? 'Hide details' : 'Show context & related terms'}
                            </button>
                            {isExpanded && (
                              <div className="space-y-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-[var(--text-secondary)]">
                                {entry.example && (
                                  <p>
                                    <strong className="text-[var(--text-primary)]">Example:</strong>{' '}
                                    {entry.example}
                                  </p>
                                )}
                                {entry.commonMisunderstanding && (
                                  <p>
                                    <strong className="text-[var(--text-primary)]">Common misunderstanding:</strong>{' '}
                                    {entry.commonMisunderstanding}
                                  </p>
                                )}
                                {entry.sourcePages.length > 0 && (
                                  <p className="text-[var(--text-muted)]">
                                    Report pages: {entry.sourcePages.join(', ')}
                                  </p>
                                )}
                                {entry.relatedIds.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                                    <span className="text-[var(--text-muted)]">Related:</span>
                                    {entry.relatedIds.map((rid) => {
                                      const target = allEntries.find((e) => e.id === rid);
                                      if (!target) return null;
                                      return (
                                        <a
                                          key={rid}
                                          href={`#${rid}`}
                                          onClick={() => setExpandedId(rid)}
                                          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--accent-primary)] hover:underline"
                                        >
                                          {target.term}
                                        </a>
                                      );
                                    })}
                                  </div>
                                )}
                                {entry.relatedHref && (
                                  <Link
                                    to={entry.relatedHref}
                                    className="inline-block pt-1 font-semibold text-[var(--accent-primary)] hover:underline"
                                  >
                                    {entry.relatedLabel ?? 'Explore related feature'} →
                                  </Link>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </Container>
          </SectionBand>

          {/* Interactive Statistical Literacy Examples */}
          <SectionBand surface="canvas" className="border-b border-[var(--border-subtle)] py-10">
            <Container>
              <InteractiveStatExamples />
            </Container>
          </SectionBand>

          {/* 8 Core Educational Concepts */}
          {conceptsData && conceptsData.concepts.length > 0 && (
            <SectionBand surface="primary" id="educational-concepts" className="py-10">
              <Container className="space-y-4">
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                  Core report concepts ({conceptsData.concepts.length})
                </h2>
                <div className="grid gap-3 md:grid-cols-2">
                  {conceptsData.concepts.map((c) => (
                    <div
                      key={c.id}
                      className="space-y-1.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs"
                    >
                      <h3 className="font-editorial text-base font-semibold text-[var(--text-primary)]">
                        {c.title}
                      </h3>
                      <p className="font-medium text-[var(--accent-primary)]">{c.coreQuestion}</p>
                      <p className="leading-relaxed text-[var(--text-secondary)]">
                        {level === 'eli5'
                          ? c.level1Eli5
                          : level === 'detailed'
                            ? c.level3Detailed
                            : c.level2Simplified}
                      </p>
                    </div>
                  ))}
                </div>
              </Container>
            </SectionBand>
          )}
        </>
      )}
    </div>
  );
}
