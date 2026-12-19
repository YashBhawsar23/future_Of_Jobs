import { ArrowRight, Compass, Globe2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChartFrame } from '@/components/charts/ChartFrame';
import {
  HeadlineWaterfallSvg,
  HeroScaleRibbonSvg,
} from '@/components/charts/EditorialVisuals';
import { SourceCitation } from '@/components/data/SourceReference';
import { AdaptiveProse } from '@/components/education/ExplanationSystem';
import { ErrorFallback, SkeletonBlock } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand, SplitStage } from '@/components/layout/Container';
import { SegmentedControl } from '@/components/ui/Controls';
import {
  HomeJobsPreviewSection,
  HomeMacroSection,
} from '@/features/homepage/HomeMacroAndJobsSection';
import { HomeSkillsTrainingAiSections } from '@/features/homepage/HomeSkillsTrainingAiSection';
import { HomeWorldStoriesFooterSections } from '@/features/homepage/HomeWorldStoriesFooterSections';
import { loadPart1Dataset, type Part1DatasetMap } from '@/lib/data/client';
import { formatAbsoluteMillions } from '@/lib/formatting/metrics';

export function HomePage() {
  const [metaData, setMetaData] = useState<Part1DatasetMap['report-metadata'] | null>(null);
  const [globalEmp, setGlobalEmp] = useState<Part1DatasetMap['global-employment'] | null>(null);
  const [macroData, setMacroData] = useState<Part1DatasetMap['macrotrends'] | null>(null);
  const [conceptsData, setConceptsData] = useState<Part1DatasetMap['educational-concepts'] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [waterfallMode, setWaterfallMode] = useState<'net' | 'gross'>('net');

  useEffect(() => {
    let active = true;
    Promise.all([
      loadPart1Dataset('report-metadata'),
      loadPart1Dataset('global-employment'),
      loadPart1Dataset('macrotrends'),
      loadPart1Dataset('educational-concepts'),
    ])
      .then(([meta, ge, macro, ec]) => {
        if (!active) return;
        setMetaData(meta);
        setGlobalEmp(ge);
        setMacroData(macro);
        setConceptsData(ec);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load headline datasets');
      });

    return () => {
      active = false;
    };
  }, []);

  const waffle = globalEmp?.waffleSummary;
  const churnConcept = conceptsData?.concepts[0];

  return (
    <>
      {/* Section 1: Editorial Hero + Proportional Research Sculpture */}
      <SectionBand
        surface="primary"
        bordered={false}
        id="hero"
        className="bg-[linear-gradient(180deg,var(--bg-hero-wash)_0%,var(--bg-surface)_100%)] pt-8 pb-12 sm:pt-12 sm:pb-16"
      >
        <Container variant="explorer">
          <div className="space-y-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
              <div className="space-y-5 lg:col-span-7">
                <span className="editorial-kicker">
                  Independent Visual Guide · WEF Future of Jobs Report 2027 (2027–2032)
                </span>
                <h1 className="font-editorial text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                  The future of work isn&apos;t waiting. Neither should you.
                </h1>
                <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                  Explore how artificial intelligence, economic shifts, climate investment, and
                  evolving skills are expected to reshape global jobs through 2032—translated from
                  345 pages of research into clear, verifiable stories.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to="/discover"
                    className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary)] px-5 text-sm font-semibold text-[var(--text-inverse)] no-underline shadow-[var(--shadow-subtle)] hover:bg-[var(--accent-primary-hover)]"
                  >
                    <Compass aria-hidden="true" className="h-4 w-4" />
                    Explore Discover Hub
                  </Link>
                  <Link
                    to="/overview"
                    className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 text-sm font-semibold text-[var(--text-primary)] no-underline shadow-[var(--shadow-subtle)] hover:bg-[var(--state-hover)]"
                  >
                    Global Employment Overview
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Quick Reading Orientation Rail */}
              <div className="rounded-[var(--radius-md)] border border-[var(--border-accent-soft)] bg-[var(--bg-canvas)] p-5 shadow-[var(--shadow-card)] lg:col-span-5">
                <p className="text-xs font-semibold tracking-wider text-[var(--accent-primary)] uppercase">
                  Inside This Visual Story
                </p>
                <ol className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                  <li className="flex items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
                    <span>1. Why job growth &amp; losses happen together</span>
                    <a href="#world-of-work" className="text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline">
                      Jump ↓
                    </a>
                  </li>
                  <li className="flex items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
                    <span>2. Fast % growth vs. massive frontline hiring</span>
                    <a href="#jobs-preview" className="text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline">
                      Jump ↓
                    </a>
                  </li>
                  <li className="flex items-baseline justify-between gap-2">
                    <span>3. What happens to 100 everyday workers</span>
                    <a href="#workers-100" className="text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline">
                      Jump ↓
                    </a>
                  </li>
                </ol>
              </div>
            </div>

            {loadError && <ErrorFallback message={loadError} />}

            {/* Above-the-fold Verified Equilibrium Ledger + Proportional Visual Ribbon */}
            {waffle ? (
              <div className="space-y-5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
                <div className="grid grid-cols-2 gap-5 sm:grid-cols-4 sm:divide-x sm:divide-[var(--border-subtle)]">
                  <div className="sm:pr-4">
                    <span className="font-tabular block text-2xl font-bold text-[var(--data-growth)] sm:text-3xl">
                      ▲ +{waffle.jobsCreatedMillions}M
                    </span>
                    <span className="mt-0.5 block text-xs font-medium text-[var(--text-secondary)]">
                      Jobs expected to open ({waffle.jobsCreatedPct}%)
                    </span>
                  </div>
                  <div className="sm:px-4">
                    <span className="font-tabular block text-2xl font-bold text-[var(--data-decline)] sm:text-3xl">
                      ▼ −{waffle.jobsDisplacedMillions}M
                    </span>
                    <span className="mt-0.5 block text-xs font-medium text-[var(--text-secondary)]">
                      Jobs expected to disappear ({waffle.jobsDisplacedPct}%)
                    </span>
                  </div>
                  <div className="sm:px-4">
                    <span className="font-tabular block text-2xl font-bold text-[var(--accent-primary)] sm:text-3xl">
                      +{waffle.netGrowthMillions}M
                    </span>
                    <span className="mt-0.5 block text-xs font-medium text-[var(--text-secondary)]">
                      Projected net gain (+{waffle.netGrowthPct}%)
                    </span>
                  </div>
                  <div className="sm:pl-4">
                    <span className="font-tabular block text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                      {waffle.structuralChurnPct}%
                    </span>
                    <span className="mt-0.5 block text-xs font-medium text-[var(--text-secondary)]">
                      Share of roles shifting ({formatAbsoluteMillions(waffle.coveredFormalEmployeesMillions)} base)
                    </span>
                  </div>
                </div>

                <div className="border-t border-[var(--border-subtle)] pt-4">
                  <HeroScaleRibbonSvg
                    formalBaseMillions={waffle.coveredFormalEmployeesMillions}
                    createdMillions={waffle.jobsCreatedMillions}
                    displacedMillions={waffle.jobsDisplacedMillions}
                    netMillions={waffle.netGrowthMillions}
                  />
                </div>

                {/* Research Scope Strip */}
                {metaData && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-secondary)]">
                        <Globe2 aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                        Employer survey basis ({metaData.survey.fieldingPeriod}):
                      </span>
                      <span className="font-tabular">{metaData.survey.respondentsCount.toLocaleString()} large employers (≥{metaData.survey.minEmployeesThreshold} staff)</span>
                      <span className="font-tabular">{metaData.survey.workersRepresentedMillions}M+ workers represented</span>
                      <span className="font-tabular">{metaData.survey.economiesCount} economies</span>
                      <span className="font-tabular">{metaData.survey.regionsCount} regions</span>
                      <span className="font-tabular">{metaData.survey.industriesCount} industries ({metaData.survey.industryClustersCount} clusters)</span>
                    </div>
                    <SourceCitation records={globalEmp.headlineProjections.slice(0, 3)} label="Inspect headline sources (pp. 6, 22, 27)" />
                  </div>
                )}
              </div>
            ) : (
              !loadError && <SkeletonBlock heightClass="h-44" label="Loading headline employment figures" />
            )}
          </div>
        </Container>
      </SectionBand>

      {/* Section 2: Global Employment Transformation (Waterfall) */}
      <SectionBand surface="recessed" id="world-of-work">
        <Container variant="explorer">
          <SplitStage
            left={
              <div className="space-y-4">
                <span className="editorial-kicker">
                  The Changing World of Work · 2027–2032
                </span>
                <h2 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                  How many jobs are changing—and why growth and losses happen together
                </h2>
                {churnConcept ? (
                  <AdaptiveProse
                    allowLocalOverride
                    levels={{
                      eli5: churnConcept.level1Eli5,
                      simplified:
                        'New jobs can emerge while older roles disappear, producing net growth overall (+89M)—yet millions of people still need help switching seats across occupations. These projections reflect employer expectations, not guaranteed outcomes.',
                      detailed: churnConcept.level3Detailed,
                    }}
                    methodologicalWarning={churnConcept.methodologicalWarning}
                  />
                ) : (
                  <SkeletonBlock heightClass="h-36" label="Loading explanation text" />
                )}
                <Link
                  to="/overview"
                  className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)] no-underline shadow-[var(--shadow-subtle)] hover:bg-[var(--state-hover)]"
                >
                  Open Global Employment Overview
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            }
            right={
              waffle && globalEmp ? (
                <ChartFrame
                  id="FIG-2.4-HOME"
                  question="How Do 217M Created and 128M Displaced Roles Add Up?"
                  takeaway={{
                    eli5: 'Imagine adding 217 seats and putting away 128 older seats: you end up with 89 more seats overall.',
                    simplified:
                      'Subtracting 128M expected displacements from 217M expected new roles leaves +89M net formal job growth—or 345M combined openings and displacements.',
                    detailed:
                      'Derived over 1.48B covered formal employees (~48% of 3.01B ILO employment with China scaling, Annex p. 110). Distinct from individual worker career transitions.',
                  }}
                  unitAndHorizon="Millions of formal jobs · Fig 2.4 · p. 27 · 2027–2032"
                  precision="explicitly_published"
                  provenanceRecords={globalEmp.headlineProjections}
                  accessibleSummary="Waterfall chart comparing 217 million created jobs, 128 million displaced jobs, and +89 million net growth across 1.48 billion formal employees."
                  controls={
                    <SegmentedControl
                      label="Waterfall view"
                      value={waterfallMode}
                      options={[
                        { value: 'net', label: 'Net Balance (+89M)' },
                        { value: 'gross', label: 'Gross Moves (345M)' },
                      ]}
                      onChange={setWaterfallMode}
                      size="sm"
                    />
                  }
                  tableRows={[
                    { id: 'cr', metric: 'Projected jobs created', millions: '+217M', pct: '15%' },
                    { id: 'dp', metric: 'Projected jobs displaced', millions: '−128M', pct: '9%' },
                    { id: 'net', metric: 'Net employment growth (derived check)', millions: '+89M', pct: '+6%' },
                    { id: 'churn', metric: 'Total gross moves (structural churn)', millions: '345M moves', pct: '23% (23.3%)' },
                  ]}
                  tableColumns={[
                    { key: 'metric', header: 'Projection Component', render: (r) => r.metric },
                    { key: 'millions', header: 'Millions', align: 'right', render: (r) => r.millions },
                    { key: 'pct', header: 'Share of 1.48B Base', align: 'right', render: (r) => r.pct },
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
              ) : (
                <SkeletonBlock heightClass="h-80" label="Loading global waterfall chart" />
              )
            }
          />
        </Container>
      </SectionBand>

      {/* Sections 3 & 4 */}
      <HomeMacroSection macroData={macroData} />
      <HomeJobsPreviewSection />

      {/* Sections 5, 6 & 7 */}
      <HomeSkillsTrainingAiSections />

      {/* Sections 8, 9, 10 & 11 */}
      <HomeWorldStoriesFooterSections />
    </>
  );
}
