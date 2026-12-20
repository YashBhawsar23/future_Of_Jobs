import { RelatedStoryCallout } from '@/components/navigation/RelatedStoryCallout';
import {
  ArrowDownUp,
  ArrowRight,
  Bookmark,
  GraduationCap,
  Grid3X3,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { SkillCore40Strip } from '@/components/charts/EditorialVisuals';
import {
  SkillHeatmapMatrix,
  SkillQuadrantScatterSvg,
} from '@/components/charts/SkillVisuals';
import { Waffle100Chart, type WaffleCohort } from '@/components/charts/primitives/Waffle100Chart';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { AdaptiveProse } from '@/components/education/ExplanationSystem';
import {
  EmptyState,
  ErrorFallback,
  SkeletonBlock,
  StatusBanner,
} from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { SectionJumpNav } from '@/components/navigation/SectionJumpNav';
import { Button } from '@/components/ui/Button';
import {
  ExplorerDirectoryPagination,
  ExplorerDirectoryToolbar,
  useDirectoryPagination,
  type DirectoryViewMode,
} from '@/components/data/ExplorerDirectoryControls';
import { SearchInput, SegmentedControl, Select } from '@/components/ui/Controls';
import { loadPart1Dataset, resolveHeatmapCellProvenance, type Part1DatasetMap } from '@/lib/data/client';
import {
  buildHeatmapIndex,
  filterAndSortSkills,
  getSkillEducationalCopy,
  getSkillMetricValue,
  type HeatmapKey,
  type SkillMetricKey,
} from '@/lib/data/stage6SkillsAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

const METRICS: SkillMetricKey[] = [
  'netIncrease',
  'core2027',
  'increasing',
  'decreasing',
  'hardToHire',
];

const HEATMAPS: { key: HeatmapKey; label: string; short: string }[] = [
  { key: 'fig3_4_coreImportanceByIndustry', label: 'Core Share in 2027 (Fig 3.4, p. 40)', short: 'Fig 3.4 · Core %' },
  { key: 'fig3_8_skillEvolutionByIndustry', label: 'Net Demand Change 2027–2032 (Fig 3.8, p. 46)', short: 'Fig 3.8 · Evolution' },
  { key: 'fig3_12_hardToHireByIndustry', label: 'Hard-to-Hire Share (Fig 3.12, p. 52)', short: 'Fig 3.12 · Scarcity' },
];

const JUMP_ITEMS = [
  { id: 'skills-ranking', label: 'Skill Rankings (34)' },
  { id: 'skills-quadrant', label: '2032 Quadrant Plot' },
  { id: 'skills-heatmaps', label: '34×28 Heatmaps (2,856 Cells)' },
  { id: 'skills-training', label: 'Training & Partners' },
  { id: 'skills-directory', label: 'All 34 Skill Cards' },
];

export function SkillsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [skillsData, setSkillsData] = useState<Part1DatasetMap['skills'] | null>(null);
  const [trainingData, setTrainingData] = useState<Part1DatasetMap['training-and-roi'] | null>(null);
  const [partnersData, setPartnersData] = useState<Part1DatasetMap['external-research'] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [chartLimit, setChartLimit] = useState<'10' | 'all'>('10');
  const [dirView, setDirView] = useState<DirectoryViewMode>('cards');
  const { bookmarks, toggleBookmark } = usePreferencesStore();

  const rawMetric = searchParams.get('metric') ?? 'netIncrease';
  const metric: SkillMetricKey = METRICS.includes(rawMetric as SkillMetricKey)
    ? (rawMetric as SkillMetricKey)
    : 'netIncrease';

  const rawDir = searchParams.get('dir');
  const direction: 'asc' | 'desc' = rawDir === 'asc' ? 'asc' : 'desc';

  const rawHm = searchParams.get('heatmap') ?? 'fig3_4_coreImportanceByIndustry';
  const heatmapKey: HeatmapKey = HEATMAPS.some((h) => h.key === rawHm)
    ? (rawHm as HeatmapKey)
    : 'fig3_4_coreImportanceByIndustry';

  const category = searchParams.get('category') ?? 'all';
  const quadrant = searchParams.get('quadrant') ?? 'all';
  const query = searchParams.get('q') ?? '';

  const updateParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(updates)) {
      if (
        !v ||
        v === 'all' ||
        (k === 'metric' && v === 'netIncrease') ||
        (k === 'dir' && v === 'desc') ||
        (k === 'heatmap' && v === 'fig3_4_coreImportanceByIndustry')
      ) {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    }
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      loadPart1Dataset('skills'),
      loadPart1Dataset('training-and-roi'),
      loadPart1Dataset('external-research'),
    ])
      .then(([sk, tr, ex]) => {
        if (!active) return;
        setSkillsData(sk);
        setTrainingData(tr);
        setPartnersData(ex);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load skills datasets');
      });
    return () => {
      active = false;
    };
  }, []);

  const validCategory =
    skillsData && (category === 'all' || skillsData.categories.some((c) => c.name === category))
      ? category
      : 'all';

  const filteredSkills = useMemo(() => {
    if (!skillsData) return [];
    return filterAndSortSkills(skillsData.skills, {
      query,
      category: validCategory,
      quadrant,
      sortBy: metric,
      direction,
    });
  }, [skillsData, query, validCategory, quadrant, metric, direction]);

  const filterIdsSet = useMemo(
    () => (filteredSkills.length > 0 && filteredSkills.length < 34 ? new Set(filteredSkills.map((s) => s.id)) : undefined),
    [filteredSkills],
  );

  const activeHeatmap = skillsData?.heatmaps[heatmapKey] ?? null;
  const activeHeatmapIndex = useMemo(
    () => (activeHeatmap ? buildHeatmapIndex(activeHeatmap) : null),
    [activeHeatmap],
  );

  const heatmapTableRows = useMemo(() => {
    if (!activeHeatmapIndex) return [];
    const list = filterIdsSet
      ? activeHeatmapIndex.skills.filter((s) => filterIdsSet.has(s.id))
      : activeHeatmapIndex.skills;
    return list.map((sk) => {
      const vals = activeHeatmapIndex.industries.map(
        (ind) => activeHeatmapIndex.cellMap.get(`${sk.id}::${ind.index}`)?.value ?? null,
      );
      const numVals = vals.filter((v): v is number => v !== null);
      const minV = numVals.length ? Math.min(...numVals) : null;
      const maxV = numVals.length ? Math.max(...numVals) : null;
      const avgV = numVals.length ? (numVals.reduce((a, b) => a + b, 0) / numVals.length).toFixed(1) : null;
      return { id: sk.id, name: sk.name, minV, maxV, avgV };
    });
  }, [activeHeatmapIndex, filterIdsSet]);

  const waffleCohorts: WaffleCohort[] = trainingData
    ? [
        {
          id: 'no-train',
          label: 'Workers not requiring training',
          count: Number(trainingData.globalUpskilling100Workers[0]?.value ?? 36),
          tone: 'neutral',
          description: 'Core skills expected to remain aligned without intervention.',
        },
        {
          id: 'upskilled',
          label: 'Upskilled in current role',
          count: Number(trainingData.globalUpskilling100Workers[1]?.value ?? 31),
          tone: 'growth',
          description: 'Trained for updated workflows inside the same job.',
        },
        {
          id: 'reskilled',
          label: 'Reskilled and redeployed',
          count: Number(trainingData.globalUpskilling100Workers[2]?.value ?? 19),
          tone: 'accent',
          description: 'Retrained to transition internally into emerging roles.',
        },
        {
          id: 'unreached',
          label: 'Requiring training, unlikely to receive it',
          count: Number(trainingData.globalUpskilling100Workers[3]?.value ?? 14),
          tone: 'decline',
          description: 'Projected to need training without employer coverage.',
        },
      ]
    : [];

  const courseraPartner = partnersData?.partners.find((p) => p.partnerId === 'PARTNER-COURSERA') ?? null;

  const visibleChartSkills = chartLimit === '10' ? filteredSkills.slice(0, 10) : filteredSkills;
  const dirPagination = useDirectoryPagination(
    filteredSkills,
    12,
    `${query}|${validCategory}|${quadrant}|${metric}|${direction}`,
  );

  const heatmapProvenanceRecords = useMemo(() => {
    if (!activeHeatmap) return [];
    const targetCells = activeHeatmap.cells.slice(0, 3);
    return targetCells.map((c) =>
      resolveHeatmapCellProvenance({
        figureId: activeHeatmap.figureId as 'Figure 3.4' | 'Figure 3.8' | 'Figure 3.12',
        sourcePage: activeHeatmap.sourcePage as 40 | 46 | 47 | 52,
        skillId: c.skillId,
        skillName: c.skillName,
        industryIndex: c.industryIndex,
        industryName: c.industryName,
        value: c.value,
      }),
    );
  }, [activeHeatmap]);

  const resetAll = () => setSearchParams({}, { replace: true });
  const hasFilters =
    validCategory !== 'all' ||
    quadrant !== 'all' ||
    query.trim() !== '' ||
    metric !== 'netIncrease' ||
    direction !== 'desc';

  return (
    <>
      <SectionBand
        surface="primary"
        bordered={false}
        className="bg-[linear-gradient(180deg,var(--bg-hero-wash)_0%,var(--bg-surface)_100%)] py-8 sm:py-12"
      >
        <Container variant="explorer">
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
              <div className="space-y-3 sm:space-y-4 lg:col-span-7">
                <span className="editorial-kicker">
                  <GraduationCap aria-hidden="true" className="h-3.5 w-3.5" />
                  Skills Explorer · 34 Skills, 2032 Matrix &amp; 2,856 Industry Cells
                </span>
                <h1 className="font-editorial text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
                  What skills are rising, staying human, or hardest to hire by 2032?
                </h1>
                <AdaptiveProse
                  allowLocalOverride
                  levels={{
                    eli5: '4 out of 10 skills workers use every day are expected to shift by 2032. "Upskilling" refreshes tools inside your current job, while "reskilling" teaches skills for a new job. Industry numbers with a ~ sign are estimated from chart colours.',
                    simplified:
                      'Surveyed employers estimate 40% of workers’ core skills will change by 2032. Explore all 34 skills across five groups—comparing 2027 baseline importance, rising vs. declining demand, hiring shortages, and industry heatmaps.',
                    detailed:
                      'Integrates Chapter 3 (pp. 34–53): Figure 3.1 (40% disruption), Figures 3.3/3.6/3.10 global ratings, Figure 3.13 2032 portfolio quadrant (±2 pp bubbles), and Figures 3.4, 3.8, and 3.12 calibrated RGB heatmaps (2,856 colour-estimated cells at ±1–2 pp tolerance, VL-003).',
                  }}
                  methodologicalWarning="Skill ratings measure large-employer priorities—not guaranteed hiring offers or pay premiums."
                />
              </div>

              <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-accent-soft)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] lg:col-span-5">
                <span className="text-xs font-bold tracking-wider text-[var(--accent-primary)] uppercase">
                  Expected Skill Disruption (Fig 3.1, p. 35)
                </span>
                <p className="editorial-anchor-num text-5xl font-bold text-[var(--accent-primary)]">
                  40%
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  of workers&apos; core skills are expected to shift between 2027 and 2032.
                </p>
                <SkillCore40Strip disruptionPct={40} unchangedPct={60} />
              </div>
            </div>

            {error && <ErrorFallback message={error} />}
          </div>
        </Container>
      </SectionBand>

      <SectionJumpNav items={JUMP_ITEMS} />

      {/* Ranking Explorer */}
      <SectionBand surface="recessed" id="skills-ranking" bordered={false}>
        <Container variant="explorer">
          <div className="space-y-6">
            <div className="max-w-3xl space-y-2">
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                Interactive skills explorer &amp; ranking
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Filter all 34 canonical skills across five families and four 2032 portfolio quadrants, or switch between rising demand, current core strength, and hiring scarcity.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-4">
                <SearchInput
                  label="Search all 34 canonical skills"
                  placeholder="Search e.g. 'AI literacy', 'resilience', 'coding'..."
                  value={query}
                  onChange={(e) => updateParam({ q: e.target.value })}
                  onClear={() => updateParam({ q: '' })}
                />
              </div>

              <div className="lg:col-span-3">
                <Select
                  label="Skill category"
                  value={validCategory}
                  options={[
                    { value: 'all', label: 'All 5 categories (34)' },
                    ...(skillsData?.categories.map((c) => ({ value: c.name, label: c.name })) ?? []),
                  ]}
                  onChange={(e) => updateParam({ category: e.target.value })}
                />
              </div>

              <div className="lg:col-span-2">
                <Select
                  label="2032 Quadrant"
                  value={quadrant}
                  options={[
                    { value: 'all', label: 'All quadrants' },
                    { value: 'Core skills 2032', label: 'Core skills 2032' },
                    { value: 'Emerging Skills', label: 'Emerging Skills' },
                    { value: 'Steady skills', label: 'Steady skills' },
                    { value: 'Out of focus skills', label: 'Out of focus skills' },
                  ]}
                  onChange={(e) => updateParam({ quadrant: e.target.value })}
                />
              </div>

              <div className="lg:col-span-2">
                <Button
                  variant="secondary"
                  size="md"
                  className="w-full"
                  onClick={() => updateParam({ dir: direction === 'desc' ? 'asc' : 'desc' })}
                >
                  <ArrowDownUp aria-hidden="true" className="h-4 w-4" />
                  {direction === 'desc' ? 'High → Low' : 'Low → High'}
                </Button>
              </div>

              <div className="lg:col-span-1">
                <Button
                  variant="subtle"
                  size="md"
                  className="w-full"
                  disabled={!hasFilters}
                  onClick={resetAll}
                >
                  <RotateCcw aria-hidden="true" className="h-4 w-4" />
                  <span className="sr-only sm:not-sr-only">Reset</span>
                </Button>
              </div>
            </div>

            {!skillsData ? (
              <SkeletonBlock heightClass="h-96" label="Loading 34 canonical skills" />
            ) : (
              <ChartFrame
                id="FIG-SKILLS-RANK"
                question="How Do All 34 Skills Compare Across Core Demand, Growth, Decline & Hiring Difficulty?"
                takeaway="Each view ranks skills strictly by its standalone survey metric (never merged into a composite score)."
                unitAndHorizon={
                  metric === 'netIncrease'
                    ? 'Net difference pp (increasing − decreasing) · Fig 3.6 · p. 43'
                    : metric === 'hardToHire'
                      ? '% employers citing hard to hire · Fig 3.10 · p. 50'
                      : metric === 'core2027'
                        ? '% of surveyed employers · Fig 3.3 · p. 37 · 2027'
                        : '% of surveyed employers · Fig 3.6 · pp. 43–44 · 2027–2032'
                }
                precision="explicitly_published"
                provenanceRecords={visibleChartSkills.slice(0, 5).map((s) =>
                  metric === 'core2027'
                    ? s.coreShare2027Pct
                    : metric === 'increasing'
                      ? s.increasingUsePct
                      : metric === 'decreasing'
                        ? s.decreasingUsePct
                        : metric === 'hardToHire'
                          ? s.hardToHire2027Pct
                          : s.netIncrease2027to2032Pp,
                )}
                accessibleSummary={`Ranking of ${visibleChartSkills.length} of ${filteredSkills.length} canonical skills measured by ${metric}.`}
                controls={
                  <div className="flex flex-wrap items-center gap-2">
                    <SegmentedControl
                      label="Skill comparison metric"
                      value={metric}
                      options={[
                        { value: 'netIncrease', label: 'Net Rise (pp)' },
                        { value: 'core2027', label: 'Core 2027 (%)' },
                        { value: 'increasing', label: 'Rising (%)' },
                        { value: 'decreasing', label: 'Declining (%)' },
                        { value: 'hardToHire', label: 'Hard to Hire (%)' },
                      ]}
                      onChange={(v) => updateParam({ metric: v })}
                      size="sm"
                    />
                    {filteredSkills.length > 10 && (
                      <SegmentedControl
                        label="Ranking display cap"
                        value={chartLimit}
                        options={[
                          { value: '10', label: 'Top 10' },
                          { value: 'all', label: `All ${filteredSkills.length}` },
                        ]}
                        onChange={setChartLimit}
                        size="sm"
                      />
                    )}
                  </div>
                }
                isEmpty={filteredSkills.length === 0}
                emptyMessage="No skills matched your search or category filter."
                onResetEmpty={resetAll}
                tableRows={filteredSkills}
                tableColumns={[
                  {
                    key: 'name',
                    header: 'Skill',
                    render: (s) => (
                      <Link to={`/skills/${s.id}`} className="font-medium text-[var(--accent-primary)] hover:underline">
                        {s.name}
                      </Link>
                    ),
                  },
                  { key: 'cat', header: 'Category', render: (s) => s.category },
                  { key: 'quad', header: '2032 Quadrant', render: (s) => s.quadrant2032 },
                  { key: 'core', header: 'Core 2027', align: 'right', render: (s) => `${s.coreShare2027Pct.value}%` },
                  {
                    key: 'net',
                    header: 'Net Rise (pp)',
                    align: 'right',
                    render: (s) => {
                      const v = Number(s.netIncrease2027to2032Pp.value ?? 0);
                      return v >= 0 ? `+${v} pp` : `−${Math.abs(v)} pp`;
                    },
                  },
                  { key: 'h2h', header: 'Hard to Hire', align: 'right', render: (s) => `${s.hardToHire2027Pct.value}%` },
                ]}
                getRowKey={(s) => s.id}
              >
                <ul className="divide-y divide-[var(--border-subtle)]">
                  {visibleChartSkills.map((s) => {
                    const val = getSkillMetricValue(s, metric);
                    const barColor =
                      metric === 'decreasing' || val < 0
                        ? 'var(--data-decline)'
                        : metric === 'netIncrease'
                          ? 'var(--data-growth)'
                          : 'var(--accent-primary)';
                    const pctW = Math.min(100, (Math.abs(val) / 90) * 100);
                    return (
                      <li key={s.id} className="grid grid-cols-1 gap-2 py-2.5 sm:grid-cols-12 sm:items-center">
                        <div className="sm:col-span-5">
                          <Link
                            to={`/skills/${s.id}`}
                            className="text-sm font-semibold text-[var(--text-primary)] no-underline hover:text-[var(--accent-primary)] hover:underline"
                          >
                            {s.name}
                          </Link>
                          <span className="block text-[11px] text-[var(--text-muted)]">
                            {s.category} · {s.quadrant2032}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 sm:col-span-7">
                          <svg viewBox="0 0 240 12" className="h-3 min-w-0 flex-1" preserveAspectRatio="none" aria-hidden="true">
                            <rect x={0} y={2} width={240} height={8} rx={3} fill="var(--bg-recessed)" />
                            <rect x={0} y={2} width={Math.max(3, (pctW / 100) * 240)} height={8} rx={3} fill={barColor} />
                          </svg>
                          <span className="font-tabular w-20 shrink-0 text-right text-xs font-bold text-[var(--text-primary)]">
                            {metric === 'netIncrease'
                              ? `${val >= 0 ? '+' : '−'}${Math.abs(val)} pp`
                              : `${val}%`}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </ChartFrame>
            )}
          </div>
        </Container>
      </SectionBand>

      {/* 2032 Quadrant Scatter (Fig 3.13) */}
      {skillsData && (
        <SectionBand surface="primary" id="skills-quadrant">
          <Container variant="explorer">
            <div className="space-y-5">
              <div className="space-y-1">
                <span className="editorial-kicker">
                  <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
                  Skills Portfolio 2032 · Figure 3.13 (p. 53)
                </span>
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                  Interactive 4-quadrant skills landscape
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Select or tab to any skill bubble to compare today&apos;s core share against future rise and hiring difficulty.
                </p>
              </div>

              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6">
                <SkillQuadrantScatterSvg skills={skillsData.skills} />
              </div>
            </div>
          </Container>
        </SectionBand>
      )}

      {/* Interactive 34x28 Heatmaps */}
      {skillsData && activeHeatmap && (
        <SectionBand surface="recessed" id="skills-heatmaps">
          <Container variant="explorer">
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="editorial-kicker">
                  <Grid3X3 aria-hidden="true" className="h-3.5 w-3.5" />
                  All 28 Industries × 34 Skills · Figs 3.4, 3.8 &amp; 3.12 (2,856 Cells)
                </span>
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                  Explore skill priorities across all 28 industries
                </h2>
              </div>

              <StatusBanner tone="caution" title="Estimated From Chart Colours (VL-003 · ±1–2 pp)">
                All 2,856 heatmap values across Figures 3.4, 3.8, and 3.12 are estimated from
                report colour scales at roughly <strong>±1–2 pp</strong> (never filled in where missing). Use{' '}
                <strong>Focused Explorer</strong> for single-industry/skill comparisons or{' '}
                <strong>All Cells (Table)</strong> to inspect every individual value.
              </StatusBanner>

              <ChartFrame
                id="FIG-HEATMAP-34X28"
                question={activeHeatmap.title}
                takeaway={`Source: ${activeHeatmap.figureId} (p. ${activeHeatmap.sourcePage}) · ${activeHeatmap.calibrationErrorBounds} Note: Summary table shows derived unweighted 28-industry means (distinct from published global benchmarks); use All Cells mode for every individual cell.`}
                unitAndHorizon={`${activeHeatmap.unit} · ${activeHeatmap.figureId} · p. ${activeHeatmap.sourcePage} · 34×28 matrix · 2027–2032`}
                precision="colour_estimated"
                uncertainty={activeHeatmap.estimatedUncertainty}
                provenanceRecords={heatmapProvenanceRecords}
                accessibleSummary={`Interactive 34 by 28 industry heatmap for ${activeHeatmap.figureId}.`}
                controls={
                  <SegmentedControl
                    label="Select industry heatmap figure"
                    value={heatmapKey}
                    options={HEATMAPS.map((h) => ({ value: h.key, label: h.short }))}
                    onChange={(v) => updateParam({ heatmap: v })}
                    size="sm"
                  />
                }
                tableRows={heatmapTableRows}
                tableColumns={[
                  { key: 'name', header: 'Skill', render: (r) => r.name },
                  { key: 'min', header: 'Min Cell (~)', align: 'right', render: (r) => `~${r.minV ?? 'N/A'}` },
                  {
                    key: 'avg',
                    header: 'Derived 28-Ind Mean (~)',
                    align: 'right',
                    render: (r) => `~${r.avgV ?? 'N/A'}`,
                  },
                  { key: 'max', header: 'Max Cell (~)', align: 'right', render: (r) => `~${r.maxV ?? 'N/A'}` },
                ]}
                getRowKey={(r) => r.id}
              >
                <SkillHeatmapMatrix
                  heatmapKey={heatmapKey}
                  matrix={activeHeatmap}
                  skillsFilterIds={filterIdsSet}
                />
              </ChartFrame>
            </div>
          </Container>
        </SectionBand>
      )}

      {/* Training Context & Isolated Coursera Partner Spotlight */}
      <SectionBand surface="primary" id="skills-training">
        <Container variant="explorer">
          <div className="space-y-8">
            {trainingData && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <span className="editorial-kicker">Reskilling &amp; Upskilling Context</span>
                    <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                      How employers expect training to keep skills current
                    </h2>
                  </div>
                  <Link
                    to="/overview#workers-overview-100"
                    className="text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                  >
                    See full employment context on Overview →
                  </Link>
                </div>

                <ChartFrame
                  question="Training & Reskilling Breakdown Out of 100 Workers (Fig 3.15)"
                  takeaway="64 in 100 workers require training by 2032, leaving 14 in 100 unlikely to receive employer funding."
                  unitAndHorizon="Workers per 100 · Fig 3.15 · p. 58 · 2027–2032"
                  precision="explicitly_published"
                  provenanceRecords={trainingData.globalUpskilling100Workers}
                  accessibleSummary="100 worker reskilling waffle grid."
                >
                  <Waffle100Chart cohorts={waffleCohorts} ariaLabel="Skills page 100 workers training pictogram" />
                </ChartFrame>
              </div>
            )}

            {courseraPartner && (
              <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="editorial-kicker text-[var(--accent-secondary)]">
                    External Partner Insights · {courseraPartner.partnerName} ({courseraPartner.boxIds.join(', ')})
                  </span>
                  <SourceCitation records={courseraPartner.metrics.slice(0, 3)} label="Inspect Coursera sources (pp. 39, 42)" />
                </div>
                <StatusBanner tone="caution" title="Isolated Partner Population (VL-009)">
                  {courseraPartner.methodologicalCaveat} ({courseraPartner.samplePopulation}). Kept
                  strictly separate from WEF employer survey responses.
                </StatusBanner>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {courseraPartner.metrics.slice(0, 4).map((m) => (
                    <div
                      key={m.recordId}
                      className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs"
                    >
                      <span className="font-tabular block text-xl font-bold text-[var(--text-primary)]">
                        {m.originalDisplayedValue ?? `${m.value}%`}
                      </span>
                      <span className="mt-1 block font-medium text-[var(--text-secondary)]">
                        {m.skill ?? m.metricId.replace(/_/g, ' ')}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-[var(--text-muted)]">
                        {m.sourceBox} (p. {m.sourcePage})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Container>
      </SectionBand>

      {/* Paginated 34-Skill Directory (12/page + compact list view) */}
      <SectionBand surface="canvas" id="skills-directory">
        <Container variant="explorer">
          <div className="space-y-5">
            <div className="space-y-1">
              <span className="editorial-kicker">Browse Individual Skill Profiles</span>
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                Browse {filteredSkills.length} matching skills
              </h2>
            </div>

            {filteredSkills.length === 0 ? (
              <EmptyState
                title="No matching skills"
                description="Reset filters to view all 34 WEF canonical skills."
                actionLabel="Reset filters"
                onAction={resetAll}
              />
            ) : (
              <>
                <ExplorerDirectoryToolbar
                  entityPluralLabel="skills"
                  rangeStart={dirPagination.rangeStart}
                  rangeEnd={dirPagination.rangeEnd}
                  totalItems={dirPagination.totalItems}
                  viewMode={dirView}
                  onViewModeChange={setDirView}
                  showAll={dirPagination.showAll}
                  onToggleShowAll={() => dirPagination.setShowAll((v) => !v)}
                  pageSize={12}
                />

                {dirView === 'cards' ? (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {dirPagination.visibleItems.map((sk) => {
                      const copy = getSkillEducationalCopy(sk);
                      const net = Number(sk.netIncrease2027to2032Pp.value ?? 0);
                      const isSaved = bookmarks.some((b) => b.id === `skill-${sk.id}`);
                      return (
                        <article
                          key={sk.id}
                          className="editorial-card-lift flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-[11px] font-bold text-[var(--accent-primary)] uppercase">
                                {sk.category}
                              </span>
                              <PrecisionBadge precision={sk.netIncrease2027to2032Pp.precision} compact />
                            </div>
                            <h3 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
                              <Link to={`/skills/${sk.id}`} className="no-underline hover:text-[var(--accent-primary)] hover:underline">
                                {sk.name}
                              </Link>
                            </h3>
                            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                              {copy.definition}
                            </p>
                            <dl className="grid grid-cols-3 gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
                              <div>
                                <dt className="text-[var(--text-muted)]">Core 2027</dt>
                                <dd className="font-tabular font-bold">{sk.coreShare2027Pct.value}%</dd>
                              </div>
                              <div>
                                <dt className="text-[var(--text-muted)]">Net change</dt>
                                <dd className="font-tabular font-bold text-[var(--data-growth)]">
                                  {net >= 0 ? `+${net}` : `−${Math.abs(net)}`} pp
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[var(--text-muted)]">Hard to hire</dt>
                                <dd className="font-tabular font-bold">{sk.hardToHire2027Pct.value}%</dd>
                              </div>
                            </dl>
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                            <button
                              type="button"
                              aria-pressed={isSaved}
                              aria-label={isSaved ? `Remove ${sk.name} bookmark` : `Bookmark ${sk.name}`}
                              onClick={() =>
                                toggleBookmark({
                                  id: `skill-${sk.id}`,
                                  route: `/skills/${sk.id}`,
                                  title: sk.name,
                                  category: 'skill',
                                })
                              }
                              className={`rounded-[var(--radius-xs)] border p-1.5 ${
                                isSaved
                                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                                  : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                              }`}
                            >
                              <Bookmark aria-hidden="true" className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                            </button>

                            <Link
                              to={`/skills/${sk.id}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                            >
                              Inspect 28-industry data
                              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-muted)] uppercase">
                        <tr>
                          <th className="p-3">Skill</th>
                          <th className="p-3">Category</th>
                          <th className="p-3 text-right">Core 2027</th>
                          <th className="p-3 text-right">Net Rise</th>
                          <th className="p-3 text-right">Hard to Hire</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {dirPagination.visibleItems.map((sk) => {
                          const net = Number(sk.netIncrease2027to2032Pp.value ?? 0);
                          return (
                            <tr key={sk.id}>
                              <td className="p-3 font-medium">
                                <Link to={`/skills/${sk.id}`} className="text-[var(--accent-primary)] hover:underline">
                                  {sk.name}
                                </Link>
                              </td>
                              <td className="p-3 text-[var(--text-secondary)]">{sk.category}</td>
                              <td className="font-tabular p-3 text-right">{sk.coreShare2027Pct.value}%</td>
                              <td className="font-tabular p-3 text-right font-semibold text-[var(--data-growth)]">
                                {net >= 0 ? `+${net}` : `−${Math.abs(net)}`} pp
                              </td>
                              <td className="font-tabular p-3 text-right">{sk.hardToHire2027Pct.value}%</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                <ExplorerDirectoryPagination
                  page={dirPagination.page}
                  totalPages={dirPagination.totalPages}
                  showAll={dirPagination.showAll}
                  onPageChange={dirPagination.setPage}
                  entityPluralLabel="skills"
                />
              </>
            )}
          </div>
        </Container>
      </SectionBand>
      <RelatedStoryCallout
        storyId="ST-08"
        slug="why-human-skills-remain-important"
        title="The Skills That Matter Beyond Code"
        reason="See why resilience, analytical thinking, and empathy anchor the top five core skills."
      />
    </>
  );
}
