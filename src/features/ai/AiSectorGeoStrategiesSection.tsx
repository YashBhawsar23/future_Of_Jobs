import { Building2, Globe2, GraduationCap, ShieldAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DataTableColumn } from '@/components/charts/ChartDataTable';
import { ChartFrame } from '@/components/charts/ChartFrame';
import {
  DivergingScaleAxis,
  PercentageAxisTicks,
  PercentageBarTrack,
} from '@/components/charts/HorizontalScaleTrack';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { StatusBanner } from '@/components/feedback/FeedbackStates';
import { Button } from '@/components/ui/Button';
import { SearchInput, SegmentedControl, Select } from '@/components/ui/Controls';
import type { Part1DatasetMap } from '@/lib/data/client';
import { formatSignedPpDelta, type GeoExplorerIndex } from '@/lib/data/stage7aGeoAdapter';
import type { SectorExplorerIndex } from '@/lib/data/stage7bSectorAdapter';
import {
  AI_DENOMINATORS,
  AI_POPULATIONS,
  assignTiedRanks,
  buildAiRiskRows,
  buildProductivityGapComparison,
  computeSkillAxisScale,
  getAiGeoRankings,
  getAiSectorRankings,
  withAiProvenanceContext,
  type AiGeoCohort,
  type AiSectorMetric,
  type ProductivityCompareRow,
  type RankedGeoAiRow,
  type RankedSectorAiRow,
  type RiskStackedRow,
} from '@/lib/data/stage8aAiAdapter';
import { formatMetricValue } from '@/lib/formatting/metrics';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { ProvenanceRecord } from '@/types';

const AI_FOCUS_SKILL_IDS = new Set([
  'ai-literacy',
  'ai-automation-and-data-application',
  'cybersecurity-and-networks',
  'autonomous-systems-application-and-design',
  'technological-literacy-excluding-ai',
  'analytical-and-systems-thinking',
  'agility-flexibility-and-resilience',
  'creative-thinking',
  'curiosity-and-lifelong-learning',
  'leadership-and-social-influence',
  'programming',
]);

type SkillMetricView = 'core2027' | 'risingNetPp' | 'hardToHire2027';

interface AiSectorGeoStrategiesSectionProps {
  aiData: Part1DatasetMap['ai-transformation'];
  extData: Part1DatasetMap['external-research'];
  skillsData: Part1DatasetMap['skills'];
  sectorIndex: SectorExplorerIndex | null;
  geoIndex: GeoExplorerIndex | null;
}

export function AiSectorGeoStrategiesSection({
  aiData,
  extData,
  skillsData,
  sectorIndex,
  geoIndex,
}: AiSectorGeoStrategiesSectionProps) {
  const level = usePreferencesStore((s) => s.explanationLevel);

  // 1. Industry AI Explorer state
  const [sectorMetric, setSectorMetric] = useState<AiSectorMetric>('aiMacrotrendPct');
  const [sectorGroupFilter, setSectorGroupFilter] = useState('all');
  const [showAllIndustries, setShowAllIndustries] = useState(false);

  const sectorGroups = useMemo(() => {
    if (!sectorIndex) return [];
    return Array.from(new Set(sectorIndex.industries.map((i) => i.categoryGroup))).sort();
  }, [sectorIndex]);

  const sectorRanking = useMemo(() => {
    if (!sectorIndex) return null;
    return getAiSectorRankings(sectorIndex.industries, sectorMetric, sectorGroupFilter);
  }, [sectorIndex, sectorMetric, sectorGroupFilter]);

  // 2. Geographic AI Explorer state (strictly isolated Economy vs Region)
  const [geoCohort, setGeoCohort] = useState<AiGeoCohort>('economy');
  const [geoMetric, setGeoMetric] = useState<AiSectorMetric>('aiMacrotrendPct');
  const [geoRegionFilter, setGeoRegionFilter] = useState('all');
  const [geoQuery, setGeoQuery] = useState('');
  const [showAllGeo, setShowAllGeo] = useState(false);

  const geoRegions = useMemo(() => {
    if (!geoIndex) return [];
    return Array.from(
      new Set(
        geoIndex.economies
          .map((e) => e.reportRegion)
          .filter((r): r is string => Boolean(r)),
      ),
    ).sort();
  }, [geoIndex]);

  const geoRanking = useMemo(() => {
    if (!geoIndex) return null;
    const pool = geoCohort === 'economy' ? geoIndex.economies : geoIndex.regions;
    return getAiGeoRankings(pool, geoCohort, geoMetric, geoRegionFilter, geoQuery);
  }, [geoIndex, geoCohort, geoMetric, geoRegionFilter, geoQuery]);

  // 3. Employer AI Productivity Strategies (Fig 5.13), Risks (Fig 5.14) & Productivity Gap (Fig 5.10 vs ADP Box 5.3)
  const strategies = useMemo(
    () =>
      aiData.productivityStrategies.map((s) => {
        const raw = s.methodologicalNotes ?? s.recordId;
        const match = raw.match(/^(.*)\(([^)]+)\)$/);
        return {
          record: withAiProvenanceContext(
            s,
            AI_POPULATIONS.globalEmployers,
            AI_DENOMINATORS.employerMultiResponse,
          ),
          label: match?.[1]?.trim() ?? raw,
          pillar: match?.[2]?.trim() ?? 'Strategy',
          value: Number(s.value ?? 0),
        };
      }),
    [aiData.productivityStrategies],
  );
  const rankedStrategies = useMemo(
    () => assignTiedRanks(strategies, (s) => s.value, 0),
    [strategies],
  );

  const riskRows = useMemo(() => buildAiRiskRows(aiData), [aiData]);
  const prodGap = useMemo(
    () => buildProductivityGapComparison(aiData, extData),
    [aiData, extData],
  );
  const handshakePartner = useMemo(
    () => extData.partners.find((p) => p.partnerId === 'PARTNER-HANDSHAKE'),
    [extData.partners],
  );
  const nvidiaPartner = useMemo(
    () => extData.partners.find((p) => p.partnerId === 'PARTNER-NVIDIA'),
    [extData.partners],
  );

  // 4. AI Skills vs Human Complementary Skills (DS-SKILLS)
  const [skillMetric, setSkillMetric] = useState<SkillMetricView>('risingNetPp');
  const focusSkills = useMemo(() => {
    const picked = skillsData.skills.filter((s) => AI_FOCUS_SKILL_IDS.has(s.id));
    return [...picked].sort((a, b) => {
      if (skillMetric === 'core2027') {
        return Number(b.coreShare2027Pct.value ?? 0) - Number(a.coreShare2027Pct.value ?? 0);
      }
      if (skillMetric === 'hardToHire2027') {
        return Number(b.hardToHire2027Pct.value ?? 0) - Number(a.hardToHire2027Pct.value ?? 0);
      }
      return (
        Number(b.netIncrease2027to2032Pp.value ?? 0) -
        Number(a.netIncrease2027to2032Pp.value ?? 0)
      );
    });
  }, [skillsData.skills, skillMetric]);

  const skillValues = useMemo(
    () =>
      focusSkills.map((sk) =>
        skillMetric === 'core2027'
          ? Number(sk.coreShare2027Pct.value ?? 0)
          : skillMetric === 'hardToHire2027'
            ? Number(sk.hardToHire2027Pct.value ?? 0)
            : Number(sk.netIncrease2027to2032Pp.value ?? 0),
      ),
    [focusSkills, skillMetric],
  );

  const skillAxisScale = useMemo(
    () => computeSkillAxisScale(skillValues, skillMetric === 'risingNetPp' ? ' pp' : '%'),
    [skillValues, skillMetric],
  );

  const skillProvenanceRecords = useMemo(
    () =>
      focusSkills.slice(0, 4).map((sk) => {
        const rec =
          skillMetric === 'core2027'
            ? sk.coreShare2027Pct
            : skillMetric === 'hardToHire2027'
              ? sk.hardToHire2027Pct
              : sk.netIncrease2027to2032Pp;
        return withAiProvenanceContext(
          rec as ProvenanceRecord,
          AI_POPULATIONS.globalEmployers,
          AI_DENOMINATORS.surveyedEmployers,
        );
      }),
    [focusSkills, skillMetric],
  );

  const sectorCols: DataTableColumn<{
    item: RankedSectorAiRow;
    displayRank: number;
    isTied: boolean;
  }>[] = [
    {
      key: 'rank',
      header: 'Rank',
      render: (r) => <span className="font-tabular">{r.isTied ? `=${r.displayRank}` : r.displayRank}</span>,
    },
    {
      key: 'name',
      header: 'Industry (pp. 249–304)',
      render: (r) => (
        <Link to={`/industries/${r.item.entry.slug}`} className="font-medium text-[var(--accent-primary)] hover:underline">
          {r.item.entry.name}
        </Link>
      ),
      sortValue: (r) => r.item.entry.name,
    },
    {
      key: 'val',
      header: sectorMetric === 'aiMacrotrendPct' ? 'AI Trend (~%)' : '>1% Gain Share (~%)',
      align: 'right',
      render: (r) => <strong className="font-tabular">~{r.item.value.toFixed(1)}%</strong>,
      sortValue: (r) => r.item.value,
    },
    {
      key: 'gap',
      header: 'vs. Global (pp)',
      align: 'right',
      render: (r) => <span className="font-tabular">{formatSignedPpDelta(r.item.deltaPp)}</span>,
      sortValue: (r) => r.item.deltaPp,
    },
  ];

  const geoCols: DataTableColumn<{
    item: RankedGeoAiRow;
    displayRank: number;
    isTied: boolean;
  }>[] = [
    {
      key: 'rank',
      header: 'Rank',
      render: (r) => <span className="font-tabular">{r.isTied ? `=${r.displayRank}` : r.displayRank}</span>,
    },
    {
      key: 'name',
      header: geoCohort === 'economy' ? 'Economy (Operating In)' : 'WEF Region (HQ Weighted)',
      render: (r) => (
        <Link
          to={`/${geoCohort === 'economy' ? 'economies' : 'regions'}/${r.item.entry.slug}`}
          className="font-medium text-[var(--accent-primary)] hover:underline"
        >
          {r.item.entry.name}
        </Link>
      ),
      sortValue: (r) => r.item.entry.name,
    },
    {
      key: 'val',
      header: geoMetric === 'aiMacrotrendPct' ? 'AI Trend (~%)' : '>1% Gain Share (~%)',
      align: 'right',
      render: (r) => <strong className="font-tabular">~{r.item.value.toFixed(1)}%</strong>,
      sortValue: (r) => r.item.value,
    },
    {
      key: 'gap',
      header: 'vs. Global (pp)',
      align: 'right',
      render: (r) => <span className="font-tabular">{formatSignedPpDelta(r.item.deltaPp)}</span>,
      sortValue: (r) => r.item.deltaPp,
    },
  ];

  const stratCols: DataTableColumn<(typeof strategies)[number]>[] = [
    { key: 'pillar', header: 'Focus Pillar', render: (r) => <span className="text-xs text-[var(--text-muted)]">{r.pillar}</span> },
    { key: 'strat', header: 'Employer Strategy (Fig 5.13)', render: (r) => <span className="font-medium">{r.label}</span> },
    { key: 'pct', header: '% Employers', align: 'right', render: (r) => <strong className="font-tabular">{r.value}%</strong>, sortValue: (r) => r.value },
  ];

  const riskCols: DataTableColumn<RiskStackedRow>[] = [
    { key: 'risk', header: 'AI Workforce Risk (Fig 5.14)', render: (r) => <strong className="text-[var(--text-primary)]">{r.riskName}</strong> },
    { key: 'act', header: 'Actively Mitigating', align: 'right', render: (r) => <span className="font-tabular text-[var(--data-growth)]">{r.activelyPct}%</span>, sortValue: (r) => r.activelyPct },
    { key: 'obs', header: 'Observing Only', align: 'right', render: (r) => <span className="font-tabular text-[var(--data-estimated)]">{r.observingPct}%</span>, sortValue: (r) => r.observingPct },
    { key: 'irr', header: 'Irrelevant', align: 'right', render: (r) => <span className="font-tabular text-[var(--text-muted)]">{r.irrelevantPct}%</span>, sortValue: (r) => r.irrelevantPct },
  ];

  const prodCols: DataTableColumn<ProductivityCompareRow>[] = [
    { key: 'b', header: 'Productivity Bucket', render: (r) => <span className="font-medium">{r.bucket}</span> },
    { key: 'wef', header: 'WEF employer-reported roles (%)', align: 'right', render: (r) => <strong className="font-tabular">{r.employerGlobalPct}%</strong> },
    { key: 'grow', header: 'WEF growing roles (%)', align: 'right', render: (r) => <span className="font-tabular">{r.employerGrowingPct}%</span> },
    { key: 'dec', header: 'WEF declining roles (%)', align: 'right', render: (r) => <span className="font-tabular">{r.employerDecliningPct}%</span> },
    { key: 'adp', header: 'ADP surveyed employees (%)', align: 'right', render: (r) => <span className="font-tabular">{r.adpEmployeePct}%</span> },
  ];

  return (
    <div className="space-y-12">
      {/* Section 7: Industry AI Transformation Explorer */}
      {sectorRanking && (
        <section id="ai-industries" className="scroll-mt-32 space-y-4 lg:scroll-mt-36">
          <div className="space-y-1">
            <span className="editorial-kicker">
              <Building2 aria-hidden="true" className="h-3.5 w-3.5" />
              Industry AI Expectations · 28 Profiled Sectors (pp. 249–304)
            </span>
            <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
              Which industries anticipate the biggest AI transformation?
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Percentage-only indicators per sector profile (total worker headcounts per sector are absent from the report). Because bars carry ±0.5 pp calibration tolerance, neighboring rows within 1 pp are broadly comparable rather than strict statistical ranks.
            </p>
          </div>

          <ChartFrame
            question="Compare 28 industries on AI transformation expectations vs. expected productivity gains"
            takeaway={{
              eli5: 'Telecoms, Insurance, and IT services cite AI as a top change driver most often (~71%–80%), vs. ~60% globally. High citation means business change—not automatic layoffs.',
              simplified:
                'Key takeaway: service and digital industries lead expected AI business transformation (~64%–80%), well above the ~60.1% global line, without implying automatic net job contraction.',
              detailed:
                'Loaded lazily from sector profiles (pp. 249–304): AI Change Citation (~±0.5 pp chart bars, % of surveyed employers in sector) and >1% AI Productivity (% of weighted covered roles in sector). Ranks show equal ties; small sub-1 pp differences lie within extraction uncertainty.',
            }}
            unitAndHorizon={`${sectorRanking.unitLabel} (2027–2032)`}
            precision={sectorRanking.precision}
            uncertainty={sectorRanking.uncertainty}
            provenanceRecords={sectorRanking.ranked.slice(0, 6).map((r) => r.item.record)}
            accessibleSummary={`Ranked comparison of ${sectorRanking.ranked.length} WEF industries against Global ${sectorRanking.globalBenchmark}% benchmark.`}
            controls={
              <div className="flex flex-wrap items-end gap-3">
                <SegmentedControl
                  label="Sector AI metric"
                  value={sectorMetric}
                  options={[
                    { value: 'aiMacrotrendPct', label: 'AI Change Citation (% firms)' },
                    { value: 'productivityIncreaseSharePct', label: '>1% AI Productivity (% roles)' },
                  ]}
                  onChange={setSectorMetric}
                  size="sm"
                />
                <Select
                  label="Sector UI group"
                  value={sectorGroupFilter}
                  options={[
                    { value: 'all', label: 'All 28 industries' },
                    ...sectorGroups.map((g) => ({ value: g, label: g })),
                  ]}
                  onChange={(e) => setSectorGroupFilter(e.target.value)}
                />
                {sectorRanking.ranked.length > 10 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAllIndustries((p) => !p)}
                  >
                    {showAllIndustries
                      ? 'Show Top 10'
                      : `Show all ${sectorRanking.ranked.length}`}
                  </Button>
                )}
              </div>
            }
            legend={
              <span className="text-xs text-[var(--text-muted)]">
                Dashed line: Global <strong className="font-tabular text-[var(--text-primary)]">~{sectorRanking.globalBenchmark}%</strong> · Equal values share tied rank (=N)
              </span>
            }
            tableRows={sectorRanking.ranked}
            tableColumns={sectorCols}
            getRowKey={(r) => r.item.entry.slug}
          >
            <div className="space-y-2.5">
              {sectorRanking.ranked
                .slice(0, showAllIndustries ? sectorRanking.ranked.length : 10)
                .map(({ item, displayRank, isTied }) => (
                  <div
                    key={item.entry.slug}
                    className="grid grid-cols-1 gap-1.5 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-2 sm:col-span-4">
                      <span className="font-tabular w-7 shrink-0 text-xs font-medium text-[var(--text-muted)]">
                        {isTied ? `=${displayRank}.` : `${displayRank}.`}
                      </span>
                      <Link
                        to={`/industries/${item.entry.slug}`}
                        className="text-xs font-semibold leading-snug break-words text-[var(--accent-primary)] no-underline hover:underline"
                      >
                        {item.entry.name}
                      </Link>
                    </div>
                    <div className="min-w-0 sm:col-span-6">
                      <PercentageBarTrack
                        value={item.value}
                        benchmarkPct={sectorRanking.globalBenchmark}
                        barColor="var(--accent-primary)"
                      />
                    </div>
                    <div className="font-tabular flex items-baseline justify-end gap-2 text-xs sm:col-span-2">
                      <strong className="text-sm text-[var(--text-primary)]">
                        ~{item.value.toFixed(1)}%
                      </strong>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {formatSignedPpDelta(item.deltaPp)}
                      </span>
                    </div>
                  </div>
                ))}
              <div className="grid grid-cols-1 gap-1.5 px-3 sm:grid-cols-12">
                <div className="hidden sm:block sm:col-span-4" />
                <div className="min-w-0 sm:col-span-6">
                  <PercentageAxisTicks />
                </div>
              </div>
            </div>
          </ChartFrame>
        </section>
      )}

      {/* Section 8: Geographic AI Expectations (55 Economies vs Isolated 9 Regions) */}
      {geoRanking && (
        <section id="ai-geographies" className="scroll-mt-32 space-y-4 lg:scroll-mt-36">
          <div className="space-y-1">
            <span className="editorial-kicker">
              <Globe2 aria-hidden="true" className="h-3.5 w-3.5" />
              Geographic AI Comparison · 55 Economies &amp; 9 Isolated Regions
            </span>
            <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
              How do AI expectations differ across economies and regions?
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Surveyed economies cover large employers operating locally (at least 100 local staff and at least 20 responses; territories below threshold are excluded rather than filled with zero). Regional averages use headquarters-weighted samples and stay separated from country profiles; sub-1 pp rank gaps reflect ±0.5 pp chart uncertainty.
            </p>
          </div>

          <ChartFrame
            question={`Explore ${geoCohort === 'economy' ? '55 WEF-profiled economies' : '9 HQ-weighted regions'} on AI transformation`}
            takeaway={{
              eli5: 'Some countries expect rapid AI changes across large firms while others sit below the 60% global mark. Results cover large surveyed companies—not every local business.',
              simplified:
                'Key takeaway: filter the 55 operating-in economies or inspect the separate 9 headquartered regions—and always compare within the same geographic sample type.',
              detailed:
                'Strictly isolates operating-in economy profiles (pp. 119–228) from headquartered-in regional profiles (pp. 230–247) so employers headquartered abroad are never mixed with domestic operating samples; territories without profiles remain unavailable.',
            }}
            unitAndHorizon={`${geoRanking.unitLabel} (2027–2032)`}
            precision={geoRanking.precision}
            uncertainty={geoRanking.uncertainty}
            provenanceRecords={geoRanking.ranked.slice(0, 6).map((r) => r.item.record)}
            accessibleSummary={`Geographic AI ranking for ${geoRanking.ranked.length} ${geoCohort === 'economy' ? 'economies' : 'regions'}.`}
            controls={
              <div className="flex flex-wrap items-end gap-3">
                <SegmentedControl
                  label="Geographic cohort (isolated)"
                  value={geoCohort}
                  options={[
                    { value: 'economy', label: '55 Economies (Local Ops)' },
                    { value: 'region', label: '9 Regions (HQ-Weighted)' },
                  ]}
                  onChange={(v) => {
                    setGeoCohort(v);
                    setShowAllGeo(false);
                  }}
                  size="sm"
                />
                <SegmentedControl
                  label="Geo AI indicator"
                  value={geoMetric}
                  options={[
                    { value: 'aiMacrotrendPct', label: 'AI Change Citation' },
                    { value: 'productivityIncreaseSharePct', label: '>1% AI Productivity' },
                  ]}
                  onChange={setGeoMetric}
                  size="sm"
                />
                {geoCohort === 'economy' && (
                  <Select
                    label="Filter WEF region"
                    value={geoRegionFilter}
                    options={[
                      { value: 'all', label: 'All regions (55)' },
                      ...geoRegions.map((r) => ({ value: r, label: r })),
                    ]}
                    onChange={(e) => setGeoRegionFilter(e.target.value)}
                  />
                )}
                <div className="w-52">
                  <SearchInput
                    label="Search economy or region"
                    placeholder="e.g. India, Europe, USA…"
                    value={geoQuery}
                    onChange={(e) => setGeoQuery(e.target.value)}
                    onClear={() => setGeoQuery('')}
                  />
                </div>
                {geoRanking.ranked.length > 10 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAllGeo((p) => !p)}
                  >
                    {showAllGeo ? 'Show Top 10' : `Show all ${geoRanking.ranked.length}`}
                  </Button>
                )}
              </div>
            }
            legend={
              <span className="text-xs text-[var(--text-muted)]">
                Dashed line: Global <strong className="font-tabular text-[var(--text-primary)]">~{geoRanking.globalBenchmark}%</strong> · Separate {geoCohort === 'economy' ? 'operating-in' : 'HQ-weighted'} cohort (<Link to="/economies" className="text-[var(--accent-primary)] underline">Open World Map Explorer</Link>)
              </span>
            }
            tableRows={geoRanking.ranked}
            tableColumns={geoCols}
            getRowKey={(r) => r.item.entry.slug}
          >
            <div className="space-y-2.5">
              {geoRanking.ranked
                .slice(0, showAllGeo ? geoRanking.ranked.length : 10)
                .map(({ item, displayRank, isTied }) => (
                  <div
                    key={item.entry.slug}
                    className="grid grid-cols-1 gap-1.5 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-2 sm:col-span-4">
                      <span className="font-tabular w-7 shrink-0 text-xs font-medium text-[var(--text-muted)]">
                        {isTied ? `=${displayRank}.` : `${displayRank}.`}
                      </span>
                      <Link
                        to={`/${geoCohort === 'economy' ? 'economies' : 'regions'}/${item.entry.slug}`}
                        className="text-xs font-semibold leading-snug break-words text-[var(--accent-primary)] no-underline hover:underline"
                      >
                        {item.entry.name}
                      </Link>
                    </div>
                    <div className="min-w-0 sm:col-span-6">
                      <PercentageBarTrack
                        value={item.value}
                        benchmarkPct={geoRanking.globalBenchmark}
                        barColor="var(--accent-primary)"
                      />
                    </div>
                    <div className="font-tabular flex items-baseline justify-end gap-2 text-xs sm:col-span-2">
                      <strong className="text-sm text-[var(--text-primary)]">
                        ~{item.value.toFixed(1)}%
                      </strong>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {formatSignedPpDelta(item.deltaPp)}
                      </span>
                    </div>
                  </div>
                ))}
              <div className="grid grid-cols-1 gap-1.5 px-3 sm:grid-cols-12">
                <div className="hidden sm:block sm:col-span-4" />
                <div className="min-w-0 sm:col-span-6">
                  <PercentageAxisTicks />
                </div>
              </div>
            </div>
          </ChartFrame>
        </section>
      )}

      {/* Section 9: Employer AI Productivity Strategies, Worker Gap & Workforce Risks */}
      <section id="ai-employer-responses" className="scroll-mt-32 space-y-8 lg:scroll-mt-36">
        <div className="space-y-1">
          <span className="editorial-kicker">
            <ShieldAlert aria-hidden="true" className="h-3.5 w-3.5" />
            Employer Actions, Risks &amp; Worker Views · Figs 5.10, 5.13, 5.14, 5.15 &amp; Boxes 5.3–5.4
          </span>
          <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            How do employer and employee expectations of AI productivity differ?
          </h2>
        </div>

        {/* 9A: Multiple-Response AI Productivity Strategies (Fig 5.13) */}
        <ChartFrame
          id="ai-strategies-chart"
          question="Which strategies are employers prioritizing to capture AI productivity gains? (Fig 5.13)"
          takeaway={{
            eli5: 'Top choice is teaching current workers to use AI well (44%)—right ahead of upgrading software (42%) and automating routine tasks (38%). Companies could pick several options.',
            simplified:
              'Multiple-response employer selections (% of surveyed employers; bars overlap and never sum to 100%). Equal ties share rank (=6.); Workforce training (44%) leads organizational choices ahead of task automation (38%).',
            detailed:
              'Figure 5.13 (p. 98) reports independent multi-select responses grouped across Workforce & leadership capability (green) vs. Technology integration, workflow redesign, and innovation (blue); ties share equal rank (=N).',
          }}
          unitAndHorizon="% of surveyed employers (multiple-response independent bars) · Fig 5.13 · p. 98"
          precision="explicitly_published"
          provenanceRecords={strategies.map((s) => s.record)}
          accessibleSummary="Ranked independent bars of 9 employer AI productivity strategies from Building workforce skills (44%) to New products/services (15%)."
          legend={
            <div className="flex flex-wrap gap-4 text-[11px] text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-3 bg-[var(--data-growth)]" />
                Workforce &amp; leadership capability
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-3 bg-[var(--accent-primary)]" />
                Technology integration, workflow redesign &amp; innovation
              </span>
            </div>
          }
          tableRows={strategies}
          tableColumns={stratCols}
          getRowKey={(r) => r.record.recordId}
        >
          <div className="space-y-2.5">
            {rankedStrategies.map(({ item: st, displayRank, isTied }) => (
              <div
                key={st.record.recordId}
                className="grid grid-cols-1 gap-1.5 sm:grid-cols-12 sm:items-center"
              >
                <div className="sm:col-span-5">
                  <span className="font-tabular mr-1.5 text-xs font-bold text-[var(--text-muted)]">
                    {isTied ? `=${displayRank}.` : `${displayRank}.`}
                  </span>
                  <span className="text-xs font-medium text-[var(--text-primary)]">{st.label}</span>
                  <span className="ml-2 rounded bg-[var(--bg-recessed)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                    {st.pillar}
                  </span>
                </div>
                <div className="min-w-0 sm:col-span-5">
                  <PercentageBarTrack
                    value={st.value}
                    barColor={
                      st.pillar.includes('Workforce') ? 'var(--data-growth)' : 'var(--accent-primary)'
                    }
                  />
                </div>
                <div className="font-tabular text-right text-sm font-bold text-[var(--text-primary)] sm:col-span-2">
                  {st.value}%
                </div>
              </div>
            ))}
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-12">
              <div className="hidden sm:block sm:col-span-5" />
              <div className="min-w-0 sm:col-span-5">
                <PercentageAxisTicks />
              </div>
            </div>
          </div>
        </ChartFrame>

        {/* 9B: Productivity Expectations Comparison + ADP & Handshake Isolated Partner Cards */}
        <ChartFrame
          id="ai-productivity-gap"
          question="WEF employer role expectations vs. ADP surveyed employees on AI productivity"
          takeaway={{
            eli5: 'In the WEF survey, 71% of employer role ratings expect more than 1% productivity gains, while in a separate 39,049-worker ADP poll 51% of employees expect gains. The two polls ask different groups and do not prove why expectations differ.',
            simplified:
              'Key takeaway: side-by-side distributions show descriptive percentage-point differences between two separate surveys—WEF employer-reported roles (71% >1% gain, Fig 5.10) vs. ADP surveyed employees (51% >1% gain, Box 5.3)—without implying why worker responses are lower.',
            detailed:
              'Figure 5.10 (p. 91) aggregates weighted employer role forecasts (71% combined >1% gain; 80% growing roles vs. 60% declining roles), whereas ADP Research Box 5.3 (p. 92) surveys 39,049 individual employees across 37 countries (51% >1% gain, 25% flat within ±1%). Different units, horizons, and sampling frames preclude direct causal attribution or sample pooling.',
          }}
          unitAndHorizon="7-bucket distribution (% within each separate survey) · Fig 5.10 & ADP Box 5.3 · pp. 91–92"
          precision="mixed"
          mixedDetails="Six buckets in Fig 5.10 and all seven ADP Box 5.3 labels are explicitly published integers; the WEF 3% '>5% decrease' segment derives from PDF chart geometry (±0.3 pp)."
          provenanceRecords={[...prodGap.buckets.flatMap((b) => b.records).slice(0, 6), ...prodGap.adpRecordSample.slice(0, 3)]}
          accessibleSummary="Compares separate distributions of WEF employer-reported roles (71% >1% increase) and ADP surveyed employees (51% >1% increase)."
          tableRows={prodGap.buckets}
          tableColumns={prodCols}
          getRowKey={(b) => b.bucket}
        >
          <div className="space-y-4">
            <StatusBanner tone="caution" title="Separate Survey Populations — Descriptive Comparison Only">
              {prodGap.adpCaveat} WEF measures weighted employer expectations across roles, whereas ADP polls individual employees—never pool these surveys together or interpret descriptive percentage-point differences as a causal explanation.
            </StatusBanner>

            <div className="space-y-2.5">
              {prodGap.buckets.map((row) => (
                <div
                  key={row.bucket}
                  className="grid grid-cols-1 gap-2 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 sm:grid-cols-12 sm:items-center"
                >
                  <span className="text-xs font-semibold text-[var(--text-primary)] sm:col-span-2">
                    {row.bucket}
                  </span>
                  <div className="space-y-1.5 sm:col-span-8">
                    <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                      <span className="w-36 shrink-0 text-[10px] font-medium text-[var(--text-secondary)] sm:w-44">
                        WEF employer-reported roles
                      </span>
                      <div className="min-w-[100px] flex-1">
                        <PercentageBarTrack
                          value={row.employerGlobalPct}
                          barColor="var(--accent-primary)"
                          size="sm"
                        />
                      </div>
                      <span className="font-tabular w-9 text-right text-xs font-bold text-[var(--text-primary)]">
                        {row.employerGlobalPct}%
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                      <span className="w-36 shrink-0 text-[10px] font-medium text-[var(--text-secondary)] sm:w-44">
                        ADP surveyed employees
                      </span>
                      <div className="min-w-[100px] flex-1">
                        <PercentageBarTrack
                          value={row.adpEmployeePct}
                          barColor="var(--accent-secondary)"
                          size="sm"
                        />
                      </div>
                      <span className="font-tabular w-9 text-right text-xs font-bold text-[var(--text-secondary)]">
                        {row.adpEmployeePct}%
                      </span>
                    </div>
                  </div>
                  <div className="font-tabular text-right text-[11px] text-[var(--text-muted)] sm:col-span-2">
                    Diff:{' '}
                    <strong className="text-[var(--text-primary)]">
                      {row.employerGlobalPct - row.adpEmployeePct > 0 ? '+' : ''}
                      {row.employerGlobalPct - row.adpEmployeePct} pp
                    </strong>
                  </div>
                </div>
              ))}
            </div>

            {handshakePartner && (
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                <div className="rounded-[var(--radius-sm)] border border-[var(--border-accent-soft)] bg-[var(--bg-canvas)] p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-[var(--text-primary)]">
                      Separate External Source · Handshake Box 5.4 (p. 94): Graduating US Résumés
                    </strong>
                    <SourceCitation records={handshakePartner.metrics.slice(0, 4)} />
                  </div>
                  <p className="mt-1 text-[var(--text-secondary)]">
                    Graduating US seniors signalling at least one AI skill on résumés rose from{' '}
                    <strong className="font-tabular text-[var(--text-primary)]">5% (2022)</strong> to{' '}
                    <strong className="font-tabular text-[var(--text-primary)]">14% (2026)</strong>{' '}
                    (Build 11%, Use 5%, Automate 4%). Applies strictly to Handshake US student cohorts.
                  </p>
                </div>

                {nvidiaPartner && (
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border-accent-soft)] bg-[var(--bg-canvas)] p-3.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong className="text-[var(--text-primary)]">
                        Separate External Source · NVIDIA Box 1.1 (pp. 15–16): AI-Native Startups
                      </strong>
                      <SourceCitation records={nvidiaPartner.metrics.slice(0, 4)} />
                    </div>
                    <p className="mt-1 text-[var(--text-secondary)]">
                      New NVIDIA Inception startups concentrate in Information &amp; Tech Services (
                      <strong className="font-tabular text-[var(--text-primary)]">
                        {nvidiaPartner.metrics.find((m) => m.recordId.endsWith('information-and-technology-services-north-america'))?.value ?? 29}%
                      </strong>{' '}
                      North America,{' '}
                      <strong className="font-tabular text-[var(--text-primary)]">
                        {nvidiaPartner.metrics.find((m) => m.recordId.endsWith('information-and-technology-services-east-asia-pacific'))?.value ?? 24}%
                      </strong>{' '}
                      East Asia Pacific,{' '}
                      <strong className="font-tabular text-[var(--text-primary)]">
                        {nvidiaPartner.metrics.find((m) => m.recordId.endsWith('information-and-technology-services-europe-central-asia'))?.value ?? 23}%
                      </strong>{' '}
                      Europe/Central Asia). Tracks AI-native startups rather than traditional SMEs.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </ChartFrame>

        {/* 9C: Organizational AI Workforce Risks (Fig 5.14 & Fig 5.15 VL-004) */}
        <ChartFrame
          id="ai-risks-chart"
          question="How actively are employers mitigating AI workplace risks? (Fig 5.14)"
          takeaway={{
            eli5: 'Many companies are already acting on AI misuse (47%) and bad outputs (43%), yet over half (53%) are still just watching “workforce skill erosion” instead of fixing it yet.',
            simplified:
              'Mutually exclusive 3-state breakdown across four AI workforce risks: Skill erosion lags all governance risks in active mitigation (29% mitigating vs 53% observing).',
            detailed:
              'Figure 5.14 (p. 99) reports employer readiness per risk (summing to 99%–100% under integer rounding). Figure 5.15 (p. 100) labels only selected extreme industry outliers (e.g., Electricity 71% observing skill erosion; Water & waste 60% observing governance) while leaving remaining plotted points anonymous.',
          }}
          unitAndHorizon="% of surveyed employers per risk (sums to ~100%) · Fig 5.14 · p. 99"
          precision="explicitly_published"
          provenanceRecords={riskRows.flatMap((r) => r.records).slice(0, 8)}
          accessibleSummary="Stacked status bars of 4 AI workforce risks across Actively mitigating, Observing, and Irrelevant."
          tableRows={riskRows}
          tableColumns={riskCols}
          getRowKey={(r) => r.riskName}
          legend={
            <div className="flex flex-wrap gap-4 text-[11px] text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-3 bg-[var(--data-growth)]" />
                Actively mitigating
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-3 bg-[var(--data-warning-graphic)]" />
                Observing, not yet addressing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-3 bg-[var(--bg-recessed)] border border-[var(--border-subtle)]" />
                Irrelevant to organization
              </span>
            </div>
          }
        >
          <div className="space-y-3">
            {riskRows.map((row) => {
              const total = Math.max(99, row.activelyPct + row.observingPct + row.irrelevantPct);
              return (
                <div
                  key={row.riskName}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center"
                >
                  <span className="text-xs font-semibold text-[var(--text-primary)] sm:col-span-4">
                    {row.riskName}
                  </span>
                  <div
                    role="img"
                    aria-label={`${row.riskName}: ${row.activelyPct}% actively mitigating, ${row.observingPct}% observing, ${row.irrelevantPct}% irrelevant`}
                    className="flex h-6 overflow-hidden rounded-[var(--radius-xs)] border border-[var(--border-subtle)] sm:col-span-5"
                  >
                    <div
                      title={`Actively mitigating: ${row.activelyPct}%`}
                      style={{
                        width: `${(row.activelyPct / total) * 100}%`,
                        backgroundColor: 'var(--data-growth)',
                      }}
                      className="flex items-center justify-center"
                    >
                      <span className="font-tabular rounded-[2px] bg-[var(--bg-surface)] px-1 py-0.5 text-[10px] font-bold leading-none text-[var(--text-primary)]">
                        {row.activelyPct}%
                      </span>
                    </div>
                    <div
                      title={`Observing, not yet addressing: ${row.observingPct}%`}
                      style={{
                        width: `${(row.observingPct / total) * 100}%`,
                        backgroundColor: 'var(--data-warning-graphic)',
                      }}
                      className="flex items-center justify-center"
                    >
                      <span className="font-tabular rounded-[2px] bg-[var(--bg-surface)] px-1 py-0.5 text-[10px] font-bold leading-none text-[var(--text-primary)]">
                        {row.observingPct}%
                      </span>
                    </div>
                    <div
                      title={`Irrelevant to organization: ${row.irrelevantPct}%`}
                      style={{
                        width: `${(row.irrelevantPct / total) * 100}%`,
                        backgroundColor: 'var(--bg-recessed)',
                      }}
                      className="flex items-center justify-center text-[10px] font-semibold text-[var(--text-primary)]"
                    >
                      {row.irrelevantPct}%
                    </div>
                  </div>
                  <span className="font-tabular text-right text-xs text-[var(--text-secondary)] sm:col-span-3">
                    <strong className="text-[var(--data-growth)]">{row.activelyPct}%</strong> active ·{' '}
                    <strong className="text-[var(--data-warning)]">{row.observingPct}%</strong> obs.
                  </span>
                </div>
              );
            })}
            <p className="text-[11px] text-[var(--text-muted)]">
              Industry outlier examples (Fig 5.15, p. 100; unnamed plot points left anonymous): Electricity reports 71% observing vs. 14% actively mitigating <em>Workforce skill erosion</em>; Water &amp; waste reports 60% observing vs. 20% actively mitigating <em>Accountability &amp; governance gaps</em>.
            </p>
          </div>
        </ChartFrame>
      </section>

      {/* Section 10: AI Skills & Human Complementary Capabilities */}
      <section id="ai-skills-prep" className="scroll-mt-32 space-y-5 lg:scroll-mt-36">
        <div className="space-y-1">
          <span className="editorial-kicker">
            <GraduationCap aria-hidden="true" className="h-3.5 w-3.5" />
            AI &amp; Human-Centric Skills · Distinct Survey Questions (Ch. 3)
          </span>
          <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            Which skills are rising alongside AI — without confusing importance with scarcity?
          </h2>
          <p className="editorial-measure text-sm text-[var(--text-secondary)]">
            {level === 'eli5'
              ? 'Learning AI literacy jumps to #1, while human skills like resilience, creative thinking, and analytical thinking stay essential alongside it.'
              : 'Key takeaway: rising 5-year net importance (measured in percentage points, pp), core importance today (%), and hard-to-hire prevalence (%) measure three separate employer questions and carry different units.'}
          </p>
        </div>

        <StatusBanner tone="info" title="Career Transition Modeling Limitation">
          Emerging AI &amp; autonomy skills (<em>AI literacy</em>, <em>AI, automation &amp; data application</em>, <em>Autonomous systems</em>) do not have legacy O*NET task baselines in Chapter 4 role-transition maps. Full Career Transitions and Workforce Training Explorers are coming soon.
        </StatusBanner>

        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
            <SegmentedControl
              label="Skill dimension (non-equivalent questions)"
              value={skillMetric}
              options={[
                { value: 'risingNetPp', label: 'Rising Net Change (pp, 2027–2032)' },
                { value: 'core2027', label: 'Core Skill Importance (% 2027)' },
                { value: 'hardToHire2027', label: 'Hard-to-Hire Prevalence (% 2027)' },
              ]}
              onChange={setSkillMetric}
              size="sm"
            />
            <div className="flex items-center gap-2">
              <PrecisionBadge precision="explicitly_published" compact />
              <SourceCitation
                records={skillProvenanceRecords}
                label={
                  skillMetric === 'core2027'
                    ? 'WEF Fig 3.3 Core Skills (p. 37)'
                    : skillMetric === 'hardToHire2027'
                      ? 'WEF Fig 3.10 Hiring Scarcity (p. 50)'
                      : 'WEF Fig 3.6 Rising Skills (p. 43)'
                }
              />
            </div>
          </div>

          <ul className="mt-4 space-y-2.5">
            {focusSkills.map((sk) => {
              const rawVal =
                skillMetric === 'core2027'
                  ? Number(sk.coreShare2027Pct.value ?? 0)
                  : skillMetric === 'hardToHire2027'
                    ? Number(sk.hardToHire2027Pct.value ?? 0)
                    : Number(sk.netIncrease2027to2032Pp.value ?? 0);
              const valFormatted = formatMetricValue(rawVal, {
                unit: skillMetric === 'risingNetPp' ? ' pp' : '%',
                precision: 'explicitly_published',
                signed: skillMetric === 'risingNetPp',
                decimals: 0,
              });
              return (
                <li
                  key={sk.id}
                  className="grid grid-cols-1 gap-1.5 sm:grid-cols-12 sm:items-center"
                >
                  <div className="flex flex-wrap items-center gap-2 sm:col-span-5">
                    <Link
                      to={`/skills/${sk.id}`}
                      className="text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline sm:text-sm"
                    >
                      {sk.name}
                    </Link>
                    <span className="rounded bg-[var(--bg-recessed)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]">
                      {sk.category === 'Human-centric skills' ? 'Human-centric' : 'Tech'}
                    </span>
                  </div>
                  <div className="min-w-0 sm:col-span-5">
                    {skillAxisScale.hasNegative ? (
                      <div className="relative h-3 w-full overflow-hidden rounded-[2px] bg-[var(--bg-recessed)]">
                        {(() => {
                          const span = skillAxisScale.negBound + skillAxisScale.posBound;
                          const zeroPct = (skillAxisScale.negBound / span) * 100;
                          const magPct = (Math.abs(rawVal) / span) * 100;
                          const barColor =
                            rawVal < 0
                              ? 'var(--data-decline)'
                              : sk.category === 'Human-centric skills'
                                ? 'var(--data-growth)'
                                : 'var(--accent-primary)';
                          return (
                            <>
                              <span
                                style={{
                                  left: rawVal < 0 ? `${zeroPct - magPct}%` : `${zeroPct}%`,
                                  width: `${magPct}%`,
                                  backgroundColor: barColor,
                                }}
                                className="absolute inset-y-0.5 rounded-[2px]"
                              />
                              <span
                                aria-hidden="true"
                                style={{ left: `${zeroPct}%` }}
                                className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-[var(--border-strong)]"
                              />
                            </>
                          );
                        })()}
                      </div>
                    ) : (
                      <PercentageBarTrack
                        value={rawVal}
                        barColor={
                          sk.category === 'Human-centric skills'
                            ? 'var(--data-growth)'
                            : 'var(--accent-primary)'
                        }
                        size="sm"
                      />
                    )}
                  </div>
                  <div className="font-tabular text-right text-xs font-bold text-[var(--text-primary)] sm:col-span-2">
                    {valFormatted}
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="mt-1 grid grid-cols-1 gap-1.5 sm:grid-cols-12">
            <div className="hidden sm:block sm:col-span-5" />
            <div className="min-w-0 sm:col-span-5">
              {skillAxisScale.hasNegative ? (
                <DivergingScaleAxis
                  negBound={skillAxisScale.negBound}
                  posBound={skillAxisScale.posBound}
                  unitSuffix={skillAxisScale.unitSuffix}
                  ticksOverride={skillAxisScale.ticks}
                />
              ) : (
                <PercentageAxisTicks
                  ticks={skillAxisScale.ticks}
                  unitSuffix={skillAxisScale.unitSuffix}
                />
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-3 text-xs">
            <Link to="/skills" className="font-semibold text-[var(--accent-primary)] hover:underline">
              Open Full 34-Skill Explorer &amp; 28-Industry Heatmaps →
            </Link>
            <Link to="/transitions" className="text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:underline">
              Career Transitions (Coming soon) →
            </Link>
            <Link to="/workforce" className="text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:underline">
              Workforce Training &amp; ROI (Coming soon) →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
