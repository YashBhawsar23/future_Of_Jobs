import type { ProfileRecord } from '@schemas/part2';
import { BarChart3, GitCompareArrows, Table2, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PercentageAxisTicks,
  PercentageBarTrack,
} from '@/components/charts/HorizontalScaleTrack';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Select } from '@/components/ui/Controls';
import { checkComparisonCompatibility } from '@/lib/data/compatibility';
import { buildCompareHref } from '@/lib/data/compareParams';
import {
  buildProfileComparisonMatrix,
  computePercentagePointDelta,
  formatSignedPpDelta,
  getGeoUiVocabulary,
} from '@/lib/data/stage7aGeoAdapter';
import { formatMetricValue, formatThresholdOperators } from '@/lib/formatting/metrics';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

export interface ComparisonPresetOption {
  id?: string;
  label: string;
  slugs: string[];
  href?: string;
}

interface GeoComparisonPanelProps {
  id?: string;
  profileType: 'economy' | 'region' | 'industry' | 'industry_cluster';
  compareSlugs: string[];
  summaryEntries: Array<{ slug: string; name: string }>;
  loadedProfiles: ProfileRecord[];
  isLoading: boolean;
  error: string | null;
  onRemoveSlug: (slug: string) => void;
  onClearAll: () => void;
  presets?: readonly ComparisonPresetOption[];
}

export function GeoComparisonPanel({
  id = 'economies-compare',
  profileType,
  compareSlugs,
  summaryEntries,
  loadedProfiles,
  isLoading,
  error,
  onRemoveSlug,
  onClearAll,
  presets,
}: GeoComparisonPanelProps) {
  const explanationLevel = usePreferencesStore((s) => s.explanationLevel);
  const vocab = getGeoUiVocabulary(explanationLevel);
  const [viewMode, setViewMode] = useState<'bars' | 'table'>('bars');
  const [selectedMetricKey, setSelectedMetricKey] = useState<string>('churn');

  const compat = checkComparisonCompatibility(profileType, profileType);
  const labelMap: Record<
    GeoComparisonPanelProps['profileType'],
    { singular: string; plural: string; basePath: string }
  > = {
    economy: { singular: 'economy', plural: 'economies', basePath: '/economies' },
    region: { singular: 'region', plural: 'regions', basePath: '/regions' },
    industry: { singular: 'industry', plural: 'industries', basePath: '/industries' },
    industry_cluster: {
      singular: 'industry cluster',
      plural: 'industry clusters',
      basePath: '/clusters',
    },
  };
  const { singular: labelSingular, plural: labelPlural, basePath } = labelMap[profileType];
  const isSectorProfile = profileType === 'industry' || profileType === 'industry_cluster';

  const matrix =
    loadedProfiles.length >= 2
      ? buildProfileComparisonMatrix(loadedProfiles, explanationLevel)
      : null;
  const activeBarRow =
    matrix?.rows.find((r) => r.metricKey === selectedMetricKey) ?? matrix?.rows[0] ?? null;

  const defaultPresets: { label: string; slugs: string[] }[] =
    profileType === 'economy'
      ? [
          {
            label: 'Preset: Nigeria, Brazil & Germany',
            slugs: ['nigeria', 'brazil', 'germany'],
          },
          {
            label: 'Preset: Egypt, India & Singapore',
            slugs: ['egypt', 'india', 'singapore'],
          },
        ]
      : profileType === 'region'
        ? [
            {
              label: 'Preset: Sub-Saharan Africa, Europe & LatAm',
              slugs: ['sub-saharan-africa', 'europe', 'latin-america-and-the-caribbean'],
            },
            {
              label: 'Preset: MENA, SE Asia & N. America',
              slugs: [
                'middle-east-and-northern-africa',
                'south-eastern-asia',
                'northern-america',
              ],
            },
          ]
        : profileType === 'industry'
          ? [
              {
                label: 'Preset: Care, Retail & Manufacturing',
                slugs: [
                  'care-personal-and-social-services',
                  'consumer-goods-retail-and-wholesale',
                  'industrial-solutions-and-manufacturing',
                ],
              },
            ]
          : [
              {
                label: 'Preset: Healthcare, Consumers & Built Env.',
                slugs: ['healthcare', 'consumers', 'built-environment'],
              },
            ];

  const resolvedPresets: ComparisonPresetOption[] =
    presets && presets.length > 0
      ? presets.map((p) => ({
          ...p,
          href: p.href ?? buildCompareHref(basePath, p.slugs, id),
        }))
      : defaultPresets.map((p) => ({
          ...p,
          href: buildCompareHref(basePath, p.slugs, id),
        }));

  return (
    <div
      id={id}
      className="scroll-mt-24 space-y-4 rounded-[var(--radius-md)] border border-[var(--border-accent-soft)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <GitCompareArrows aria-hidden="true" className="h-4 w-4 text-[var(--accent-primary)]" />
          <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
            {compareSlugs.length === 0
              ? `Compare up to 3 ${labelPlural} side by side`
              : compareSlugs.length === 1
                ? `1 ${labelSingular} selected — add 1 more to compare`
                : compat.compatible
                  ? `Comparing ${compareSlugs.length} ${labelPlural}`
                  : `Comparison blocked across mismatched cohorts (${compareSlugs.length} selected)`}
          </h2>
        </div>

        {compareSlugs.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:underline"
          >
            Clear selection
          </button>
        )}
      </div>

      {compareSlugs.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[var(--text-secondary)]">
            Click <strong>Compare</strong> on any {labelSingular} card
            {profileType === 'economy' || profileType === 'industry'
              ? ', chart inspector,'
              : ''}{' '}
            or profile page to compare up to three {labelPlural} side by side against Global
            benchmarks.
          </p>
          <div className="flex flex-wrap gap-2">
            {resolvedPresets.map((preset) => (
              <Link
                key={preset.id ?? preset.label}
                to={preset.href ?? buildCompareHref(basePath, preset.slugs, id)}
                className="inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-3 py-1.5 text-center text-xs font-semibold leading-snug text-[var(--accent-primary)] no-underline hover:underline"
              >
                {preset.label}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {compareSlugs.map((slug) => {
            const meta = summaryEntries.find((e) => e.slug === slug);
            return (
              <span
                key={slug}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-primary)]"
              >
                <Link to={`${basePath}/${slug}`} className="no-underline hover:underline">
                  {meta?.name ?? slug}
                </Link>
                <button
                  type="button"
                  onClick={() => onRemoveSlug(slug)}
                  aria-label={`Remove ${meta?.name ?? slug} from comparison`}
                  className="rounded-full p-0.5 hover:bg-[var(--bg-surface)]"
                >
                  <X aria-hidden="true" className="h-3 w-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {compareSlugs.length === 1 && (
        <p className="text-xs text-[var(--text-muted)]">
          Select one or two more {labelPlural} from the directory or map above to render side-by-side
          metrics and Top-5 skill overlaps.
        </p>
      )}

      {compareSlugs.length >= 2 && isLoading && (
        <SkeletonBlock heightClass="h-48" label={`Loading selected ${labelSingular} profiles`} />
      )}

      {compareSlugs.length >= 2 && error && (
        <StatusBanner tone="caution" title="Unable to load comparison profile">
          {error}
        </StatusBanner>
      )}

      {matrix && loadedProfiles.length >= 2 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <div className="flex flex-wrap items-end gap-3">
              <div role="group" aria-label="Comparison display view" className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
                <button
                  type="button"
                  aria-pressed={viewMode === 'bars'}
                  onClick={() => setViewMode('bars')}
                  className={`inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-xs)] px-2.5 text-xs font-semibold transition-colors ${
                    viewMode === 'bars'
                      ? 'bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <BarChart3 aria-hidden="true" className="h-3.5 w-3.5" />
                  Visual Comparison
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === 'table'}
                  onClick={() => setViewMode('table')}
                  className={`inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-xs)] px-2.5 text-xs font-semibold transition-colors ${
                    viewMode === 'table'
                      ? 'bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Table2 aria-hidden="true" className="h-3.5 w-3.5" />
                  All 7 Metrics Table
                </button>
              </div>

              {viewMode === 'bars' && activeBarRow && (
                <Select
                  label="Focus indicator"
                  value={activeBarRow.metricKey}
                  options={matrix.rows.map((r) => ({
                    value: r.metricKey,
                    label: r.label,
                  }))}
                  onChange={(e) => setSelectedMetricKey(e.target.value)}
                />
              )}
            </div>

            <SourceCitation
              records={loadedProfiles.map((p) => p.labourMarketChurn.entityPct)}
              label={`Compared profiles: ${loadedProfiles.map((p) => `${p.name} (pp. ${p.sourcePages[0]}–${p.sourcePages[1]})`).join(' · ')}`}
            />
          </div>

          {viewMode === 'bars' && activeBarRow ? (
            <div className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {activeBarRow.label}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {activeBarRow.higherInterpretation}
                  </p>
                </div>
                <PrecisionBadge
                  precision={activeBarRow.precision}
                  uncertainty={activeBarRow.uncertainty}
                  compact
                />
              </div>

              <ul className="space-y-3 pt-1">
                {loadedProfiles.map((p) => {
                  const raw = activeBarRow.values[p.slug] ?? null;
                  const glo = activeBarRow.globalBenchmark;
                  const deltaPp =
                    raw !== null && glo !== null ? computePercentagePointDelta(raw, glo) : null;
                  const barColor = isSectorProfile
                    ? 'var(--accent-primary)'
                    : activeBarRow.metricKey === 'hcConstraints' ||
                        activeBarRow.metricKey === 'skillDisruption'
                      ? 'var(--data-warning-graphic)'
                      : activeBarRow.metricKey === 'workforceIncrease' ||
                          activeBarRow.metricKey === 'upskillingPlanned'
                        ? 'var(--data-growth)'
                        : 'var(--accent-primary)';
                  return (
                    <li
                      key={p.slug}
                      className="grid grid-cols-1 gap-1.5 sm:grid-cols-12 sm:items-center"
                    >
                      <Link
                        to={`${basePath}/${p.slug}`}
                        className="text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline sm:col-span-3"
                      >
                        {p.name}
                      </Link>
                      <div className="min-w-0 sm:col-span-6">
                        <PercentageBarTrack
                          value={raw}
                          benchmarkPct={glo}
                          barColor={barColor}
                        />
                      </div>
                      <div className="font-tabular flex items-baseline justify-end gap-2 text-xs sm:col-span-3">
                        <strong className="text-sm text-[var(--text-primary)]">
                          {raw !== null
                            ? formatMetricValue(raw, {
                                unit: '%',
                                precision: activeBarRow.precision,
                                decimals:
                                  activeBarRow.precision === 'explicitly_published' ? 0 : 1,
                              })
                            : 'Unavailable'}
                        </strong>
                        {deltaPp !== null && (
                          <span className="text-[11px] text-[var(--text-muted)]">
                            {formatSignedPpDelta(deltaPp)}
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-12">
                <div className="hidden sm:block sm:col-span-3" />
                <div className="min-w-0 sm:col-span-6">
                  <PercentageAxisTicks />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2 text-[11px] text-[var(--text-muted)]">
                <span>
                  Dashed vertical line marks Global benchmark (
                  <strong className="font-tabular text-[var(--text-primary)]">
                    {activeBarRow.globalBenchmark !== null
                      ? formatMetricValue(activeBarRow.globalBenchmark, {
                          unit: '%',
                          precision: activeBarRow.precision,
                          decimals: activeBarRow.precision === 'explicitly_published' ? 0 : 1,
                        })
                      : 'Unavailable'}
                  </strong>
                  ) · {activeBarRow.unit}
                </span>
                <span>{vocab.ppExplanation}</span>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-muted)] uppercase">
                <tr>
                  <th className="p-3">Verified Indicator (2027–2032)</th>
                  <th className="p-3 text-right">Global Benchmark</th>
                  {loadedProfiles.map((p) => (
                    <th key={p.slug} className="p-3 text-right">
                      <Link
                        to={`${basePath}/${p.slug}`}
                        className="text-[var(--accent-primary)] hover:underline"
                      >
                        {p.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {matrix.rows.map((row) => (
                  <tr key={row.metricKey}>
                    <td className="p-3 text-xs">
                      <span className="font-medium text-[var(--text-primary)]">{row.label}</span>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                        <span>{row.unit}</span>
                        <PrecisionBadge precision={row.precision} uncertainty={row.uncertainty} compact />
                      </div>
                    </td>
                    <td className="font-tabular p-3 text-right text-xs font-medium text-[var(--text-secondary)]">
                      {row.globalBenchmark !== null
                        ? formatMetricValue(row.globalBenchmark, {
                            unit: '%',
                            precision: row.precision,
                            decimals: row.precision === 'explicitly_published' ? 0 : 1,
                          })
                        : 'Unavailable'}
                    </td>
                    {loadedProfiles.map((p) => {
                      const val = row.values[p.slug] ?? null;
                      return (
                        <td
                          key={p.slug}
                          className="font-tabular p-3 text-right text-sm font-bold text-[var(--text-primary)]"
                        >
                          {val !== null ? (
                            formatMetricValue(val, {
                              unit: '%',
                              precision: row.precision,
                              decimals: row.precision === 'explicitly_published' ? 0 : 1,
                            })
                          ) : (
                            <span className="text-xs italic text-[var(--text-muted)]">Unavailable</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                Shared Top-5 Core Skills Today ({matrix.sharedCoreSkills.length})
              </p>
              <p className="mt-1 text-[var(--text-secondary)]">
                {matrix.sharedCoreSkills.length > 0
                  ? matrix.sharedCoreSkills.join(' · ')
                  : 'No single skill sits inside all selected entities’ Top 5 simultaneously.'}
              </p>
            </div>
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                Shared Top-5 Skills on the Rise ({matrix.sharedRisingSkills.length})
              </p>
              <p className="mt-1 text-[var(--text-secondary)]">
                {matrix.sharedRisingSkills.length > 0
                  ? matrix.sharedRisingSkills.join(' · ')
                  : 'No single skill appears in all selected entities’ Top-5 rising lists simultaneously.'}
              </p>
            </div>
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                Shared Top-6 Key Roles ({matrix.sharedRoles.length})
              </p>
              <p className="mt-1 text-[var(--text-secondary)]">
                {matrix.sharedRoles.length > 0
                  ? matrix.sharedRoles.join(' · ')
                  : 'Employer top-6 role lists differ across these profiles.'}
              </p>
            </div>
          </div>

          <p className="text-[11px] text-[var(--text-muted)]">
            <strong>Comparison Reminder:</strong>{' '}
            {formatThresholdOperators(compat.requiredDisclaimers.join(' '), explanationLevel)}{' '}
            Each indicator keeps its own denominator (% of covered roles, % of evaluated core skills,
            % of surveyed employers, or 100-worker allocations). Higher percentages on job turnover,
            skill changes, or hiring difficulties reflect greater transformation pressure or staffing
            barriers—never stronger economic performance.
          </p>
        </div>
      )}
    </div>
  );
}

export const ProfileComparisonPanel = GeoComparisonPanel;
