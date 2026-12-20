import type { ProfileRecord } from '@schemas/part2';
import { ArrowDown, ArrowRight, ArrowUp, GitCompareArrows, Plus, Search, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChartFrame } from '@/components/charts/ChartFrame';
import {
  PercentageAxisTicks,
  PercentageBarTrack,
} from '@/components/charts/HorizontalScaleTrack';
import { EmptyState, ErrorFallback, SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { GeoComparisonPanel } from '@/components/profiles/GeoComparisonPanel';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import {
  loadPart1Dataset,
  loadPart2Profile,
  type Part1DatasetMap,
} from '@/lib/data/client';
import { checkComparisonCompatibility, type ComparableDomain } from '@/lib/data/compatibility';
import { loadGeoExplorerIndex, type GeoExplorerIndex } from '@/lib/data/stage7aGeoAdapter';
import { loadSectorExplorerIndex, type SectorExplorerIndex } from '@/lib/data/stage7bSectorAdapter';
import {
  buildCompareCentreSearchParams,
  buildComparisonObservations,
  buildOccupationComparisonRows,
  buildSkillComparisonRows,
  COMPARE_DOMAIN_LABELS,
  COMPARE_DOMAINS,
  getShortPrecisionLabel,
  isEstimatedPrecision,
  MAX_COMPARE_CENTRE_ITEMS,
  parseCompareCentreParams,
} from '@/lib/stage10/compareAdapter';
import {
  getCompatibleMetricsForDomain,
  getMetricDefinition,
} from '@/lib/stage10/metricRegistry';
import {
  OCCUPATION_SORT_OPTIONS,
  sortOccupations,
  type OccupationSortMode,
} from '@/lib/stage10/navigatorAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { ProfileType, ProvenanceRecord } from '@/types';

const NEUTRAL_PRESETS: { label: string; domain: ComparableDomain; ids: string[]; metric: string }[] = [
  {
    label: 'Nurses, Farming & Construction (millions)',
    domain: 'occupation',
    ids: ['nurses', 'agricultural-workers', 'construction-trades-workers'],
    metric: 'occ_net_millions',
  },
  {
    label: 'Nigeria, Brazil & Germany',
    domain: 'economy',
    ids: ['nigeria', 'brazil', 'germany'],
    metric: 'profile_labour_churn_pct',
  },
  {
    label: 'Care, Retail & Manufacturing',
    domain: 'industry',
    ids: [
      'care-personal-and-social-services',
      'consumer-goods-retail-and-wholesale',
      'industrial-solutions-and-manufacturing',
    ],
    metric: 'profile_labour_churn_pct',
  },
  {
    label: 'AI literacy, Resilience & Analytical thinking',
    domain: 'skill',
    ids: ['ai-literacy', 'agility-flexibility-and-resilience', 'analytical-and-systems-thinking'],
    metric: 'skill_core_2027_pct',
  },
];

export default function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const level = usePreferencesStore((s) => s.explanationLevel);

  const [jobsData, setJobsData] = useState<Part1DatasetMap['occupations'] | null>(null);
  const [skillsData, setSkillsData] = useState<Part1DatasetMap['skills'] | null>(null);
  const [transitionsData, setTransitionsData] = useState<Part1DatasetMap['job-transitions'] | null>(null);
  const [geoIndex, setGeoIndex] = useState<GeoExplorerIndex | null>(null);
  const [sectorIndex, setSectorIndex] = useState<SectorExplorerIndex | null>(null);
  const [baseError, setBaseError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const [profileFetchState, setProfileFetchState] = useState<{
    key: string;
    records: ProfileRecord[];
    error: string | null;
  }>({ key: '', records: [], error: null });
  const [pickerQuery, setPickerQuery] = useState('');
  const [occSortMode, setOccSortMode] = useState<OccupationSortMode>('alphabetical');
  const [visibleCount, setVisibleCount] = useState(18);
  const resultsAnchorRef = useRef<HTMLDivElement | null>(null);
  const pickerInputRef = useRef<HTMLInputElement | null>(null);

  const scrollToElement = (el: HTMLElement | null) => {
    if (!el) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
  };

  useEffect(() => {
    document.title = 'Comparison Centre — FutureWork 2032';
  }, []);

  // Load lightweight directory indexes lazily on mount (never all 109 Part II profiles!)
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      loadPart1Dataset('occupations'),
      loadPart1Dataset('skills'),
      loadPart1Dataset('job-transitions'),
      loadGeoExplorerIndex(),
      loadSectorExplorerIndex(),
    ])
      .then(([jobs, skills, trans, geo, sec]) => {
        if (cancelled) return;
        setJobsData(jobs);
        setSkillsData(skills);
        setTransitionsData(trans);
        setGeoIndex(geo);
        setSectorIndex(sec);
        setBaseError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setBaseError(err instanceof Error ? err.message : 'Unable to load comparison directories.');
      });
    return () => {
      cancelled = true;
    };
  }, [retryToken]);

  const validIdsByDomain = useMemo(() => {
    const map: Partial<Record<ComparableDomain, ReadonlySet<string>>> = {};
    if (jobsData) map.occupation = new Set(jobsData.occupations.map((o) => o.id));
    if (skillsData) map.skill = new Set(skillsData.skills.map((s) => s.id));
    if (geoIndex) {
      map.economy = new Set(geoIndex.economies.map((e) => e.slug));
      map.region = new Set(geoIndex.regions.map((r) => r.slug));
    }
    if (sectorIndex) {
      map.industry = new Set(sectorIndex.industries.map((i) => i.slug));
      map.industry_cluster = new Set(sectorIndex.clusters.map((c) => c.slug));
    }
    return map;
  }, [jobsData, skillsData, geoIndex, sectorIndex]);

  const parsed = useMemo(
    () => parseCompareCentreParams(searchParams, validIdsByDomain),
    [searchParams, validIdsByDomain],
  );

  const isProfileDomain =
    parsed.domain === 'economy' ||
    parsed.domain === 'region' ||
    parsed.domain === 'industry' ||
    parsed.domain === 'industry_cluster';

  const profileRequestKey =
    isProfileDomain && parsed.ids.length > 0
      ? `${parsed.domain}:${parsed.ids.join(',')}:${retryToken}`
      : '';

  // Fetch ONLY the selected <=4 Part II profiles on demand with stale-request guard
  useEffect(() => {
    if (!profileRequestKey) return;
    let cancelled = false;
    const pType = parsed.domain as ProfileType;
    Promise.all(parsed.ids.map((slug) => loadPart2Profile(pType, slug)))
      .then((records) => {
        if (cancelled) return;
        setProfileFetchState({ key: profileRequestKey, records, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        setProfileFetchState({
          key: profileRequestKey,
          records: [],
          error: err instanceof Error ? err.message : 'Unable to load selected profiles.',
        });
      });
    return () => {
      cancelled = true;
    };
  }, [profileRequestKey, parsed.domain, parsed.ids]);

  const profilesLoading = Boolean(profileRequestKey && profileFetchState.key !== profileRequestKey);
  const profileRecords =
    profileRequestKey && profileFetchState.key === profileRequestKey ? profileFetchState.records : [];
  const profilesError =
    profileRequestKey && profileFetchState.key === profileRequestKey ? profileFetchState.error : null;

  const updateState = (next: {
    domain?: ComparableDomain;
    ids?: string[];
    metricId?: string;
    showBenchmark?: boolean;
  }) => {
    const targetDomain = next.domain ?? parsed.domain;
    const defaultMetric = getCompatibleMetricsForDomain(targetDomain)[0]!.metricId;
    const targetMetric =
      getMetricDefinition(targetDomain, next.metricId ?? parsed.metricId)?.metricId ??
      defaultMetric;
    const params = buildCompareCentreSearchParams(searchParams, {
      domain: targetDomain,
      ids: next.ids ?? parsed.ids,
      metricId: targetMetric,
      showBenchmark: next.showBenchmark ?? parsed.showBenchmark,
    });
    setSearchParams(params, { replace: false });
  };

  const directoryItems = useMemo(() => {
    if (parsed.domain === 'occupation' && jobsData) {
      return sortOccupations(jobsData.occupations, occSortMode).map((o) => {
        const outlookLabel = o.outlookGroup.charAt(0).toUpperCase() + o.outlookGroup.slice(1);
        let metricSuffix = '';
        if (occSortMode === 'growth_pct_desc' || occSortMode === 'decline_pct_desc') {
          if (typeof o.netGrowthPct?.value === 'number') {
            metricSuffix = ` · ${o.netGrowthPct.precision === 'geometry_estimated' ? '~' : ''}${o.netGrowthPct.value > 0 ? '+' : ''}${o.netGrowthPct.value}%`;
          }
        } else if (occSortMode === 'net_millions_desc' || occSortMode === 'net_millions_asc') {
          metricSuffix =
            typeof o.absNetMillions?.value === 'number'
              ? ` · ~${o.absNetMillions.value > 0 ? '+' : ''}${o.absNetMillions.value}M`
              : ' · Not in Top 15';
        }
        return {
          id: o.id,
          name: o.name,
          subtitle: `${o.jobFamily ? `${o.jobFamily} · ` : ''}${outlookLabel}${metricSuffix}`,
        };
      });
    }
    if (parsed.domain === 'skill' && skillsData) {
      return [...skillsData.skills]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((s) => ({
          id: s.id,
          name: s.name,
          subtitle: s.category,
        }));
    }
    if (parsed.domain === 'economy' && geoIndex) {
      return [...geoIndex.economies]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((e) => ({
          id: e.slug,
          name: e.name,
          subtitle: e.reportRegion ?? 'Economy',
        }));
    }
    if (parsed.domain === 'region' && geoIndex) {
      return [...geoIndex.regions]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((r) => ({
          id: r.slug,
          name: r.name,
          subtitle: level === 'detailed' ? 'HQ-weighted region' : 'Weighted by company headquarters',
        }));
    }
    if (parsed.domain === 'industry' && sectorIndex) {
      return [...sectorIndex.industries]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((i) => ({
          id: i.slug,
          name: i.name,
          subtitle: i.categoryGroup,
        }));
    }
    if (parsed.domain === 'industry_cluster' && sectorIndex) {
      return [...sectorIndex.clusters]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((c) => ({
          id: c.slug,
          name: c.name,
          subtitle: level === 'detailed' ? 'Table A1 cluster' : 'Industry cluster',
        }));
    }
    return [];
  }, [parsed.domain, jobsData, skillsData, geoIndex, sectorIndex, occSortMode, level]);

  const allMatchingDirectory = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return directoryItems.filter((item) =>
      !q ? true : item.name.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q),
    );
  }, [directoryItems, pickerQuery]);

  const filteredDirectory = useMemo(
    () => allMatchingDirectory.slice(0, visibleCount),
    [allMatchingDirectory, visibleCount],
  );

  const compatibleMetrics = useMemo(
    () => getCompatibleMetricsForDomain(parsed.domain),
    [parsed.domain],
  );
  const activeMetric =
    getMetricDefinition(parsed.domain, parsed.metricId) ?? compatibleMetrics[0]!;

  const comparisonRows = useMemo(() => {
    if (parsed.domain === 'occupation' && jobsData) {
      return buildOccupationComparisonRows(parsed.ids, activeMetric.metricId, jobsData, transitionsData);
    }
    if (parsed.domain === 'skill' && skillsData) {
      return buildSkillComparisonRows(parsed.ids, activeMetric.metricId, skillsData);
    }
    return [];
  }, [parsed.domain, parsed.ids, activeMetric.metricId, jobsData, skillsData, transitionsData]);

  const observations = useMemo(
    () => buildComparisonObservations(comparisonRows, activeMetric),
    [comparisonRows, activeMetric],
  );

  const toggleEntity = (id: string) => {
    if (parsed.ids.includes(id)) {
      updateState({ ids: parsed.ids.filter((x) => x !== id) });
    } else if (parsed.ids.length < MAX_COMPARE_CENTRE_ITEMS) {
      updateState({ ids: [...parsed.ids, id] });
    }
  };

  const incompatibleCheck = parsed.incompatiblePairAttempted
    ? checkComparisonCompatibility(parsed.domain, parsed.incompatiblePairAttempted as ComparableDomain)
    : null;

  const isLoadingBase = !jobsData && !baseError;

  const maxAbsScale = useMemo(() => {
    const vals = comparisonRows
      .map((r) => (r.value !== null ? Math.abs(r.value) : 0));
    const peak = vals.length > 0 ? Math.max(...vals) : 0;
    if (activeMetric.maxScale) return activeMetric.maxScale;
    if (activeMetric.unit === 'M') return Math.max(5, Math.ceil(peak / 2) * 2);
    return Math.max(10, Math.ceil(peak / 10) * 10);
  }, [comparisonRows, activeMetric]);

  return (
    <div className="min-w-0">
      {/* Header */}
      <SectionBand surface="canvas" className="border-b border-[var(--border-subtle)] py-10 sm:py-14">
        <Container className="space-y-6">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--accent-primary)]">
              <GitCompareArrows aria-hidden="true" className="h-3.5 w-3.5" />
              Comparison Centre · Compatible Metrics Only
            </span>
            <h1 className="font-editorial text-3xl font-semibold leading-tight tracking-tight text-[var(--text-primary)] sm:text-5xl">
              Compare jobs, skills, economies, and industries fairly
            </h1>
            <p className="editorial-measure text-base leading-relaxed text-[var(--text-secondary)]">
              {level === 'eli5'
                ? 'Pick up to 4 items of the same kind to compare side by side. We keep incompatible numbers apart so charts stay honest.'
                : level === 'detailed'
                  ? 'Enforces centralized compatibility rules (comparison-compatibility.json, VL-002, VL-009, VL-019): identical entity domain, unit, horizon, and denominator. Up to 4 entities per shareable URL (?type=&ids=&metric=).'
                  : 'Compare up to 4 occupations, skills, economies, regions, industries, or clusters using validated, compatible metrics—with source citations and honest handling of missing values.'}
            </p>
          </div>

          {/* Domain Selector */}
          <div
            role="group"
            aria-label="Comparison entity type"
            className="flex flex-wrap gap-2"
          >
            {COMPARE_DOMAINS.map((domain) => {
              const info = COMPARE_DOMAIN_LABELS[domain];
              const active = parsed.domain === domain;
              return (
                <button
                  key={domain}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setPickerQuery('');
                    setVisibleCount(18);
                    setOccSortMode('alphabetical');
                    updateState({ domain, ids: [] });
                  }}
                  className={`min-h-9 rounded-[var(--radius-sm)] border px-3 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {info.plural}{' '}
                  <span className="text-[var(--text-muted)]">
                    ({level === 'detailed' ? info.detailedBadge : info.badge})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Opt-in Neutral Presets */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-[var(--text-muted)]">Optional examples:</span>
            {NEUTRAL_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setPickerQuery('');
                  setVisibleCount(18);
                  updateState({
                    domain: preset.domain,
                    ids: preset.ids,
                    metricId: preset.metric,
                  });
                }}
                className="rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </Container>
      </SectionBand>

      {baseError ? (
        <SectionBand surface="primary" className="py-10">
          <Container>
            <ErrorFallback
              title="Unable to load comparison directories"
              message={baseError}
              onRetry={() => {
                setBaseError(null);
                setRetryToken((n) => n + 1);
              }}
            />
          </Container>
        </SectionBand>
      ) : isLoadingBase ? (
        <SectionBand surface="primary" className="py-10">
          <Container>
            <SkeletonBlock heightClass="h-64" label="Loading comparison directories" />
          </Container>
        </SectionBand>
      ) : (
        <SectionBand surface="primary" className="py-10">
          <Container className="space-y-6">
            {/* Guard Banners for Invalid / Excess / Incompatible Params */}
            {incompatibleCheck && !incompatibleCheck.compatible && (
              <StatusBanner tone="caution" title="Incompatible cross-type comparison blocked">
                {incompatibleCheck.reason}
              </StatusBanner>
            )}
            {parsed.invalidIdsDropped.length > 0 && (
              <StatusBanner tone="caution" title="Invalid identifier ignored">
                Skipped unknown {COMPARE_DOMAIN_LABELS[parsed.domain].singular.toLowerCase()} ID(s):{' '}
                {parsed.invalidIdsDropped.join(', ')}.
              </StatusBanner>
            )}
            {parsed.excessIdsDropped > 0 && (
              <StatusBanner tone="info" title={`Limited to ${MAX_COMPARE_CENTRE_ITEMS} entities`}>
                Ignored {parsed.excessIdsDropped} extra item(s) to keep charts readable and accessible.
              </StatusBanner>
            )}

            {/* Selected Slots Bar */}
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    Selected ({parsed.ids.length}/{MAX_COMPARE_CENTRE_ITEMS}):
                  </span>
                  {parsed.ids.length === 0 ? (
                    <span className="text-xs text-[var(--text-muted)]">
                      None selected yet—pick 2 to {MAX_COMPARE_CENTRE_ITEMS} items below.
                    </span>
                  ) : (
                    parsed.ids.map((id) => {
                      const entry = directoryItems.find((d) => d.id === id);
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-2.5 py-1 text-xs font-medium text-[var(--accent-primary)]"
                        >
                          {entry?.name ?? id}
                          <button
                            type="button"
                            aria-label={`Remove ${entry?.name ?? id}`}
                            onClick={() => toggleEntity(id)}
                            className="rounded hover:opacity-75"
                          >
                            <X aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      );
                    })
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {parsed.ids.length >= 2 && (
                    <button
                      type="button"
                      onClick={() => scrollToElement(resultsAnchorRef.current)}
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-2.5 text-xs font-semibold text-[var(--accent-primary)] hover:opacity-90"
                    >
                      View comparison results
                      <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {parsed.ids.length >= 2 && (
                    <BookmarkButton
                      id={`compare-${parsed.domain}-${parsed.ids.join('-')}`}
                      route={`/compare?${searchParams.toString()}`}
                      title={`Compare ${parsed.ids.length} ${COMPARE_DOMAIN_LABELS[parsed.domain].plural}`}
                      category="chart"
                    />
                  )}
                  {parsed.ids.length > 0 && (
                    <button
                      type="button"
                      onClick={() => updateState({ ids: [] })}
                      className="inline-flex min-h-8 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--data-decline)]"
                    >
                      <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Directory Picker */}
            <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Add {COMPARE_DOMAIN_LABELS[parsed.domain].plural.toLowerCase()} (max{' '}
                  {MAX_COMPARE_CENTRE_ITEMS})
                </h2>
                <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                  {parsed.domain === 'occupation' && (
                    <div>
                      <label htmlFor="compare-occ-sort" className="sr-only">
                        Sort occupations
                      </label>
                      <select
                        id="compare-occ-sort"
                        value={occSortMode}
                        onChange={(e) => {
                          setOccSortMode(e.target.value as OccupationSortMode);
                          setVisibleCount(18);
                        }}
                        className="min-h-9 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
                      >
                        {OCCUPATION_SORT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            Sort: {level === 'eli5' ? opt.easyLabel : opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="relative w-full min-w-[180px] flex-1 sm:w-64 sm:flex-none">
                    <Search
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                    />
                    <label htmlFor="compare-picker-search" className="sr-only">
                      Search {COMPARE_DOMAIN_LABELS[parsed.domain].plural.toLowerCase()}
                    </label>
                    <input
                      ref={pickerInputRef}
                      id="compare-picker-search"
                      type="search"
                      value={pickerQuery}
                      onChange={(e) => {
                        setPickerQuery(e.target.value);
                        setVisibleCount(18);
                      }}
                      placeholder={`Filter ${COMPARE_DOMAIN_LABELS[parsed.domain].plural.toLowerCase()}...`}
                      className="min-h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-8 pr-8 text-xs text-[var(--text-primary)]"
                    />
                    {pickerQuery && (
                      <button
                        type="button"
                        aria-label="Clear comparison search"
                        onClick={() => {
                          setPickerQuery('');
                          setVisibleCount(18);
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                      >
                        <X aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                <span>
                  Showing <strong className="text-[var(--text-primary)]">{filteredDirectory.length}</strong>{' '}
                  of <strong className="text-[var(--text-primary)]">{allMatchingDirectory.length}</strong>{' '}
                  {COMPARE_DOMAIN_LABELS[parsed.domain].plural.toLowerCase()}
                  {parsed.domain === 'occupation'
                    ? ` (${(OCCUPATION_SORT_OPTIONS.find((o) => o.value === occSortMode) ?? OCCUPATION_SORT_OPTIONS[0]!).label})`
                    : ' (Alphabetical A–Z)'}
                </span>
                {parsed.domain === 'occupation' &&
                  (occSortMode === 'net_millions_desc' || occSortMode === 'net_millions_asc') && (
                    <span>
                      Missing Figure 2.3 million counts list last rather than as 0M.
                    </span>
                  )}
              </div>

              <div className="grid min-w-0 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {filteredDirectory.map((item) => {
                  const selected = parsed.ids.includes(item.id);
                  const disabled = !selected && parsed.ids.length >= MAX_COMPARE_CENTRE_ITEMS;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={disabled}
                      aria-pressed={selected}
                      onClick={() => toggleEntity(item.id)}
                      className={`flex min-w-0 w-full items-center justify-between gap-2 overflow-hidden rounded-[var(--radius-sm)] border px-3 py-2 text-left text-xs transition-colors ${
                        selected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                          : disabled
                            ? 'cursor-not-allowed border-[var(--border-subtle)] bg-[var(--bg-recessed)]/50 text-[var(--text-muted)] opacity-60'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{item.name}</span>
                        <span className="block truncate text-[11px] text-[var(--text-muted)]">
                          {item.subtitle}
                        </span>
                      </span>
                      {selected ? (
                        <X aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <Plus aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {allMatchingDirectory.length > filteredDirectory.length && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount((c) => Math.min(allMatchingDirectory.length, c + 18))
                    }
                    className="inline-flex min-h-8 items-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                  >
                    Show {Math.min(18, allMatchingDirectory.length - filteredDirectory.length)} more
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(allMatchingDirectory.length)}
                    className="inline-flex min-h-8 items-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    Show all ({allMatchingDirectory.length})
                  </button>
                </div>
              )}
            </div>

            {/* Active Comparison View */}
            {parsed.ids.length === 0 ? (
              <EmptyState
                title="Select items to begin comparing"
                description={`Choose at least 2 ${COMPARE_DOMAIN_LABELS[parsed.domain].plural.toLowerCase()} above—or click one of the optional cross-sector presets.`}
              />
            ) : isProfileDomain ? (
              <div
                ref={resultsAnchorRef}
                tabIndex={-1}
                className="scroll-mt-24 space-y-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {profilesError && (
                    <button
                      type="button"
                      onClick={() => setRetryToken((n) => n + 1)}
                      className="inline-flex min-h-8 items-center rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-2.5 text-xs font-semibold text-[var(--accent-primary)]"
                    >
                      Retry loading profiles
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => scrollToElement(pickerInputRef.current)}
                    className="inline-flex min-h-8 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
                    Back to picker
                  </button>
                </div>
                <GeoComparisonPanel
                  id="compare-centre-profiles"
                  profileType={parsed.domain as ProfileType}
                  compareSlugs={parsed.ids}
                  summaryEntries={directoryItems.map((d) => ({ slug: d.id, name: d.name }))}
                  loadedProfiles={profileRecords}
                  isLoading={profilesLoading}
                  error={profilesError}
                  onRemoveSlug={toggleEntity}
                  onClearAll={() => updateState({ ids: [] })}
                />
              </div>
            ) : parsed.ids.length === 1 ? (
              <StatusBanner tone="info" title="Add one more item to compare side by side">
                You currently have <strong>{comparisonRows[0]?.name ?? parsed.ids[0]}</strong>{' '}
                selected. Select a second {COMPARE_DOMAIN_LABELS[parsed.domain].singular.toLowerCase()}{' '}
                above to unlock the side-by-side chart and calculated difference summary.
              </StatusBanner>
            ) : (
              <div
                ref={resultsAnchorRef}
                tabIndex={-1}
                className="scroll-mt-24 space-y-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {profilesError && (
                    <button
                      type="button"
                      onClick={() => setRetryToken((n) => n + 1)}
                      className="inline-flex min-h-8 items-center rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-2.5 text-xs font-semibold text-[var(--accent-primary)]"
                    >
                      Retry loading profiles
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => scrollToElement(pickerInputRef.current)}
                    className="inline-flex min-h-8 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
                    Back to picker
                  </button>
                </div>
                <ChartFrame
                  id="compare-centre-chart"
                  question={level === 'eli5' ? activeMetric.easyLabel : activeMetric.label}
                  takeaway={`Side-by-side view of ${comparisonRows.length} ${COMPARE_DOMAIN_LABELS[parsed.domain].plural.toLowerCase()} on a shared ${activeMetric.unitLabel} scale.`}
                  unitAndHorizon={`${activeMetric.unitLabel} · ${activeMetric.timePeriod}`}
                  precision={activeMetric.precision}
                  provenanceRecords={comparisonRows
                    .map((r) => r.provenance)
                    .filter((p): p is ProvenanceRecord => Boolean(p))}
                  accessibleSummary={`Comparison of ${comparisonRows.map((r) => `${r.name}: ${r.value ?? 'unavailable'}`).join(', ')}.`}
                  controls={
                    <div
                      role="group"
                      aria-label="Select compatible metric"
                      className="flex flex-wrap gap-1.5"
                    >
                      {compatibleMetrics.map((m) => (
                        <button
                          key={m.metricId}
                          type="button"
                          aria-pressed={activeMetric.metricId === m.metricId}
                          onClick={() => updateState({ metricId: m.metricId })}
                          className={`min-h-8 rounded-[var(--radius-sm)] border px-2.5 text-xs font-medium ${
                            activeMetric.metricId === m.metricId
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {level === 'eli5' ? m.easyLabel : m.label}
                        </button>
                      ))}
                    </div>
                  }
                  tableRows={comparisonRows}
                  getRowKey={(r) => r.id}
                  tableColumns={[
                    {
                      key: 'name',
                      header: COMPARE_DOMAIN_LABELS[parsed.domain].singular,
                      render: (r) => (
                        <Link to={r.href} className="font-medium text-[var(--accent-primary)] hover:underline">
                          {r.name}
                        </Link>
                      ),
                    },
                    {
                      key: 'value',
                      header: activeMetric.unit,
                      align: 'right',
                      render: (r) => {
                        if (r.value === null) return 'Unavailable';
                        const estPrefix = isEstimatedPrecision(r.precision) ? '~' : '';
                        if (activeMetric.unit === '%') {
                          return `${estPrefix}${r.value > 0 && activeMetric.signed ? '+' : ''}${r.value}%`;
                        }
                        if (activeMetric.unit === 'M') {
                          return `${estPrefix}${r.value > 0 ? '+' : ''}${r.value}M`;
                        }
                        if (activeMetric.unit === 'pp') {
                          return `${estPrefix}${r.value > 0 ? '+' : ''}${r.value} pp`;
                        }
                        return `${estPrefix}${r.value}${activeMetric.unit === 'index (0–5)' ? ' / 5' : ''}`;
                      },
                    },
                    {
                      key: 'precision',
                      header: 'Precision',
                      render: (r) => getShortPrecisionLabel(r.precision),
                    },
                    { key: 'note', header: 'Context / status', render: (r) => r.unavailableReason ?? r.secondaryNote },
                  ]}
                >
                  <div className="space-y-3">
                    {comparisonRows.map((row) => (
                      <div key={row.id} className="space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              to={row.href}
                              className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)] hover:underline"
                            >
                              {row.name}
                            </Link>
                            <span
                              className={`rounded-[var(--radius-xs)] border px-1.5 py-0.5 text-[10px] font-medium ${
                                row.precision === 'unavailable'
                                  ? 'border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-muted)]'
                                  : isEstimatedPrecision(row.precision)
                                    ? 'border-[var(--data-warning-graphic)] bg-[var(--data-estimated-soft)] text-[var(--data-estimated)]'
                                    : 'border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-secondary)]'
                              }`}
                            >
                              {getShortPrecisionLabel(row.precision)}
                            </span>
                          </div>
                          <span className="font-tabular font-semibold text-[var(--text-primary)]">
                            {row.value === null
                              ? 'Not available'
                              : (() => {
                                  const estPrefix = isEstimatedPrecision(row.precision) ? '~' : '';
                                  if (activeMetric.unit === '%') {
                                    return `${estPrefix}${row.value > 0 && activeMetric.signed ? '+' : ''}${row.value}%`;
                                  }
                                  if (activeMetric.unit === 'M') {
                                    return `${estPrefix}${row.value > 0 ? '+' : ''}${row.value}M`;
                                  }
                                  if (activeMetric.unit === 'pp') {
                                    return `${estPrefix}${row.value > 0 ? '+' : ''}${row.value} pp`;
                                  }
                                  return `${estPrefix}${row.value}${activeMetric.unit === 'index (0–5)' ? ' / 5' : ''}`;
                                })()}
                          </span>
                        </div>
                        {row.value === null ? (
                          <div className="rounded-[var(--radius-xs)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-recessed)]/50 px-3 py-1.5 text-xs text-[var(--text-muted)]">
                            {row.unavailableReason ?? 'Not reported in this figure (never treated as zero).'}
                          </div>
                        ) : activeMetric.signed ? (
                          <div className="relative h-4 w-full rounded-[3px] bg-[var(--bg-recessed)]">
                            <span
                              aria-hidden="true"
                              className="absolute inset-y-0 left-1/2 w-px bg-[var(--border-strong)]"
                            />
                            {row.value !== 0 && (
                              <span
                                aria-hidden="true"
                                className="absolute top-0.5 bottom-0.5 rounded-[2px]"
                                style={{
                                  left:
                                    row.value > 0
                                      ? '50%'
                                      : `${50 - Math.min(50, (Math.abs(row.value) / maxAbsScale) * 50)}%`,
                                  width: `${Math.max(1, Math.min(50, (Math.abs(row.value) / maxAbsScale) * 50))}%`,
                                  backgroundColor:
                                    row.value > 0 ? 'var(--data-growth)' : 'var(--data-decline)',
                                }}
                              />
                            )}
                          </div>
                        ) : (
                          <PercentageBarTrack
                            value={(Math.abs(row.value) / maxAbsScale) * 100}
                            barColor={row.value === 0 ? 'var(--text-muted)' : 'var(--accent-primary)'}
                          />
                        )}
                        <p className="text-xs text-[var(--text-muted)]">{row.secondaryNote}</p>
                      </div>
                    ))}
                    {activeMetric.signed ? (
                      <div
                        aria-hidden="true"
                        className="flex justify-between text-[10px] font-tabular text-[var(--text-muted)]"
                      >
                        <span>−{maxAbsScale}{activeMetric.unit === 'M' ? 'M' : activeMetric.unit === 'pp' ? ' pp' : '%'}</span>
                        <span>0</span>
                        <span>+{maxAbsScale}{activeMetric.unit === 'M' ? 'M' : activeMetric.unit === 'pp' ? ' pp' : '%'}</span>
                      </div>
                    ) : (
                      activeMetric.unit === '%' && <PercentageAxisTicks />
                    )}

                    {observations.length > 0 && (
                      <div className="mt-3 space-y-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)]/50 p-3 text-xs text-[var(--text-secondary)]">
                        <p className="font-semibold text-[var(--text-primary)]">
                          Descriptive observations (no ranking judgment):
                        </p>
                        {observations.map((o) => (
                          <p key={o}>• {o}</p>
                        ))}
                      </div>
                    )}

                    <p className="text-[11px] text-[var(--text-muted)]">
                      Denominator: {activeMetric.denominator} · Source: {activeMetric.sourceFigure} ({activeMetric.sourcePage})
                    </p>
                  </div>
                </ChartFrame>

                <div className="flex flex-wrap gap-3 text-xs">
                  <Link
                    to="/career-navigator"
                    className="inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                  >
                    Open Career Navigator
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/stories/fastest-percent-vs-most-jobs"
                    className="inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                  >
                    Read: Why % growth ≠ net jobs added
                  </Link>
                </div>
              </div>
            )}
          </Container>
        </SectionBand>
      )}
    </div>
  );
}
