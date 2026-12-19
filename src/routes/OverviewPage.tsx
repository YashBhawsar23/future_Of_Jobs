import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  GraduationCap,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChartFrame } from '@/components/charts/ChartFrame';
import {
  HeadlineWaterfallSvg,
  OccupationBarbellList,
} from '@/components/charts/EditorialVisuals';
import { Waffle100Chart, type WaffleCohort } from '@/components/charts/primitives/Waffle100Chart';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { AdaptiveProse, GlossaryTerm } from '@/components/education/ExplanationSystem';
import { ErrorFallback, SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand, SplitStage } from '@/components/layout/Container';
import { SectionJumpNav } from '@/components/navigation/SectionJumpNav';
import { Button } from '@/components/ui/Button';
import { SegmentedControl, Slider } from '@/components/ui/Controls';
import { loadPart1Dataset, type Part1DatasetMap } from '@/lib/data/client';
import {
  computeEmploymentScenario,
  selectOccupationHighlights,
} from '@/lib/data/stage5Adapters';
import { formatAbsoluteMillions, formatMetricValue } from '@/lib/formatting/metrics';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

const OVERVIEW_JUMP_ITEMS = [
  { id: 'headline', label: 'Headline Numbers' },
  { id: 'churn', label: '345M Churn vs. Net' },
  { id: 'simulator', label: 'Math Sandbox' },
  { id: 'occupations-preview', label: 'Fast % vs. Volume' },
  { id: 'implications', label: 'Who Is Affected' },
  { id: 'workers-overview-100', label: '100 Workers' },
  { id: 'limitations', label: 'Limits & Scope' },
];

const EXTERNAL_INDICATOR_META: Record<
  string,
  { title: string; basis: 'Projected' | 'Observed' | 'Estimate'; basisTone: 'estimated' | 'growth' | 'neutral' }
> = {
  'GLOBAL-EMP-imf_global_gdp_growth_2027': {
    title: 'Global GDP Growth',
    basis: 'Projected',
    basisTone: 'estimated',
  },
  'GLOBAL-EMP-imf_headline_inflation_2027': {
    title: 'Headline Inflation',
    basis: 'Projected',
    basisTone: 'estimated',
  },
  'GLOBAL-EMP-ilo_global_unemployment_2027': {
    title: 'Global Unemployment Rate',
    basis: 'Projected',
    basisTone: 'estimated',
  },
  'GLOBAL-EMP-ilo_jobs_gap_over_millions': {
    title: 'Global Jobs Gap (Unmet Employment)',
    basis: 'Estimate',
    basisTone: 'neutral',
  },
  'GLOBAL-EMP-ilo_youth_neet_share_2027': {
    title: 'Youth Not in Education or Work (NEET)',
    basis: 'Projected',
    basisTone: 'estimated',
  },
  'GLOBAL-EMP-iea_global_energy_employment_2024': {
    title: 'Global Energy Sector Workforce',
    basis: 'Observed',
    basisTone: 'growth',
  },
};

const EXTERNAL_IDS = Object.keys(EXTERNAL_INDICATOR_META);

export function OverviewPage() {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const [globalEmp, setGlobalEmp] = useState<Part1DatasetMap['global-employment'] | null>(null);
  const [macroData, setMacroData] = useState<Part1DatasetMap['macrotrends'] | null>(null);
  const [jobsData, setJobsData] = useState<Part1DatasetMap['occupations'] | null>(null);
  const [trainingData, setTrainingData] = useState<Part1DatasetMap['training-and-roi'] | null>(null);
  const [methodologyData, setMethodologyData] = useState<Part1DatasetMap['methodology'] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [waterfallMode, setWaterfallMode] = useState<'net' | 'gross'>('net');
  const [jobMetricMode, setJobMetricMode] = useState<'percentage' | 'millions'>('percentage');

  // Educational Mathematical Sandbox state
  const [simCreated, setSimCreated] = useState<number>(217);
  const [simDisplaced, setSimDisplaced] = useState<number>(128);
  const [showSimTable, setShowSimTable] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      loadPart1Dataset('global-employment'),
      loadPart1Dataset('macrotrends'),
      loadPart1Dataset('occupations'),
      loadPart1Dataset('training-and-roi'),
      loadPart1Dataset('methodology'),
    ])
      .then(([ge, macro, jobs, tr, meth]) => {
        if (!active) return;
        setGlobalEmp(ge);
        setMacroData(macro);
        setJobsData(jobs);
        setTrainingData(tr);
        setMethodologyData(meth);
        setSimCreated(ge.waffleSummary.jobsCreatedMillions);
        setSimDisplaced(ge.waffleSummary.jobsDisplacedMillions);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load Global Overview datasets');
      });

    return () => {
      active = false;
    };
  }, []);

  const waffle = globalEmp?.waffleSummary;
  const derivedScenario = computeEmploymentScenario({
    createdMillions: simCreated,
    displacedMillions: simDisplaced,
    formalBaseMillions: waffle?.coveredFormalEmployeesMillions ?? 1480,
  });

  const baseBreakdown = waffle
    ? computeEmploymentScenario({
        createdMillions: waffle.jobsCreatedMillions,
        displacedMillions: waffle.jobsDisplacedMillions,
        formalBaseMillions: waffle.coveredFormalEmployeesMillions,
      })
    : null;

  const macroContext = globalEmp?.macroContextIndicators ?? [];
  const highlights = jobsData ? selectOccupationHighlights(jobsData) : null;

  const waffleCohorts: WaffleCohort[] = trainingData
    ? [
        {
          id: 'no-train',
          label: 'Workers not requiring training',
          count: Number(trainingData.globalUpskilling100Workers[0]?.value ?? 36),
          tone: 'neutral',
          description: 'Current core skill set expected to remain aligned through 2032.',
        },
        {
          id: 'upskilled',
          label: 'Upskilled in current role',
          count: Number(trainingData.globalUpskilling100Workers[1]?.value ?? 31),
          tone: 'growth',
          description: 'Trained to adopt new workflows while staying in their existing job.',
        },
        {
          id: 'reskilled',
          label: 'Reskilled and redeployed',
          count: Number(trainingData.globalUpskilling100Workers[2]?.value ?? 19),
          tone: 'accent',
          description: 'Transitioned internally via structured retraining into emerging roles.',
        },
        {
          id: 'unreached',
          label: 'Requiring training, unlikely to receive it',
          count: Number(trainingData.globalUpskilling100Workers[3]?.value ?? 14),
          tone: 'decline',
          description: 'High risk of falling behind without external training or policy access.',
        },
      ]
    : [];

  const sandboxInterpretation =
    derivedScenario.netMillions > 0
      ? `Arithmetic check: adding ${derivedScenario.createdMillions}M new roles minus ${derivedScenario.displacedMillions}M ending roles equals +${derivedScenario.netMillions}M net (+${derivedScenario.netShareOfBasePct}%), with ${derivedScenario.totalChurnMillions}M combined openings and displacements (${derivedScenario.churnShareOfBasePct}% gross churn).`
      : derivedScenario.netMillions < 0
        ? `Arithmetic check: subtracting ${derivedScenario.displacedMillions}M ending roles from ${derivedScenario.createdMillions}M added roles gives −${Math.abs(derivedScenario.netMillions)}M net (${derivedScenario.netShareOfBasePct}%), alongside ${derivedScenario.totalChurnMillions}M combined openings and displacements.`
        : `Arithmetic check: ${derivedScenario.createdMillions}M additions and ${derivedScenario.displacedMillions}M ending roles balance at 0M net, with ${derivedScenario.totalChurnMillions}M combined openings and displacements.`;

  return (
    <>
      {/* Section 1: Executive Overview + Visual Headline Scales */}
      <SectionBand
        surface="primary"
        bordered={false}
        id="headline"
        className="bg-[linear-gradient(180deg,var(--bg-hero-wash)_0%,var(--bg-surface)_100%)]"
      >
        <Container variant="explorer">
          <div className="space-y-8">
            <div className="max-w-4xl space-y-4">
              <span className="editorial-kicker">
                Global Employment Overview · 2027–2032 Horizon
              </span>
              <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
                How global employment is expected to expand, shift, and churn through 2032
              </h1>
              <AdaptiveProse
                allowLocalOverride
                levels={{
                  eli5: 'Imagine 217 new job seats opening and 128 older seats ending. That leaves 89 more seats overall—and many people still learn new ways to work.',
                  simplified:
                    'Across 1.48 billion covered formal jobs, surveyed employers expect more roles to open (217M) than disappear (128M), leaving net growth (+89M). However, these figures reflect large-employer expectations rather than guaranteed future outcomes.',
                  detailed:
                    'Scaled from WEF Future of Jobs Survey 2026 employer expectations (N=1,568 firms >=500 staff) onto 1.48B formal roles (~48% of 3.01B ILO global employment including China scaling, Annex p. 110). Combined openings and displacements equal 345M gross role changes (23.3%, published as 23%).',
                }}
                methodologicalWarning={
                  level === 'detailed'
                    ? 'Covers formal large-employer expectations (2027–2032); excludes ~1.53B workers in informal employment, micro-enterprises, and uncovered jurisdictions (VL-006).'
                    : 'Covers surveyed larger formal employers (2027–2032); does not cover informal work, micro-enterprises, or countries outside the survey.'
                }
              />
            </div>

            {error && <ErrorFallback message={error} />}

            {waffle && globalEmp ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    label: 'Jobs Expected to Open',
                    num: `▲ +${waffle.jobsCreatedMillions}M`,
                    sub: `${waffle.jobsCreatedPct}% of ${formatAbsoluteMillions(waffle.coveredFormalEmployeesMillions)} covered base`,
                    color: 'text-[var(--data-growth)]',
                    bar: 'var(--data-growth)',
                    pct: waffle.jobsCreatedPct,
                    note: 'Employer expectation',
                  },
                  {
                    label: 'Jobs Expected to Disappear',
                    num: `▼ −${waffle.jobsDisplacedMillions}M`,
                    sub: `${waffle.jobsDisplacedPct}% of ${formatAbsoluteMillions(waffle.coveredFormalEmployeesMillions)} covered base`,
                    color: 'text-[var(--data-decline)]',
                    bar: 'var(--data-decline)',
                    pct: waffle.jobsDisplacedPct,
                    note: 'Role displacement (≠ joblessness)',
                  },
                  {
                    label: 'Expected Net Employment Change',
                    num: `+${waffle.netGrowthMillions}M`,
                    sub: `+${waffle.netGrowthPct}% net balance (217M − 128M)`,
                    color: 'text-[var(--accent-primary)]',
                    bar: 'var(--accent-primary)',
                    pct: waffle.netGrowthPct,
                    note: 'Calculated net balance',
                  },
                  {
                    label: 'How Many Roles Are Shifting?',
                    num: `${waffle.structuralChurnPct}%`,
                    sub: '345M combined openings + displacements',
                    color: 'text-[var(--text-primary)]',
                    bar: 'var(--text-primary)',
                    pct: waffle.structuralChurnPct,
                    note: (
                      <GlossaryTerm
                        termId="structural-churn"
                        term={level === 'detailed' ? 'Structural job churn' : 'Combined job openings & losses'}
                        eli5="Add new job openings and ending job seats together. It shows how much change happens in companies—not how many individual people lose work."
                        simplified="Expected job creation and job losses combined across surveyed companies (217M openings + 128M ending = 345M total shifts, or 23% of 1.48B covered formal roles)."
                        detailed="Gross structural labour-market churn equals job creation plus job displacement relative to the 1.48B covered formal employment base (Annex p. 110; VL-006)."
                        sourcePages={[11, 22, 110]}
                      />
                    ),
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]"
                  >
                    <div>
                      <span className="text-xs font-semibold text-[var(--text-muted)] uppercase">
                        {kpi.label}
                      </span>
                      <p className={`editorial-anchor-num mt-2 text-3xl font-bold sm:text-4xl ${kpi.color}`}>
                        {kpi.num}
                      </p>
                      <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{kpi.sub}</p>
                    </div>
                    <div className="mt-4 space-y-1.5">
                      <svg viewBox="0 0 100 6" width="100%" height="6" aria-hidden="true">
                        <rect x={0} y={0} width={100} height={6} rx={3} fill="var(--bg-recessed)" />
                        <rect x={0} y={0} width={Math.min(100, kpi.pct * 3)} height={6} rx={3} fill={kpi.bar} />
                      </svg>
                      <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                        {kpi.note}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              !error && <SkeletonBlock heightClass="h-36" label="Loading overview statistics" />
            )}

            {/* Global Labour Market Conditions (Explicitly separating 2027 Projected vs. 2024 Observed) */}
            {macroContext.length > 0 && (
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-subtle)]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                      Broader Global Economy &amp; Labour Benchmarks (Third-Party Baselines)
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      External IMF, ILO, and IEA baselines—distinguished cleanly between 2027
                      projections and 2024 observed statistics.
                    </p>
                  </div>
                  <SourceCitation
                    records={macroContext.slice(0, 2)}
                    label="IMF / ILO / IEA sources (pp. 10, 19, 32)"
                  />
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {macroContext
                    .filter((m) => EXTERNAL_IDS.includes(m.recordId))
                    .map((ind) => {
                      const meta = EXTERNAL_INDICATOR_META[ind.recordId];
                      const badgeCls =
                        meta?.basis === 'Observed'
                          ? 'bg-[var(--data-growth-soft)] text-[var(--data-growth)]'
                          : meta?.basis === 'Projected'
                            ? 'bg-[var(--data-estimated-soft)] text-[var(--data-estimated)]'
                            : 'bg-[var(--bg-recessed)] text-[var(--text-secondary)]';
                      return (
                        <div
                          key={ind.recordId}
                          className="flex flex-col justify-between rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-tabular text-xl font-bold text-[var(--text-primary)]">
                              {ind.originalDisplayedValue ??
                                formatMetricValue(ind.value, { unit: ind.unit })}
                            </span>
                            <span
                              className={`shrink-0 whitespace-nowrap rounded-[var(--radius-pill)] px-2 py-0.5 text-[10px] font-bold uppercase ${badgeCls}`}
                            >
                              {meta?.basis} ({ind.timePeriod})
                            </span>
                          </div>
                          <span className="mt-1.5 block text-xs font-medium text-[var(--text-primary)]">
                            {meta?.title}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-[var(--text-muted)]">
                            Source: {ind.originalPublisher}
                          </span>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        </Container>
      </SectionBand>

      {/* In-Page Navigation Bar */}
      <SectionJumpNav items={OVERVIEW_JUMP_ITEMS} />

      {/* Section 2: Churn vs. Net Balance Waterfall */}
      <SectionBand surface="recessed" id="churn" bordered={false}>
        <Container variant="explorer">
          <div className="space-y-6">
            {waffle && globalEmp && baseBreakdown && (
              <SplitStage
                left={
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="editorial-kicker">Why Net +89M Understates Change</span>
                      <PrecisionBadge precision="derived" compact />
                    </div>
                    <h2 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                      Why +89M net growth does not mean only 89M people feel change
                    </h2>
                    <AdaptiveProse
                      levels={{
                        eli5: 'Even when total job seats grow by 89, 128 old seats close while 217 new seats open—meaning 345 seat changes happen in all.',
                        simplified:
                          'Net employment growth (+89M) hides how much change happens underneath. Combining new roles opened (217M) and fading roles (128M) produces 345M combined openings and displacements across 1.48B formal roles. Displaced roles do not automatically equal permanent unemployment, though switching requires new skills.',
                        detailed:
                          'Derived arithmetic over Figure 2.4: gross churn = 217M + 128M = 345M (345 / 1,480 = 23.3%, published as 23%); non-displaced baseline = 1,480M − 128M = 1,352M; net growth = +89M (+6.0%). Distinct from individual worker transition counts.',
                      }}
                    />

                    <dl className="space-y-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm shadow-[var(--shadow-subtle)]">
                      <div className="flex justify-between">
                        <dt className="text-[var(--text-secondary)]">Covered formal baseline</dt>
                        <dd className="font-tabular font-semibold">1,480M roles</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[var(--text-secondary)]">Roles expected to remain intact</dt>
                        <dd className="font-tabular font-semibold">{baseBreakdown.stableMillions}M roles</dd>
                      </div>
                      <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2">
                        <dt className="font-medium text-[var(--text-primary)]">
                          Combined openings &amp; displacements (Derived)
                        </dt>
                        <dd className="font-tabular font-bold text-[var(--accent-primary)]">
                          {baseBreakdown.totalChurnMillions}M moves ({baseBreakdown.churnShareOfBasePct}%)
                        </dd>
                      </div>
                    </dl>
                  </div>
                }
                right={
                  <ChartFrame
                    id="FIG-2.4-OVERVIEW"
                    question="Global Creation, Displacement, Net Balance & Total Moves"
                    takeaway="Switch between Net Balance (+89M) and Gross Moves (345M) on the exact same vertical scale."
                    unitAndHorizon="Millions of formal roles · Fig 2.4 · p. 27 · 2027–2032"
                    precision="explicitly_published"
                    provenanceRecords={globalEmp.headlineProjections}
                    accessibleSummary="Interactive waterfall comparing 217M created, 128M displaced, +89M net change, and 345M total moves."
                    controls={
                      <SegmentedControl
                        label="Employment comparison view"
                        value={waterfallMode}
                        options={[
                          { value: 'net', label: 'Net Balance (+89M)' },
                          { value: 'gross', label: 'Total Moves (345M)' },
                        ]}
                        onChange={setWaterfallMode}
                        size="sm"
                      />
                    }
                    tableRows={[
                      { id: 'c', label: 'Jobs Created', millions: 217, share: '15%' },
                      { id: 'd', label: 'Jobs Displaced', millions: -128, share: '9%' },
                      { id: 'n', label: 'Net Growth (217M − 128M)', millions: 89, share: '+6%' },
                      { id: 'g', label: 'Gross Structural Churn (Derived: 217M + 128M)', millions: 345, share: '23.3% (pub. 23%)' },
                    ]}
                    tableColumns={[
                      { key: 'label', header: 'Metric', render: (r) => r.label },
                      {
                        key: 'millions',
                        header: 'Millions',
                        align: 'right',
                        render: (r) => formatAbsoluteMillions(r.millions, r.id !== 'g'),
                      },
                      { key: 'share', header: '% of 1.48B Base', align: 'right', render: (r) => r.share },
                    ]}
                    getRowKey={(r) => r.id}
                  >
                    <HeadlineWaterfallSvg
                      createdMillions={waffle.jobsCreatedMillions}
                      displacedMillions={waffle.jobsDisplacedMillions}
                      netMillions={waffle.netGrowthMillions}
                      mode={waterfallMode}
                    />
                  </ChartFrame>
                }
              />
            )}
          </div>
        </Container>
      </SectionBand>

      {/* Section 3: Refined Mathematical Sandbox */}
      <SectionBand surface="primary" id="simulator">
        <Container variant="explorer">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="editorial-kicker text-[var(--accent-secondary)]">
                  <Calculator aria-hidden="true" className="h-3.5 w-3.5" />
                  Interactive Mathematical Sandbox · Derived Arithmetic
                </span>
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                  Test how job additions and job losses interact mathematically
                </h2>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSimCreated(waffle?.jobsCreatedMillions ?? 217);
                  setSimDisplaced(waffle?.jobsDisplacedMillions ?? 128);
                }}
              >
                <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                Reset to WEF 2027 Reference (217M / 128M)
              </Button>
            </div>

            <StatusBanner
              tone="caution"
              title="This is an illustrative mathematical scenario, not an employment forecast."
            >
              Adjusting these sliders shows purely arithmetic relationships (Created − Displaced =
              Net; Created + Displaced = Gross Churn). It does not alter official WEF survey
              projections or model macroeconomic equilibrium.
            </StatusBanner>

            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 shadow-[var(--shadow-card)] sm:p-6">
              {/* Live Preset Math Setups + Table Toggle */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-[var(--text-muted)]">Pure math presets (non-causal examples):</span>
                  {[
                    { label: 'WEF 2027 Reference (217 / 128)', c: 217, d: 128 },
                    { label: 'High Turnover Math (200 / 180)', c: 200, d: 180 },
                    { label: 'High Additions Math (290 / 110)', c: 290, d: 110 },
                  ].map((preset) => {
                    const active = simCreated === preset.c && simDisplaced === preset.d;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setSimCreated(preset.c);
                          setSimDisplaced(preset.d);
                        }}
                        className={`rounded-[var(--radius-pill)] border px-3 py-1 font-medium transition-colors ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setShowSimTable((v) => !v)}
                  className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  {showSimTable ? 'Show waterfall chart' : 'View math summary table'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                <div className="space-y-5 lg:col-span-5">
                  <Slider
                    label="Illustrative Jobs Created (Millions)"
                    min={50}
                    max={350}
                    step={1}
                    value={simCreated}
                    displayValue={`+${simCreated}M`}
                    onChange={(e) => setSimCreated(Number(e.target.value))}
                  />
                  <Slider
                    label="Illustrative Jobs Displaced (Millions)"
                    min={30}
                    max={250}
                    step={1}
                    value={simDisplaced}
                    displayValue={`−${simDisplaced}M`}
                    onChange={(e) => setSimDisplaced(Number(e.target.value))}
                  />

                  <dl className="grid grid-cols-2 gap-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm">
                    <div>
                      <dt className="text-xs text-[var(--text-muted)]">Calculated Net Balance</dt>
                      <dd
                        className={`font-tabular mt-0.5 text-xl font-bold ${
                          derivedScenario.netMillions >= 0
                            ? 'text-[var(--data-growth)]'
                            : 'text-[var(--data-decline)]'
                        }`}
                      >
                        {derivedScenario.netMillions >= 0 ? '+' : '−'}
                        {Math.abs(derivedScenario.netMillions)}M (
                        {derivedScenario.netShareOfBasePct >= 0 ? '+' : '−'}
                        {Math.abs(derivedScenario.netShareOfBasePct)}%)
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[var(--text-muted)]">Calculated Gross Churn</dt>
                      <dd className="font-tabular mt-0.5 text-xl font-bold text-[var(--accent-primary)]">
                        {derivedScenario.totalChurnMillions}M ({derivedScenario.churnShareOfBasePct}%)
                      </dd>
                    </div>
                  </dl>

                  <p className="rounded-[var(--radius-sm)] bg-[var(--bg-recessed)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    <strong>Plain-language reading:</strong> {sandboxInterpretation}
                  </p>
                </div>

                <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-7">
                  {showSimTable ? (
                    <table className="w-full text-left text-sm">
                      <caption className="mb-2 text-left text-xs font-semibold text-[var(--text-muted)]">
                        Illustrative Scenario Arithmetic (Base: 1,480M Formal Roles)
                      </caption>
                      <thead className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                        <tr>
                          <th className="py-2">Component</th>
                          <th className="py-2 text-right">Millions</th>
                          <th className="py-2 text-right">% of 1.48B</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)] font-tabular">
                        <tr>
                          <td className="py-2">Illustrative jobs added</td>
                          <td className="py-2 text-right text-[var(--data-growth)]">+{derivedScenario.createdMillions}M</td>
                          <td className="py-2 text-right">{((derivedScenario.createdMillions / derivedScenario.formalBaseMillions) * 100).toFixed(1)}%</td>
                        </tr>
                        <tr>
                          <td className="py-2">Illustrative jobs fading</td>
                          <td className="py-2 text-right text-[var(--data-decline)]">−{derivedScenario.displacedMillions}M</td>
                          <td className="py-2 text-right">{((derivedScenario.displacedMillions / derivedScenario.formalBaseMillions) * 100).toFixed(1)}%</td>
                        </tr>
                        <tr>
                          <td className="py-2 font-semibold">Calculated net balance</td>
                          <td className="py-2 text-right font-semibold">{derivedScenario.netMillions >= 0 ? '+' : '−'}{Math.abs(derivedScenario.netMillions)}M</td>
                          <td className="py-2 text-right">{derivedScenario.netShareOfBasePct}%</td>
                        </tr>
                        <tr>
                          <td className="py-2 font-semibold">Calculated gross moves</td>
                          <td className="py-2 text-right font-semibold">{derivedScenario.totalChurnMillions}M</td>
                          <td className="py-2 text-right">{derivedScenario.churnShareOfBasePct}%</td>
                        </tr>
                      </tbody>
                    </table>
                  ) : (
                    <HeadlineWaterfallSvg
                      createdMillions={derivedScenario.createdMillions}
                      displacedMillions={derivedScenario.displacedMillions}
                      netMillions={derivedScenario.netMillions}
                      mode="net"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </SectionBand>

      {/* Section 4: Percentage Speed vs. Headcount Volume */}
      <SectionBand surface="canvas" id="occupations-preview">
        <Container variant="explorer">
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              <div className="space-y-2 lg:col-span-7">
                <span className="editorial-kicker">
                  Occupations Preview · Speed (%) vs. Scale (Millions)
                </span>
                <h2 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                  Comparing percentage speed (%) against total worker volume (Millions)
                </h2>
                <p className="editorial-measure text-sm text-[var(--text-secondary)]">
                  Specialized tech jobs start from smaller headcount bases, so modest percentage
                  growth in farming, delivery, caregiving, or teaching creates far more total jobs.
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 text-xs shadow-[var(--shadow-subtle)] lg:col-span-5">
                <span className="font-bold text-[var(--data-warning)] uppercase">
                  Hypothetical Math Illustration (Not Report Data)
                </span>
                <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                  Club A has <strong>2 members</strong> and adds 1 = <strong>+50% growth</strong>{' '}
                  (1 person). School B has <strong>1,000 students</strong> and adds 50 ={' '}
                  <strong>+5% growth</strong> (50 people)—10× slower rate, 50× more people.
                </p>
              </div>
            </div>

            {highlights ? (
              <ChartFrame
                question={
                  jobMetricMode === 'percentage'
                    ? 'Top 5 Fastest-Growing vs. Fastest-Declining Roles (%)'
                    : 'Top 5 Largest Job-Creating vs. Job-Displacing Roles (Millions)'
                }
                takeaway="Each view ranks occupations strictly on its own metric (Fig 2.2 % rates vs. Fig 2.3 Top-15 Millions)."
                unitAndHorizon={
                  jobMetricMode === 'percentage'
                    ? '% of current role employment · Fig 2.2 · p. 24'
                    : 'Millions of jobs · Fig 2.3 Top 15 · p. 26'
                }
                precision="geometry_estimated"
                uncertainty={
                  jobMetricMode === 'percentage'
                    ? '±0.5 pp vector calibration (VL-005)'
                    : '±0.2M net volume calibration (VL-005)'
                }
                provenanceRecords={
                  jobMetricMode === 'percentage'
                    ? [
                        highlights.fastestGrowingPct[0]!.provenance,
                        highlights.fastestDecliningPct[0]!.provenance,
                      ]
                    : [
                        highlights.largestCreatedMillions[0]!.absProvenance ??
                          highlights.largestCreatedMillions[0]!.provenance,
                        highlights.largestDisplacedMillions[0]!.absProvenance ??
                          highlights.largestDisplacedMillions[0]!.provenance,
                      ]
                }
                accessibleSummary="Occupations preview contrasting percentage growth rates and absolute million job volume."
                controls={
                  <SegmentedControl
                    label="Occupation metric selector"
                    value={jobMetricMode}
                    options={[
                      { value: 'percentage', label: 'Relative Growth (%)' },
                      { value: 'millions', label: 'Absolute Volume (M)' },
                    ]}
                    onChange={setJobMetricMode}
                    size="sm"
                  />
                }
                tableRows={
                  jobMetricMode === 'percentage'
                    ? [...highlights.fastestGrowingPct, ...highlights.fastestDecliningPct]
                    : [...highlights.largestCreatedMillions, ...highlights.largestDisplacedMillions]
                }
                tableColumns={[
                  { key: 'name', header: 'Occupation', render: (r) => r.name },
                  {
                    key: 'net',
                    header: jobMetricMode === 'percentage' ? 'Net %' : 'Net Millions',
                    align: 'right',
                    render: (r) =>
                      formatMetricValue(
                        jobMetricMode === 'percentage' ? r.netPct : r.absNetMillions,
                        {
                          unit: jobMetricMode === 'percentage' ? '%' : 'millions of jobs',
                          precision: 'geometry_estimated',
                          signed: true,
                        },
                      ),
                  },
                ]}
                getRowKey={(r) => r.id}
              >
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4">
                    <p className="mb-3 text-xs font-bold tracking-wider text-[var(--data-growth)] uppercase">
                      {jobMetricMode === 'percentage'
                        ? 'Fastest Growing (%)'
                        : 'Largest Additions (M)'}
                    </p>
                    <OccupationBarbellList
                      rows={
                        jobMetricMode === 'percentage'
                          ? highlights.fastestGrowingPct
                          : highlights.largestCreatedMillions
                      }
                      metricMode={jobMetricMode}
                    />
                  </div>
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4">
                    <p className="mb-3 text-xs font-bold tracking-wider text-[var(--data-decline)] uppercase">
                      {jobMetricMode === 'percentage'
                        ? 'Fastest Declining (%)'
                        : 'Largest Displacements (M)'}
                    </p>
                    <OccupationBarbellList
                      rows={
                        jobMetricMode === 'percentage'
                          ? highlights.fastestDecliningPct
                          : highlights.largestDisplacedMillions
                      }
                      metricMode={jobMetricMode}
                    />
                  </div>
                </div>
              </ChartFrame>
            ) : (
              <SkeletonBlock heightClass="h-64" label="Loading occupation highlights" />
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[var(--text-muted)]">
                Explore all 25 macrotrends in Forces of Change or filter all 158 occupations in the Jobs Explorer.
              </p>
              {macroData && (
                <Link
                  to="/jobs"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                >
                  Open Full 158-Occupation Explorer
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        </Container>
      </SectionBand>

      {/* Section 5 & 6: Audience-Focused Practical Implications + Signature 100-Worker Pictogram */}
      <SectionBand surface="primary" id="implications">
        <Container variant="explorer">
          <div className="space-y-8">
            <div className="space-y-2">
              <span className="editorial-kicker">
                Practical Implications · Educational Interpretation
              </span>
              <h2 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                What 23% workforce change means across five everyday groups
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Notice: these takeaways translate research patterns for personal planning and never
                guarantee individual hiring or salary outcomes.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
              {[
                {
                  group: 'Students & Graduates',
                  statHook: '40% skill shift',
                  text: 'Pair practical domain knowledge with digital fluency and durable human judgment rather than relying on any single narrow skill alone.',
                  icon: GraduationCap,
                  span: 'lg:col-span-2',
                  accent: 'border-t-[var(--accent-primary)]',
                },
                {
                  group: 'Working Professionals',
                  statHook: '31 in 100 upskilled',
                  text: 'Most workers evolve inside their current occupation—watch which repetitive steps in your workflow AI tools can assist safely.',
                  icon: Briefcase,
                  span: 'lg:col-span-2',
                  accent: 'border-t-[var(--data-growth)]',
                },
                {
                  group: 'Career Changers',
                  statHook: '19 in 100 reskilled',
                  text: 'Nearly one in five workers may need structured retraining into new roles; adjacent skill bridges beat starting from zero.',
                  icon: RefreshCw,
                  span: 'lg:col-span-2',
                  accent: 'border-t-[var(--accent-secondary)]',
                },
                {
                  group: 'Employers & Teams',
                  statHook: '≥ 6 mo ROI lag',
                  text: 'Over half of surveyed firms report training returns taking six months or longer—early internal mobility cuts sudden talent bottlenecks.',
                  icon: Building2,
                  span: 'lg:col-span-3',
                  accent: 'border-t-[var(--data-warning-graphic)]',
                },
                {
                  group: 'Educators & Training Providers',
                  statHook: '14 in 100 left unreached',
                  text: 'Fourteen in every 100 workers require training yet face exclusion from firm programs, making affordable public reskilling essential.',
                  icon: BookOpen,
                  span: 'lg:col-span-3',
                  accent: 'border-t-[var(--data-decline)]',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <article
                    key={card.group}
                    className={`editorial-card-lift flex flex-col justify-between rounded-[var(--radius-md)] border border-t-4 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 ${card.accent} ${card.span}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--bg-surface)] text-[var(--accent-primary)]">
                          <Icon aria-hidden="true" className="h-4 w-4" />
                        </span>
                        <span className="font-tabular rounded-[var(--radius-pill)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                          {card.statHook}
                        </span>
                      </div>
                      <h3 className="font-editorial mt-3 text-xl font-semibold text-[var(--text-primary)]">
                        {card.group}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {card.text}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>

            {trainingData && (
              <div id="workers-overview-100">
                <ChartFrame
                  question="Reskilling & Upskilling Outlook Across 100 Workers (Fig 3.15)"
                  takeaway="64 of 100 workers need training by 2032, leaving 14 of 100 unlikely to receive employer-sponsored upskilling."
                  unitAndHorizon="Workers per 100 · Fig 3.15 · p. 58 · 2027–2032"
                  precision="explicitly_published"
                  provenanceRecords={trainingData.globalUpskilling100Workers}
                  accessibleSummary="100-worker breakdown showing 36 needing no training, 31 upskilled in post, 19 reskilled, and 14 unlikely to receive training."
                >
                  <Waffle100Chart
                    cohorts={waffleCohorts}
                    ariaLabel="Overview 100 workers reskilling grid"
                  />
                </ChartFrame>
              </div>
            )}
          </div>
        </Container>
      </SectionBand>

      {/* Section 7: Research Limitations & Methodology Transparency */}
      <SectionBand surface="recessed" id="limitations">
        <Container variant="story">
          <div className="space-y-5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-subtle)] sm:p-8">
            <span className="text-xs font-bold tracking-wider text-[var(--data-warning)] uppercase">
              Methodological Scope &amp; Limitations (Annex pp. 107–113)
            </span>
            <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
              Important limits to keep in mind when reading these projections
            </h2>

            {methodologyData ? (
              <div className="space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    <strong>Informal Economy &amp; SMEs:</strong> Surveyed responses represent firms
                    with ≥500 employees worldwide (~1.48B covered formal roles, ~48% of global
                    employment), leaving ~1.53B informal and small-business workers outside the
                    projection base (<code>VL-006</code>).
                  </li>
                  <li>
                    <strong>Expectations vs. Certainty:</strong> Values measure executive
                    expectations fielded May–September 2026 rather than deterministic economic
                    forecasts.
                  </li>
                  <li>
                    <strong>Extraction Precision:</strong> Chart-derived occupation figures (Fig
                    2.2/2.3) preserve <code>~</code> badges indicating ±0.5 pp PDF vector tolerances
                    (<code>VL-005</code>).
                  </li>
                </ul>

                <details className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                  <summary className="cursor-pointer text-xs font-semibold text-[var(--text-primary)]">
                    Show full Annex survey sampling &amp; threshold rules ({methodologyData.surveyDesign.sampleCriteria.length} items)
                  </summary>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-xs text-[var(--text-secondary)]">
                    {methodologyData.surveyDesign.sampleCriteria.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </details>
              </div>
            ) : (
              <SkeletonBlock heightClass="h-40" label="Loading methodology limitations" />
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/discover"
                className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)] no-underline hover:bg-[var(--state-hover)]"
              >
                Back to Discover Hub
              </Link>
              <Link
                to="/methodology"
                className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary)] px-4 text-sm font-semibold text-[var(--text-inverse)] no-underline shadow-[var(--shadow-subtle)] hover:bg-[var(--accent-primary-hover)]"
              >
                Explore Methodology &amp; Caveats Preview
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Container>
      </SectionBand>
    </>
  );
}
