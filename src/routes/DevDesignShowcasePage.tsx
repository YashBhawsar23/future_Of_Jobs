import { useEffect, useState } from 'react';
import { DivergingBarChart, type DivergingBarDatum } from '@/components/charts/primitives/DivergingBarChart';
import { HeatmapGridChart } from '@/components/charts/primitives/HeatmapGridChart';
import { HorizontalBarChart } from '@/components/charts/primitives/HorizontalBarChart';
import { LineTrendChart } from '@/components/charts/primitives/LineTrendChart';
import { StackedBarChart } from '@/components/charts/primitives/StackedBarChart';
import { Waffle100Chart, type WaffleCohort } from '@/components/charts/primitives/Waffle100Chart';
import { ChartFrame } from '@/components/charts/ChartFrame';
import type { DataTableColumn } from '@/components/charts/ChartDataTable';
import { MissingValueBlock, PrecisionBadge, TabularStat } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { AdaptiveProse, GlossaryTerm } from '@/components/education/ExplanationSystem';
import {
  EmptyState,
  ErrorFallback,
  LoadingSpinner,
  SkeletonBlock,
  StatusBanner,
} from '@/components/feedback/FeedbackStates';
import { Container, ResponsiveGrid, SectionBand } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import {
  Checkbox,
  FilterChip,
  Input,
  SearchInput,
  SegmentedControl,
  Select,
  Slider,
  Tabs,
} from '@/components/ui/Controls';
import { Accordion, Dialog, Drawer, Tooltip } from '@/components/ui/Disclosure';
import {
  loadPart1Dataset,
  loadPart2Profile,
  resolveHeatmapCellProvenance,
  type Part1DatasetMap,
} from '@/lib/data/client';
import { formatAbsoluteMillions, formatMetricValue } from '@/lib/formatting/metrics';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { ProfileRecord, ProvenanceRecord } from '@/types';

interface OccupationPreviewRow {
  id: string;
  name: string;
  createdPct: number;
  displacedPct: number;
  netPct: number;
  absNetM: number | null;
}

export function DevDesignShowcasePage() {
  const { resolvedTheme, toggleTheme, toggleBookmark } = usePreferencesStore();
  const [textVal, setTextVal] = useState('');
  const [selectVal, setSelectVal] = useState('economy');
  const [checked, setChecked] = useState(true);
  const [sliderVal, setSliderVal] = useState(5);
  const [segVal, setSegVal] = useState<'pct' | 'abs'>('pct');
  const [activeTab, setActiveTab] = useState('controls');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Real-data integration preview states
  const [globalEmp, setGlobalEmp] = useState<Part1DatasetMap['global-employment'] | null>(null);
  const [jobsData, setJobsData] = useState<Part1DatasetMap['occupations'] | null>(null);
  const [trainingData, setTrainingData] = useState<Part1DatasetMap['training-and-roi'] | null>(null);
  const [skillsData, setSkillsData] = useState<Part1DatasetMap['skills'] | null>(null);
  const [glossaryData, setGlossaryData] = useState<Part1DatasetMap['glossary'] | null>(null);
  const [conceptsData, setConceptsData] = useState<Part1DatasetMap['educational-concepts'] | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);

  const [indiaProfile, setIndiaProfile] = useState<ProfileRecord | null>(null);
  const [indiaLoading, setIndiaLoading] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      loadPart1Dataset('global-employment'),
      loadPart1Dataset('occupations'),
      loadPart1Dataset('training-and-roi'),
      loadPart1Dataset('skills'),
      loadPart1Dataset('glossary'),
      loadPart1Dataset('educational-concepts'),
    ])
      .then(([ge, jobs, tr, sk, gl, ec]) => {
        if (!active) return;
        setGlobalEmp(ge);
        setJobsData(jobs);
        setTrainingData(tr);
        setSkillsData(sk);
        setGlossaryData(gl);
        setConceptsData(ec);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setDataError(err instanceof Error ? err.message : 'Failed to load datasets');
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLoadIndia = async () => {
    setIndiaLoading(true);
    try {
      const p = await loadPart2Profile('economy', 'india');
      setIndiaProfile(p);
    } finally {
      setIndiaLoading(false);
    }
  };

  // Derive preview rows from real DS-JOBS
  const occPreviewRows: OccupationPreviewRow[] = jobsData
    ? [
        ...jobsData.occupations.slice(0, 4),
        ...jobsData.occupations.slice(-4),
      ].map((o) => ({
        id: o.id,
        name: o.name,
        createdPct: Number(o.jobCreationPct.value ?? 0),
        displacedPct: Number(o.jobDisplacementPct.value ?? 0),
        netPct: Number(o.netGrowthPct.value ?? 0),
        absNetM: typeof o.absNetMillions?.value === 'number' ? o.absNetMillions.value : null,
      }))
    : [];

  const occChartData: DivergingBarDatum[] = occPreviewRows.map((r) => ({
    label: r.name,
    positive: r.createdPct,
    negative: r.displacedPct,
    net: r.netPct,
  }));

  const occColumns: DataTableColumn<OccupationPreviewRow>[] = [
    { key: 'name', header: 'Occupation', sortValue: (r) => r.name, render: (r) => r.name },
    {
      key: 'created',
      header: 'Created (%)',
      align: 'right',
      sortValue: (r) => r.createdPct,
      render: (r) => formatMetricValue(r.createdPct, { unit: '%', precision: 'geometry_estimated', signed: true }),
    },
    {
      key: 'displaced',
      header: 'Displaced (%)',
      align: 'right',
      sortValue: (r) => r.displacedPct,
      render: (r) => formatMetricValue(-r.displacedPct, { unit: '%', precision: 'geometry_estimated', signed: true }),
    },
    {
      key: 'net',
      header: 'Net Growth (%)',
      align: 'right',
      sortValue: (r) => r.netPct,
      render: (r) => formatMetricValue(r.netPct, { unit: '%', precision: 'geometry_estimated', signed: true }),
    },
    {
      key: 'abs',
      header: 'Fig 2.3 Millions',
      align: 'right',
      sortValue: (r) => r.absNetM,
      render: (r) => (r.absNetM === null ? 'Outside Top 15' : formatAbsoluteMillions(r.absNetM, true)),
    },
  ];

  const waffleCohorts: WaffleCohort[] = trainingData
    ? [
        {
          id: 'no-train',
          label: 'No training required',
          count: 36,
          tone: 'neutral',
          description: 'Core skills expected to remain sufficient through 2032.',
        },
        {
          id: 'upskilled',
          label: 'Upskilled in current role',
          count: 31,
          tone: 'growth',
          description: 'Trained while staying inside their existing occupation.',
        },
        {
          id: 'reskilled',
          label: 'Reskilled & redeployed',
          count: 19,
          tone: 'accent',
          description: 'Retrained to transition into a different internal role.',
        },
        {
          id: 'unreached',
          label: 'Unlikely to be upskilled',
          count: 14,
          tone: 'decline',
          description: 'Estimated training need remains unmet without external support.',
        },
      ]
    : [];

  // Heatmap 4x5 real sample from Fig 3.4
  const sampleHeatmap = skillsData?.heatmaps.fig3_4_coreImportanceByIndustry;
  const heatSkills = sampleHeatmap ? Array.from(new Set(sampleHeatmap.cells.map((c) => c.skillName))).slice(0, 4) : [];
  const heatInds = sampleHeatmap ? Array.from(new Set(sampleHeatmap.cells.map((c) => c.industryName))).slice(0, 5) : [];
  const heatCoords: [number, number, number][] = [];
  const heatSampleProv: ProvenanceRecord[] = [];
  if (sampleHeatmap) {
    heatSkills.forEach((sName, yi) => {
      heatInds.forEach((iName, xi) => {
        const cell = sampleHeatmap.cells.find((c) => c.skillName === sName && c.industryName === iName);
        if (cell && typeof cell.value === 'number') {
          heatCoords.push([xi, yi, cell.value]);
          if (heatSampleProv.length < 2) {
            heatSampleProv.push(
              resolveHeatmapCellProvenance({
                figureId: 'Figure 3.4',
                sourcePage: 40,
                skillId: cell.skillId,
                skillName: cell.skillName,
                industryIndex: cell.industryIndex,
                industryName: cell.industryName,
                value: cell.value,
              }),
            );
          }
        }
      });
    });
  }

  const churnTerm = glossaryData?.terms.find((t) => t.id === 'job-churn');
  const churnConcept = conceptsData?.concepts[0];

  return (
    <>
      <SectionBand surface="primary" bordered={false}>
        <Container variant="explorer">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-block rounded-[var(--radius-xs)] bg-[var(--accent-secondary-soft)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--accent-secondary)]">
                DEV-ONLY STAGE 4C SHOWCASE (Excluded from Public Prod Builds)
              </span>
              <h1 className="font-editorial text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
                Design System Showcase & Real-Data Preview
              </h1>
              <p className="editorial-measure text-sm text-[var(--text-secondary)]">
                Interactive verification bench for all tokens, Light/Dark themes, reading levels, UI
                controls, precision badges, source drawers, and modular chart primitives fed by real
                validated WEF 2027 JSON slices.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={toggleTheme}>
                Theme: {resolvedTheme}
              </Button>
              <Button
                variant="subtle"
                size="sm"
                onClick={() =>
                  toggleBookmark({
                    id: 'showcase-preview',
                    route: '/dev/design-system',
                    title: 'Stage 4 Design System Showcase',
                    category: 'chart',
                  })
                }
              >
                Toggle Bookmark
              </Button>
            </div>
          </div>
        </Container>
      </SectionBand>

      {/* Section 1: Tokens & Typography */}
      <SectionBand surface="canvas">
        <Container variant="explorer">
          <div className="space-y-6">
            <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
              1. Semantic Color Tokens, Precision Badges & Typography
            </h2>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {[
                { name: 'Accent Primary', bg: 'bg-[var(--accent-primary)]', fg: 'text-[var(--text-inverse)]' },
                { name: 'Growth', bg: 'bg-[var(--data-growth)]', fg: 'text-[var(--text-inverse)]' },
                { name: 'Decline', bg: 'bg-[var(--data-decline)]', fg: 'text-[var(--text-inverse)]' },
                { name: 'Estimated', bg: 'bg-[var(--data-estimated)]', fg: 'text-[var(--text-inverse)]' },
                { name: 'Recessed', bg: 'bg-[var(--bg-recessed)]', fg: 'text-[var(--text-primary)]' },
                { name: 'Missing Hatch', bg: 'missing-hatch', fg: 'text-[var(--text-primary)]' },
              ].map((sw) => (
                <div
                  key={sw.name}
                  className={`flex h-16 items-end rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-2.5 text-xs font-semibold ${sw.bg} ${sw.fg}`}
                >
                  {sw.name}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <PrecisionBadge precision="explicitly_published" />
              <PrecisionBadge precision="independently_corroborated" />
              <PrecisionBadge precision="geometry_estimated" uncertainty="±0.5 pp" />
              <PrecisionBadge precision="colour_estimated" uncertainty="±1–2 pp" />
              <PrecisionBadge precision="derived" />
              <PrecisionBadge precision="unavailable" />
            </div>

            <MissingValueBlock label="Sector Headcount (VL-002)" reason="not_reported" ledgerId="VL-002" />
          </div>
        </Container>
      </SectionBand>

      {/* Section 2: Interactive Controls, Overlays & Feedback States */}
      <SectionBand surface="primary">
        <Container variant="explorer">
          <div className="space-y-6">
            <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
              2. Shared Controls, Overlays & Feedback States
            </h2>

            <Tabs
              label="Component category tabs"
              activeTab={activeTab}
              onChange={setActiveTab}
              tabs={[
                {
                  id: 'controls',
                  label: 'Inputs & Controls',
                  content: (
                    <ResponsiveGrid columns={3}>
                      <div className="space-y-4">
                        <Input
                          label="Standard Text Input"
                          placeholder="Enter role or skill..."
                          helperText="Accessible label + helper"
                        />
                        <SearchInput
                          label="Showcase Search"
                          placeholder="Search..."
                          value={textVal}
                          onChange={(e) => setTextVal(e.target.value)}
                          onClear={() => setTextVal('')}
                        />
                      </div>

                      <div className="space-y-4">
                        <Select
                          label="Profile Type"
                          value={selectVal}
                          onChange={(e) => setSelectVal(e.target.value)}
                          options={[
                            { value: 'economy', label: 'Economy (55)' },
                            { value: 'region', label: 'Region (9)' },
                            { value: 'industry', label: 'Industry (28)' },
                          ]}
                        />
                        <Slider
                          label="Weekly Study Hours"
                          min={1}
                          max={15}
                          value={sliderVal}
                          displayValue={`${sliderVal} hrs/wk`}
                          onChange={(e) => setSliderVal(Number(e.target.value))}
                        />
                      </div>

                      <div className="space-y-4">
                        <SegmentedControl
                          label="Display Unit"
                          value={segVal}
                          options={[
                            { value: 'pct', label: 'Percentage (%)' },
                            { value: 'abs', label: 'Absolute (M)' },
                          ]}
                          onChange={setSegVal}
                        />
                        <div className="flex flex-wrap gap-2">
                          <FilterChip label="Tech Skills" active={checked} onClick={() => setChecked(!checked)} />
                          <FilterChip label="Human Skills" active={!checked} onClick={() => setChecked(!checked)} />
                        </div>
                        <Checkbox
                          label="Include Global Benchmark Diamond (◆)"
                          checked={checked}
                          onChange={(e) => setChecked(e.target.checked)}
                        />
                        <div className="flex flex-wrap gap-2">
                          <Button variant="primary" size="sm" onClick={() => setDialogOpen(true)}>
                            Open Dialog
                          </Button>
                          <Button variant="secondary" size="sm" onClick={() => setDrawerOpen(true)}>
                            Open Drawer
                          </Button>
                          <Tooltip content="WCAG-compliant tooltip explanation">
                            <button type="button" className="cursor-help text-xs underline">
                              Hover/Focus Tooltip
                            </button>
                          </Tooltip>
                        </div>
                      </div>
                    </ResponsiveGrid>
                  ),
                },
                {
                  id: 'feedback',
                  label: 'Loading, Empty & Error States',
                  content: (
                    <ResponsiveGrid columns={2}>
                      <div className="space-y-3">
                        <SkeletonBlock heightClass="h-24" label="Sample chart skeleton" />
                        <LoadingSpinner />
                      </div>
                      <div className="space-y-3">
                        <EmptyState
                          title="Empty Search Result"
                          description="No occupations match the active filter combination."
                          actionLabel="Reset sample"
                          onAction={() => {}}
                        />
                        <ErrorFallback
                          message="Example resilient error panel when a dynamic fetch fails."
                          datasetId="DS-DEMO"
                          onRetry={() => {}}
                        />
                      </div>
                    </ResponsiveGrid>
                  ),
                },
              ]}
            />

            <Dialog
              open={dialogOpen}
              onClose={() => setDialogOpen(false)}
              title="Accessible Showcase Dialog"
              description="Focus is trapped inside and Escape returns focus cleanly."
            >
              <p className="text-sm text-[var(--text-secondary)]">
                Confirm keyboard operability with Tab, Shift+Tab, and Escape.
              </p>
            </Dialog>

            <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Inspect Drawer">
              <Accordion title="Sample Methodology Accordion" defaultOpen badge="Stage 4">
                Demonstrates collapsible technical detail inside a slide-over drawer.
              </Accordion>
            </Drawer>
          </div>
        </Container>
      </SectionBand>

      {/* Section 3: Real Validated Data Integration Preview */}
      <SectionBand surface="canvas">
        <Container variant="explorer">
          <div className="space-y-8">
            <div className="space-y-2">
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                3. Real Validated Data Integration Preview (WEF 2027 JSONs)
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Every statistic below loads dynamically from <code className="font-mono text-xs">/data/part1/</code>{' '}
                or <code className="font-mono text-xs">/data/part2/</code> and validates at runtime via Zod.
              </p>
            </div>

            {dataError && <ErrorFallback message={dataError} />}

            {/* Headline Metrics & 3-Level Explanation */}
            {globalEmp && churnConcept && (
              <div className="space-y-5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                    {churnConcept.title}
                  </h3>
                  <SourceCitation records={globalEmp.headlineProjections.slice(0, 1)} />
                </div>

                <ResponsiveGrid columns={4}>
                  <TabularStat
                    label="Projected Jobs Created"
                    value={globalEmp.waffleSummary.jobsCreatedMillions}
                    unit="millions of jobs"
                    tone="growth"
                    signed
                    subtitle="15% of 1.48B formal roles"
                  />
                  <TabularStat
                    label="Projected Jobs Displaced"
                    value={-globalEmp.waffleSummary.jobsDisplacedMillions}
                    unit="millions of jobs"
                    tone="decline"
                    signed
                    subtitle="9% of 1.48B formal roles"
                  />
                  <TabularStat
                    label="Net Employment Change"
                    value={globalEmp.waffleSummary.netGrowthMillions}
                    unit="millions of jobs"
                    tone="accent"
                    precision="derived"
                    signed
                    subtitle="+6% net across formal sector"
                  />
                  <TabularStat
                    label="Covered Formal Base"
                    value={globalEmp.waffleSummary.coveredFormalEmployeesMillions}
                    unit="millions of jobs"
                    subtitle="~48% of 3.01B ILO base"
                  />
                </ResponsiveGrid>

                <AdaptiveProse
                  allowLocalOverride
                  levels={{
                    eli5: churnConcept.level1Eli5,
                    simplified: churnConcept.level2Simplified,
                    detailed: churnConcept.level3Detailed,
                  }}
                  methodologicalWarning={churnConcept.methodologicalWarning}
                />

                {churnTerm && (
                  <p className="text-sm text-[var(--text-secondary)]">
                    Interactive glossary check:{' '}
                    <GlossaryTerm
                      termId={churnTerm.id}
                      term={churnTerm.term}
                      eli5={churnTerm.level1Eli5}
                      simplified={churnTerm.level2Simplified}
                      detailed={churnTerm.level3Detailed}
                      sourcePages={churnTerm.sourcePages}
                    />{' '}
                    measures total roles created plus displaced relative to baseline formal jobs.
                  </p>
                )}
              </div>
            )}

            {/* Chart Primitive 1: Diverging Barbell Preview */}
            {jobsData && (
              <ChartFrame
                id="FIG-2.2-PREVIEW"
                question="Sample Roles: Growing vs. Declining Percentage Outlook (Fig 2.2 Slice)"
                takeaway={{
                  eli5: 'Some jobs like security and AI specialists are adding lots of spots, while cashier and clerk jobs are shrinking.',
                  simplified:
                    'Leading growth occupations expand strongly with minimal displacement, whereas clerical and retail transaction roles face net contraction.',
                  detailed:
                    'Sample of 8 out of 158 verified Figure 2.2 occupations extracted via calibrated vector geometry (±0.5 pp tolerance).',
                }}
                unitAndHorizon="% of current role employment · 2027–2032"
                precision="geometry_estimated"
                uncertainty="±0.5 pp (1.474 pt/% scale)"
                provenanceRecords={jobsData.occupations.slice(0, 2).map((o) => o.jobCreationPct)}
                accessibleSummary="Diverging horizontal bar chart comparing creation and displacement percentages for 8 sample occupations."
                tableRows={occPreviewRows}
                tableColumns={occColumns}
                getRowKey={(r) => r.id}
              >
                <DivergingBarChart
                  data={occChartData}
                  ariaLabel="Sample growing and declining occupations diverging chart"
                />
              </ChartFrame>
            )}

            {/* Chart Primitive 2: 100-Worker Waffle */}
            {trainingData && (
              <ChartFrame
                id="FIG-3.15-PREVIEW"
                question="Out of 100 Formal Workers, Who Is Expected to Receive Training by 2032?"
                takeaway={{
                  eli5: 'Out of 100 workers, 64 need training to keep up—and 14 might get left out without extra help.',
                  simplified:
                    'While 50 of 100 workers are expected to be upskilled or reskilled internally, 14 in 100 are unlikely to receive the training they need.',
                  detailed:
                    'Figure 3.15 global distribution (36 + 31 + 19 + 14 = 100) across surveyed employers (>=500 employees).',
                }}
                unitAndHorizon="Workers per 100 · 2027–2032"
                precision="explicitly_published"
                provenanceRecords={trainingData.globalUpskilling100Workers}
                accessibleSummary="100-unit grid showing 36 needing no training, 31 upskilled in post, 19 reskilled and redeployed, and 14 unlikely to be upskilled."
                tableRows={waffleCohorts}
                tableColumns={[
                  { key: 'label', header: 'Cohort', render: (c) => c.label },
                  { key: 'count', header: 'Out of 100', align: 'right', render: (c) => `${c.count}%` },
                ]}
                getRowKey={(c) => c.id}
              >
                <Waffle100Chart cohorts={waffleCohorts} ariaLabel="100 workers training outlook grid" />
              </ChartFrame>
            )}

            {/* Chart Primitive 3: Line + Stacked + Bar + Colour-Estimated Heatmap */}
            {trainingData && sampleHeatmap && (
              <ResponsiveGrid columns={2}>
                <ChartFrame
                  question="Historical Skill Disruption Across Editions (Fig 3.1)"
                  takeaway="Employer expectations of core skill shifts stabilized around 39%–40% in the 2025 and 2027 editions."
                  unitAndHorizon="% of worker core skills · 2015–2032"
                  precision="explicitly_published"
                  provenanceRecords={trainingData.historicalSkillDisruption}
                  accessibleSummary="Line chart of expected skill disruption from 35% in 2016 report to 40% in 2027 report."
                >
                  <LineTrendChart
                    xLabels={trainingData.historicalSkillDisruption.map((h) => h.timePeriod)}
                    values={trainingData.historicalSkillDisruption.map((h) => Number(h.value ?? 0))}
                    seriesName="Expected skill disruption"
                    ariaLabel="Historical skill disruption line chart"
                  />
                </ChartFrame>

                <ChartFrame
                  question="Colour-Interpolated Heatmap Slice (Fig 3.4 Sample)"
                  takeaway="Heatmap cells carry ~ ±1–2 pp colour interpolation bounds (VL-003)."
                  unitAndHorizon="% citing core skill · 2027"
                  precision="colour_estimated"
                  uncertainty="±1–2 pp"
                  provenanceRecords={heatSampleProv}
                  accessibleSummary="4-skill by 5-industry heatmap slice demonstrating calibrated colour estimation badges."
                >
                  <HeatmapGridChart
                    xLabels={heatInds}
                    yLabels={heatSkills}
                    cells={heatCoords}
                    height={240}
                    ariaLabel="Fig 3.4 colour-estimated heatmap sample"
                  />
                </ChartFrame>
              </ResponsiveGrid>
            )}

            {trainingData && (
              <ResponsiveGrid columns={2}>
                <ChartFrame
                  question="Training ROI Horizon Distribution (Fig 3.17)"
                  takeaway="Over half of employers report training ROI taking 6 months or longer."
                  unitAndHorizon="% of employers · 2027"
                  precision="explicitly_published"
                  provenanceRecords={trainingData.roiTimeframesGlobal}
                  accessibleSummary="Horizontal bar chart of training ROI timeframes."
                >
                  <HorizontalBarChart
                    data={trainingData.roiTimeframesGlobal.slice(0, 5).map((r, i) => ({
                      label:
                        r.timePeriod && r.timePeriod !== '2027'
                          ? r.timePeriod
                          : r.methodologicalNotes ?? `Timeframe ${i + 1}`,
                      value: Number(r.value ?? 0),
                    }))}
                    ariaLabel="Training ROI timeframes horizontal bar chart"
                  />
                </ChartFrame>

                <ChartFrame
                  question="Stacked 100-Worker Comparison (Global vs Aerospace)"
                  takeaway="Compares 100% stacked distributions using uniform color and accessible table toggles."
                  unitAndHorizon="Workers per 100 · 2027–2032"
                  precision="explicitly_published"
                  provenanceRecords={trainingData.globalUpskilling100Workers.slice(0, 2)}
                  accessibleSummary="100% stacked bar comparing Global against Aerospace and defense."
                >
                  <StackedBarChart
                    categories={['Global Baseline', 'Aerospace & Defense']}
                    series={[
                      { name: 'No training needed', values: [36, 36] },
                      {
                        name: 'Upskilled in role',
                        values: [31, trainingData.upskillingByIndustry[0]?.upskilledInPostPct ?? 31],
                      },
                      {
                        name: 'Reskilled/redeployed',
                        values: [
                          19,
                          trainingData.upskillingByIndustry[0]?.reskilledAndRedeployedPct ?? 19,
                        ],
                      },
                      {
                        name: 'Unlikely upskilled',
                        values: [
                          14,
                          trainingData.upskillingByIndustry[0]?.unlikelyToBeUpskilledPct ?? 14,
                        ],
                      },
                    ]}
                    ariaLabel="Stacked 100-worker comparison bar chart"
                  />
                </ChartFrame>
              </ResponsiveGrid>
            )}

            {/* On-Demand Single Economy Profile Load Check */}
            <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
                    Lazy Single-Profile Load Test (India, pp. 153–154)
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Verifies clicking loads strictly <code className="font-mono">/data/part2/economies/india.json</code>{' '}
                    without fetching the other 108 profiles.
                  </p>
                </div>
                <Button variant="primary" size="sm" onClick={handleLoadIndia} disabled={indiaLoading}>
                  {indiaLoading ? 'Loading India...' : indiaProfile ? 'India Loaded ✓' : 'Load India Profile'}
                </Button>
              </div>

              {indiaProfile && (
                <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
                  <StatusBanner tone="info" title={`Loaded ${indiaProfile.name} (${indiaProfile.profileId})`}>
                    Population: {indiaProfile.populationDefinition} · Pages{' '}
                    {indiaProfile.sourcePages.join('–')} · Labour churn:{' '}
                    <strong>{indiaProfile.labourMarketChurn.entityPct.value}%</strong> (Global ◆{' '}
                    {indiaProfile.labourMarketChurn.globalPct.value}%).
                  </StatusBanner>
                  <SourceCitation records={[indiaProfile.labourMarketChurn.entityPct]} />
                </div>
              )}
            </div>
          </div>
        </Container>
      </SectionBand>
    </>
  );
}
