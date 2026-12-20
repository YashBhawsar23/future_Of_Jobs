import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Briefcase,
  Building2,
  Compass,
  GitBranch,
  GraduationCap,
  HelpCircle,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SourceCitation } from '@/components/data/SourceReference';
import { EmptyState, ErrorFallback, SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { loadPart1Dataset, type Part1DatasetMap } from '@/lib/data/client';
import { loadGeoExplorerIndex, type GeoExplorerIndex } from '@/lib/data/stage7aGeoAdapter';
import { buildTraining100WorkerModel } from '@/lib/data/stage8cWorkforceAdapter';
import {
  buildOccupationEvidenceAvailability,
  buildSkillExplorationSummary,
  clearNavigatorLocalState,
  DIVERSE_QUICK_START_ROLES,
  OCCUPATION_SORT_OPTIONS,
  readNavigatorLocalState,
  resolveNavigatorTransitionRecord,
  resolveOccupationSearchMatches,
  writeNavigatorLocalState,
  type NavigatorEntryMode,
  type OccupationSortMode,
} from '@/lib/stage10/navigatorAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

const ENTRY_MODES: {
  id: NavigatorEntryMode;
  title: string;
  description: string;
  icon: typeof Briefcase;
}[] = [
  {
    id: 'current_occupation',
    title: 'Explore my current occupation',
    description: 'Check what the report publishes about a job you already do.',
    icon: Briefcase,
  },
  {
    id: 'different_occupation',
    title: 'Explore a different occupation',
    description: 'Look into another type of work across 158 occupations in the report.',
    icon: Search,
  },
  {
    id: 'skills',
    title: 'Explore changing skills',
    description: 'Browse 34 tracked skills and filter by areas you want to inspect.',
    icon: Sparkles,
  },
  {
    id: 'transitions',
    title: 'Explore career transitions',
    description: 'Review Figure 4.7 transition estimates and model limits.',
    icon: GitBranch,
  },
  {
    id: 'context',
    title: 'Explore an industry or economy',
    description: 'Add optional context from 55 profiled economies or 28 sectors.',
    icon: Building2,
  },
  {
    id: 'unsure',
    title: 'I am not sure where to start',
    description: 'Browse plain-language starting points and diverse examples.',
    icon: HelpCircle,
  },
];

export default function CareerNavigatorPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const level = usePreferencesStore((s) => s.explanationLevel);

  const [jobsData, setJobsData] = useState<Part1DatasetMap['occupations'] | null>(null);
  const [skillsData, setSkillsData] = useState<Part1DatasetMap['skills'] | null>(null);
  const [transitionsData, setTransitionsData] = useState<Part1DatasetMap['job-transitions'] | null>(null);
  const [trainingData, setTrainingData] = useState<Part1DatasetMap['training-and-roi'] | null>(null);
  const [geoIndex, setGeoIndex] = useState<GeoExplorerIndex | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const [roleQuery, setRoleQuery] = useState('');
  const [familyFilter, setFamilyFilter] = useState('All');
  const [sortMode, setSortMode] = useState<OccupationSortMode>('alphabetical');
  const [visibleCount, setVisibleCount] = useState(18);
  const [storageNotice, setStorageNotice] = useState<string | null>(null);
  const summaryHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const scrollToElement = (el: HTMLElement | null) => {
    if (!el) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
  };

  const rawMode = searchParams.get('mode') as NavigatorEntryMode | null;
  const selectedMode: NavigatorEntryMode | null = ENTRY_MODES.some((m) => m.id === rawMode)
    ? rawMode
    : null;
  const selectedRoleId = searchParams.get('role') || null;
  const selectedEconomySlug = searchParams.get('economy') || null;
  const selectedSkillIds = useMemo(() => {
    const raw = searchParams.get('skills') ?? '';
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }, [searchParams]);

  useEffect(() => {
    document.title = 'Career Navigator — FutureWork 2032';
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      loadPart1Dataset('occupations'),
      loadPart1Dataset('skills'),
      loadPart1Dataset('job-transitions'),
      loadPart1Dataset('training-and-roi'),
      loadGeoExplorerIndex(),
    ])
      .then(([jobs, skills, trans, train, geo]) => {
        if (cancelled) return;
        setJobsData(jobs);
        setSkillsData(skills);
        setTransitionsData(trans);
        setTrainingData(train);
        setGeoIndex(geo);
        setLoadError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load validated navigator datasets.');
      });
    return () => {
      cancelled = true;
    };
  }, [retryToken]);

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === '') next.delete(k);
      else next.set(k, v);
    }
    setSearchParams(next, { replace: false });
  };

  const selectedOcc = useMemo(() => {
    if (!jobsData || !selectedRoleId) return null;
    return jobsData.occupations.find((o) => o.id === selectedRoleId) ?? null;
  }, [jobsData, selectedRoleId]);

  const invalidRoleParam = Boolean(jobsData && selectedRoleId && !selectedOcc);

  const selectedEconomy = useMemo(() => {
    if (!geoIndex || !selectedEconomySlug) return null;
    return geoIndex.economies.find((e) => e.slug === selectedEconomySlug) ?? null;
  }, [geoIndex, selectedEconomySlug]);

  const invalidEconomyParam = Boolean(geoIndex && selectedEconomySlug && !selectedEconomy);

  const jobFamilies = useMemo(() => {
    if (!jobsData) return ['All'];
    const set = new Set(jobsData.occupations.map((o) => o.jobFamily).filter(Boolean) as string[]);
    return ['All', ...Array.from(set).sort()];
  }, [jobsData]);

  const allSearchMatches = useMemo(() => {
    if (!jobsData) return [];
    return resolveOccupationSearchMatches(
      roleQuery,
      jobsData.occupations,
      familyFilter,
      jobsData.occupations.length,
      sortMode,
    );
  }, [jobsData, roleQuery, familyFilter, sortMode]);

  const searchMatches = useMemo(
    () => allSearchMatches.slice(0, visibleCount),
    [allSearchMatches, visibleCount],
  );

  const availability = useMemo(
    () => (selectedOcc ? buildOccupationEvidenceAvailability(selectedOcc, level) : []),
    [selectedOcc, level],
  );

  const transitionRecord = useMemo(() => {
    if (!selectedOcc || !jobsData || !transitionsData) return null;
    return resolveNavigatorTransitionRecord(selectedOcc.id, jobsData, transitionsData);
  }, [selectedOcc, jobsData, transitionsData]);

  const skillSummary = useMemo(() => {
    if (!skillsData) return null;
    return buildSkillExplorationSummary(selectedSkillIds, skillsData);
  }, [skillsData, selectedSkillIds]);

  const training100 = useMemo(() => {
    if (!trainingData) return null;
    return buildTraining100WorkerModel(trainingData);
  }, [trainingData]);

  const toggleSkillInterest = (skillId: string) => {
    const exists = selectedSkillIds.includes(skillId);
    const next = exists
      ? selectedSkillIds.filter((s) => s !== skillId)
      : [...selectedSkillIds, skillId].slice(0, 8);
    updateParams({ skills: next.length > 0 ? next.join(',') : null });
  };

  const handleSaveLocal = () => {
    const ok = writeNavigatorLocalState({
      selectedMode,
      occupationId: selectedRoleId,
      economySlug: selectedEconomySlug,
      skillInterestIds: selectedSkillIds,
    });
    setStorageNotice(
      ok
        ? 'Saved locally in your browser only (no account or external transfer).'
        : 'Browser storage is unavailable; copy the page URL to share or revisit.',
    );
  };

  const handleLoadSaved = () => {
    const saved = readNavigatorLocalState();
    if (!saved) {
      setStorageNotice('No saved local exploration found in this browser.');
      return;
    }
    updateParams({
      mode: saved.selectedMode,
      role: saved.occupationId,
      economy: saved.economySlug,
      skills: saved.skillInterestIds.length > 0 ? saved.skillInterestIds.join(',') : null,
    });
    setStorageNotice('Restored your last local exploration.');
  };

  const handleClearAll = () => {
    clearNavigatorLocalState();
    setRoleQuery('');
    setFamilyFilter('All');
    setSortMode('alphabetical');
    setVisibleCount(18);
    setSearchParams(new URLSearchParams(), { replace: false });
    setStorageNotice('Cleared current selections and local browser state.');
  };

  const isLoading = !jobsData && !loadError;

  const heroIntro =
    level === 'eli5'
      ? 'Explore how different jobs are changing, see which skills are growing, and check what the report actually knows—without guesses or quizzes.'
      : level === 'detailed'
        ? 'Flexible client-side synthesis layer linking validated DS-JOBS (158 canonical occupations; 1,568 surveyed large employers scaled to 1.48B formal jobs), DS-SKILLS (34 skills), DS-TRANSITIONS (27 Figure 4.7 O*NET-matched roles), DS-TRAINING (Figure 3.15), and optional Part II economy indices (55). Zero fabricated suitability scores, probabilities, or external transmissions.'
        : 'Explore how different types of work are changing, discover skills that may become more important, and investigate career pathways using evidence from the Future of Jobs Report 2027.';

  return (
    <div className="min-w-0">
      {/* 1. Landing Hero */}
      <SectionBand surface="canvas" className="border-b border-[var(--border-subtle)] py-10 sm:py-14">
        <Container className="space-y-6">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--accent-primary)]">
              <Compass aria-hidden="true" className="h-3.5 w-3.5" />
              Career Navigator · Evidence-Based Exploration
            </span>
            <h1 className="font-editorial text-3xl font-semibold leading-tight tracking-tight text-[var(--text-primary)] sm:text-5xl">
              Explore work, skills, and pathways—grounded in evidence
            </h1>
            <p className="editorial-measure text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {heroIntro}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Educational research exploration tool—not a personal employment forecast, career test,
              or recommendation engine. All selections remain optional and stay in your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveLocal}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--state-hover)]"
            >
              <Save aria-hidden="true" className="h-3.5 w-3.5" />
              Save locally
            </button>
            <button
              type="button"
              onClick={handleLoadSaved}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Restore saved
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--data-decline)]"
            >
              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              Start over
            </button>
            {storageNotice && (
              <span role="status" aria-live="polite" className="text-xs text-[var(--text-muted)]">
                {storageNotice}
              </span>
            )}
          </div>

          {/* 6 Flexible Entry Points */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ENTRY_MODES.map((mode) => {
              const Icon = mode.icon;
              const active = selectedMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateParams({ mode: mode.id })}
                  className={`flex flex-col items-start rounded-[var(--radius-md)] border p-4 text-left transition-colors ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/50 shadow-[var(--shadow-subtle)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <Icon aria-hidden="true" className="h-4 w-4 text-[var(--accent-primary)]" />
                  <span className="mt-2 text-sm font-semibold text-[var(--text-primary)]">
                    {mode.title}
                  </span>
                  <span className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {mode.description}
                  </span>
                </button>
              );
            })}
          </div>
        </Container>
      </SectionBand>

      {/* Main Content */}
      {loadError ? (
        <SectionBand surface="primary" className="py-10">
          <Container>
            <ErrorFallback
              title="Unable to load Career Navigator datasets"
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
          <Container className="space-y-4">
            <SkeletonBlock heightClass="h-40" label="Loading occupation and skills catalog" />
            <SkeletonBlock heightClass="h-64" label="Loading research synthesis" />
          </Container>
        </SectionBand>
      ) : (
        <>
          {/* 2. Occupation Discovery + Optional Economy Context */}
          <SectionBand surface="primary" id="choose-occupation" className="border-b border-[var(--border-subtle)] py-10">
            <Container className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                    Choose an occupation to inspect (optional)
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Search all 158 occupations using everyday terms like farmer, nurse, cashier,
                    driver, teacher, factory worker, or software developer.
                  </p>
                </div>

                {geoIndex && (
                  <div className="w-full max-w-xs">
                    <label
                      htmlFor="navigator-economy-select"
                      className="block text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Optional economy context (55 covered)
                    </label>
                    <select
                      id="navigator-economy-select"
                      value={selectedEconomy ? selectedEconomy.slug : ''}
                      onChange={(e) => updateParams({ economy: e.target.value || null })}
                      className="mt-1 min-h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                    >
                      <option value="">Global baseline (no country selected)</option>
                      {geoIndex.economies
                        .slice()
                        .sort((a, b) => a.name.localeCompare(b.name))
                        .map((e) => (
                          <option key={e.slug} value={e.slug}>
                            {e.name}
                          </option>
                        ))}
                    </select>
                  </div>
                )}
              </div>

              {invalidEconomyParam && (
                <StatusBanner tone="caution" title="Economy not profiled in this dataset">
                  “{selectedEconomySlug}” is not among the 55 profiled economies
                  {level === 'detailed' ? ' (VL-010)' : ''}. Showing global baseline context
                  instead—absence never means zero workforce change.
                </StatusBanner>
              )}

              {invalidRoleParam && (
                <StatusBanner tone="caution" title="Occupation identifier not found">
                  “{selectedRoleId}” does not match any of the 158 occupations in this report.
                  Choose a listed occupation below or browse the{' '}
                  <Link to="/jobs" className="font-semibold underline">
                    Jobs Explorer
                  </Link>
                  .
                </StatusBanner>
              )}

              {/* Mobile-friendly jump bar when an occupation is selected */}
              {selectedOcc && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/40 px-3.5 py-2.5 text-xs">
                  <span className="text-[var(--text-primary)]">
                    Selected occupation: <strong>{selectedOcc.name}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollToElement(summaryHeadingRef.current)}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--bg-surface)] px-3 font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary-soft)]"
                  >
                    View selected occupation
                    <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {/* Diverse Cross-Sector Quick-Start Examples */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Explore a diverse sample of occupations:
                </p>
                <div className="flex flex-wrap gap-2">
                  {DIVERSE_QUICK_START_ROLES.map((item) => {
                    const active = selectedRoleId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateParams({ role: item.id })}
                        className={`min-h-8 rounded-[var(--radius-sm)] border px-2.5 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {item.label}{' '}
                        <span className="text-[var(--text-muted)]">({item.sector})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Search, Family Filter & Neutral Sort */}
              <div className="grid gap-3 md:grid-cols-12">
                <div className="md:col-span-5">
                  <label htmlFor="navigator-role-search" className="sr-only">
                    Search 158 canonical occupations
                  </label>
                  <div className="relative">
                    <Search
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                    />
                    <input
                      ref={searchInputRef}
                      id="navigator-role-search"
                      type="search"
                      value={roleQuery}
                      onChange={(e) => {
                        setRoleQuery(e.target.value);
                        setVisibleCount(18);
                      }}
                      placeholder="Search occupation (e.g. farmer, nurse, driver, welder, clerk)..."
                      className="min-h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] pl-9 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                    />
                    {roleQuery && (
                      <button
                        type="button"
                        aria-label="Clear occupation search"
                        onClick={() => {
                          setRoleQuery('');
                          setVisibleCount(18);
                        }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      >
                        <X aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="md:col-span-3">
                  <label htmlFor="navigator-family-filter" className="sr-only">
                    Filter by job family
                  </label>
                  <select
                    id="navigator-family-filter"
                    value={familyFilter}
                    onChange={(e) => {
                      setFamilyFilter(e.target.value);
                      setVisibleCount(18);
                    }}
                    className="min-h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    {jobFamilies.map((fam) => (
                      <option key={fam} value={fam}>
                        {fam === 'All' ? 'All 15 job families' : fam}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-4">
                  <label htmlFor="navigator-sort-select" className="sr-only">
                    Sort occupations
                  </label>
                  <select
                    id="navigator-sort-select"
                    value={sortMode}
                    onChange={(e) => {
                      setSortMode(e.target.value as OccupationSortMode);
                      setVisibleCount(18);
                    }}
                    className="min-h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    {OCCUPATION_SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        Sort: {level === 'eli5' ? opt.easyLabel : opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span>
                  Showing <strong className="text-[var(--text-primary)]">{searchMatches.length}</strong>{' '}
                  of <strong className="text-[var(--text-primary)]">{allSearchMatches.length}</strong>{' '}
                  {allSearchMatches.length === 1 ? 'occupation' : 'occupations'}
                  {roleQuery.trim()
                    ? ' (ordered by search relevance)'
                    : ` (${(OCCUPATION_SORT_OPTIONS.find((o) => o.value === sortMode) ?? OCCUPATION_SORT_OPTIONS[0]!).label})`}
                </span>
                {(sortMode === 'net_millions_desc' || sortMode === 'net_millions_asc') &&
                  !roleQuery.trim() && (
                    <span>
                      Only 30 Top-15 occupations have Figure 2.3 million counts; others list last
                      rather than as 0M.
                    </span>
                  )}
              </div>

              {searchMatches.length === 0 ? (
                <EmptyState
                  title="Occupation not represented in this report"
                  description="We do not invent missing roles. Try a broader term, clear the family filter, or explore Industries, Skills, or Interactive Stories."
                  actionLabel="Clear search"
                  onAction={() => {
                    setRoleQuery('');
                    setFamilyFilter('All');
                    setSortMode('alphabetical');
                    setVisibleCount(18);
                  }}
                />
              ) : (
                <>
                  <div className="grid min-w-0 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {searchMatches.map(({ occupation, matchType, note }) => {
                      const active = selectedOcc?.id === occupation.id;
                      const showAbs =
                        (sortMode === 'net_millions_desc' || sortMode === 'net_millions_asc') &&
                        !roleQuery.trim();
                      const showPct =
                        (sortMode === 'growth_pct_desc' || sortMode === 'decline_pct_desc') &&
                        !roleQuery.trim();
                      return (
                        <button
                          key={occupation.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => updateParams({ role: occupation.id })}
                          className={`flex min-w-0 w-full flex-col items-start rounded-[var(--radius-sm)] border p-3 text-left transition-colors ${
                            active
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/50'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <div className="flex w-full items-start justify-between gap-2">
                            <span className="text-sm font-semibold text-[var(--text-primary)]">
                              {occupation.name}
                            </span>
                            {matchType !== 'exact' && (
                              <span className="shrink-0 rounded-[var(--radius-xs)] bg-[var(--bg-recessed)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                                {matchType === 'alias' ? 'Everyday match' : 'Related'}
                              </span>
                            )}
                          </div>
                          <span className="mt-0.5 text-xs text-[var(--text-secondary)]">
                            {occupation.jobFamily ?? 'Occupation'} ·{' '}
                            <span className="capitalize">{occupation.outlookGroup}</span>
                            {showPct && typeof occupation.netGrowthPct?.value === 'number' && (
                              <>
                                {' '}·{' '}
                                <span className="font-tabular font-medium">
                                  {occupation.netGrowthPct.precision === 'geometry_estimated' ? '~' : ''}
                                  {occupation.netGrowthPct.value > 0 ? '+' : ''}
                                  {occupation.netGrowthPct.value}%
                                </span>
                              </>
                            )}
                            {showAbs && (
                              <>
                                {' '}·{' '}
                                <span className="font-tabular font-medium">
                                  {typeof occupation.absNetMillions?.value === 'number'
                                    ? `~${occupation.absNetMillions.value > 0 ? '+' : ''}${occupation.absNetMillions.value}M`
                                    : 'Not in Top 15'}
                                </span>
                              </>
                            )}
                          </span>
                          {note && matchType !== 'exact' && (
                            <span className="mt-1 text-[11px] text-[var(--text-muted)]">{note}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {allSearchMatches.length > searchMatches.length && (
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((c) => Math.min(allSearchMatches.length, c + 18))}
                        className="inline-flex min-h-9 items-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                      >
                        Show {Math.min(18, allSearchMatches.length - searchMatches.length)} more
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisibleCount(allSearchMatches.length)}
                        className="inline-flex min-h-9 items-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        Show all ({allSearchMatches.length})
                      </button>
                    </div>
                  )}
                </>
              )}
            </Container>
          </SectionBand>

          {/* 3. Synthesized Occupation Research Summary */}
          {selectedOcc && (
            <SectionBand surface="canvas" id="occupation-summary" className="scroll-mt-24 border-b border-[var(--border-subtle)] py-10">
              <Container className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-medium text-[var(--accent-primary)]">
                        {selectedOcc.jobFamily ?? 'Occupation'}
                      </span>
                      <span className="text-[var(--text-muted)]">
                        Projected outlook: <strong className="text-[var(--text-primary)] capitalize">{selectedOcc.outlookGroup}</strong>
                      </span>
                    </div>
                    <h2
                      ref={summaryHeadingRef}
                      tabIndex={-1}
                      className="scroll-mt-28 font-editorial text-3xl font-semibold text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    >
                      {selectedOcc.name}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <BookmarkButton
                      id={`occ-${selectedOcc.id}`}
                      route={`/career-navigator?role=${encodeURIComponent(selectedOcc.id)}`}
                      title={selectedOcc.name}
                      category="occupation"
                    />
                    <Link
                      to={`/compare?type=occupation&ids=${encodeURIComponent(selectedOcc.id)}`}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-3 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      Compare this role
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => scrollToElement(searchInputRef.current)}
                      className="inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
                      Back to list
                    </button>
                    <button
                      type="button"
                      onClick={() => updateParams({ role: null })}
                      className="inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                      Clear role
                    </button>
                  </div>
                </div>

                {/* Evidence Availability Strip */}
                <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    {level === 'detailed'
                      ? 'Evidence availability across report figures'
                      : 'What information is available for this job?'}
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {availability.map((item) => (
                      <div
                        key={item.key}
                        className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-xs font-semibold text-[var(--text-primary)]">
                            {item.label}
                          </span>
                          <span
                            className={`rounded-[var(--radius-xs)] px-1.5 py-0.5 text-[10px] font-semibold ${
                              item.status.startsWith('available')
                                ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                                : 'bg-[var(--bg-recessed)] text-[var(--text-muted)]'
                            }`}
                          >
                            {item.badgeText}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[var(--text-muted)]">{item.source}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {item.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* What the Report Says + AI & Transition Context */}
                <div className="grid gap-5 lg:grid-cols-2">
                  <section className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                    <h3 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                      What the report says about this occupation
                    </h3>
                    <dl className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                        <dt className="text-xs text-[var(--text-muted)]">
                          {level === 'eli5'
                            ? 'Projected net job change (%)'
                            : 'Projected net % (Figure 2.2)'}
                        </dt>
                        <dd className="mt-1 font-tabular text-2xl font-bold text-[var(--text-primary)]">
                          {typeof selectedOcc.netGrowthPct?.value === 'number'
                            ? `${selectedOcc.netGrowthPct.precision === 'geometry_estimated' ? '~' : ''}${selectedOcc.netGrowthPct.value > 0 ? '+' : ''}${selectedOcc.netGrowthPct.value}%`
                            : 'Not published'}
                        </dd>
                        {typeof selectedOcc.netGrowthPct?.value === 'number' && (
                          <dd className="mt-1 text-[11px] text-[var(--text-muted)]">
                            {selectedOcc.netGrowthPct.precision === 'independently_corroborated'
                              ? `Cross-checked${selectedOcc.netGrowthPct.originalDisplayedValue ? ` (printed ${selectedOcc.netGrowthPct.originalDisplayedValue})` : ''}`
                              : selectedOcc.netGrowthPct.precision === 'geometry_estimated'
                                ? 'Chart estimate (from report bars)'
                                : 'Published value'}
                          </dd>
                        )}
                      </div>
                      <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                        <dt className="text-xs text-[var(--text-muted)]">
                          {level === 'eli5'
                            ? 'Net jobs added or lost (millions)'
                            : 'Projected net jobs (millions, Fig 2.3)'}
                        </dt>
                        <dd className="mt-1 font-tabular text-2xl font-bold text-[var(--text-primary)]">
                          {typeof selectedOcc.absNetMillions?.value === 'number'
                            ? `${selectedOcc.absNetMillions.precision === 'geometry_estimated' ? '~' : ''}${selectedOcc.absNetMillions.value > 0 ? '+' : ''}${selectedOcc.absNetMillions.value}M`
                            : 'Not in Top 15'}
                        </dd>
                        <dd className="mt-1 text-[11px] text-[var(--text-muted)]">
                          {typeof selectedOcc.absNetMillions?.value === 'number'
                            ? 'Chart estimate (from Figure 2.3 bar)'
                            : 'Outside Top-15 chart — never 0M'}
                        </dd>
                      </div>
                    </dl>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {level === 'detailed'
                        ? 'Net employment change reflects expected growth minus displacement across 1,568 surveyed large employers scaled to ~1.48B formal roles (2027–2032, VL-006); it does not equal total hiring events or vacancies.'
                        : 'These figures reflect expected job gains minus job losses across 1,568 large employers scaled to about 1.48 billion formal jobs (2027–2032). They do not equal total vacancies or guarantee an outcome for any worker.'}
                    </p>
                    {selectedOcc.netGrowthPct && (
                      <SourceCitation
                        records={[
                          selectedOcc.netGrowthPct,
                          ...(selectedOcc.absNetMillions ? [selectedOcc.absNetMillions] : []),
                        ]}
                      />
                    )}
                  </section>

                  <section className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                    <h3 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                      How work may change &amp; AI context
                    </h3>
                    {typeof selectedOcc.aiDeploymentDepthScore?.value === 'number' ? (
                      <div className="space-y-2">
                        <p className="text-sm text-[var(--text-primary)]">
                          {level === 'detailed'
                            ? 'Figure 5.12 (p. 97) AI deployment depth index: '
                            : 'Expected AI use depth (0–5 scale, Figure 5.12, p. 97): '}
                          <strong className="font-tabular">
                            ~{selectedOcc.aiDeploymentDepthScore.value} / 5
                          </strong>{' '}
                          <span className="text-xs text-[var(--text-muted)]">
                            {level === 'detailed' ? '(geometry estimate)' : '(chart estimate)'}
                          </span>
                        </p>
                        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                          Measures expected depth of AI task or workflow integration—never an
                          individual AI replacement probability or job-loss prediction.
                        </p>
                        <SourceCitation records={[selectedOcc.aiDeploymentDepthScore]} />
                      </div>
                    ) : (
                      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                        {level === 'detailed'
                          ? 'This occupation is not individually labelled on Figure 5.12 (p. 97; 45 dots are anonymous and kept unassigned per VL-004). Absence from that chart does not mean AI will leave this work unchanged.'
                          : 'This job is not individually named on the report’s AI chart (45 dots are unnamed). Being absent does not mean AI will leave this work unchanged.'}
                      </p>
                    )}

                    <div className="border-t border-[var(--border-subtle)] pt-3">
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        {level === 'detailed'
                          ? 'Modeled career transition pathways (Figure 4.7, pp. 72, 77):'
                          : 'Potential career transitions identified by the model (Figure 4.7):'}
                      </p>
                      {transitionRecord ? (
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
                          Group: <strong>{transitionRecord.row.tier}</strong> · Matching growing
                          jobs in model: <strong>{transitionRecord.row.viable2027 ?? 'N/A'}</strong>{' '}
                          (2027) → <strong>{transitionRecord.row.viable2032 ?? 'N/A'}</strong>{' '}
                          (2032). Zero modeled transitions never means zero real-world options
                          {level === 'detailed' ? ' (US O*NET model, VL-008)' : ''}.{' '}
                          <Link
                            to={`/transitions?role=${encodeURIComponent(selectedOcc.id)}`}
                            className="font-semibold text-[var(--accent-primary)] underline"
                          >
                            Inspect in Transitions Explorer
                          </Link>
                          .
                        </p>
                      ) : (
                        <p className="mt-1 text-xs text-[var(--text-secondary)]">
                          Not included in the 27-job transition model (which focuses only on
                          selected shrinking starting roles). Visit{' '}
                          <Link
                            to="/transitions"
                            className="font-semibold text-[var(--accent-primary)] underline"
                          >
                            Career Transitions Explorer
                          </Link>{' '}
                          to understand transferable skills and mobility context.
                        </p>
                      )}
                    </div>
                  </section>
                </div>

                {/* Selected Economy Context (Optional) */}
                {selectedEconomy && (
                  <aside className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--accent-primary-soft)]/30 p-4 text-sm">
                    <p className="font-semibold text-[var(--text-primary)]">
                      Economy context (separate survey pool): {selectedEconomy.name}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      Expected labour churn: <strong>{selectedEconomy.metrics.labourChurnPct.value}%</strong> ·
                      Core skills expected to change: <strong>{selectedEconomy.metrics.skillDisruptionPct.value}%</strong> ·
                      Planned workforce training: <strong>{selectedEconomy.metrics.upskillingPlannedPct.value}%</strong>.
                      Reflects large employers operating locally in {selectedEconomy.name}, not
                      occupation-specific numbers for {selectedOcc.name}.{' '}
                      <Link
                        to={`/economies/${selectedEconomy.slug}`}
                        className="font-semibold text-[var(--accent-primary)] underline"
                      >
                        Open full profile
                      </Link>
                    </p>
                  </aside>
                )}

                {/* What the Report Cannot Tell You */}
                <aside className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-recessed)]/50 p-4 sm:p-5">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                    <AlertCircle aria-hidden="true" className="h-4 w-4 text-[var(--text-muted)]" />
                    What the report cannot tell you
                  </h3>
                  <ul className="mt-2 grid gap-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:grid-cols-2">
                    <li>• Local salaries, living costs, or take-home pay</li>
                    <li>• City-level job vacancies or hiring probabilities</li>
                    <li>• Licensing rules, accreditation, or visa requirements</li>
                    <li>• Personal suitability, strengths, or guaranteed job security</li>
                  </ul>
                </aside>

                <div className="flex flex-wrap gap-3 text-xs">
                  <Link
                    to={`/jobs/${selectedOcc.id}`}
                    className="inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                  >
                    Open full occupation profile
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/ai"
                    className="inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                  >
                    Explore AI &amp; Automation
                  </Link>
                  <Link
                    to="/stories"
                    className="inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                  >
                    <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
                    Read Interactive Stories
                  </Link>
                </div>
              </Container>
            </SectionBand>
          )}

          {/* 4. Optional Skills Exploration Filter + Broader Training Context */}
          <SectionBand surface="primary" id="skills-and-training" className="py-10">
            <Container className="space-y-8">
              {skillsData && skillSummary && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div className="space-y-1.5">
                      <span className="inline-block rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                        Global survey context · Not occupation-specific
                      </span>
                      <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                        Explore skills employers value globally
                      </h2>
                      <p className="editorial-measure text-sm text-[var(--text-secondary)]">
                        These 34 skills reflect findings across all surveyed large employers
                        worldwide—not recommendations for{' '}
                        {selectedOcc ? selectedOcc.name : 'any single job'} or changes from any
                        optional country filter. Selecting skills below is an optional interest
                        filter; this site does not test personal ability or calculate skills gaps.
                      </p>
                    </div>
                    {selectedSkillIds.length > 0 && (
                      <Link
                        to={`/compare?type=skill&ids=${encodeURIComponent(selectedSkillIds.slice(0, 4).join(','))}`}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-3 text-xs font-semibold text-[var(--accent-primary)]"
                      >
                        Compare selected skills ({Math.min(4, selectedSkillIds.length)})
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {skillsData.skills.map((sk) => {
                      const active = selectedSkillIds.includes(sk.id);
                      return (
                        <button
                          key={sk.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleSkillInterest(sk.id)}
                          className={`min-h-8 rounded-[var(--radius-sm)] border px-2.5 text-xs font-medium ${
                            active
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {sk.name}
                        </button>
                      );
                    })}
                  </div>

                  {skillSummary.selected.length > 0 && (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {skillSummary.selected.map((sk) => (
                        <div
                          key={sk.id}
                          className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
                        >
                          <p className="font-semibold text-[var(--text-primary)]">{sk.name}</p>
                          <p className="mt-1 text-[var(--text-secondary)]">
                            Core 2027: <strong className="font-tabular">{sk.coreShare2027Pct.value}%</strong> ·
                            Rising: <strong className="font-tabular">{sk.increasingUsePct.value}%</strong>
                          </p>
                          {sk.excludedFromOnetPathways && (
                            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                              {level === 'detailed'
                                ? 'Excluded from Ch. 4 O*NET model (VL-008).'
                                : 'Not included in the Chapter 4 transition model.'}
                            </p>
                          )}
                          <Link
                            to={`/skills/${sk.id}`}
                            className="mt-2 inline-block font-semibold text-[var(--accent-primary)] hover:underline"
                          >
                            View skill profile →
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {training100 && (
                <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h2 className="flex items-center gap-2 font-editorial text-xl font-semibold text-[var(--text-primary)]">
                        <GraduationCap aria-hidden="true" className="h-5 w-5 text-[var(--accent-primary)]" />
                        Broader workforce training context (not a personal prediction)
                      </h2>
                      <p className="editorial-measure text-xs leading-relaxed text-[var(--text-secondary)]">
                        Across every 100 covered formal workers at surveyed large employers (Fig
                        3.15, p. 58): <strong>{training100.needTrainingCount}</strong> are expected
                        to need training ({training100.buckets[1]?.count ?? 31} updated inside their
                        role, {training100.buckets[2]?.count ?? 19} retrained for a different role,
                        and <strong>{training100.unmetCount}</strong> unlikely to receive it—
                        {training100.conditionalUnmetSharePct}% derived share of those needing
                        training). This does not assign any individual a 64% chance of needing
                        training.
                      </p>
                    </div>
                    <Link
                      to="/workforce#training-100"
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      Open 100-worker explorer
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </Container>
          </SectionBand>
        </>
      )}
    </div>
  );
}
