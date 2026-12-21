import { ArrowRight, GitCompareArrows, Globe2, HelpCircle, RotateCcw, Search } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DataTableColumn } from '@/components/charts/ChartDataTable';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { SearchInput } from '@/components/ui/Controls';
import {
  buildAggregateGeoProvenanceRecord,
  buildGeoIndexProvenanceRecord,
  computeMapBins,
  computePercentagePointDelta,
  formatSignedPpDelta,
  GEO_METRIC_SPECS,
  getGeoMetricDisplay,
  getGeoUiVocabulary,
  getMapBinIndex,
  type GeoMetricKey,
  type GeoSummaryEntry,
  type WorldMapGeometryDataset,
} from '@/lib/data/stage7aGeoAdapter';
import { formatMetricValue } from '@/lib/formatting/metrics';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

interface WorldChoroplethMapProps {
  economies: GeoSummaryEntry[];
  worldMap: WorldMapGeometryDataset;
  selectedMetric: GeoMetricKey;
  selectedSlug: string | null;
  regionFilter: string;
  onSelectEconomy: (slug: string | null) => void;
  compareIds?: string[];
  onToggleCompare?: (slug: string) => void;
  controls?: React.ReactNode;
}

const LIGHT_RAMPS: Record<'accent' | 'caution' | 'growth', string[]> = {
  accent: ['#E4ECF2', '#B7CDDF', '#729BBC', '#3D6485', '#23435E'],
  caution: ['#F5ECD7', '#E6D09E', '#CFA95E', '#A87E2E', '#6D4F16'],
  growth: ['#E3ECE6', '#B2CEBE', '#6DA084', '#3E6E56', '#244A37'],
};

const DARK_RAMPS: Record<'accent' | 'caution' | 'growth', string[]> = {
  accent: ['#21303C', '#2E4659', '#4A6E8A', '#6E95B4', '#9BC0DE'],
  caution: ['#342D1E', '#524425', '#7B6431', '#B2914C', '#D8B875'],
  growth: ['#203026', '#2C4636', '#466D55', '#6E977D', '#98BEA3'],
};

export function WorldChoroplethMap({
  economies,
  worldMap,
  selectedMetric,
  selectedSlug,
  regionFilter,
  onSelectEconomy,
  compareIds = [],
  onToggleCompare,
  controls,
}: WorldChoroplethMapProps) {
  const resolvedTheme = usePreferencesStore((s) => s.resolvedTheme);
  const explanationLevel = usePreferencesStore((s) => s.explanationLevel);
  const patternId = useId();
  const [uncoveredQuery, setUncoveredQuery] = useState('');
  const [showUncoveredLookup, setShowUncoveredLookup] = useState(false);

  const spec = GEO_METRIC_SPECS[selectedMetric];
  const displaySpec = getGeoMetricDisplay(selectedMetric, explanationLevel);
  const vocab = getGeoUiVocabulary(explanationLevel);
  const palette =
    resolvedTheme === 'dark' ? DARK_RAMPS[spec.paletteRamp] : LIGHT_RAMPS[spec.paletteRamp];

  const economyByIso = useMemo(() => {
    const map = new Map<string, GeoSummaryEntry>();
    for (const e of economies) {
      if (e.isoNumeric) map.set(e.isoNumeric, e);
    }
    return map;
  }, [economies]);

  const binDecimals: 0 | 1 = spec.precision === 'explicitly_published' ? 0 : 1;
  const binRanges = useMemo(
    () =>
      computeMapBins(
        economies.map((e) => e.metrics[selectedMetric].value),
        palette,
        binDecimals,
      ),
    [economies, selectedMetric, palette, binDecimals],
  );

  const selectedEntry = useMemo(
    () => economies.find((e) => e.slug === selectedSlug) ?? null,
    [economies, selectedSlug],
  );

  const uncoveredMatches = useMemo(() => {
    const q = uncoveredQuery.trim().toLowerCase();
    const uncoveredFeatures = worldMap.features.filter((f) => !f.covered);
    if (!q) return uncoveredFeatures.slice(0, 8);
    return uncoveredFeatures.filter((f) => f.neName.toLowerCase().includes(q)).slice(0, 10);
  }, [worldMap.features, uncoveredQuery]);

  const sortedForTable = useMemo(
    () =>
      [...economies]
        .filter((e) => regionFilter === 'all' || e.reportRegion === regionFilter)
        .sort((a, b) => b.metrics[selectedMetric].value - a.metrics[selectedMetric].value),
    [economies, regionFilter, selectedMetric],
  );

  const provenanceRecords = useMemo(() => {
    if (selectedEntry) {
      return [buildGeoIndexProvenanceRecord(selectedEntry, selectedMetric)];
    }
    return [
      buildAggregateGeoProvenanceRecord(
        'economy',
        selectedMetric,
        sortedForTable.length,
        regionFilter,
      ),
    ];
  }, [selectedEntry, sortedForTable.length, regionFilter, selectedMetric]);

  const tableColumns: DataTableColumn<GeoSummaryEntry>[] = [
    {
      key: 'name',
      header: 'Economy',
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Link
            to={`/economies/${row.slug}`}
            className="font-medium text-[var(--accent-primary)] hover:underline"
          >
            {row.name}
          </Link>
          {row.isoAlpha3 && (
            <span className="font-mono text-[10px] text-[var(--text-muted)]">({row.isoAlpha3})</span>
          )}
        </div>
      ),
      sortValue: (row) => row.name,
    },
    {
      key: 'region',
      header: vocab.regionHeader,
      render: (row) => <span className="text-xs text-[var(--text-secondary)]">{row.reportRegion}</span>,
      sortValue: (row) => row.reportRegion ?? '',
    },
    {
      key: 'val',
      header: displaySpec.shortLabel,
      align: 'right',
      render: (row) => (
        <span className="font-tabular font-semibold text-[var(--text-primary)]">
          {formatMetricValue(row.metrics[selectedMetric].value, {
            unit: '%',
            precision: spec.precision,
            decimals: spec.precision === 'explicitly_published' ? 0 : 1,
          })}
        </span>
      ),
      sortValue: (row) => row.metrics[selectedMetric].value,
    },
    {
      key: 'delta',
      header: 'vs. Global Benchmark',
      align: 'right',
      render: (row) => {
        const delta = computePercentagePointDelta(
          row.metrics[selectedMetric].value,
          spec.globalBenchmark,
        );
        return (
          <span className="font-tabular text-xs text-[var(--text-secondary)]">
            {delta > 0 ? `+${delta.toFixed(1)}` : delta < 0 ? `−${Math.abs(delta).toFixed(1)}` : '0.0'} pp
          </span>
        );
      },
      sortValue: (row) => row.metrics[selectedMetric].value - spec.globalBenchmark,
    },
    {
      key: 'action',
      header: 'Inspect',
      render: (row) => (
        <button
          type="button"
          onClick={() => onSelectEconomy(row.slug)}
          className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
        >
          Highlight
        </button>
      ),
    },
  ];

  const strokeDefault = resolvedTheme === 'dark' ? '#495051' : '#A89E8E';
  const uncoveredFill = resolvedTheme === 'dark' ? '#202426' : '#EAE3D5';
  const selectedStroke = resolvedTheme === 'dark' ? '#EDE6D9' : '#252822';

  return (
    <ChartFrame
      id="economies-world-map"
      question={`Where do ${economies.length} profiled economies stand on ${displaySpec.label.toLowerCase()}?`}
      takeaway={{
        eli5: `${spec.eli5} ${vocab.ppExplanation}`,
        simplified: `${spec.simplified} Hatched territories are not profiled in this dataset and remain marked unavailable (never 0%).`,
        detailed: `${spec.detailed} Interpretation note: ${spec.higherInterpretation}`,
      }}
      unitAndHorizon={`${displaySpec.unitLabel} · ${spec.timePeriod} · Global benchmark: ${
        spec.precision === 'explicitly_published'
          ? `${spec.globalBenchmark}%`
          : `~${spec.globalBenchmark}%`
      }`}
      precision={spec.precision}
      uncertainty={spec.uncertainty}
      provenanceRecords={provenanceRecords}
      accessibleSummary={`Interactive Natural Earth 110m SVG world map of 55 profiled economies for ${displaySpec.label}. Switch to Data Table to browse every economy numerically without using the map.`}
      controls={controls}
      legend={
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-secondary)]">
          <div className="flex flex-wrap items-center gap-2">
            {binRanges.map((b) => (
              <span key={b.label} className="inline-flex items-center gap-1">
                <span
                  aria-hidden="true"
                  className="inline-block h-3 w-3 rounded-[2px] border border-[var(--border-subtle)]"
                  style={{ backgroundColor: b.color }}
                />
                <span className="font-tabular">{b.label}</span>
              </span>
            ))}
          </div>
          <span className="inline-flex items-center gap-1">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 rounded-[2px] border border-[var(--border-strong)]"
              style={{
                background: `repeating-linear-gradient(45deg, ${uncoveredFill}, ${uncoveredFill} 3px, ${strokeDefault} 3px, ${strokeDefault} 4px)`,
              }}
            />
            <span>Not profiled in dataset{explanationLevel === 'detailed' ? ' (VL-010)' : ''}</span>
          </span>
        </div>
      }
      tableRows={sortedForTable}
      tableColumns={tableColumns}
      getRowKey={(r) => r.profileId}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          {/* Interactive Natural Earth 1:110m Vector SVG Map */}
          <div className="relative overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 sm:p-3 xl:col-span-8">
            <svg
              viewBox={worldMap.viewBox}
              role="group"
              aria-label={`World choropleth map showing ${spec.label} across 55 covered economies. Covered nations and markers are keyboard selectable.`}
              className="h-auto w-full select-none"
            >
              <defs>
                <pattern
                  id={patternId}
                  width="6"
                  height="6"
                  patternTransform="rotate(45 0 0)"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="6" height="6" fill={uncoveredFill} />
                  <line x1="0" y1="0" x2="0" y2="6" stroke={strokeDefault} strokeOpacity="0.32" strokeWidth="1.2" />
                </pattern>
              </defs>

              {/* Layer 1: Country Polygons */}
              <g>
                {worldMap.features
                  .filter((f) => !f.pointOnly && f.d)
                  .map((f) => {
                    const entry = f.covered ? economyByIso.get(f.isoNumeric) : undefined;
                    if (!entry) {
                      return (
                        <path
                          key={f.isoNumeric + f.neName}
                          d={f.d}
                          fill={`url(#${patternId})`}
                          stroke={strokeDefault}
                          strokeWidth={0.45}
                        >
                          <title>{`${f.neName}: Not profiled in this 55-economy dataset (unavailable${explanationLevel === 'detailed' ? ', VL-010' : ''})`}</title>
                        </path>
                      );
                    }

                    const metricVal = entry.metrics[selectedMetric].value;
                    const binIdx = getMapBinIndex(metricVal, binRanges);
                    const fillColor = binRanges[binIdx]?.color ?? palette[2]!;
                    const inRegionFilter =
                      regionFilter === 'all' || entry.reportRegion === regionFilter;
                    const isSelected = selectedSlug === entry.slug;

                    return (
                      <path
                        key={entry.profileId}
                        d={f.d}
                        tabIndex={0}
                        role="button"
                        aria-pressed={isSelected}
                        aria-label={`${entry.name}: ${
                          spec.precision === 'explicitly_published'
                            ? `${metricVal}%`
                            : `approx ${metricVal}%`
                        } (${displaySpec.shortLabel}), ${formatSignedPpDelta(
                          computePercentagePointDelta(metricVal, spec.globalBenchmark),
                        )}. Press Enter to inspect.`}
                        fill={fillColor}
                        fillOpacity={inRegionFilter ? 1 : 0.25}
                        stroke={isSelected ? selectedStroke : strokeDefault}
                        strokeWidth={isSelected ? 1.8 : 0.6}
                        className="cursor-pointer transition-opacity focus:outline-none focus-visible:stroke-[var(--accent-primary)] focus-visible:stroke-[2.2]"
                        onClick={() => onSelectEconomy(isSelected ? null : entry.slug)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectEconomy(isSelected ? null : entry.slug);
                          }
                        }}
                      >
                        <title>
                          {`${entry.name} (${entry.reportRegion}): ${
                            spec.precision === 'explicitly_published'
                              ? `${metricVal}%`
                              : `~${metricVal}%`
                          } vs ${spec.globalBenchmark}% global`}
                        </title>
                      </path>
                    );
                  })}
              </g>

              {/* Layer 2: Explicit Pin Markers for Small Territories (Singapore, Bahrain, HK SAR) & Tiny European States */}
              <g>
                {worldMap.features
                  .filter((f) => f.covered && (f.pointOnly || f.smallAreaPin))
                  .map((f) => {
                    const entry = economyByIso.get(f.isoNumeric);
                    if (!entry) return null;
                    const metricVal = entry.metrics[selectedMetric].value;
                    const binIdx = getMapBinIndex(metricVal, binRanges);
                    const fillColor = binRanges[binIdx]?.color ?? palette[2]!;
                    const inRegionFilter =
                      regionFilter === 'all' || entry.reportRegion === regionFilter;
                    const isSelected = selectedSlug === entry.slug;
                    const radius = f.pointOnly ? 5.5 : 4;

                    return (
                      <circle
                        key={`pin-${entry.profileId}`}
                        cx={f.cx}
                        cy={f.cy}
                        r={isSelected ? radius + 1.5 : radius}
                        tabIndex={0}
                        role="button"
                        aria-pressed={isSelected}
                        aria-label={`${entry.name} (map marker): ${metricVal}% ${displaySpec.shortLabel}. Press Enter to inspect.`}
                        fill={fillColor}
                        fillOpacity={inRegionFilter ? 0.95 : 0.25}
                        stroke={isSelected ? selectedStroke : resolvedTheme === 'dark' ? '#242829' : '#FFFCF5'}
                        strokeWidth={isSelected ? 2 : 1.1}
                        className="cursor-pointer focus:outline-none focus-visible:stroke-[var(--accent-primary)] focus-visible:stroke-[2.2]"
                        onClick={() => onSelectEconomy(isSelected ? null : entry.slug)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectEconomy(isSelected ? null : entry.slug);
                          }
                        }}
                      >
                        <title>{`${entry.name}: ${metricVal}% (${spec.shortLabel})`}</title>
                      </circle>
                    );
                  })}
              </g>
            </svg>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] px-1 pt-2 text-[11px] text-[var(--text-muted)]">
              <span>
                Geographic boundaries: {worldMap.attribution.boundaries} · {worldMap.attribution.package}.
              </span>
              <span>Small city-states (BHR, HKG, SGP) rendered as interactive pins.</span>
            </div>
          </div>

          {/* Right Inspection Panel (Non-hover, Keyboard-Synced Selected Economy Inspector) */}
          <aside
            aria-live="polite"
            className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 xl:col-span-4"
          >
            {selectedEntry ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold tracking-wider text-[var(--accent-primary)] uppercase">
                      Selected Economy · pp. {selectedEntry.sourcePages[0]}–{selectedEntry.sourcePages[1]}
                    </span>
                    <h4 className="font-editorial mt-0.5 text-2xl font-semibold text-[var(--text-primary)]">
                      {selectedEntry.name}
                    </h4>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {selectedEntry.reportRegion}
                      {selectedEntry.isoAlpha3 ? ` · ISO ${selectedEntry.isoAlpha3}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectEconomy(null)}
                    aria-label="Reset map selection"
                    className="inline-flex items-center gap-1 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <RotateCcw aria-hidden="true" className="h-3 w-3" />
                    Reset
                  </button>
                </div>

                {selectedEntry.hasSpecialNamingNote && selectedEntry.namingNote && (
                  <p className="rounded-[var(--radius-sm)] bg-[var(--data-estimated-soft)] px-2.5 py-2 text-[11px] text-[var(--text-primary)]">
                    <strong>Geography note{explanationLevel === 'detailed' ? ' (VL-019)' : ''}:</strong>{' '}
                    {selectedEntry.namingNote}
                  </p>
                )}

                <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <span className="text-xs font-medium text-[var(--text-muted)]">{displaySpec.label}</span>
                  <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-tabular text-3xl font-bold text-[var(--accent-primary)]">
                      {formatMetricValue(selectedEntry.metrics[selectedMetric].value, {
                        unit: '%',
                        precision: spec.precision,
                        decimals: spec.precision === 'explicitly_published' ? 0 : 1,
                      })}
                    </span>
                    <span className="font-tabular text-xs font-semibold text-[var(--text-secondary)]">
                      {formatSignedPpDelta(
                        computePercentagePointDelta(
                          selectedEntry.metrics[selectedMetric].value,
                          spec.globalBenchmark,
                        ),
                      )}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-[var(--text-muted)]">
                      Global benchmark: {spec.globalBenchmark}%
                    </span>
                    <PrecisionBadge precision={spec.precision} uncertainty={spec.uncertainty} compact />
                  </div>
                </div>

                <dl className="space-y-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--text-muted)]">Top driver cited</dt>
                    <dd className="text-right font-medium text-[var(--text-primary)]">
                      {selectedEntry.highlights.topMacrotrendName.split('(')[0]}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--text-muted)]">#1 Rising skill</dt>
                    <dd className="text-right font-medium text-[var(--text-primary)]">
                      {selectedEntry.highlights.topRisingSkillName} ({selectedEntry.highlights.topRisingSkillSharePct.toFixed(0)}%)
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--text-muted)]">Fastest-growing role</dt>
                    <dd className="text-right font-medium text-[var(--text-primary)]">
                      {selectedEntry.highlights.topRoleName} (+{selectedEntry.highlights.topRoleNetGrowthPp}%)
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    to={`/economies/${selectedEntry.slug}`}
                    className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-3 text-xs font-semibold text-[var(--text-inverse)] no-underline hover:bg-[var(--accent-primary-hover)]"
                  >
                    Open full profile
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </Link>
                  {onToggleCompare && (
                    <button
                      type="button"
                      onClick={() => onToggleCompare(selectedEntry.slug)}
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-sm)] border px-3 text-xs font-semibold ${
                        compareIds.includes(selectedEntry.slug)
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--state-hover)]'
                      }`}
                    >
                      <GitCompareArrows aria-hidden="true" className="h-3.5 w-3.5" />
                      {compareIds.includes(selectedEntry.slug) ? 'In Compare' : 'Compare'}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex h-full flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] uppercase">
                    <Globe2 aria-hidden="true" className="h-3.5 w-3.5" />
                    Interactive Map Guide
                  </span>
                  <h4 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                    Select any shaded country or pin
                  </h4>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    Click or focus-select any of the <strong>55 covered economies</strong> to
                    inspect its verified metrics against the Global diamond, or use the{' '}
                    <strong>Data Table</strong> button above for full non-visual table exploration.
                  </p>
                </div>

                <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
                  <p className="font-semibold text-[var(--text-primary)]">Quick sample spotlights</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {[
                      { slug: 'nigeria', label: 'Nigeria' },
                      { slug: 'brazil', label: 'Brazil' },
                      { slug: 'egypt', label: 'Egypt' },
                      { slug: 'germany', label: 'Germany' },
                      { slug: 'singapore', label: 'Singapore' },
                      { slug: 'united-states-of-america', label: 'United States' },
                      { slug: 'india', label: 'India' },
                    ].map((sample) => (
                      <button
                        key={sample.slug}
                        type="button"
                        onClick={() => onSelectEconomy(sample.slug)}
                        className="rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                      >
                        {sample.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* Uncovered Jurisdiction Policy & Interactive Lookup (VL-010) */}
        <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start gap-2 text-[var(--text-secondary)]">
              <HelpCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--data-warning-graphic)]" />
              <span>
                <strong>Why are some territories hatched?</strong> The report includes profiles for{' '}
                <strong>55 economies</strong> (where at least 20 surveyed employers met the local
                publication sample). Other economies are not profiled in this dataset and remain
                marked unavailable—never 0% change{explanationLevel === 'detailed' ? ' (VL-010)' : ''}.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowUncoveredLookup((v) => !v)}
              aria-expanded={showUncoveredLookup}
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <Search aria-hidden="true" className="h-3.5 w-3.5" />
              {showUncoveredLookup ? 'Hide unprofiled territory check' : 'Check unprofiled territories'}
            </button>
          </div>

          {showUncoveredLookup && (
            <div className="mt-3 space-y-2 border-t border-[var(--border-subtle)] pt-3">
              <SearchInput
                label="Check unprofiled territory status"
                placeholder="Search any unprofiled country on the 110m map (e.g. 'Pakistan', 'Vietnam', 'Iceland')..."
                value={uncoveredQuery}
                onChange={(e) => setUncoveredQuery(e.target.value)}
                onClear={() => setUncoveredQuery('')}
              />
              <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
                {uncoveredMatches.map((u) => (
                  <li
                    key={u.isoNumeric + u.neName}
                    className="flex items-center justify-between rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5"
                  >
                    <span className="font-medium text-[var(--text-primary)]">{u.neName}</span>
                    <span className="italic text-[var(--text-muted)]">Unavailable</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </ChartFrame>
  );
}
