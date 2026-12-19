import { ArrowRight, GitCompareArrows, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DataTableColumn } from '@/components/charts/ChartDataTable';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { Button } from '@/components/ui/Button';
import {
  buildAggregateSectorProvenanceRecord,
  buildSectorIndexProvenanceRecord,
  computePercentagePointDelta,
  formatSignedPpDelta,
  getGeoMetricDisplay,
  getSectorUiVocabulary,
  type SectorSummaryEntry,
} from '@/lib/data/stage7bSectorAdapter';
import { formatMetricValue } from '@/lib/formatting/metrics';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

interface IndustryLandscapeScatterProps {
  id?: string;
  entries: SectorSummaryEntry[];
  globalChurnPct: number;
  globalSkillDisruptionPct: number;
  selectedSlug: string | null;
  onSelectSlug: (slug: string | null) => void;
  compareSlugs: string[];
  onToggleCompare: (slug: string) => void;
  activeCategoryFilter?: string;
  onCategoryFilterChange?: (cat: string) => void;
}

const CHART_W = 640;
const CHART_H = 380;
const PAD_L = 56;
const PAD_R = 26;
const PAD_T = 26;
const PAD_B = 48;

const X_MIN = 10;
const X_MAX = 40;
const Y_MIN = 30;
const Y_MAX = 55;

const FEATURED_CALLOUT_SLUGS = new Set([
  'care-personal-and-social-services',
  'media-entertainment-and-sport',
  'information-and-technology-services',
  'oil-and-gas',
  'automotive',
  'aviation',
  'water-and-waste-management',
]);

function xToPx(val: number): number {
  const clamped = Math.max(X_MIN, Math.min(X_MAX, val));
  return PAD_L + ((clamped - X_MIN) / (X_MAX - X_MIN)) * (CHART_W - PAD_L - PAD_R);
}

function yToPx(val: number): number {
  const clamped = Math.max(Y_MIN, Math.min(Y_MAX, val));
  return CHART_H - PAD_B - ((clamped - Y_MIN) / (Y_MAX - Y_MIN)) * (CHART_H - PAD_T - PAD_B);
}

function shortenLabel(name: string): string {
  return name
    .replace('Care, personal and social services', 'Care & social')
    .replace('Media, entertainment and sport', 'Media & sport')
    .replace('Information and technology services', 'Info & tech')
    .replace('Supply chain, logistics and transportation', 'Supply chain')
    .replace('Water and waste management', 'Water & waste')
    .replace('Consumer goods, retail and wholesale', 'Consumer & retail')
    .replace('Government, public sector and non-profit organizations', 'Public & non-profit')
    .replace('Education, training and employment services', 'Education & training');
}

export function IndustryLandscapeScatter({
  id = 'industry-landscape',
  entries,
  globalChurnPct,
  globalSkillDisruptionPct,
  selectedSlug,
  onSelectSlug,
  compareSlugs,
  onToggleCompare,
  activeCategoryFilter = 'all',
  onCategoryFilterChange,
}: IndustryLandscapeScatterProps) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const vocab = getSectorUiVocabulary(level);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const visibleEntries = useMemo(() => {
    if (activeCategoryFilter === 'all') return entries;
    return entries.filter((e) => e.categoryGroup === activeCategoryFilter);
  }, [entries, activeCategoryFilter]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of entries) {
      counts.set(e.categoryGroup, (counts.get(e.categoryGroup) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [entries]);

  const overlapMap = useMemo(() => {
    const groups = new Map<string, SectorSummaryEntry[]>();
    for (const e of entries) {
      const k = `${e.metrics.labourChurnPct.value}|${e.metrics.skillDisruptionPct.value}`;
      const list = groups.get(k) ?? [];
      list.push(e);
      groups.set(k, list);
    }
    return groups;
  }, [entries]);

  const activeEntry = useMemo(() => {
    const targetSlug = hoveredSlug ?? selectedSlug;
    if (targetSlug) {
      const found = entries.find((e) => e.slug === targetSlug);
      if (found) return found;
    }
    return visibleEntries[0] ?? entries[0] ?? null;
  }, [hoveredSlug, selectedSlug, visibleEntries, entries]);

  const coLocatedEntries = useMemo(() => {
    if (!activeEntry) return [];
    const k = `${activeEntry.metrics.labourChurnPct.value}|${activeEntry.metrics.skillDisruptionPct.value}`;
    return overlapMap.get(k) ?? [activeEntry];
  }, [activeEntry, overlapMap]);

  const gx = xToPx(globalChurnPct);
  const gy = yToPx(globalSkillDisruptionPct);

  const churnDisplay = getGeoMetricDisplay('labourChurnPct', level);
  const skillDisplay = getGeoMetricDisplay('skillDisruptionPct', level);

  const provenanceRecords = useMemo(() => {
    if (selectedSlug && activeEntry) {
      return [
        buildSectorIndexProvenanceRecord(activeEntry, 'labourChurnPct'),
        buildSectorIndexProvenanceRecord(activeEntry, 'skillDisruptionPct'),
      ];
    }
    return [
      buildAggregateSectorProvenanceRecord(
        'industry',
        'labourChurnPct',
        visibleEntries.length || entries.length,
        activeCategoryFilter,
      ),
      buildAggregateSectorProvenanceRecord(
        'industry',
        'skillDisruptionPct',
        visibleEntries.length || entries.length,
        activeCategoryFilter,
      ),
    ];
  }, [selectedSlug, activeEntry, visibleEntries.length, entries.length, activeCategoryFilter]);

  const tableColumns: DataTableColumn<SectorSummaryEntry>[] = [
    {
      key: 'name',
      header: 'Industry',
      render: (r) => (
        <Link
          to={`/industries/${r.slug}`}
          className="font-semibold text-[var(--accent-primary)] no-underline hover:underline"
        >
          {r.name}
        </Link>
      ),
      sortValue: (r) => r.name,
    },
    {
      key: 'category',
      header: 'Sector Group',
      render: (r) => r.categoryGroup,
      sortValue: (r) => r.categoryGroup,
    },
    {
      key: 'churn',
      header: `${churnDisplay.label} (%)`,
      align: 'right',
      render: (r) =>
        formatMetricValue(r.metrics.labourChurnPct.value, {
          unit: '%',
          precision: 'explicitly_published',
          decimals: 0,
        }),
      sortValue: (r) => r.metrics.labourChurnPct.value ?? -1,
    },
    {
      key: 'skill',
      header: `${skillDisplay.label} (%)`,
      align: 'right',
      render: (r) =>
        formatMetricValue(r.metrics.skillDisruptionPct.value, {
          unit: '%',
          precision: r.metrics.skillDisruptionPct.precision,
          decimals: 0,
        }),
      sortValue: (r) => r.metrics.skillDisruptionPct.value ?? -1,
    },
    {
      key: 'ai',
      header: 'AI Transformation (~%)',
      align: 'right',
      render: (r) =>
        formatMetricValue(r.metrics.aiMacrotrendPct.value, {
          unit: '%',
          precision: r.metrics.aiMacrotrendPct.precision,
          decimals: 1,
        }),
      sortValue: (r) => r.metrics.aiMacrotrendPct.value ?? -1,
    },
  ];

  const isSelectedCompare = activeEntry ? compareSlugs.includes(activeEntry.slug) : false;

  return (
    <ChartFrame
      id={id}
      question="Which industries face the sharpest shifts in both jobs and skills by 2032?"
      takeaway={{
        eli5: 'Every circle shows one industry. Moving right means more job turnover; moving higher means more changing skills. All circles have the same size because the report does not give worker counts for each industry.',
        simplified:
          'Published job-churn expectations span 12% (Aviation) to 34% (Care & social services), while published core-skill shift spans 34% (Water & waste) to 48% (Media & sport). Equal circle sizes reflect percentage-only reporting without sector headcounts (VL-002).',
        detailed:
          '28-industry scatter comparing explicitly published integer structural labour-market churn (% of covered roles) against explicitly published core-skill disruption (% of existing skills, 100 − E[% unchanged]). Equal point radius preserves VL-002; double rings flag shared exact coordinates.',
      }}
      unitAndHorizon="X: % of covered roles · Y: % of core skills changing (2027–2032)"
      precision="explicitly_published"
      uncertainty={null}
      provenanceRecords={provenanceRecords}
      accessibleSummary="Scatter plot of 28 WEF industries comparing expected structural labour-market churn against core skill disruption relative to Global benchmarks (23% churn, 40% skill disruption)."
      tableRows={visibleEntries}
      tableColumns={tableColumns}
      getRowKey={(r) => r.profileId}
      controls={
        onCategoryFilterChange ? (
          <div className="space-y-1">
            <span className="block text-[11px] font-medium text-[var(--text-muted)]">
              Exploratory UI sector grouping (for filtering only — distinct from Annex Table A1 clusters):
            </span>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter scatter plot by UI sector grouping">
              <button
                type="button"
                aria-pressed={activeCategoryFilter === 'all'}
                onClick={() => onCategoryFilterChange('all')}
                className={`rounded-[var(--radius-pill)] border px-2.5 py-1 text-xs font-medium transition-colors ${
                  activeCategoryFilter === 'all'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                }`}
              >
                All ({entries.length})
              </button>
              {categoryCounts.map(([cat, count]) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={activeCategoryFilter === cat}
                  onClick={() => onCategoryFilterChange(cat)}
                  className={`rounded-[var(--radius-pill)] border px-2.5 py-1 text-xs font-medium transition-colors ${
                    activeCategoryFilter === cat
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  {cat} ({count})
                </button>
              ))}
            </div>
          </div>
        ) : undefined
      }
      legend={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--accent-primary)]" />
              Industry (equal radius — headcount not reported)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-full border-2 border-dashed border-[var(--accent-primary)] p-0.5" />
              Shared exact coordinates (2 industries; switch in Inspector)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full border-2 border-[var(--text-primary)] bg-[var(--accent-secondary)]" />
              Selected industry
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-[var(--text-secondary)]" />
              Global benchmark ({globalChurnPct}% churn · {globalSkillDisruptionPct}% skill shift)
            </span>
          </div>
          {selectedSlug && (
            <button
              type="button"
              onClick={() => onSelectSlug(null)}
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <RotateCcw aria-hidden="true" className="h-3 w-3" />
              Reset selection
            </button>
          )}
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <div className="min-w-0 lg:col-span-8">
          <div className="overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2">
            <svg
              viewBox={`0 0 ${CHART_W} ${CHART_H}`}
              role="group"
              aria-label={`Scatter plot comparing 28 WEF industries by expected job changes and skill disruption. Global benchmarks shown at ${globalChurnPct}% and ${globalSkillDisruptionPct}%.`}
              className="h-auto w-full select-none"
            >
              {/* Subtle quadrant shading for highest combined pressure */}
              <rect
                x={gx}
                y={PAD_T}
                width={CHART_W - PAD_R - gx}
                height={gy - PAD_T}
                fill="var(--accent-primary-soft)"
                opacity={0.35}
              />

              {/* Horizontal & vertical gridlines */}
              {[30, 35, 40, 45, 50, 55].map((yVal) => {
                const y = yToPx(yVal);
                return (
                  <g key={`y-${yVal}`}>
                    <line
                      x1={PAD_L}
                      x2={CHART_W - PAD_R}
                      y1={y}
                      y2={y}
                      stroke="var(--border-subtle)"
                      strokeWidth={1}
                    />
                    <text
                      x={PAD_L - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize={10}
                      fill="var(--text-muted)"
                      className="font-tabular"
                    >
                      {yVal}%
                    </text>
                  </g>
                );
              })}

              {[10, 15, 20, 25, 30, 35, 40].map((xVal) => {
                const x = xToPx(xVal);
                return (
                  <g key={`x-${xVal}`}>
                    <line
                      x1={x}
                      x2={x}
                      y1={PAD_T}
                      y2={CHART_H - PAD_B}
                      stroke="var(--border-subtle)"
                      strokeWidth={1}
                    />
                    <text
                      x={x}
                      y={CHART_H - PAD_B + 16}
                      textAnchor="middle"
                      fontSize={10}
                      fill="var(--text-muted)"
                      className="font-tabular"
                    >
                      {xVal}%
                    </text>
                  </g>
                );
              })}

              {/* Axis titles */}
              <text
                x={(PAD_L + CHART_W - PAD_R) / 2}
                y={CHART_H - 10}
                textAnchor="middle"
                fontSize={11}
                fontWeight={600}
                fill="var(--text-secondary)"
              >
                {churnDisplay.label} (%)
              </text>
              <text
                x={14}
                y={(PAD_T + CHART_H - PAD_B) / 2}
                textAnchor="middle"
                fontSize={11}
                fontWeight={600}
                fill="var(--text-secondary)"
                transform={`rotate(-90 14 ${(PAD_T + CHART_H - PAD_B) / 2})`}
              >
                {skillDisplay.label} (%)
              </text>

              {/* Dashed Global Benchmarks */}
              <line
                x1={gx}
                x2={gx}
                y1={PAD_T}
                y2={CHART_H - PAD_B}
                stroke="var(--text-secondary)"
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
              <text
                x={gx + 4}
                y={PAD_T + 12}
                fontSize={10}
                fontWeight={600}
                fill="var(--text-secondary)"
              >
                Global {globalChurnPct}%
              </text>

              <line
                x1={PAD_L}
                x2={CHART_W - PAD_R}
                y1={gy}
                y2={gy}
                stroke="var(--text-secondary)"
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
              <text
                x={CHART_W - PAD_R - 4}
                y={gy - 5}
                textAnchor="end"
                fontSize={10}
                fontWeight={600}
                fill="var(--text-secondary)"
              >
                Global {globalSkillDisruptionPct}%
              </text>

              {/* Quadrant hint label */}
              <text
                x={CHART_W - PAD_R - 6}
                y={PAD_T + 12}
                textAnchor="end"
                fontSize={9.5}
                fill="var(--accent-primary)"
                fontWeight={600}
              >
                Above global job &amp; skill shift
              </text>

              {/* Industry points (equal radius per VL-002) */}
              {entries.map((entry) => {
                const churnVal = entry.metrics.labourChurnPct.value;
                const skillVal = entry.metrics.skillDisruptionPct.value;
                if (churnVal === null || skillVal === null) return null;

                const isInFilter =
                  activeCategoryFilter === 'all' || entry.categoryGroup === activeCategoryFilter;
                const isSelected = activeEntry?.slug === entry.slug;
                const isCompared = compareSlugs.includes(entry.slug);
                const cx = xToPx(churnVal);
                const cy = yToPx(skillVal);
                const overlapPeers = overlapMap.get(`${churnVal}|${skillVal}`) ?? [entry];
                const isOverlapping = overlapPeers.length > 1;
                const showFeaturedLabel = FEATURED_CALLOUT_SLUGS.has(entry.slug) && !isSelected;

                return (
                  <g key={entry.slug} opacity={isInFilter ? 1 : 0.2}>
                    {isOverlapping && isInFilter && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={10.5}
                        fill="none"
                        stroke="var(--accent-primary)"
                        strokeWidth={1.2}
                        strokeDasharray="2.5 2"
                        pointerEvents="none"
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 8.5 : 6}
                      fill={
                        isSelected
                          ? 'var(--accent-secondary)'
                          : isCompared
                            ? 'var(--data-growth)'
                            : 'var(--accent-primary)'
                      }
                      stroke="var(--bg-surface)"
                      strokeWidth={isSelected ? 2.5 : 1.5}
                      className="cursor-pointer transition-all focus-visible:outline-none"
                      tabIndex={isInFilter ? 0 : -1}
                      role="button"
                      aria-label={`${entry.name}: ${churnVal}% expected job changes, ${skillVal}% skills changing${isOverlapping ? ` (shares exact coordinates with ${overlapPeers.length - 1} other industry)` : ''}. Activate to inspect.`}
                      aria-pressed={selectedSlug === entry.slug}
                      onMouseEnter={() => setHoveredSlug(entry.slug)}
                      onMouseLeave={() => setHoveredSlug(null)}
                      onClick={() => onSelectSlug(entry.slug)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectSlug(entry.slug);
                        }
                      }}
                    />
                    {showFeaturedLabel && isInFilter && (
                      <text
                        x={
                          entry.slug === 'oil-and-gas' || entry.slug === 'automotive'
                            ? cx
                            : cx > CHART_W - 140
                              ? cx - 10
                              : cx + 9
                        }
                        y={
                          entry.slug === 'oil-and-gas' || entry.slug === 'automotive'
                            ? cy - 11
                            : cy + 3.5
                        }
                        textAnchor={
                          entry.slug === 'oil-and-gas' || entry.slug === 'automotive'
                            ? 'middle'
                            : cx > CHART_W - 140
                              ? 'end'
                              : 'start'
                        }
                        fontSize={9.5}
                        fontWeight={500}
                        fill="var(--text-primary)"
                        stroke="var(--bg-surface)"
                        strokeWidth={3}
                        paintOrder="stroke"
                        pointerEvents="none"
                      >
                        {shortenLabel(entry.name)}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Selected point label rendered on top layer centered away from horizontal neighbors */}
              {activeEntry &&
                activeEntry.metrics.labourChurnPct.value !== null &&
                activeEntry.metrics.skillDisruptionPct.value !== null &&
                (activeCategoryFilter === 'all' ||
                  activeEntry.categoryGroup === activeCategoryFilter) &&
                (() => {
                  const selCx = xToPx(activeEntry.metrics.labourChurnPct.value!);
                  const selCy = yToPx(activeEntry.metrics.skillDisruptionPct.value!);
                  const placeBelow = selCy < PAD_T + 26;
                  const clampedX = Math.max(PAD_L + 56, Math.min(CHART_W - PAD_R - 56, selCx));
                  return (
                    <text
                      x={clampedX}
                      y={placeBelow ? selCy + 18 : selCy - 14}
                      textAnchor="middle"
                      fontSize={10.5}
                      fontWeight={700}
                      fill="var(--text-primary)"
                      stroke="var(--bg-surface)"
                      strokeWidth={3.5}
                      paintOrder="stroke"
                      pointerEvents="none"
                    >
                      {shortenLabel(activeEntry.name)}
                    </text>
                  );
                })()}
            </svg>
          </div>
          <p className="mt-2 text-[11px] text-[var(--text-muted)]">{vocab.headcountRule}</p>
        </div>

        {/* Interactive Inspector Card */}
        <aside className="min-w-0 rounded-[var(--radius-md)] border border-[var(--border-accent-soft)] bg-[var(--bg-canvas)] p-4 lg:col-span-4">
          {activeEntry ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-[var(--radius-pill)] bg-[var(--bg-recessed)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                  UI Group: {activeEntry.categoryGroup}
                </span>
                <PrecisionBadge
                  precision="mixed"
                  compact
                  mixedDetails="Expected job changes, skills changing & expansion are published integers; AI transformation & top rising skill share derive from PDF vector bars (~±0.5 pp)."
                />
              </div>

              {coLocatedEntries.length > 1 && (
                <div className="rounded-[var(--radius-sm)] border border-[var(--border-accent-soft)] bg-[var(--bg-surface)] p-2 text-[11px]">
                  <p className="font-semibold text-[var(--text-primary)]">
                    {coLocatedEntries.length} industries share exact coordinates (
                    {activeEntry.metrics.labourChurnPct.value}%,{' '}
                    {activeEntry.metrics.skillDisruptionPct.value}%):
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {coLocatedEntries.map((peer) => (
                      <button
                        key={peer.slug}
                        type="button"
                        aria-pressed={activeEntry.slug === peer.slug}
                        onClick={() => onSelectSlug(peer.slug)}
                        className={`rounded-[var(--radius-xs)] border px-2 py-0.5 text-[11px] font-medium ${
                          activeEntry.slug === peer.slug
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--accent-primary)] hover:border-[var(--accent-primary)]'
                        }`}
                      >
                        {peer.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-editorial text-lg font-semibold leading-snug text-[var(--text-primary)]">
                  {activeEntry.name}
                </h4>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  Cluster:{' '}
                  {activeEntry.relatedClusterSlugs[0] ? (
                    <Link
                      to={`/clusters/${activeEntry.relatedClusterSlugs[0]}`}
                      className="text-[var(--accent-primary)] underline decoration-[var(--accent-primary)]/40 underline-offset-2 hover:decoration-[var(--accent-primary)]"
                    >
                      {activeEntry.relatedClusterNames[0]}
                    </Link>
                  ) : (
                    activeEntry.relatedClusterNames[0] ?? 'Not mapped'
                  )}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-2.5 border-y border-[var(--border-subtle)] py-3 text-xs">
                <div>
                  <dt className="text-[var(--text-muted)]">{churnDisplay.label}</dt>
                  <dd className="font-tabular mt-0.5 text-xl font-bold text-[var(--text-primary)]">
                    {formatMetricValue(activeEntry.metrics.labourChurnPct.value, {
                      unit: '%',
                      precision: 'explicitly_published',
                      decimals: 0,
                    })}
                  </dd>
                  {activeEntry.metrics.labourChurnPct.value !== null && (
                    <dd className="text-[11px] text-[var(--text-muted)]">
                      {formatSignedPpDelta(
                        computePercentagePointDelta(
                          activeEntry.metrics.labourChurnPct.value,
                          globalChurnPct,
                        ),
                      )}
                    </dd>
                  )}
                </div>

                <div>
                  <dt className="text-[11px] text-[var(--text-muted)]">{skillDisplay.label}</dt>
                  <dd className="font-tabular mt-0.5 text-xl font-bold text-[var(--text-primary)]">
                    {formatMetricValue(activeEntry.metrics.skillDisruptionPct.value, {
                      unit: '%',
                      precision: activeEntry.metrics.skillDisruptionPct.precision,
                      decimals: 0,
                    })}
                  </dd>
                  {activeEntry.metrics.skillDisruptionPct.value !== null && (
                    <dd className="text-[11px] text-[var(--text-muted)]">
                      {formatSignedPpDelta(
                        computePercentagePointDelta(
                          activeEntry.metrics.skillDisruptionPct.value,
                          globalSkillDisruptionPct,
                        ),
                      )}
                    </dd>
                  )}
                </div>

                <div>
                  <dt className="text-[11px] text-[var(--text-muted)]">
                    {getGeoMetricDisplay('workforceIncreasePct', level).shortLabel}
                  </dt>
                  <dd className="font-tabular mt-0.5 text-base font-bold text-[var(--text-primary)]">
                    {formatMetricValue(activeEntry.metrics.workforceIncreasePct.value, {
                      unit: '%',
                      precision: activeEntry.metrics.workforceIncreasePct.precision,
                      decimals: 0,
                    })}
                  </dd>
                </div>

                <div>
                  <dt className="text-[11px] text-[var(--text-muted)]">
                    {getGeoMetricDisplay('aiMacrotrendPct', level).shortLabel}
                  </dt>
                  <dd className="font-tabular mt-0.5 text-base font-bold text-[var(--text-primary)]">
                    {formatMetricValue(activeEntry.metrics.aiMacrotrendPct.value, {
                      unit: '%',
                      precision: activeEntry.metrics.aiMacrotrendPct.precision,
                      decimals: 1,
                    })}
                  </dd>
                </div>
              </dl>

              <div className="space-y-1 text-xs text-[var(--text-secondary)]">
                <p>
                  <strong className="text-[var(--text-primary)]">Top rising skill:</strong>{' '}
                  {activeEntry.highlights.topRisingSkillName} (~
                  {activeEntry.highlights.topRisingSkillSharePct.toFixed(1)}%)
                </p>
                <p>
                  <strong className="text-[var(--text-primary)]">Top published key role:</strong>{' '}
                  {activeEntry.highlights.topRoleName} (
                  {activeEntry.highlights.topRoleNetGrowthPp > 0
                    ? `+${activeEntry.highlights.topRoleNetGrowthPp}%`
                    : activeEntry.highlights.topRoleNetGrowthPp < 0
                      ? `−${Math.abs(activeEntry.highlights.topRoleNetGrowthPp)}%`
                      : '0%'}
                  )
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Link
                  to={`/industries/${activeEntry.slug}`}
                  className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-inverse)] no-underline hover:opacity-90"
                >
                  Open industry profile
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
                <Button
                  type="button"
                  size="sm"
                  variant={isSelectedCompare ? 'primary' : 'secondary'}
                  onClick={() => onToggleCompare(activeEntry.slug)}
                >
                  <GitCompareArrows aria-hidden="true" className="h-3.5 w-3.5" />
                  {isSelectedCompare ? 'Comparing' : 'Compare'}
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">
              Select any point on the chart to inspect industry details.
            </p>
          )}
        </aside>
      </div>
    </ChartFrame>
  );
}
