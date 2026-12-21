import { ArrowRight, BookOpen, Compass, HelpCircle, Layers, Loader2, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SearchInput } from '@/components/ui/Controls';
import { Dialog } from '@/components/ui/Disclosure';
import { CANONICAL_ROUTES } from '@/config/routes';
import { loadPart1Dataset } from '@/lib/data/client';
import { loadGeoExplorerIndex } from '@/lib/data/stage7aGeoAdapter';
import { loadSectorExplorerIndex } from '@/lib/data/stage7bSectorAdapter';
import {
  createSearchFuse,
  enrichSearchEntries,
  rankSearchResults,
  type RankedSearchResult,
  type SearchIndexItem,
} from '@/lib/search/searchEngine';
import { useUiStore } from '@/stores/useUiStore';

const UPCOMING_ROUTE_IDS = new Set(['RT-SEARCH']);

const STATIC_ROUTE_ENTRIES: SearchIndexItem[] = CANONICAL_ROUTES.filter(
  (r) => !r.path.includes(':') && r.path !== '/',
).map((r) => ({
  id: r.routeId,
  title: r.titleTemplate.split(' | ')[0] ?? r.path,
  subtitle: r.purpose,
  aliases:
    r.routeId === 'RT-AI'
      ? ['ai automation', 'augmentation', 'agentic', 'generative ai', 'deployment depth', 'task simulator', 'adp', 'handshake']
      : r.routeId === 'RT-JOBS'
        ? ['jobs', 'occupations', 'careers', 'employment']
        : r.routeId === 'RT-SKILLS'
          ? ['skills', 'reskilling', 'upskilling', 'training']
      : r.routeId === 'RT-ECONOMIES'
        ? ['countries', 'economies', 'world map']
      : r.routeId === 'RT-NAVIGATOR'
        ? ['career navigator', 'explore my job', 'career exploration', 'my occupation', 'different career']
      : r.routeId === 'RT-COMPARE'
        ? ['compare', 'comparison centre', 'side by side', 'compare jobs', 'compare countries', 'compare industries', 'compare skills']
        : r.routeId === 'RT-TRANSITIONS'
          ? [
              'career transitions',
              'change careers',
              'job mobility',
              'transferable skills',
              'bridging skills',
              'switching jobs',
              'pathways',
              'start from zero',
              'reskilling',
            ]
        : r.routeId === 'RT-REPORT'
          ? ['report library', 'chapters', 'table of contents', 'figures', 'tables', 'boxes', '345 pages']
        : r.routeId === 'RT-GLOSSARY'
          ? ['glossary', 'definitions', 'terms', 'dictionary', 'plain language']
        : r.routeId === 'RT-METHODOLOGY'
          ? ['methodology', 'how research works', 'survey sample', '1568 employers', 'weighting']
        : r.routeId === 'RT-SOURCES'
          ? ['sources', 'verification ledger', 'provenance', 'limitations', 'copyright', 'vl-001']
        : r.routeId === 'RT-WORKFORCE'
          ? [
              'workforce strategies',
              'reskilling',
              'upskilling',
              'training',
              '100 workers',
              'employer plans',
              'redeployment',
              'skills gap',
              'talent availability',
              'public policy',
              'retention',
            ]
          : undefined,
  category: 'Explorer',
  href: r.path,
  upcoming: UPCOMING_ROUTE_IDS.has(r.routeId),
}));

const INITIAL_SAMPLE_CHIPS = [
  'Nurses',
  'Farmer',
  'Retail worker',
  'Driver',
  'Nigeria',
  'Will AI take my job?',
];

type LoadSliceState = 'idle' | 'loading' | 'ready' | 'error';

export function SearchModal() {
  const navigate = useNavigate();
  const { isSearchModalOpen, setSearchModalOpen } = useUiStore();
  const [query, setQuery] = useState('');
  const [dynamicEntries, setDynamicEntries] = useState<SearchIndexItem[]>([]);
  const [geoState, setGeoState] = useState<LoadSliceState>('idle');
  const [sectorState, setSectorState] = useState<LoadSliceState>('idle');
  const [part1State, setPart1State] = useState<LoadSliceState>('idle');

  const fetchedGeoRef = useRef(false);
  const fetchedSectorRef = useRef(false);
  const fetchedPart1Ref = useRef(false);
  const fetchedStoriesRef = useRef(false);

  const loadAllSlices = useCallback((forceRetry = false) => {
    if (forceRetry || !fetchedStoriesRef.current) {
      fetchedStoriesRef.current = true;
      import('@/lib/stories/storyCatalog')
        .then(({ STORY_CATALOG }) => {
          const storyItems: SearchIndexItem[] = STORY_CATALOG.map((s) => ({
            id: `story-${s.storyId}`,
            title: s.title,
            subtitle: `${s.categories[0]} · ${s.estimatedMinutes} min visual essay`,
            aliases: [s.question, ...s.keywords],
            category: 'Story' as const,
            href: `/stories/${s.slug}`,
          }));
          setDynamicEntries((prev) => {
            const ids = new Set(prev.map((p) => p.id));
            return [...prev, ...storyItems.filter((st) => !ids.has(st.id))];
          });
        })
        .catch(() => {
          fetchedStoriesRef.current = false;
        });
    }
    if (forceRetry || !fetchedGeoRef.current) {
      fetchedGeoRef.current = true;
      setGeoState('loading');
      loadGeoExplorerIndex()
        .then((geoIndex) => {
          const geoItems: SearchIndexItem[] = [
            ...geoIndex.economies.map((e) => ({
              id: `econ-${e.slug}`,
              title: e.name,
              subtitle: `${e.reportRegion ?? 'Covered Economy'} · ${e.metrics.labourChurnPct.value}% job change`,
              aliases: [e.canonicalName ?? '', e.isoAlpha3 ?? '', ...e.aliases].filter(Boolean),
              category: 'Economy' as const,
              href: `/economies/${e.slug}`,
            })),
            ...geoIndex.regions.map((r) => ({
              id: `reg-${r.slug}`,
              title: r.name,
              subtitle: `WEF Region (HQ-weighted) · ${r.metrics.labourChurnPct.value}% job change`,
              category: 'Region' as const,
              href: `/regions/${r.slug}`,
            })),
          ];
          setDynamicEntries((prev) => {
            const ids = new Set(prev.map((p) => p.id));
            return [...geoItems.filter((g) => !ids.has(g.id)), ...prev];
          });
          setGeoState('ready');
        })
        .catch(() => {
          fetchedGeoRef.current = false;
          setGeoState('error');
        });
    }

    if (forceRetry || !fetchedSectorRef.current) {
      fetchedSectorRef.current = true;
      setSectorState('loading');
      loadSectorExplorerIndex()
        .then((sectorIndex) => {
          const sectorItems: SearchIndexItem[] = [
            ...sectorIndex.industries.map((ind) => ({
              id: `ind-${ind.slug}`,
              title: ind.name,
              subtitle: `Industry (${ind.relatedClusterNames[0] ?? ind.categoryGroup}) · ${ind.metrics.labourChurnPct.value}% job change`,
              aliases: [...ind.aliases, ...ind.relatedClusterNames].filter(Boolean),
              category: 'Industry' as const,
              href: `/industries/${ind.slug}`,
            })),
            ...sectorIndex.clusters.map((cl) => ({
              id: `clust-${cl.slug}`,
              title: cl.name,
              subtitle: `Table A1 Cluster (${cl.relatedIndustrySlugs.length} industries) · ${cl.metrics.labourChurnPct.value}% job change`,
              aliases: [...cl.aliases, ...cl.relatedIndustryNames].filter(Boolean),
              category: 'Cluster' as const,
              href: `/clusters/${cl.slug}`,
            })),
          ];
          setDynamicEntries((prev) => {
            const ids = new Set(prev.map((p) => p.id));
            return [...sectorItems.filter((s) => !ids.has(s.id)), ...prev];
          });
          setSectorState('ready');
        })
        .catch(() => {
          fetchedSectorRef.current = false;
          setSectorState('error');
        });
    }

    if (forceRetry || !fetchedPart1Ref.current) {
      fetchedPart1Ref.current = true;
      setPart1State('loading');
      Promise.all([
        loadPart1Dataset('report-structure'),
        import('@/lib/stage11/glossaryEditorial'),
        import('@/lib/stage11/verificationLedgerPublic'),
      ])
        .then(([repStruct, glEd, vlMod]) => {
          const stage11Items: SearchIndexItem[] = [
            ...repStruct.artifacts.map((a) => ({
              id: `report-art-${a.id}`,
              title: `${a.label}: ${a.title}`,
              subtitle: `Report ${a.kind} · pp. ${a.pages.join(', ')}`,
              aliases: [a.id, a.label],
              category: 'Report' as const,
              href: `/report/${a.sectionId}/${a.id}`,
            })),
            ...glEd.EDITORIAL_GLOSSARY_TERMS.map((g) => ({
              id: `glossary-ed-${g.id}`,
              title: g.term,
              subtitle: g.standard,
              aliases: [g.abbreviation ?? '', ...(g.aliases ?? [])].filter(Boolean),
              category: 'Glossary' as const,
              href: `/glossary#${g.id}`,
            })),
            ...vlMod.PUBLIC_VERIFICATION_LEDGER.map((v) => ({
              id: `ledger-${v.id}`,
              title: `${v.id}: ${v.title}`,
              subtitle: v.plainExplanation,
              aliases: [v.id, v.category],
              category: 'Source' as const,
              href: `/sources#${v.id}`,
            })),
          ];
          setDynamicEntries((prev) => {
            const ids = new Set(prev.map((p) => p.id));
            return [...prev, ...stage11Items.filter((it) => !ids.has(it.id))];
          });
        })
        .catch(() => {
          // Non-blocking optional slice
        });
      Promise.all([
        loadPart1Dataset('glossary'),
        loadPart1Dataset('macrotrends'),
        loadPart1Dataset('occupations'),
        loadPart1Dataset('skills'),
      ])
        .then(([glossary, macro, jobs, skills]) => {
          const part1Items: SearchIndexItem[] = [
            ...macro.trends.map((t) => ({
              id: `trend-${t.id}`,
              title: t.name,
              subtitle: `${t.familyName} · ${t.citationSharePct.value}% citing`,
              category: 'Macrotrend' as const,
              href: `/trends/${t.id}`,
            })),
            ...jobs.occupations.map((o) => ({
              id: `occ-${o.id}`,
              title: o.name,
              subtitle: `${o.outlookGroup} · #${o.rankByNetGrowthPct} by net %`,
              category: 'Occupation' as const,
              href: `/jobs/${o.id}`,
            })),
            ...skills.skills.map((s) => ({
              id: `skill-${s.id}`,
              title: s.name,
              subtitle: `${s.category} · ${s.quadrant2032}`,
              category: 'Skill' as const,
              href: `/skills/${s.id}`,
            })),
            ...glossary.terms.map((t) => ({
              id: `glossary-${t.id}`,
              title: t.term,
              subtitle: t.level2Simplified,
              category: 'Glossary' as const,
              href: `/glossary#${t.id}`,
            })),
          ];
          setDynamicEntries((prev) => {
            const ids = new Set(prev.map((p) => p.id));
            return [...prev, ...part1Items.filter((p) => !ids.has(p.id))];
          });
          setPart1State('ready');
        })
        .catch(() => {
          fetchedPart1Ref.current = false;
          setPart1State('error');
        });
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(!useUiStore.getState().isSearchModalOpen);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setSearchModalOpen]);

  useEffect(() => {
    if (!isSearchModalOpen) return;
    loadAllSlices(false);
  }, [isSearchModalOpen, loadAllSlices]);

  const entries = useMemo(
    () => enrichSearchEntries([...STATIC_ROUTE_ENTRIES, ...dynamicEntries]),
    [dynamicEntries],
  );

  const fuse = useMemo(() => createSearchFuse(entries), [entries]);

  const isLoadingAny =
    geoState === 'loading' || sectorState === 'loading' || part1State === 'loading';
  const hasAnyError =
    geoState === 'error' || sectorState === 'error' || part1State === 'error';
  const allErrored =
    geoState === 'error' && sectorState === 'error' && part1State === 'error';

  const rankedResults: RankedSearchResult[] = useMemo(() => {
    const q = query.trim();
    if (!q) {
      const liveExplorers = entries
        .filter((e) => e.category === 'Explorer' && !e.upcoming)
        .slice(0, 7);
      return liveExplorers.map((item) => ({
        item,
        tier: 'prefix_match' as const,
        matchReason: 'Live explorer',
        score: 70,
      }));
    }
    return rankSearchResults(q, entries, fuse, 10);
  }, [query, entries, fuse]);

  const handleSelect = (href: string) => {
    setSearchModalOpen(false);
    setQuery('');
    navigate(href);
  };

  const trimmedQuery = query.trim();

  return (
    <Dialog
      open={isSearchModalOpen}
      onClose={() => setSearchModalOpen(false)}
      title="Search FutureWork 2032"
      description="Jump to live explorers, 55 economies, 9 regions, 28 industries, 17 clusters, 25 macrotrends, 158 occupations, 34 skills, or ask everyday questions (Ctrl/⌘ + K)."
    >
      <div className="space-y-4">
        <SearchInput
          label="Search modules, jobs, skills, trends, and glossary terms"
          placeholder="Try 'Nurses', 'Farmer', 'Retail worker', 'Nigeria', or 'Will AI take my job?'..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onClear={() => setQuery('')}
        />

        {!trimmedQuery && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="mr-1 font-medium text-[var(--text-muted)]">Try searching:</span>
            {INITIAL_SAMPLE_CHIPS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setQuery(sample)}
                className="rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
              >
                {sample}
              </button>
            ))}
          </div>
        )}

        <div aria-live="polite" className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span>
            {isLoadingAny
              ? 'Loading occupations, skills, economies, and industries...'
              : allErrored
                ? 'Could not load dynamic search indexes.'
                : hasAnyError
                  ? `Partial search index loaded (${rankedResults.length} results shown)`
                  : trimmedQuery
                    ? `Showing ${rankedResults.length} match${rankedResults.length === 1 ? '' : 'es'} for "${trimmedQuery}"`
                    : 'Live modules ready to explore'}
          </span>
          {hasAnyError && (
            <button
              type="button"
              onClick={() => loadAllSlices(true)}
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <RefreshCw aria-hidden="true" className="h-3 w-3" />
              Retry
            </button>
          )}
        </div>

        <ul className="max-h-80 divide-y divide-[var(--border-subtle)] overflow-y-auto">
          {rankedResults.map(({ item, matchReason, tier }) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => handleSelect(item.href)}
                className="flex w-full items-center justify-between gap-3 px-2 py-2.5 text-left hover:bg-[var(--state-hover)]"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  {item.category === 'Glossary' || item.category === 'Story' ? (
                    <BookOpen aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
                  ) : item.category === 'Question Guide' ? (
                    <HelpCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--data-growth)]" />
                  ) : item.category === 'Explorer' ? (
                    <Compass aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                  ) : (
                    <Layers aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                  )}
                  <div className="min-w-0">
                    <span className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-[var(--text-primary)]">
                      <span>{item.title}</span>
                      {item.upcoming && (
                        <span className="rounded-[var(--radius-xs)] bg-[var(--bg-recessed)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                          Upcoming preview
                        </span>
                      )}
                    </span>
                    <span className="line-clamp-2 text-xs text-[var(--text-secondary)]">
                      {item.subtitle}
                    </span>
                    {(tier === 'exact_alias' ||
                      tier === 'related_concept' ||
                      tier === 'question_intent' ||
                      tier === 'fuzzy_match' ||
                      (tier === 'exact_title' && matchReason === 'Exact report reference')) && (
                      <span className="mt-0.5 block text-[11px] font-medium text-[var(--accent-primary)]">
                        {matchReason}
                      </span>
                    )}
                  </div>
                </div>
                <span className="flex shrink-0 items-center gap-1 rounded-[var(--radius-xs)] bg-[var(--bg-recessed)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                  {item.category}
                  <ArrowRight aria-hidden="true" className="h-3 w-3" />
                </span>
              </button>
            </li>
          ))}

          {rankedResults.length === 0 && isLoadingAny && (
            <li className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--text-secondary)]">
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-[var(--accent-primary)]" />
              Loading report occupations, skills, economies, and industries...
            </li>
          )}

          {rankedResults.length === 0 && !isLoadingAny && trimmedQuery && (
            <li className="space-y-2 py-6 text-center text-sm text-[var(--text-secondary)]">
              <p>
                {hasAnyError
                  ? `No matches found in available search indexes for “${trimmedQuery}”. Retry loading or try another term.`
                  : `No verified matches found for “${trimmedQuery}”.`}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Try everyday terms like &ldquo;Farmer&rdquo;, &ldquo;Retail worker&rdquo;,
                &ldquo;Nurses&rdquo;, &ldquo;Driver&rdquo;, &ldquo;Nigeria&rdquo;, or
                questions like &ldquo;Will AI take my job?&rdquo;.
              </p>
            </li>
          )}
        </ul>
      </div>
    </Dialog>
  );
}
