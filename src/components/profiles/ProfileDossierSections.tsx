import type {
  ProfileMacrotrendRowSchema,
  ProfileRecord,
} from '@schemas/part2';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Briefcase,
  Factory,
  GitCompareArrows,
  Globe2,
  GraduationCap,
  Layers,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { z } from 'zod';
import type { DataTableColumn } from '@/components/charts/ChartDataTable';
import { ChartFrame } from '@/components/charts/ChartFrame';
import {
  DivergingScaleAxis,
  PercentageAxisTicks,
  PercentageBarTrack,
} from '@/components/charts/HorizontalScaleTrack';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { AdaptiveProse } from '@/components/education/ExplanationSystem';
import { StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { SectionJumpNav } from '@/components/navigation/SectionJumpNav';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { SegmentedControl } from '@/components/ui/Controls';
import {
  buildStructuredProfileInsights,
  computeDerivedProfileMetrics,
  computePercentagePointDelta,
  formatSignedPpDelta,
  getGeoMetricDisplay,
  getGeoUiVocabulary,
  getRelatedEconomies,
  type GeoSummaryEntry,
} from '@/lib/data/stage7aGeoAdapter';
import { formatMetricValue, formatThresholdOperators } from '@/lib/formatting/metrics';
import type { SectorSummaryEntry } from '@/lib/data/stage7bSectorAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { ProvenanceRecord } from '@/types';

type MacroRow = z.infer<typeof ProfileMacrotrendRowSchema>;

const DOSSIER_JUMP_ITEMS = [
  { id: 'benchmarks', label: 'Headlines vs Global' },
  { id: 'macrotrends', label: '25 Macrotrends' },
  { id: 'jobs-outlook', label: 'Key Roles' },
  { id: 'skills-outlook', label: 'Core & Rising Skills' },
  { id: 'training', label: '100-Worker Training' },
  { id: 'ai-strategies', label: 'AI & Employer Strategies' },
];

const UPSKILL_TONE: Record<string, { fill: string; label: string }> = {
  'No training required': { fill: 'var(--bg-recessed)', label: 'var(--text-secondary)' },
  'Upskilled in current role': { fill: 'var(--data-growth)', label: 'var(--data-growth)' },
  'Upskilled then re-deployed': { fill: 'var(--accent-primary)', label: 'var(--accent-primary)' },
  'Unlikely to be upskilled': { fill: 'var(--data-decline)', label: 'var(--data-decline)' },
};

interface ProfileDossierViewProps {
  profile: ProfileRecord;
  summaryEntry?: GeoSummaryEntry | null;
  sectorSummaryEntry?: SectorSummaryEntry | null;
  allEconomies?: GeoSummaryEntry[];
  allRegions?: GeoSummaryEntry[];
  allIndustries?: SectorSummaryEntry[];
  allClusters?: SectorSummaryEntry[];
  backLink: { label: string; to: string };
  compareHref?: string;
  extraContextBanner?: ReactNode;
}

export function ProfileDossierView({
  profile,
  summaryEntry,
  sectorSummaryEntry,
  allEconomies = [],
  allRegions = [],
  allIndustries = [],
  allClusters = [],
  backLink,
  compareHref,
  extraContextBanner,
}: ProfileDossierViewProps) {
  const [macroLimit, setMacroLimit] = useState<'10' | '25'>('10');
  const [activeBucket, setActiveBucket] = useState<string | null>(null);
  const [showFullSynthesis, setShowFullSynthesis] = useState(false);
  const explanationLevel = usePreferencesStore((s) => s.explanationLevel);
  const vocab = getGeoUiVocabulary(explanationLevel);

  const isEconomy = profile.profileType === 'economy';
  const isRegion = profile.profileType === 'region';
  const isIndustry = profile.profileType === 'industry';
  const isCluster = profile.profileType === 'industry_cluster';
  const typeNoun = isEconomy
    ? 'Economy'
    : isRegion
      ? 'Region'
      : isIndustry
        ? 'Industry'
        : 'Industry Cluster';
  const routePrefix = isEconomy
    ? 'economies'
    : isRegion
      ? 'regions'
      : isIndustry
        ? 'industries'
        : 'clusters';

  const derived = useMemo(() => computeDerivedProfileMetrics(profile), [profile]);
  const structuredInsights = useMemo(
    () => buildStructuredProfileInsights(profile, explanationLevel),
    [profile, explanationLevel],
  );

  const matchedRegionEntry = useMemo(() => {
    if (!isEconomy || !profile.associatedRegion) return null;
    return allRegions.find((r) => r.name === profile.associatedRegion) ?? null;
  }, [isEconomy, profile.associatedRegion, allRegions]);

  const relatedClusterEntries = useMemo(() => {
    if (!isIndustry) return [];
    const slugs = new Set(sectorSummaryEntry?.relatedClusterSlugs ?? []);
    if (slugs.size > 0 && allClusters.length > 0) {
      return allClusters.filter((c) => slugs.has(c.slug));
    }
    return [];
  }, [isIndustry, sectorSummaryEntry, allClusters]);

  const constituentIndustries = useMemo(() => {
    if (!isCluster || !sectorSummaryEntry?.relatedIndustrySlugs?.length) return [];
    const set = new Set(sectorSummaryEntry.relatedIndustrySlugs);
    return allIndustries.filter((i) => set.has(i.slug));
  }, [isCluster, sectorSummaryEntry, allIndustries]);

  const peerClusterIndustries = useMemo(() => {
    if (!isIndustry || relatedClusterEntries.length === 0 || allIndustries.length === 0) return [];
    const set = new Set(relatedClusterEntries.flatMap((c) => c.relatedIndustrySlugs));
    set.delete(profile.slug);
    return allIndustries.filter((i) => set.has(i.slug));
  }, [isIndustry, relatedClusterEntries, allIndustries, profile.slug]);

  const upskillSumPct = useMemo(
    () =>
      profile.workforceUpskillingOutlook.reduce(
        (sum, b) => sum + Number(b.entityPct.value ?? 0),
        0,
      ),
    [profile.workforceUpskillingOutlook],
  );

  const missingRoleBenchmarks = useMemo(
    () => profile.keyRoles.filter((r) => typeof r.globalNetGrowthPrintedPp.value !== 'number'),
    [profile.keyRoles],
  );

  const relatedEconomiesInfo = useMemo(() => {
    if (!isEconomy || !summaryEntry || allEconomies.length === 0) return null;
    return getRelatedEconomies(summaryEntry, allEconomies);
  }, [isEconomy, summaryEntry, allEconomies]);

  const coveredRegionEconomies = useMemo(() => {
    if (!isRegion || !summaryEntry?.coveredEconomySlugs) return [];
    const set = new Set(summaryEntry.coveredEconomySlugs);
    return allEconomies.filter((e) => set.has(e.slug));
  }, [isRegion, summaryEntry, allEconomies]);

  const visibleMacrotrends = macroLimit === '10' ? profile.macrotrends.slice(0, 10) : profile.macrotrends;

  const churnMeta = getGeoMetricDisplay('labourChurnPct', explanationLevel);
  const skillMeta = getGeoMetricDisplay('skillDisruptionPct', explanationLevel);
  const expandMeta = getGeoMetricDisplay('workforceIncreasePct', explanationLevel);
  const hcMeta = getGeoMetricDisplay('hcConstraintsPct', explanationLevel);
  const aiMeta = getGeoMetricDisplay('aiMacrotrendPct', explanationLevel);
  const upskillMeta = getGeoMetricDisplay('upskillingPlannedPct', explanationLevel);

  const headlineCards = [
    {
      label: churnMeta.label,
      val: Number(profile.labourMarketChurn.entityPct.value ?? 0),
      glo: Number(profile.labourMarketChurn.globalPct.value ?? 23),
      prec: profile.labourMarketChurn.entityPct.precision,
      unc: profile.labourMarketChurn.entityPct.estimatedUncertainty,
      unit: churnMeta.unitLabel,
      note: churnMeta.headlineNote,
      barColor: 'var(--accent-primary)',
    },
    {
      label: skillMeta.label,
      val: Number(profile.skillDisruption.entityPct.value ?? 0),
      glo: Number(profile.skillDisruption.globalPct.value ?? 40),
      prec: profile.skillDisruption.entityPct.precision,
      unc: profile.skillDisruption.entityPct.estimatedUncertainty,
      unit: skillMeta.unitLabel,
      note: skillMeta.headlineNote,
      barColor: 'var(--data-warning-graphic)',
    },
    {
      label: expandMeta.label,
      val: Number(profile.workforceSizeOutlook.entityIncreasePct.value ?? 0),
      glo: Number(profile.workforceSizeOutlook.globalIncreasePct.value ?? 49),
      prec: profile.workforceSizeOutlook.entityIncreasePct.precision,
      unc: profile.workforceSizeOutlook.entityIncreasePct.estimatedUncertainty,
      unit: expandMeta.unitLabel,
      note: expandMeta.headlineNote,
      barColor: 'var(--data-growth)',
    },
    {
      label: hcMeta.label,
      val: Number(profile.humanCapitalConstraints.entityHighOrVeryHighPct.value ?? 0),
      glo: Number(profile.humanCapitalConstraints.globalHighOrVeryHighPct.value ?? 71),
      prec: profile.humanCapitalConstraints.entityHighOrVeryHighPct.precision,
      unc: profile.humanCapitalConstraints.entityHighOrVeryHighPct.estimatedUncertainty,
      unit: hcMeta.unitLabel,
      note: hcMeta.headlineNote,
      barColor: 'var(--data-warning-graphic)',
    },
    {
      label: aiMeta.label,
      val: Number(derived.aiTrend?.entitySharePct.value ?? 0),
      glo: Number(derived.aiTrend?.globalSharePct.value ?? 60.1),
      prec: derived.aiTrend?.entitySharePct.precision ?? 'geometry_estimated',
      unc: derived.aiTrend?.entitySharePct.estimatedUncertainty ?? '±0.5 pp',
      unit: aiMeta.unitLabel,
      note: aiMeta.headlineNote,
      barColor: 'var(--accent-primary)',
    },
    {
      label: upskillMeta.label,
      val: derived.entityUpskillingPlanned,
      glo: derived.globalUpskillingPlanned,
      prec: 'derived' as const,
      unc: '±1 pp (derived sum)',
      unit: upskillMeta.unitLabel,
      note: upskillMeta.headlineNote,
      barColor: 'var(--data-growth)',
    },
  ];

  const macroColumns: DataTableColumn<MacroRow>[] = [
    {
      key: 'rank',
      header: '#',
      align: 'right',
      render: (r) => <span className="font-tabular text-xs">{r.rank}</span>,
      sortValue: (r) => r.rank,
    },
    {
      key: 'name',
      header: 'Macrotrend',
      render: (r) =>
        r.trendId ? (
          <Link to={`/trends/${r.trendId}`} className="font-medium text-[var(--accent-primary)] hover:underline">
            {r.trendName}
          </Link>
        ) : (
          <span>{r.trendName}</span>
        ),
      sortValue: (r) => r.trendName,
    },
    {
      key: 'share',
      header: `${profile.name} (~%)`,
      align: 'right',
      render: (r) => (
        <span className="font-tabular font-semibold">
          ~{Number(r.entitySharePct.value ?? 0).toFixed(1)}%
        </span>
      ),
      sortValue: (r) => Number(r.entitySharePct.value ?? 0),
    },
    {
      key: 'glo',
      header: 'Global (~%)',
      align: 'right',
      render: (r) => (
        <span className="font-tabular text-[var(--text-secondary)]">
          ~{Number(r.globalSharePct.value ?? 0).toFixed(1)}%
        </span>
      ),
      sortValue: (r) => Number(r.globalSharePct.value ?? 0),
    },
    {
      key: 'netdif',
      header: 'Net dif. (pp)',
      align: 'right',
      render: (r) => {
        const v = Number(r.netDiffPp.value ?? 0);
        return (
          <span className="font-tabular font-medium">
            {v > 0 ? `+${v}` : v < 0 ? `−${Math.abs(v)}` : '0'}
          </span>
        );
      },
      sortValue: (r) => Number(r.netDiffPp.value ?? 0),
    },
  ];

  // Build 100-worker cells for SVG grid
  const waffleCells = useMemo(() => {
    const ordered = [...profile.workforceUpskillingOutlook];
    const items: { bucket: string; fill: string }[] = [];
    for (const b of ordered) {
      const count = Math.round(Number(b.entityPct.value ?? 0));
      const fill = UPSKILL_TONE[b.bucket]?.fill ?? 'var(--bg-recessed)';
      for (let i = 0; i < count; i += 1) {
        items.push({ bucket: b.bucket, fill });
      }
    }
    return items.slice(0, 100);
  }, [profile.workforceUpskillingOutlook]);

  const roleNegBound = Math.max(
    25,
    Math.ceil(
      Math.max(
        0,
        ...profile.keyRoles.map((r) =>
          Math.max(
            Math.abs(Number(r.jobDisplacementPct.value ?? 0)),
            typeof r.globalNetGrowthPrintedPp.value === 'number' &&
              r.globalNetGrowthPrintedPp.value < 0
              ? Math.abs(r.globalNetGrowthPrintedPp.value)
              : 0,
          ),
        ),
      ) / 25,
    ) * 25,
  );
  const rolePosBound = Math.max(
    25,
    Math.ceil(
      Math.max(
        0,
        ...profile.keyRoles.map((r) =>
          Math.max(
            Math.abs(Number(r.jobCreationPct.value ?? 0)),
            typeof r.globalNetGrowthPrintedPp.value === 'number' &&
              r.globalNetGrowthPrintedPp.value > 0
              ? r.globalNetGrowthPrintedPp.value
              : 0,
          ),
        ),
      ) / 25,
    ) * 25,
  );
  const roleSpan = roleNegBound + rolePosBound;
  const roleZeroPct = (roleNegBound / roleSpan) * 100;

  const formatSignedNetPct = (n: number): string => {
    if (Math.abs(n) < 0.05) return '0%';
    return n > 0 ? `+${n}%` : `−${Math.abs(n)}%`;
  };

  const skillRowsCombined = useMemo(
    () => [
      ...profile.coreSkillsToday.map((s) => ({ ...s, section: 'Core Skill Today' })),
      ...profile.skillsOnTheRise.map((s) => ({ ...s, section: 'Skill on the Rise' })),
    ],
    [profile.coreSkillsToday, profile.skillsOnTheRise],
  );

  const headerProvenance: ProvenanceRecord[] = [
    profile.labourMarketChurn.entityPct,
    profile.skillDisruption.entityPct,
    profile.workforceSizeOutlook.entityIncreasePct,
    profile.humanCapitalConstraints.entityHighOrVeryHighPct,
  ];

  return (
    <>
      <SectionBand
        surface="primary"
        bordered={false}
        className="bg-[linear-gradient(180deg,var(--bg-hero-wash)_0%,var(--bg-surface)_100%)] py-8 sm:py-12"
      >
        <Container variant="explorer">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                to={backLink.to}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
              >
                <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
                {backLink.label}
              </Link>

              <div className="flex flex-wrap items-center gap-2">
                {compareHref && (
                  <Link
                    to={compareHref}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                  >
                    <GitCompareArrows aria-hidden="true" className="h-3.5 w-3.5" />
                    Compare {typeNoun}
                  </Link>
                )}
                <BookmarkButton
                  id={`${profile.profileType}-${profile.slug}`}
                  route={`/${routePrefix}/${profile.slug}`}
                  title={`${profile.name} (${typeNoun})`}
                  category="profile"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="editorial-kicker">
                  {isIndustry ? (
                    <Factory aria-hidden="true" className="h-3.5 w-3.5" />
                  ) : isCluster ? (
                    <Layers aria-hidden="true" className="h-3.5 w-3.5" />
                  ) : (
                    <Globe2 aria-hidden="true" className="h-3.5 w-3.5" />
                  )}
                  {typeNoun} Profile · PDF pp. {profile.sourcePages[0]}–{profile.sourcePages[1]}
                </span>
                {summaryEntry?.isoAlpha3 && (
                  <span className="rounded-[var(--radius-pill)] bg-[var(--bg-recessed)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-secondary)]">
                    ISO {summaryEntry.isoAlpha3}
                  </span>
                )}
                {isEconomy && profile.associatedRegion && (
                  matchedRegionEntry ? (
                    <Link
                      to={`/regions/${matchedRegionEntry.slug}`}
                      className="rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-primary)] no-underline hover:border-[var(--accent-primary)]"
                    >
                      WEF Region: {profile.associatedRegion} →
                    </Link>
                  ) : (
                    <span className="rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                      {profile.associatedRegion}
                    </span>
                  )
                )}
                {isIndustry &&
                  relatedClusterEntries.length > 0 &&
                  relatedClusterEntries.map((c) => (
                    <Link
                      key={c.slug}
                      to={`/clusters/${c.slug}`}
                      className="rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-primary)] no-underline hover:border-[var(--accent-primary)]"
                    >
                      Table A1 Cluster: {c.name} →
                    </Link>
                  ))}
                {isCluster && sectorSummaryEntry && (
                  <span className="rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                    Table A1 Ecosystem · {sectorSummaryEntry.relatedIndustrySlugs.length}{' '}
                    {sectorSummaryEntry.relatedIndustrySlugs.length === 1 ? 'industry' : 'industries'}
                  </span>
                )}
              </div>

              <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
                {profile.name}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
                <span>
                  <strong>Survey Population:</strong>{' '}
                  {formatThresholdOperators(profile.populationDefinition, explanationLevel)}
                </span>
                <SourceCitation
                  records={headerProvenance}
                  label={`${profile.name} source pages ${profile.sourcePages[0]}–${profile.sourcePages[1]}`}
                />
                {summaryEntry?.hasSpecialNamingNote && summaryEntry.namingNote && (
                  <details className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]">
                    <summary className="cursor-pointer font-medium text-[var(--accent-primary)]">
                      About naming &amp; geographic scope
                    </summary>
                    <p className="mt-1.5 max-w-2xl leading-relaxed text-[var(--text-primary)]">
                      {summaryEntry.namingNote}
                    </p>
                  </details>
                )}
                {(isIndustry || isCluster) && (
                  <details className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]">
                    <summary className="cursor-pointer font-medium text-[var(--accent-primary)]">
                      About sector headcounts &amp; survey scope
                    </summary>
                    <p className="mt-1.5 max-w-2xl leading-relaxed text-[var(--text-primary)]">
                      {isIndustry
                        ? 'Multi-sector employers reported across up to three sectors where they held at least 100 staff (minimum 20 responses per industry profile). Industry employee totals from Annex p. 110 are omitted from Part II profiles (VL-002).'
                        : 'Table A1 Industry Cluster metrics reflect direct firm-level cluster responses defined in Annex p. 109 rather than unweighted averages of separate industry cards.'}
                    </p>
                  </details>
                )}
              </div>
            </div>

            <AdaptiveProse
              allowLocalOverride
              levels={{
                eli5: `Imagine companies in ${isIndustry || isCluster ? `the ${profile.name} ${isCluster ? 'group' : 'industry'}` : profile.name} with 100 jobs today. By 2032, surveyed bosses expect new jobs created and old jobs displaced combined to equal about ${profile.labourMarketChurn.entityPct.value} of those jobs—and for roughly ${profile.skillDisruption.entityPct.value}% of today’s job skills to need updating. This does not mean ${profile.labourMarketChurn.entityPct.value} people will lose their jobs.`,
                simplified: `Surveyed firms ${isEconomy ? `operating in ${profile.name} (at least 100 local staff)` : isRegion ? `headquartered in ${profile.name}` : isIndustry ? `operating in ${profile.name} (multi-industry employers across up to 3 sectors)` : `across constituent Table A1 industries of ${profile.name}`} expect ${profile.labourMarketChurn.entityPct.value}% combined job creation and displacement (vs. ${profile.labourMarketChurn.globalPct.value}% globally) and ${profile.skillDisruption.entityPct.value}% core skill changes (vs. ${profile.skillDisruption.globalPct.value}% globally) through 2032.`,
                detailed: `Source dossier pp. ${profile.sourcePages[0]}–${profile.sourcePages[1]} (${profile.profileId}). ${formatThresholdOperators(profile.populationDefinition, 'detailed')}. Combines explicitly published integer headlines (churn, disruption, expansion plans, human-capital constraints, upskilling) with calibrated PDF vector geometry (~±0.5 pp for macrotrend bars, skills bars, and key role growth bars; ±0.3 pp for 7-bucket AI productivity).`,
              }}
              methodologicalWarning={
                isRegion
                  ? undefined
                  : isIndustry || isCluster
                    ? explanationLevel === 'detailed'
                      ? 'Industry and cluster profiles report percentage-based indicators with metric-specific denominators (covered formal jobs, evaluated core skills, 100-worker allocations, or surveyed employers). Total sector employment counts cited in Annex p. 110 are omitted in Part II (VL-002). These figures represent surveyed employer expectations, not guaranteed hiring outcomes.'
                      : 'Industry and cluster profiles report percentage-based indicators with metric-specific denominators (covered formal jobs, evaluated core skills, worker allocations, or surveyed employers). Total sector employment counts are not provided. These figures represent surveyed employer expectations, not guaranteed hiring outcomes.'
                    : 'Survey responses cover larger formal employers (at least 20 surveyed firms), not informal jobs, guaranteed wages, or all local openings.'
              }
            />

            {extraContextBanner}

            <div className="rounded-[var(--radius-md)] border border-[var(--border-accent-soft)] bg-[var(--bg-canvas)] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-bold tracking-wider text-[var(--accent-primary)] uppercase">
                  {vocab.summaryTitle} · Independent Summary of Report Data (pp. {profile.sourcePages[0]}–{profile.sourcePages[1]})
                </p>
                {explanationLevel !== 'detailed' && (
                  <button
                    type="button"
                    aria-expanded={showFullSynthesis}
                    onClick={() => setShowFullSynthesis((v) => !v)}
                    className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    {showFullSynthesis ? 'Hide full report synthesis' : 'Read full narrative synthesis'}
                  </button>
                )}
              </div>

              {explanationLevel === 'detailed' ? (
                <div className="mt-2.5 space-y-2.5">
                  <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                    {profile.notableTrendsProse}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    <strong>Rounding disclosure:</strong> Narrative prose states whole integers matching published report highlights, whereas chart-measured cards below report tenths (~±0.5 pp vector calibration).
                  </p>
                </div>
              ) : (
                <>
                  <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {structuredInsights.map((ins) => (
                      <li
                        key={ins.title}
                        className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs leading-relaxed"
                      >
                        <strong className="block text-[var(--text-primary)]">{ins.title}</strong>
                        <span className="mt-0.5 block text-[var(--text-secondary)]">{ins.body}</span>
                      </li>
                    ))}
                  </ul>
                  {showFullSynthesis && (
                    <div className="mt-3 space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
                      <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                        {profile.notableTrendsProse}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Note: Narrative summary rounds figures to whole percentages, while bar-measured cards below show tenths (~±0.5 pp estimate).
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>

            {profile.exceptions.length > 0 && (() => {
              const zeroWidthMsgs = profile.exceptions.filter((e) =>
                e.toLowerCase().includes('zero-width'),
              );
              const otherMsgs = profile.exceptions.filter(
                (e) => !e.toLowerCase().includes('zero-width'),
              );
              const hasZeroWidth =
                zeroWidthMsgs.length > 0 ||
                profile.workforceProductivity.some((b) => Number(b.entityPct.value ?? -1) === 0);
              const formattedOther = otherMsgs.map((s) => s.trim().replace(/\.+$/, '')).join('; ');

              return (
                <StatusBanner tone="caution" title={vocab.exceptionNoticeTitle}>
                  {explanationLevel === 'detailed'
                    ? [
                        formattedOther ? `${formattedOther}.` : null,
                        hasZeroWidth
                          ? 'Zero-width PDF vector segments in Workforce productivity (exact 0% or <0.3 pp graphical bar resolution; ±0.3 pp tolerance) are explicitly represented as 0.0% rather than omitted as missing (VL-020).'
                          : null,
                      ]
                        .filter(Boolean)
                        .join(' ')
                    : [
                        hasZeroWidth
                          ? 'In the original workforce productivity chart, one category had no visible bar segment (meaning 0% or a tiny share too small to draw at chart resolution). It is shown here as 0.0% rather than leaving a blank gap.'
                          : null,
                        formattedOther ? `${formattedOther}.` : null,
                      ]
                        .filter(Boolean)
                        .join(' ')}
                </StatusBanner>
              );
            })()}
          </div>
        </Container>
      </SectionBand>

      <SectionJumpNav items={DOSSIER_JUMP_ITEMS} />

      {/* Section 2: Headline Metrics vs Global Benchmark */}
      <SectionBand surface="recessed" id="benchmarks" bordered={false}>
        <Container variant="explorer">
          <div className="space-y-4">
            <div className="space-y-1">
              <span className="editorial-kicker">Compatible Global Benchmarks</span>
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                {profile.name} vs. Global Benchmarks
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">{vocab.ppExplanation}</p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {headlineCards.map((c) => {
                const deltaPp = computePercentagePointDelta(c.val, c.glo);
                const directionLabel =
                  Math.abs(deltaPp) < 0.05
                    ? 'Same as global'
                    : deltaPp > 0
                      ? `${Math.abs(deltaPp).toFixed(1)} pp higher than global`
                      : `${Math.abs(deltaPp).toFixed(1)} pp lower than global`;
                return (
                  <article
                    key={c.label}
                    className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {c.label}
                        </span>
                        <PrecisionBadge precision={c.prec} uncertainty={c.unc} compact />
                      </div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-tabular text-3xl font-bold text-[var(--text-primary)]">
                          {formatMetricValue(c.val, {
                            unit: '%',
                            precision: c.prec,
                            decimals: c.prec === 'explicitly_published' ? 0 : 1,
                          })}
                        </span>
                        <span className="font-tabular text-xs font-semibold text-[var(--accent-primary)]">
                          {formatSignedPpDelta(deltaPp)}
                        </span>
                      </div>
                      <PercentageBarTrack
                        value={c.val}
                        benchmarkPct={c.glo}
                        barColor={c.barColor}
                        size="sm"
                      />
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Global:{' '}
                        <strong className="font-tabular">
                          {c.prec === 'explicitly_published' ? `${c.glo}%` : `~${c.glo.toFixed(1)}%`}
                        </strong>{' '}
                        · {directionLabel} · {c.unit}
                      </p>
                    </div>
                    <p className="mt-3 border-t border-[var(--border-subtle)] pt-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                      {c.note}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </Container>
      </SectionBand>

      {/* Section 3: 25 Macrotrends Bullet Chart vs Global Diamond */}
      <SectionBand surface="canvas" id="macrotrends" bordered={false}>
        <Container variant="explorer">
          <h2 className="sr-only">25 Macrotrends Business Transformation Comparison</h2>
          <ChartFrame
            question={`Which global trends do employers in ${profile.name} expect to drive transformation?`}
            takeaway={{
              eli5: `Bars show how many bosses out of 100 pick each big force of change in ${profile.name}, while the orange diamond marks the world average.`,
              simplified: `Compares % of surveyed firms citing each trend (bars) against Global diamond markers (~±0.5 pp). Separate Net dif. pills show net positive minus net negative expectation among selectors.`,
              detailed: `All 25 Part II macrotrends (p. ${profile.sourcePages[0]}). Horizontal citation share uses all surveyed firms as denominator (~±0.5 pp vector calibration); Net dif. / GLO dif. use trend-selecting firms only (explicit integer text). Never subtract Net dif. directly from Citation Share.`,
            }}
            unitAndHorizon="% of employers surveyed (bars) vs. Net dif. percentage points (badges) · 2027–2032"
            precision="geometry_estimated"
            uncertainty="±0.5 pp (share bars) · Exact int (Net dif.)"
            provenanceRecords={visibleMacrotrends.map((m) => m.entitySharePct)}
            accessibleSummary={`Macrotrend comparison chart for ${profile.name} vs Global benchmarks across ${visibleMacrotrends.length} trends.`}
            controls={
              <SegmentedControl
                label="Macrotrend list depth"
                value={macroLimit}
                options={[
                  { value: '10', label: 'Top 10 cited' },
                  { value: '25', label: 'All 25 trends' },
                ]}
                onChange={setMacroLimit}
                size="sm"
              />
            }
            legend={
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-4 rounded-[2px] bg-[var(--accent-primary)]" />
                  {profile.name} (~%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <svg
                    viewBox="0 0 12 12"
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0"
                  >
                    <polygon
                      points="6,1 11,6 6,11 1,6"
                      fill="var(--data-warning-graphic)"
                      stroke="var(--text-primary)"
                      strokeWidth="1.25"
                    />
                  </svg>
                  Global diamond (~%)
                </span>
                <span>Badges show Net dif. / GLO dif. (pp)</span>
              </div>
            }
            tableRows={profile.macrotrends}
            tableColumns={macroColumns}
            getRowKey={(r) => `${r.rank}-${r.trendName}`}
          >
            <ul className="divide-y divide-[var(--border-subtle)]">
              {visibleMacrotrends.map((m) => {
                const ent = Number(m.entitySharePct.value ?? 0);
                const glo = Number(m.globalSharePct.value ?? 0);
                const netDif = Number(m.netDiffPp.value ?? 0);
                const gloDif = Number(m.globalNetDiffPp.value ?? 0);

                return (
                  <li key={m.rank} className="grid grid-cols-1 gap-2 py-2.5 sm:grid-cols-12 sm:items-center">
                    <div className="sm:col-span-5">
                      <span className="font-tabular mr-1.5 text-xs font-bold text-[var(--text-muted)]">
                        #{m.rank}
                      </span>
                      {m.trendId ? (
                        <Link
                          to={`/trends/${m.trendId}`}
                          className="text-xs font-medium text-[var(--text-primary)] no-underline hover:text-[var(--accent-primary)] hover:underline sm:text-sm"
                        >
                          {m.trendName}
                        </Link>
                      ) : (
                        <span className="text-xs font-medium text-[var(--text-primary)] sm:text-sm">
                          {m.trendName}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 sm:col-span-5">
                      <svg viewBox="0 0 220 18" aria-hidden="true" className="h-4.5 min-w-0 flex-1">
                        <rect x={0} y={4} width={220} height={10} rx={2} fill="var(--bg-recessed)" />
                        <rect
                          x={0}
                          y={4}
                          width={Math.max(2, (ent / 100) * 220)}
                          height={10}
                          rx={2}
                          fill="var(--accent-primary)"
                        />
                        <polygon
                          points={`${(glo / 100) * 220},2 ${(glo / 100) * 220 + 5},9 ${(glo / 100) * 220},16 ${(glo / 100) * 220 - 5},9`}
                          fill="var(--data-warning-graphic)"
                          stroke="var(--text-primary)"
                          strokeWidth={1.1}
                        />
                      </svg>
                      <span className="font-tabular w-24 shrink-0 text-right text-xs">
                        <strong className="text-[var(--text-primary)]">{ent.toFixed(1)}%</strong>{' '}
                        <span className="text-[var(--text-muted)]">({glo.toFixed(0)}%)</span>
                      </span>
                    </div>

                    <div className="flex justify-end gap-1.5 text-[11px] sm:col-span-2">
                      <span
                        className={`font-tabular rounded px-1.5 py-0.5 font-semibold ${
                          netDif >= 0
                            ? 'bg-[var(--data-growth-soft)] text-[var(--data-growth)]'
                            : 'bg-[var(--data-decline-soft)] text-[var(--data-decline)]'
                        }`}
                        title={`Net impact (${profile.name}) vs Global (${gloDif >= 0 ? '+' : ''}${gloDif})`}
                      >
                        Net {netDif >= 0 ? `+${netDif}` : `−${Math.abs(netDif)}`}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </ChartFrame>
        </Container>
      </SectionBand>

      {/* Section 4: Key Roles for Business Transformation */}
      <SectionBand surface="recessed" id="jobs-outlook" bordered={false}>
        <Container variant="explorer">
          <h2 className="sr-only">Key Roles for Business Transformation</h2>
          <ChartFrame
            question={`Which published key roles show the largest shifts in ${profile.name}?`}
            takeaway={{
              eli5: `These are the ${profile.keyRoles.length} published key roles highlighted for ${profile.name} through 2032. Percentages show pace of job growth or reduction out of 100 jobs in each role—not total national openings.`,
              simplified: `${
                profile.keyRoles.length < 6
                  ? `Reports all ${profile.keyRoles.length} published key roles for ${profile.name} (below the standard 6-role list; VL-017). `
                  : `Shows the ${profile.keyRoles.length} published key roles ranked by net employment change (% of current role employment). `
              }${
              missingRoleBenchmarks.length > 0
                ? `${missingRoleBenchmarks.length} ${
                    missingRoleBenchmarks.length === 1 ? 'role omits' : 'roles omit'
                  } Global net benchmarks in the PDF (shown as Unavailable; VL-018). `
                : ''
              }Green bars show creation (+%), red bars show displacement (−%), and blue diamonds mark the Global net change (distinct from creation-only or displacement-only bars).`,
              detailed: `Extracted via dynamic X-axis tick calibration on PDF p. ${profile.sourcePages[0]} (±0.5 pp vector geometry for creation/displacement bars; explicitly published integer Net label). Independent rounding can create a ±1 pp difference between displayed Creation − Displacement and printed Net (VL-005). Profiles with <6 roles (${profile.keyRoles.length}/6, VL-017) or missing Global net benchmarks (${missingRoleBenchmarks.length} missing, VL-018) are preserved verbatim.`,
            }}
            unitAndHorizon="% of role employment (2027–2032) · Surveyed employer expectation"
            precision="mixed"
            mixedDetails="Creation (+~%) and displacement (−~%) bars come from PDF vector geometry (~±0.5 pp), whereas Net % and Global Net benchmarks are independently published whole integers (VL-005)."
            uncertainty="±0.5 pp (creation/displacement) · Published int (Net)"
            provenanceRecords={profile.keyRoles.map((r) => r.netGrowthPrintedPp)}
            accessibleSummary={`Key roles net growth diverging chart for ${profile.name} covering ${profile.keyRoles.length} published roles across −${roleNegBound}% to +${rolePosBound}%.`}
            legend={
              <div className="space-y-1 text-[11px] text-[var(--text-secondary)]">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1 text-[var(--data-decline)]">
                    <span className="inline-block h-2.5 w-3 bg-[var(--data-decline)]" />
                    Displacement (−%, vector est.)
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--data-growth)]">
                    <span className="inline-block h-2.5 w-3 bg-[var(--data-growth)]" />
                    Creation (+%, vector est.)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="inline-block h-2.5 w-2.5 rotate-45 bg-[var(--accent-primary)]" />
                    Global Net % (published integer net change, not creation-only)
                  </span>
                </div>
                <p className="text-[var(--text-muted)]">
                  Rounding note: Creation (+%) and displacement (−%) come from PDF bar geometry (~±0.5 pp), while Net shows the independently rounded whole percentage printed by the WEF (differences up to ±1 pp are preserved verbatim; VL-005).
                </p>
              </div>
            }
            tableRows={profile.keyRoles}
            tableColumns={[
              {
                key: 'role',
                header: 'Role',
                render: (r) =>
                  r.occupationId ? (
                    <Link to={`/jobs/${r.occupationId}`} className="font-medium text-[var(--accent-primary)] hover:underline">
                      {r.roleName}
                    </Link>
                  ) : (
                    <span>{r.roleName}</span>
                  ),
                sortValue: (r) => r.roleName,
              },
              {
                key: 'cr',
                header: 'Creation (+~%)',
                align: 'right',
                render: (r) => <span className="font-tabular text-[var(--data-growth)]">+{Number(r.jobCreationPct.value ?? 0).toFixed(1)}%</span>,
                sortValue: (r) => Number(r.jobCreationPct.value ?? 0),
              },
              {
                key: 'dp',
                header: 'Displacement (−~%)',
                align: 'right',
                render: (r) => <span className="font-tabular text-[var(--data-decline)]">−{Math.abs(Number(r.jobDisplacementPct.value ?? 0)).toFixed(1)}%</span>,
                sortValue: (r) => Number(r.jobDisplacementPct.value ?? 0),
              },
              {
                key: 'net',
                header: `${profile.name} Net (%)`,
                align: 'right',
                render: (r) => {
                  const n = Number(r.netGrowthPrintedPp.value ?? 0);
                  return (
                    <strong
                      className={`font-tabular ${
                        n > 0
                          ? 'text-[var(--data-growth)]'
                          : n < 0
                            ? 'text-[var(--data-decline)]'
                            : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {formatSignedNetPct(n)}
                    </strong>
                  );
                },
                sortValue: (r) => Number(r.netGrowthPrintedPp.value ?? 0),
              },
              {
                key: 'glo',
                header: 'Global Net (%)',
                align: 'right',
                render: (r) =>
                  typeof r.globalNetGrowthPrintedPp.value === 'number' ? (
                    <span className="font-tabular text-[var(--text-secondary)]">
                      {formatSignedNetPct(r.globalNetGrowthPrintedPp.value)}
                    </span>
                  ) : (
                    <span className="italic text-[var(--text-muted)]">Unavailable</span>
                  ),
                sortValue: (r) => Number(r.globalNetGrowthPrintedPp.value ?? -999),
              },
            ]}
            getRowKey={(r) => `${r.rank}-${r.roleName}`}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-14 shrink-0 text-right text-[10px] font-semibold uppercase tracking-wide text-[var(--data-decline)]">
                  Displ.
                </span>
                <div className="min-w-0 flex-1">
                  <DivergingScaleAxis negBound={roleNegBound} posBound={rolePosBound} />
                </div>
                <span className="w-14 shrink-0 text-left text-[10px] font-semibold uppercase tracking-wide text-[var(--data-growth)]">
                  Creat.
                </span>
              </div>
              <ul className="divide-y divide-[var(--border-subtle)]">
                {profile.keyRoles.map((r) => {
                  const cr = Math.abs(Number(r.jobCreationPct.value ?? 0));
                  const dp = Math.abs(Number(r.jobDisplacementPct.value ?? 0));
                  const net = Number(r.netGrowthPrintedPp.value ?? 0);
                  const gloNet =
                    typeof r.globalNetGrowthPrintedPp.value === 'number'
                      ? r.globalNetGrowthPrintedPp.value
                      : null;
                  const dpWidthPct = (dp / roleSpan) * 100;
                  const crWidthPct = (cr / roleSpan) * 100;
                  const gloPct =
                    gloNet !== null
                      ? Math.max(0, Math.min(100, ((gloNet + roleNegBound) / roleSpan) * 100))
                      : null;
                  const netToneClass =
                    net > 0
                      ? 'text-[var(--data-growth)]'
                      : net < 0
                        ? 'text-[var(--data-decline)]'
                        : 'text-[var(--text-primary)]';

                  return (
                    <li key={r.rank} className="py-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Briefcase aria-hidden="true" className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                          {r.occupationId ? (
                            <Link
                              to={`/jobs/${r.occupationId}`}
                              className="font-medium text-[var(--text-primary)] no-underline hover:text-[var(--accent-primary)] hover:underline"
                            >
                              {r.roleName}
                            </Link>
                          ) : (
                            <span className="font-medium text-[var(--text-primary)]">{r.roleName}</span>
                          )}
                        </div>
                        <div className="font-tabular flex items-center gap-2 text-xs">
                          <span className={`font-bold ${netToneClass}`}>
                            Net {formatSignedNetPct(net)}
                          </span>
                          <span className="text-[var(--text-muted)]">
                            {gloNet !== null
                              ? `(Global Net ${formatSignedNetPct(gloNet)})`
                              : '(Global unavailable)'}
                          </span>
                        </div>
                      </div>

                      <div className="mt-1.5 flex items-center gap-2">
                        <span className="font-tabular w-14 shrink-0 text-right text-[11px] text-[var(--data-decline)]">
                          {dp > 0 ? `−${dp.toFixed(1)}%` : '0.0%'}
                        </span>
                        <div
                          data-diverging-track="true"
                          className="relative h-4 min-w-0 flex-1 overflow-visible rounded-[2px] bg-[var(--bg-recessed)]"
                        >
                          {dp > 0 && (
                            <div
                              data-displacement-bar="true"
                              style={{
                                right: `${100 - roleZeroPct}%`,
                                width: `${dpWidthPct}%`,
                              }}
                              className="absolute top-0.5 bottom-0.5 rounded-l-[2px] bg-[var(--data-decline)]"
                            />
                          )}
                          {cr > 0 && (
                            <div
                              data-creation-bar="true"
                              style={{
                                left: `${roleZeroPct}%`,
                                width: `${crWidthPct}%`,
                              }}
                              className="absolute top-0.5 bottom-0.5 rounded-r-[2px] bg-[var(--data-growth)]"
                            />
                          )}
                          <span
                            data-diverging-zero="true"
                            aria-hidden="true"
                            style={{ left: `${roleZeroPct}%` }}
                            className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-[var(--border-strong)]"
                          />
                          {gloPct !== null && (
                            <span
                              data-global-net-marker="true"
                              title={`Global published Net benchmark: ${formatSignedNetPct(gloNet!)}`}
                              aria-hidden="true"
                              style={{ left: `${gloPct}%` }}
                              className="pointer-events-none absolute top-1/2 z-20 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-[var(--bg-surface)] bg-[var(--accent-primary)] shadow-xs"
                            />
                          )}
                        </div>
                        <span className="font-tabular w-14 shrink-0 text-left text-[11px] text-[var(--data-growth)]">
                          {cr > 0 ? `+${cr.toFixed(1)}%` : '0.0%'}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </ChartFrame>
        </Container>
      </SectionBand>

      {/* Section 5: Core Skills Today & Rising Skills */}
      <SectionBand surface="canvas" id="skills-outlook" bordered={false}>
        <Container variant="explorer">
          <h2 className="sr-only">Core Skills Today and Skills on the Rise</h2>
          <ChartFrame
            question={`Which skills do surveyed employers prioritize today and through 2032 in ${profile.name}?`}
            takeaway={{
              eli5: `Left: skills employers say workers need most right now. Right: skills employers expect to become even more important by 2032. Only the top 5 are printed—other skills are not zero, just outside the top 5.`,
              simplified: `Compares Top-5 Core Skills Today (2027) and Top-5 Rising Priority Skills (2027–2032), measured as % of surveyed employers citing each skill (not skill growth rate or hiring scarcity). Skills outside Top-5 lists are unreported, not 0%.`,
              detailed: `Extracted from Part II Page 2 Skills bars (±0.5 pp vector calibration, p. ${profile.sourcePages[1]}). Percentages reflect employer citation shares within each Top-5 question (distinct from Ch. 3 hiring-scarcity heatmaps; non-Top-5 skills are omitted rather than 0%).`,
            }}
            unitAndHorizon="% of surveyed employers citing skill (0–100% scale · Top-5 truncated lists) · 2027–2032"
            precision="geometry_estimated"
            uncertainty="±0.5 pp"
            provenanceRecords={skillRowsCombined.map((s) => s.entitySharePct)}
            accessibleSummary={`Top 5 Core Skills Today and Top 5 Skills on the Rise for ${profile.name} on shared 0–100% scales with Global diamond benchmarks.`}
            legend={
              <div className="flex flex-wrap items-center gap-4 text-[11px] text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-3.5 rounded-[2px] bg-[var(--accent-primary)]" />
                  Core Skills Today (% employers citing)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-3.5 rounded-[2px] bg-[var(--data-growth)]" />
                  Rising Priority Skills (% employers citing)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <svg
                    viewBox="0 0 12 12"
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0"
                  >
                    <polygon
                      points="6,1 11,6 6,11 1,6"
                      fill="var(--data-warning-graphic)"
                      stroke="var(--text-primary)"
                      strokeWidth="1.25"
                    />
                  </svg>
                  Global citation share (%)
                </span>
              </div>
            }
            tableRows={skillRowsCombined}
            tableColumns={[
              { key: 'sec', header: 'List', render: (r) => <span className="text-xs font-medium">{r.section}</span>, sortValue: (r) => r.section },
              {
                key: 'skill',
                header: 'Skill',
                render: (r) =>
                  r.skillId ? (
                    <Link to={`/skills/${r.skillId}`} className="font-medium text-[var(--accent-primary)] hover:underline">
                      {r.skillName}
                    </Link>
                  ) : (
                    <span>{r.skillName}</span>
                  ),
                sortValue: (r) => r.skillName,
              },
              { key: 'cat', header: 'Category', render: (r) => <span className="text-xs">{r.categoryColorLabel}</span> },
              { key: 'ent', header: `${profile.name} (~%)`, align: 'right', render: (r) => <strong className="font-tabular">{Number(r.entitySharePct.value ?? 0).toFixed(1)}%</strong>, sortValue: (r) => Number(r.entitySharePct.value ?? 0) },
              { key: 'glo', header: 'Global (~%)', align: 'right', render: (r) => <span className="font-tabular">{Number(r.globalSharePct.value ?? 0).toFixed(1)}%</span>, sortValue: (r) => Number(r.globalSharePct.value ?? 0) },
            ]}
            getRowKey={(r) => `${r.section}-${r.rank}-${r.skillName}`}
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {[
                { title: 'Top 5 Core Skills Today (2027)', items: profile.coreSkillsToday, barVar: 'var(--accent-primary)' },
                { title: 'Top 5 Skills on the Rise (2027–2032)', items: profile.skillsOnTheRise, barVar: 'var(--data-growth)' },
              ].map((panel) => (
                <div
                  key={panel.title}
                  className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                >
                  <div className="flex items-center gap-2">
                    <GraduationCap aria-hidden="true" className="h-4 w-4 text-[var(--accent-primary)]" />
                    <h4 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
                      {panel.title}
                    </h4>
                  </div>
                  <ul className="space-y-3">
                    {panel.items.map((s) => {
                      const ent = Number(s.entitySharePct.value ?? 0);
                      const glo = Number(s.globalSharePct.value ?? 0);
                      return (
                        <li key={s.rank} className="space-y-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-tabular font-bold text-[var(--text-muted)]">#{s.rank}</span>
                              {s.skillId ? (
                                <Link
                                  to={`/skills/${s.skillId}`}
                                  className="font-semibold text-[var(--text-primary)] no-underline hover:text-[var(--accent-primary)] hover:underline"
                                >
                                  {s.skillName}
                                </Link>
                              ) : (
                                <span className="font-semibold text-[var(--text-primary)]">{s.skillName}</span>
                              )}
                              <span className="rounded bg-[var(--bg-recessed)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]">
                                {s.categoryColorLabel}
                              </span>
                            </div>
                            <span className="font-tabular">
                              <strong>{ent.toFixed(1)}%</strong>{' '}
                              <span className="text-[var(--text-muted)]">(Global ~{glo.toFixed(0)}%)</span>
                            </span>
                          </div>
                          <PercentageBarTrack
                            value={ent}
                            benchmarkPct={glo}
                            benchmarkShape="diamond"
                            barColor={panel.barVar}
                            size="sm"
                          />
                        </li>
                      );
                    })}
                  </ul>
                  <div className="pt-1">
                    <PercentageAxisTicks />
                  </div>
                </div>
              ))}
            </div>
          </ChartFrame>
        </Container>
      </SectionBand>

      {/* Section 6: 100-Worker Workforce Upskilling Grid */}
      <SectionBand surface="recessed" id="training" bordered={false}>
        <Container variant="explorer">
          <h2 className="sr-only">100-Worker Workforce Upskilling Outlook</h2>
          <ChartFrame
            question={`How do surveyed employers expect training to reach 100 workers in ${profile.name}?`}
            takeaway={{
              eli5: `Out of 100 covered workers in ${profile.name}, each square stands for 1 person: green squares learn new skills in their current job, blue squares retrain for a new job, grey stay steady, and red risk missing out.`,
              simplified: `Displays the 4-bucket Workforce Upskilling Outlook for ${profile.name} alongside the Global 100-worker benchmark (36% / 31% / 19% / 14%). Rounded integer buckets sum to ~100%.`,
              detailed: `Published explicit percentages per Part II Page 2 100-worker icon grid (p. ${profile.sourcePages[1]}). Distinct from Part I global totals; reflects surveyed employer training intentions through 2032.`,
            }}
            unitAndHorizon="% of covered workforce (100-unit proportion) · 2027–2032"
            precision="explicitly_published"
            provenanceRecords={profile.workforceUpskillingOutlook.map((b) => b.entityPct)}
            accessibleSummary={`100-worker upskilling breakdown for ${profile.name} vs Global benchmark.`}
            tableRows={profile.workforceUpskillingOutlook}
            tableColumns={[
              { key: 'b', header: 'Workforce Training Group', render: (r) => <span>{r.bucket}</span> },
              { key: 'e', header: `${profile.name} (%)`, align: 'right', render: (r) => <strong className="font-tabular">{r.entityPct.value}%</strong> },
              { key: 'g', header: 'Global (%)', align: 'right', render: (r) => <span className="font-tabular">{r.globalPct.value}%</span> },
              {
                key: 'd',
                header: 'Gap (pp)',
                align: 'right',
                render: (r) => {
                  const delta = computePercentagePointDelta(
                    Number(r.entityPct.value ?? 0),
                    Number(r.globalPct.value ?? 0),
                  );
                  return (
                    <span className="font-tabular">
                      {delta > 0 ? `+${delta.toFixed(0)}` : delta < 0 ? `−${Math.abs(delta).toFixed(0)}` : '0'} pp
                    </span>
                  );
                },
              },
            ]}
            getRowKey={(r) => r.bucket}
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 lg:col-span-5">
                <svg viewBox="0 0 210 210" role="img" aria-label={`100-worker grid for ${profile.name}`} className="mx-auto w-full max-w-[240px]">
                  {waffleCells.map((cell, idx) => {
                    const col = idx % 10;
                    const row = Math.floor(idx / 10);
                    const dimmed = activeBucket !== null && activeBucket !== cell.bucket;
                    return (
                      <rect
                        key={idx}
                        x={col * 20 + 6}
                        y={row * 20 + 6}
                        width={16}
                        height={16}
                        rx={3}
                        fill={cell.fill}
                        opacity={dimmed ? 0.25 : 1}
                        stroke="var(--border-subtle)"
                        strokeWidth={0.6}
                      />
                    );
                  })}
                </svg>
                <p className="mt-2 text-center text-[11px] text-[var(--text-muted)]">
                  Click any bucket on the right to isolate its share on the 100-worker grid.
                </p>
                {upskillSumPct !== 100 && (
                  <p className="mt-1 text-center text-[10px] text-[var(--text-muted)]">
                    Published whole percentages sum to {upskillSumPct}% due to WEF integer rounding
                    (preserved verbatim; VL-021).
                  </p>
                )}
              </div>

              <div className="space-y-2.5 lg:col-span-7">
                {profile.workforceUpskillingOutlook.map((b) => {
                  const isActive = activeBucket === b.bucket;
                  const tone = UPSKILL_TONE[b.bucket]?.fill ?? 'var(--accent-primary)';
                  return (
                    <button
                      key={b.bucket}
                      type="button"
                      onClick={() => setActiveBucket(isActive ? null : b.bucket)}
                      aria-pressed={isActive}
                      className={`w-full rounded-[var(--radius-sm)] border p-3 text-left transition-colors ${
                        isActive
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="inline-flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                          <span className="h-3 w-3 rounded-[2px] border border-[var(--border-subtle)]" style={{ backgroundColor: tone }} />
                          {b.bucket}
                        </span>
                        <span className="font-tabular font-bold text-[var(--text-primary)]">
                          {b.entityPct.value}%{' '}
                          <span className="text-xs font-normal text-[var(--text-muted)]">
                            (Global {b.globalPct.value}%)
                          </span>
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </ChartFrame>
        </Container>
      </SectionBand>

      {/* Section 7: AI Workforce Productivity + Employer Practices & Policies */}
      <SectionBand surface="canvas" id="ai-strategies" bordered={false}>
        <Container variant="explorer">
          <div className="space-y-8">
            <h2 className="sr-only">AI Workforce Productivity and Employer Strategies</h2>
            <ChartFrame
              question={`How do employers expect AI to change workforce productivity in ${profile.name}?`}
              takeaway={{
                eli5: `Bosses split roles into seven buckets—from losing a bit of speed to gaining more than 10% productivity. Remember: these are company forecasts, not guaranteed pay raises or measured speedups.`,
                simplified: `Compares 7 expected AI workforce productivity buckets (${profile.name} vs. Global reference). Derived share expecting >1% gain: ~${derived.entityProdIncrease}% (vs. ~${derived.globalProdIncrease}% globally).`,
                detailed: `Calibrated Page 2 stacked productivity distribution (±0.3 pp geometry, p. ${profile.sourcePages[1]}). Buckets with 0% printed width in the source PDF are explicitly preserved as 0.0% (VL-020).`,
              }}
              unitAndHorizon="% of covered roles expected in each productivity bucket · 2027–2032"
              precision="geometry_estimated"
              uncertainty="±0.3 pp per bar"
              provenanceRecords={profile.workforceProductivity.map((b) => b.entityPct)}
              accessibleSummary={`7-bucket AI workforce productivity expectations for ${profile.name} vs Global.`}
              tableRows={profile.workforceProductivity}
              tableColumns={[
                { key: 'b', header: 'Expected Productivity Change', render: (r) => <span>{r.bucket}</span> },
                { key: 'e', header: `${profile.name} (~%)`, align: 'right', render: (r) => <strong className="font-tabular">{Number(r.entityPct.value ?? 0).toFixed(1)}%</strong> },
                { key: 'g', header: 'Global (~%)', align: 'right', render: (r) => <span className="font-tabular">{Number(r.globalPct.value ?? 0).toFixed(1)}%</span> },
              ]}
              getRowKey={(r) => r.bucket}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <Bot aria-hidden="true" className="h-4 w-4 text-[var(--accent-primary)]" />
                  <span>
                    Derived combined share expecting &gt;1% productivity increase:{' '}
                    <strong className="font-tabular text-[var(--text-primary)]">
                      ~{derived.entityProdIncrease}%
                    </strong>{' '}
                    (Global: ~{derived.globalProdIncrease}%)
                  </span>
                </div>
                <ul className="space-y-2.5">
                  {profile.workforceProductivity.map((b) => {
                    const ent = Number(b.entityPct.value ?? 0);
                    const glo = Number(b.globalPct.value ?? 0);
                    const isPositive = b.bucket.startsWith('Increase');
                    const isNegative = b.bucket.startsWith('Decrease');
                    return (
                      <li key={b.bucket} className="grid grid-cols-1 gap-1.5 sm:grid-cols-12 sm:items-center">
                        <span className="text-xs font-medium text-[var(--text-primary)] sm:col-span-4">
                          {b.bucket}
                        </span>
                        <div className="flex items-center gap-2 sm:col-span-6">
                          <svg viewBox="0 0 220 14" aria-hidden="true" className="h-3.5 min-w-0 flex-1">
                            <rect x={0} y={2} width={220} height={10} rx={2} fill="var(--bg-recessed)" />
                            {ent > 0 && (
                              <rect
                                x={0}
                                y={2}
                                width={Math.max(2, (ent / 60) * 220)}
                                height={10}
                                rx={2}
                                fill={
                                  isPositive
                                    ? 'var(--data-growth)'
                                    : isNegative
                                      ? 'var(--data-decline)'
                                      : 'var(--text-muted)'
                                }
                              />
                            )}
                            <polygon
                              points={`${Math.min(216, (glo / 60) * 220)},1 ${Math.min(216, (glo / 60) * 220) + 4},7 ${Math.min(216, (glo / 60) * 220)},13 ${Math.min(216, (glo / 60) * 220) - 4},7`}
                              fill="var(--accent-primary)"
                              stroke="var(--bg-surface)"
                              strokeWidth={1}
                            />
                          </svg>
                        </div>
                        <span className="font-tabular text-right text-xs sm:col-span-2">
                          <strong>{ent.toFixed(1)}%</strong>{' '}
                          <span className="text-[var(--text-muted)]">({glo.toFixed(1)}%)</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </ChartFrame>

            {/* Talent Practices, Policies, Workforce Strategies, AI Productivity Strategies */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {[
                { title: 'Top 5 Talent Availability Practices', icon: Users, rows: profile.talentManagementPractices.map((p) => ({ name: p.practiceName, sub: null, ent: Number(p.entitySharePct.value ?? 0), glo: Number(p.globalSharePct.value ?? 0) })) },
                { title: 'Top 5 Public Policy Priorities', icon: ShieldAlert, rows: profile.publicPolicyMeasures.map((p) => ({ name: p.practiceName, sub: null, ent: Number(p.entitySharePct.value ?? 0), glo: Number(p.globalSharePct.value ?? 0) })) },
                { title: 'Top 3 Workforce Transformation Strategies', icon: Layers, rows: profile.workforceStrategyPriorities.map((p) => ({ name: p.strategyName, sub: p.category, ent: Number(p.entitySharePct.value ?? 0), glo: Number(p.globalSharePct.value ?? 0) })) },
                { title: 'Top 3 AI Productivity Strategies', icon: Bot, rows: profile.aiProductivityStrategyPriorities.map((p) => ({ name: p.strategyName, sub: p.category, ent: Number(p.entitySharePct.value ?? 0), glo: Number(p.globalSharePct.value ?? 0) })) },
              ].map((panel) => {
                const Icon = panel.icon;
                return (
                  <article
                    key={panel.title}
                    className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-editorial flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                        <Icon aria-hidden="true" className="h-4 w-4 text-[var(--accent-primary)]" />
                        {panel.title}
                      </h3>
                      <PrecisionBadge precision="geometry_estimated" uncertainty="±0.5 pp" compact />
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                      Surveyed employer intentions / preferences vs. Global benchmark diamond (not realized outcomes).
                    </p>
                    <ul className="mt-3 divide-y divide-[var(--border-subtle)] text-xs">
                      {panel.rows.map((r, i) => (
                        <li key={i} className="flex items-center justify-between gap-3 py-2">
                          <div>
                            <span className="font-medium text-[var(--text-primary)]">{r.name}</span>
                            {r.sub && (
                              <span className="block text-[10px] text-[var(--text-muted)]">{r.sub}</span>
                            )}
                          </div>
                          <span className="font-tabular shrink-0 text-right">
                            <strong className="text-[var(--accent-primary)]">{r.ent.toFixed(1)}%</strong>{' '}
                            <span className="text-[var(--text-muted)]">({r.glo.toFixed(0)}%)</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </Container>
      </SectionBand>

      {/* Section 8: Covered Economies / Related Economies Cross-Links */}
      <SectionBand surface="recessed" id="navigation" bordered={false}>
        <Container variant="explorer">
          <div className="space-y-4">
            {isRegion && (
              <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                  Covered economies mapped to {profile.name} ({coveredRegionEconomies.length})
                </h2>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Remember <strong>VL-019</strong>: Regional metrics reflect firms headquartered in{' '}
                  {profile.name} and are <strong>not</strong> averages of these individual economy
                  profiles. Other territories in this geographic area are not profiled in the
                  55-economy edition.
                </p>
                {coveredRegionEconomies.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {coveredRegionEconomies.map((e) => (
                      <Link
                        key={e.slug}
                        to={`/economies/${e.slug}`}
                        className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                      >
                        {e.name}
                        <span className="font-tabular text-[var(--text-muted)]">
                          ({e.metrics.labourChurnPct.value}%)
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs italic text-[var(--text-muted)]">
                    No sub-territory economies listed separately in the 55-economy index.
                  </p>
                )}
              </div>
            )}

            {isEconomy && relatedEconomiesInfo && (
              <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                  {relatedEconomiesInfo.basisLabel}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {relatedEconomiesInfo.explanation}
                </p>
                <div className="flex flex-wrap gap-2">
                  {relatedEconomiesInfo.items.map((e) => (
                    <Link
                      key={e.slug}
                      to={`/economies/${e.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                    >
                      {e.name}
                      <span className="font-tabular text-[var(--text-muted)]">
                        {e.metrics.labourChurnPct.value}% churn
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {isIndustry && (
              <div className="space-y-4">
                {relatedClusterEntries.length > 0 && (
                  <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                    <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                      Parent Table A1 Industry Cluster
                    </h2>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      In Annex Table A1 (p. 109), <strong>{profile.name}</strong> belongs to{' '}
                      <strong>{relatedClusterEntries.map((c) => c.name).join(', ')}</strong>. Remember:
                      cluster metrics are direct firm-level cluster calculations, never averages of
                      individual industry cards.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {relatedClusterEntries.map((c) => (
                        <Link
                          key={c.slug}
                          to={`/clusters/${c.slug}`}
                          className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                        >
                          <Layers aria-hidden="true" className="h-3.5 w-3.5" />
                          Explore {c.name} Cluster ({c.metrics.labourChurnPct.value}% churn ·{' '}
                          {c.relatedIndustrySlugs.length} industries) →
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {peerClusterIndustries.length > 0 && (
                  <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                    <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                      Peer Industries in the Same Table A1 Cluster ({peerClusterIndustries.length})
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {peerClusterIndustries.map((ind) => (
                        <Link
                          key={ind.slug}
                          to={`/industries/${ind.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                        >
                          {ind.name}
                          <span className="font-tabular text-[var(--text-muted)]">
                            {ind.metrics.labourChurnPct.value}% churn
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {isCluster && (
              <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                  Constituent Industries Covered in {profile.name} ({constituentIndustries.length})
                </h2>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Table A1 ecosystems aggregate surveyed firms belonging to these constituent
                  industries (Annex p. 109). Cluster headlines are never computed by averaging the
                  individual industry cards below.
                </p>
                {constituentIndustries.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {constituentIndustries.map((ind) => (
                      <Link
                        key={ind.slug}
                        to={`/industries/${ind.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                      >
                        {ind.name}
                        <span className="font-tabular text-[var(--text-muted)]">
                          ({ind.metrics.labourChurnPct.value}% churn)
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs italic text-[var(--text-muted)]">
                    Single-sector ecosystem directly corresponding to its primary industry classification.
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap gap-3 text-xs font-semibold">
                <Link to="/industries" className="inline-flex items-center gap-1 text-[var(--accent-primary)] no-underline hover:underline">
                  Industry Explorer (28) <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
                <Link to="/clusters" className="inline-flex items-center gap-1 text-[var(--accent-primary)] no-underline hover:underline">
                  Cluster Explorer (17) <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
                <Link to="/economies" className="inline-flex items-center gap-1 text-[var(--accent-primary)] no-underline hover:underline">
                  Economy Explorer (55) <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
                <Link to="/regions" className="inline-flex items-center gap-1 text-[var(--accent-primary)] no-underline hover:underline">
                  Region Explorer (9) <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
                <Link to="/jobs" className="inline-flex items-center gap-1 text-[var(--accent-primary)] no-underline hover:underline">
                  Jobs Explorer <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
                <Link to="/skills" className="inline-flex items-center gap-1 text-[var(--accent-primary)] no-underline hover:underline">
                  Skills Explorer <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </SectionBand>
    </>
  );
}
