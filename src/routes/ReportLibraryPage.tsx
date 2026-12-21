import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState, ErrorFallback, SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { loadPart1Dataset, type Part1DatasetMap } from '@/lib/data/client';
import {
  isExactIdentifierQuery,
  matchesResearchIdentifier,
} from '@/lib/search/researchIdentifiers';
import {
  buildReportLibraryCatalog,
  COVERAGE_STATUS_META,
  formatPageSpan,
  type EnrichedReportArtifact,
  type ReportCoverageStatus,
} from '@/lib/stage11/reportCatalog';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

type KindFilter = 'all' | 'figure' | 'table' | 'box';
type SortMode = 'report_order' | 'alphabetical';

export default function ReportLibraryPage() {
  const { chapterId, sectionId } = useParams();
  const level = usePreferencesStore((s) => s.explanationLevel);

  const [meta, setMeta] = useState<Part1DatasetMap['report-metadata'] | null>(null);
  const [structure, setStructure] = useState<Part1DatasetMap['report-structure'] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [chapterFilter, setChapterFilter] = useState<string>(chapterId ?? 'all');
  const [coverageFilter, setCoverageFilter] = useState<'all' | ReportCoverageStatus>('all');
  const [sortMode, setSortMode] = useState<SortMode>('report_order');
  const [expandedSectionId, setExpandedSectionId] = useState<string | null>(chapterId ?? 'SEC-CH2');
  const [selectedArtifactId, setSelectedArtifactId] = useState<string | null>(sectionId ?? null);

  useEffect(() => {
    document.title = 'Report Library — FutureWork 2032';
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadPart1Dataset('report-metadata'), loadPart1Dataset('report-structure')])
      .then(([m, s]) => {
        if (cancelled) return;
        setMeta(m);
        setStructure(s);
        setLoadError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load report catalog.');
      });
    return () => {
      cancelled = true;
    };
  }, [retryToken]);

  const catalog = useMemo(
    () => (structure ? buildReportLibraryCatalog(structure) : null),
    [structure],
  );

  const activeChapterValid =
    !chapterId || Boolean(catalog?.sections.some((s) => s.id === chapterId));
  const activeArtifactValid =
    !sectionId || Boolean(catalog?.artifacts.some((a) => a.id === sectionId));

  const effectiveChapterFilter =
    chapterFilter === 'all' || !catalog || catalog.sections.some((s) => s.id === chapterFilter)
      ? chapterFilter
      : 'all';

  const filteredArtifacts = useMemo(() => {
    if (!catalog) return [];
    const trimmed = query.trim();
    const exactId = trimmed ? isExactIdentifierQuery(trimmed) : null;
    const q = trimmed.toLowerCase();
    const list = catalog.artifacts.filter((a) => {
      if (kindFilter !== 'all' && a.kind !== kindFilter) return false;
      if (effectiveChapterFilter !== 'all' && a.sectionId !== effectiveChapterFilter) return false;
      if (coverageFilter !== 'all' && a.coverageStatus !== coverageFilter) return false;
      if (!q) return true;
      if (exactId) {
        return matchesResearchIdentifier(exactId, [a.id, a.label]);
      }
      return (
        a.id.toLowerCase().includes(q) ||
        a.label.toLowerCase().includes(q) ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q)
      );
    });
    if (sortMode === 'alphabetical') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [catalog, query, kindFilter, effectiveChapterFilter, coverageFilter, sortMode]);

  const selectedArtifact: EnrichedReportArtifact | null = useMemo(() => {
    if (!catalog || !selectedArtifactId) return null;
    return catalog.artifacts.find((a) => a.id === selectedArtifactId) ?? null;
  }, [catalog, selectedArtifactId]);

  const isLoading = (!meta || !structure) && !loadError;

  return (
    <div className="min-w-0">
      {/* Hero */}
      <SectionBand surface="canvas" className="border-b border-[var(--border-subtle)] py-10 sm:py-14">
        <Container className="space-y-6">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--accent-primary)]">
              <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
              Report Library · 345-Page Structured Guide
            </span>
            <h1 className="font-editorial text-4xl font-bold leading-[1.06] tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
              Navigate the Future of Jobs Report 2027
            </h1>
            <p className="editorial-measure text-base leading-relaxed text-[var(--text-secondary)]">
              {level === 'eli5'
                ? 'Think of this page as an interactive map of the 345-page report. Jump straight to any chapter, chart, table, or country profile without reading cover to cover.'
                : level === 'detailed'
                  ? 'Reconciles canonical DS-META (ISBN 978-2-940631-52-0, 6th Edition, Dec 2026) and DS-REPORT-STRUCTURE (10 sections, 71 Part I artifacts: 53 figures, 12 boxes, 6 tables) alongside 109 lazily loaded Part II profiles. Original PDF is never redistributed (VL-001).'
                  : 'Explore the report’s chapters, indexed figures, research boxes, tables, and profiles—with plain-language summaries, coverage labels, and direct links to interactive explorers.'}
            </p>
          </div>

          {meta && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <p className="text-[11px] font-medium text-[var(--text-muted)]">Edition &amp; publisher</p>
                <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  {meta.report.publisher} · {meta.report.publicationDate}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  6th Edition · {meta.report.pageCount} pages
                  {level === 'detailed' && meta.report.isbn ? ` · ISBN ${meta.report.isbn}` : ''}
                </p>
              </div>
              <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <p className="text-[11px] font-medium text-[var(--text-muted)]">Direct survey sample</p>
                <p className="font-tabular mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  {meta.survey.respondentsCount.toLocaleString()} large employers
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  Representing &gt;{meta.survey.workersRepresentedMillions}M workers ({meta.survey.fieldingPeriod})
                </p>
              </div>
              <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <p className="text-[11px] font-medium text-[var(--text-muted)]">Projection baseline</p>
                <p className="font-tabular mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  ~1.48B formal roles
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  Scaled baseline (2027–2032), distinct from survey respondents
                </p>
              </div>
              <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <p className="text-[11px] font-medium text-[var(--text-muted)]">Part II profile coverage</p>
                <p className="font-tabular mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  {meta.survey.economiesCount} economies · {meta.survey.industriesCount} industries
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  {meta.survey.regionsCount} HQ-weighted regions · {meta.survey.industryClustersCount} clusters
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 text-xs">
            {meta?.report.sourceUrl && (
              <a
                href={meta.report.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-3 font-semibold text-[var(--accent-primary)] no-underline hover:underline"
              >
                Original publisher page (weforum.org)
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            )}
            <Link
              to="/methodology"
              className="inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Read how the research works
            </Link>
            <Link
              to="/sources#permissions"
              className="inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Copyright &amp; permissions
            </Link>
          </div>
        </Container>
      </SectionBand>

      {loadError ? (
        <SectionBand surface="primary" className="py-10">
          <Container>
            <ErrorFallback
              title="Unable to load Report Library metadata"
              message={loadError}
              onRetry={() => {
                setLoadError(null);
                setRetryToken((n) => n + 1);
              }}
            />
          </Container>
        </SectionBand>
      ) : isLoading || !catalog ? (
        <SectionBand surface="primary" className="py-10">
          <Container className="space-y-4">
            <SkeletonBlock heightClass="h-32" label="Loading report summary" />
            <SkeletonBlock heightClass="h-64" label="Loading report chapters and artifacts" />
          </Container>
        </SectionBand>
      ) : (
        <>
          {/* Invalid deep-link guards */}
          {(!activeChapterValid || !activeArtifactValid) && (
            <SectionBand surface="primary" className="py-4">
              <Container>
                <StatusBanner tone="caution" title="Report reference not found">
                  The requested identifier ({sectionId ?? chapterId}) does not match an entry in the
                  canonical catalog. Showing the full Report Library below.
                </StatusBanner>
              </Container>
            </SectionBand>
          )}

          {/* Coverage Summary */}
          <SectionBand surface="primary" id="coverage-summary" className="border-b border-[var(--border-subtle)] py-10">
            <Container className="space-y-5">
              <div className="space-y-1">
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                  What is included in FutureWork 2032
                </h2>
                <p className="editorial-measure text-xs leading-relaxed text-[var(--text-secondary)]">
                  {catalog.stage1ReconciliationNote} Counts below are mutually exclusive across the{' '}
                  {catalog.inventoryBreakdown.indexedCatalogItems} indexed Part I catalogue items
                  and do not represent complete interactive reproduction of all 345 printed pages.
                  Coverage describes implementation scope—not statistical confidence.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-[var(--radius-sm)] border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)]/30 p-3.5">
                  <p className="font-tabular text-2xl font-bold text-[var(--accent-primary)]">
                    {catalog.byCoverage.interactive}
                  </p>
                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    Interactive (of {catalog.inventoryBreakdown.indexedCatalogItems} indexed)
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    Live charts, tables, or explorers
                  </p>
                </div>
                <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                  <p className="font-tabular text-2xl font-bold text-[var(--text-primary)]">
                    {catalog.byCoverage.partial}
                  </p>
                  <p className="text-xs font-medium text-[var(--text-primary)]">Partially represented</p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    Named points &amp; benchmarks only
                  </p>
                </div>
                <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                  <p className="font-tabular text-2xl font-bold text-[var(--text-primary)]">
                    {catalog.byCoverage.summary + catalog.byCoverage.reference_only}
                  </p>
                  <p className="text-xs font-medium text-[var(--text-primary)]">Summary / reference</p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    Indexed with pages &amp; context
                  </p>
                </div>
                <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                  <p className="font-tabular text-2xl font-bold text-[var(--text-primary)]">
                    {catalog.part2ProfilesSummary.total}
                  </p>
                  <p className="text-xs font-medium text-[var(--text-primary)]">Part II profiles</p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    55 economies · 9 regions · 28 industries · 17 clusters
                  </p>
                </div>
              </div>
              <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-xs text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Why 68 figures differs from 71 catalogue items:</strong>{' '}
                Original report inventory = <strong>{catalog.inventoryBreakdown.originalReportFigures}</strong>{' '}
                figures ({catalog.inventoryBreakdown.standaloneIndexedFigures} standalone indexed +{' '}
                {catalog.inventoryBreakdown.embeddedBoxFigures} nested inside the{' '}
                {catalog.inventoryBreakdown.researchBoxes} research boxes +{' '}
                {catalog.inventoryBreakdown.additionalMacrotrendFigures} additional Chapter 2
                charts below) plus {catalog.inventoryBreakdown.indexedTables} indexed tables.
                Website catalogue = <strong>{catalog.inventoryBreakdown.indexedCatalogItems}</strong>{' '}
                indexed Part I items ({catalog.inventoryBreakdown.standaloneIndexedFigures} figures
                + {catalog.inventoryBreakdown.researchBoxes} boxes +{' '}
                {catalog.inventoryBreakdown.indexedTables} tables).
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Note: The original PDF is never hosted or embedded here. FutureWork 2032 presents
                original plain-language summaries and interactive visualizations with source
                attribution.
              </p>
            </Container>
          </SectionBand>

          {/* Interactive Table of Contents */}
          <SectionBand surface="canvas" id="table-of-contents" className="border-b border-[var(--border-subtle)] py-10">
            <Container className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                  Chapters &amp; report structure
                </h2>
                <span className="text-xs text-[var(--text-muted)]">
                  {catalog.sections.length} sections · 345 printed pages
                </span>
              </div>
              <div className="space-y-2.5">
                {catalog.sections.map((sec) => {
                  const isOpen = expandedSectionId === sec.id;
                  const sectionItems = catalog.artifacts.filter((a) => a.sectionId === sec.id);
                  return (
                    <div
                      key={sec.id}
                      id={sec.id}
                      className="scroll-mt-24 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setExpandedSectionId(isOpen ? null : sec.id)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
                      >
                        <div className="flex min-w-0 items-start gap-2.5">
                          {isOpen ? (
                            <ChevronDown aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                          ) : (
                            <ChevronRight aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[var(--text-primary)]">
                              {sec.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                              {sec.plainDescription}
                            </p>
                          </div>
                        </div>
                        <span className="max-w-[40%] shrink-0 truncate font-tabular rounded bg-[var(--bg-recessed)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                          {sec.pageRangeLabel}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="space-y-3 border-t border-[var(--border-subtle)] px-4 py-3.5 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            {sec.topics.map((t) => (
                              <span
                                key={t}
                                className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                              >
                                {t}
                              </span>
                            ))}
                            <span className="text-[var(--text-muted)]">· {sec.coverageNote}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {sec.explorerHref && (
                              <Link
                                to={sec.explorerHref}
                                className="inline-flex min-h-8 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-2.5 font-semibold text-[var(--accent-primary)]"
                              >
                                {sec.explorerLabel}
                                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                              </Link>
                            )}
                            {sec.storyHref && (
                              <Link
                                to={sec.storyHref}
                                className="inline-flex min-h-8 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-medium text-[var(--text-primary)]"
                              >
                                Story: {sec.storyLabel}
                              </Link>
                            )}
                            {sectionItems.length > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setChapterFilter(sec.id);
                                  document
                                    .getElementById('report-directory')
                                    ?.scrollIntoView({ behavior: 'smooth' });
                                }}
                                className="inline-flex min-h-8 items-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                              >
                                Filter {sectionItems.length} items below
                              </button>
                            )}
                            <BookmarkButton
                              id={`report-sec-${sec.id}`}
                              route={`/report/${sec.id}`}
                              title={sec.title}
                              category="report"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Container>
          </SectionBand>

          {/* Searchable Directory */}
          <SectionBand surface="primary" id="report-directory" className="scroll-mt-24 py-10">
            <Container className="space-y-5">
              <div className="space-y-1">
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                  Figures, tables &amp; research boxes ({catalog.artifacts.length} items)
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {catalog.byKind.figure} figures · {catalog.byKind.box} research boxes ·{' '}
                  {catalog.byKind.table} tables indexed from Part I.
                </p>
              </div>

              <div className="grid min-w-0 gap-3 md:grid-cols-12">
                <div className="relative min-w-0 md:col-span-4">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  />
                  <label htmlFor="report-search" className="sr-only">
                    Search report figures, tables, and boxes
                  </label>
                  <input
                    id="report-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search e.g. Figure 5.12, AI, skills..."
                    className="min-h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] pl-9 pr-8 text-sm text-[var(--text-primary)]"
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Clear report search"
                      onClick={() => setQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                    >
                      <X aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <select
                  aria-label="Filter by content type"
                  value={kindFilter}
                  onChange={(e) => setKindFilter(e.target.value as KindFilter)}
                  className="min-h-10 min-w-0 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] md:col-span-2"
                >
                  <option value="all">All types (71)</option>
                  <option value="figure">Figures ({catalog.byKind.figure})</option>
                  <option value="box">Boxes ({catalog.byKind.box})</option>
                  <option value="table">Tables ({catalog.byKind.table})</option>
                </select>
                <select
                  aria-label="Filter by chapter"
                  value={effectiveChapterFilter}
                  onChange={(e) => setChapterFilter(e.target.value)}
                  className="min-h-10 min-w-0 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] md:col-span-3"
                >
                  <option value="all">All sections</option>
                  {catalog.sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by coverage status"
                  value={coverageFilter}
                  onChange={(e) => setCoverageFilter(e.target.value as 'all' | ReportCoverageStatus)}
                  className="min-h-10 min-w-0 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] md:col-span-2"
                >
                  <option value="all">All coverage</option>
                  <option value="interactive">Interactive</option>
                  <option value="partial">Partial</option>
                  <option value="summary">Summary</option>
                </select>
                <select
                  aria-label="Sort report items"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="min-h-10 min-w-0 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] md:col-span-1"
                >
                  <option value="report_order">Order</option>
                  <option value="alphabetical">A–Z</option>
                </select>
              </div>

              <p className="text-xs text-[var(--text-muted)]">
                Showing <strong className="text-[var(--text-primary)]">{filteredArtifacts.length}</strong>{' '}
                of {catalog.artifacts.length} indexed Part I items
                {isExactIdentifierQuery(query) && filteredArtifacts.length > 0
                  ? ' · Exact report reference'
                  : ''}
              </p>

              {selectedArtifact && (
                <aside className="space-y-2.5 rounded-[var(--radius-md)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/25 p-4 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[11px] text-[var(--accent-primary)]">
                        {selectedArtifact.label} · {formatPageSpan(selectedArtifact.pages)}
                      </p>
                      <h3 className="mt-0.5 font-editorial text-lg font-semibold text-[var(--text-primary)]">
                        {selectedArtifact.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedArtifactId(null)}
                      className="inline-flex min-h-7 items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[11px]"
                    >
                      Close
                    </button>
                  </div>
                  <p className="text-[var(--text-secondary)]">{selectedArtifact.summary}</p>
                  {selectedArtifact.limitationNote && (
                    <p className="text-[var(--data-estimated)]">
                      Note: {selectedArtifact.limitationNote}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {selectedArtifact.interactiveRoute && (
                      <Link
                        to={selectedArtifact.interactiveRoute}
                        className="inline-flex min-h-8 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--bg-surface)] px-2.5 font-semibold text-[var(--accent-primary)]"
                      >
                        Open {selectedArtifact.interactiveLabel}
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </Link>
                    )}
                    <Link
                      to={`/methodology#${selectedArtifact.methodologyAnchor}`}
                      className="inline-flex min-h-8 items-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[var(--text-secondary)]"
                    >
                      Methodology
                    </Link>
                    <BookmarkButton
                      id={`report-art-${selectedArtifact.id}`}
                      route={`/report/${selectedArtifact.sectionId}/${selectedArtifact.id}`}
                      title={`${selectedArtifact.label}: ${selectedArtifact.title}`}
                      category="report"
                    />
                  </div>
                </aside>
              )}

              {filteredArtifacts.length === 0 ? (
                <EmptyState
                  title="No matching report items"
                  description="Try clearing your search or switching filters back to All."
                  actionLabel="Reset filters"
                  onAction={() => {
                    setQuery('');
                    setKindFilter('all');
                    setChapterFilter('all');
                    setCoverageFilter('all');
                  }}
                />
              ) : (
                <div className="grid min-w-0 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredArtifacts.map((art) => {
                    const cov = COVERAGE_STATUS_META[art.coverageStatus];
                    return (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() => setSelectedArtifactId(art.id)}
                        className={`flex min-w-0 w-full flex-col items-start rounded-[var(--radius-sm)] border p-3.5 text-left transition-colors ${
                          selectedArtifactId === art.id
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/40'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="flex w-full items-start justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[var(--accent-primary)]">
                            {art.label}
                          </span>
                          <span
                            className={`shrink-0 rounded-[var(--radius-xs)] border px-1.5 py-0.5 text-[10px] font-medium ${cov.toneClass}`}
                          >
                            {cov.shortLabel}
                          </span>
                        </div>
                        <span className="mt-1 line-clamp-2 text-xs font-semibold text-[var(--text-primary)]">
                          {art.title}
                        </span>
                        <span className="mt-1.5 text-[11px] text-[var(--text-muted)]">
                          {formatPageSpan(art.pages)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Additional Chapter 2 Editorial References (FC-003) */}
              <div
                id="additional-references"
                className="scroll-mt-24 space-y-3 border-t border-[var(--border-subtle)] pt-8"
              >
                <div className="space-y-1">
                  <h3 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                    Additional Chapter 2 macrotrend charts represented live ({catalog.additionalChapter2References.length} editorial references)
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    These four charts from pages 31–33 are not standalone rows in the 71-item
                    canonical index, but their underlying trend-level job figures are extracted and
                    available interactively in Forces of Change.
                  </p>
                </div>
                <div className="grid min-w-0 gap-2.5 sm:grid-cols-2">
                  {catalog.additionalChapter2References.map((ref) => (
                    <div
                      key={ref.id}
                      className="flex min-w-0 flex-col gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-[var(--accent-primary)]">
                          {ref.label} · {formatPageSpan(ref.pages)}
                        </span>
                        <span className={`shrink-0 rounded-[var(--radius-xs)] border px-1.5 py-0.5 text-[10px] font-medium ${COVERAGE_STATUS_META.interactive.toneClass}`}>
                          Interactive
                        </span>
                      </div>
                      <p className="font-semibold text-[var(--text-primary)]">{ref.title}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">{ref.summary}</p>
                      {ref.interactiveRoute && (
                        <Link
                          to={ref.interactiveRoute}
                          className="mt-1 inline-flex w-fit items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
                        >
                          Open {ref.interactiveLabel}
                          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Container>
          </SectionBand>
        </>
      )}
    </div>
  );
}
