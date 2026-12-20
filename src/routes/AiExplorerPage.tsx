import { RelatedStoryCallout } from '@/components/navigation/RelatedStoryCallout';
import { ArrowRight, Bot, Compass, FileText } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { AdaptiveProse } from '@/components/education/ExplanationSystem';
import { ErrorFallback, SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { SectionJumpNav } from '@/components/navigation/SectionJumpNav';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { AiJobsAndWorkplaceCharts } from '@/features/ai/AiJobsAndWorkplaceCharts';
import {
  AiAutomationAndAugmentationSection,
  AiInteractiveScenarioSection,
  AiMisconceptionsSection,
} from '@/features/ai/AiScenarioAndConcepts';
import { AiSectorGeoStrategiesSection } from '@/features/ai/AiSectorGeoStrategiesSection';
import { loadPart1Dataset, type Part1DatasetMap } from '@/lib/data/client';
import { loadGeoExplorerIndex, type GeoExplorerIndex } from '@/lib/data/stage7aGeoAdapter';
import { loadSectorExplorerIndex, type SectorExplorerIndex } from '@/lib/data/stage7bSectorAdapter';
import { buildAiHeadlineCards } from '@/lib/data/stage8aAiAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

const JUMP_ITEMS = [
  { id: 'ai-automation-vs-augmentation', label: 'Automation vs. Augmentation' },
  { id: 'ai-employment-impact', label: 'AI & Job Numbers' },
  { id: 'ai-work-allocation', label: 'Human–AI Split' },
  { id: 'ai-occupations', label: '158 Occupations' },
  { id: 'ai-industries', label: '28 Industries' },
  { id: 'ai-geographies', label: '55 Economies & Regions' },
  { id: 'ai-employer-responses', label: 'Strategies & Risks' },
  { id: 'ai-skills-prep', label: 'AI & Human Skills' },
  { id: 'ai-task-scenario', label: 'Task Scenario Tool' },
  { id: 'ai-misconceptions', label: 'Myths vs. Data' },
];

export function AiExplorerPage() {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const [aiData, setAiData] = useState<Part1DatasetMap['ai-transformation'] | null>(null);
  const [macroData, setMacroData] = useState<Part1DatasetMap['macrotrends'] | null>(null);
  const [jobsData, setJobsData] = useState<Part1DatasetMap['occupations'] | null>(null);
  const [skillsData, setSkillsData] = useState<Part1DatasetMap['skills'] | null>(null);
  const [extData, setExtData] = useState<Part1DatasetMap['external-research'] | null>(null);
  const [conceptsData, setConceptsData] = useState<Part1DatasetMap['educational-concepts'] | null>(
    null,
  );
  const [sectorIndex, setSectorIndex] = useState<SectorExplorerIndex | null>(null);
  const [geoIndex, setGeoIndex] = useState<GeoExplorerIndex | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeJumpId, setActiveJumpId] = useState<string>('ai-automation-vs-augmentation');

  useEffect(() => {
    let active = true;
    Promise.all([
      loadPart1Dataset('ai-transformation'),
      loadPart1Dataset('macrotrends'),
      loadPart1Dataset('occupations'),
      loadPart1Dataset('skills'),
      loadPart1Dataset('external-research'),
      loadPart1Dataset('educational-concepts'),
      loadSectorExplorerIndex(),
      loadGeoExplorerIndex(),
    ])
      .then(([ai, macro, jobs, sk, ext, conc, sec, geo]) => {
        if (!active) return;
        setAiData(ai);
        setMacroData(macro);
        setJobsData(jobs);
        setSkillsData(sk);
        setExtData(ext);
        setConceptsData(conc);
        setSectorIndex(sec);
        setGeoIndex(geo);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(
          err instanceof Error ? err.message : 'Unable to load AI & Automation datasets.',
        );
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!aiData || typeof IntersectionObserver === 'undefined') return;
    const elements = JUMP_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
        if (visible[0]?.target.id) {
          setActiveJumpId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.01 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [aiData]);

  const headlineCards = useMemo(() => {
    if (!aiData || !macroData || !skillsData || !extData) return [];
    return buildAiHeadlineCards(aiData, macroData, skillsData, extData);
  }, [aiData, macroData, skillsData, extData]);

  const heroProvenance = useMemo(
    () => headlineCards.flatMap((c) => c.records).slice(0, 6),
    [headlineCards],
  );

  return (
    <>
      {/* Hero Section + Headline AI Indicators */}
      <SectionBand
        surface="primary"
        bordered={false}
        className="bg-[linear-gradient(180deg,var(--bg-hero-wash)_0%,var(--bg-surface)_100%)] py-6 sm:py-10"
      >
        <Container variant="explorer">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="editorial-kicker">
                <Bot aria-hidden="true" className="h-3.5 w-3.5" />
                AI &amp; Automation Explorer · Chapters 1–3, 5.3 &amp; Profiles
              </span>
              <div className="hidden sm:block">
                <BookmarkButton
                  id="module-ai"
                  route="/ai"
                  title="AI & Automation Explorer"
                  category="chart"
                />
              </div>
            </div>

            <div className="max-w-4xl space-y-3">
              <h1 className="font-editorial text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
                Will AI replace your job — or change how you work?
              </h1>
              <p className="editorial-measure text-base text-[var(--text-secondary)] sm:text-lg">
                Explore how surveyed global employers expect artificial intelligence and automation
                to reshape jobs, skills, and everyday tasks through 2032.
              </p>

              <div className="sm:hidden">
                <BookmarkButton
                  id="module-ai"
                  route="/ai"
                  title="AI & Automation Explorer"
                  category="chart"
                />
              </div>

              <AdaptiveProse
                allowLocalOverride
                levels={{
                  eli5: 'Employers expect AI to become part of many jobs by 2032. In some jobs, AI may help people complete tasks. In others, it may automate entire workflows. This does not mean everyone will lose their job.',
                  simplified:
                    '60% of surveyed large employers expect generative and agentic AI to reshape how businesses operate by 2032, and employers expect AI deployment across roughly 79% of covered roles—mostly to assist workers rather than run without oversight. These survey responses highlight where skills and daily tasks may evolve, not guaranteed layoffs.',
                  detailed:
                    'Synthesizes expectations from 1,568 surveyed large employers (500 or more employees across 55 economies and 28 industries, fielded May–September 2026) over a 2027–2032 horizon. Carefully separates employer citations (% of firms), weighted role shares (% of covered formal roles), formal workforce extrapolations (~1.48B roles using China weighting), directly printed vs. vector-calibrated figures, and isolated partner surveys (ADP employees, Handshake graduates, NVIDIA startups).',
                }}
                methodologicalWarning={
                  level === 'detailed'
                    ? 'Reported figures reflect formal large-employer strategic expectations rather than guaranteed employment outcomes or SME/informal labor patterns; indicators measured in employer shares, role shares, and millions of formal jobs are not interchangeable.'
                    : 'These numbers describe what surveyed large employers expect by 2032—not guaranteed hiring outcomes or automatic job losses.'
                }
              />

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#ai-task-scenario"
                  className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] no-underline hover:bg-[var(--accent-primary-hover)] sm:text-sm"
                >
                  Try Task Scenario Tool
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </a>
                <Link
                  to="/jobs"
                  className="inline-flex min-h-10 items-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] sm:text-sm"
                >
                  Browse 158 Jobs Explorer
                </Link>
                {heroProvenance.length > 0 && (
                  <SourceCitation
                    records={heroProvenance}
                    label="Inspect headline sources & denominators (pp. 13, 37, 43, 91–96)"
                  />
                )}
              </div>
            </div>

            {loadError && (
              <ErrorFallback
                title="Unable to load AI Explorer datasets"
                message={loadError}
                onRetry={() => window.location.reload()}
              />
            )}

            {/* Key AI Transformation Indicators (Section 2) */}
            {headlineCards.length > 0 && (
              <div id="ai-indicators" className="space-y-3 pt-2">
                <p className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                  Four Headline Indicators — Notice Distinct Populations &amp; Denominators
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {headlineCards.map((card) => (
                    <article
                      key={card.id}
                      className="flex flex-col justify-between gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-subtle)]"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-[11px] font-medium text-[var(--text-muted)]">
                            {card.figureLabel}
                          </span>
                          <PrecisionBadge
                            precision={card.precision}
                            uncertainty={card.uncertainty}
                            compact
                          />
                        </div>
                        <p className="font-tabular text-2xl font-bold text-[var(--accent-primary)] sm:text-3xl">
                          {card.valueDisplay}
                        </p>
                        <h2 className="font-editorial text-base font-semibold leading-snug text-[var(--text-primary)]">
                          {card.title[level]}
                        </h2>
                        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                          {card.subtitle[level]}
                        </p>
                      </div>
                      <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-2">
                        <p className="text-[11px] font-medium text-[var(--text-muted)]">
                          Unit: {card.unitScope}
                        </p>
                        {card.records.length > 0 && (
                          <SourceCitation
                            records={card.records}
                            label={
                              card.calculationTrace
                                ? 'Source & calculation trace'
                                : 'Inspect source details'
                            }
                            metricSummary={{
                              title: card.title.detailed,
                              displayedValue: card.valueDisplay,
                              precision: card.precision,
                              uncertainty: card.uncertainty,
                              calculationTrace: card.calculationTrace,
                            }}
                          />
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Container>
      </SectionBand>

      <SectionJumpNav items={JUMP_ITEMS} activeId={activeJumpId} sticky />

      {!loadError && (!aiData || !macroData || !jobsData || !skillsData || !extData) && (
        <SectionBand surface="canvas">
          <Container variant="explorer">
            <SkeletonBlock heightClass="h-96" label="Loading validated AI & Automation datasets" />
          </Container>
        </SectionBand>
      )}

      {aiData && macroData && jobsData && skillsData && extData && (
        <>
          <SectionBand surface="recessed" bordered={false}>
            <Container variant="explorer">
              <AiAutomationAndAugmentationSection aiData={aiData} />
            </Container>
          </SectionBand>

          <SectionBand surface="canvas" bordered={false}>
            <Container variant="explorer">
              <AiJobsAndWorkplaceCharts
                aiData={aiData}
                macroData={macroData}
                jobsData={jobsData}
              />
            </Container>
          </SectionBand>

          <SectionBand surface="recessed" bordered={false}>
            <Container variant="explorer">
              <AiSectorGeoStrategiesSection
                aiData={aiData}
                extData={extData}
                skillsData={skillsData}
                sectorIndex={sectorIndex}
                geoIndex={geoIndex}
              />
            </Container>
          </SectionBand>

          <SectionBand surface="canvas" bordered={false}>
            <Container variant="explorer">
              <AiInteractiveScenarioSection />
            </Container>
          </SectionBand>

          <SectionBand surface="recessed" bordered={false}>
            <Container variant="explorer">
              <AiMisconceptionsSection conceptsData={conceptsData} />
            </Container>
          </SectionBand>

          {/* Methodology, Source Limits & Related Explorers */}
          <SectionBand surface="canvas" id="ai-methodology">
            <Container variant="explorer">
              <div className="space-y-6">
                <div className="space-y-2">
                  <span className="editorial-kicker">
                    <FileText aria-hidden="true" className="h-3.5 w-3.5" />
                    Methodology, Limitations &amp; Next Explorers
                  </span>
                  <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                    How this AI evidence was collected — and what it cannot tell us
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <StatusBanner tone="info" title="Employer Sample Scope & Rounding">
                    Survey findings reflect expectations from 1,568 large formal employers (500 or more
                    employees across 55 economies and 28 industries) fielded May–September 2026 rather than SMEs,
                    informal roles, or guaranteed hiring outcomes. Printed stacked shares (Figures 5.11 and 5.14) sum
                    to 99%–100% under integer rounding, and Figure 2.6 gross job flows carry ±0.2M PDF chart-geometry tolerance.
                  </StatusBanner>
                  <StatusBanner tone="caution" title="Unlabeled Plot Points, Translation & External Partner Surveys">
                    On Figure 5.12 (p. 97), 33 occupations are individually named while 45 remain unlabeled points
                    and are never assigned names. Table 5.1 tasks summarize 47% machine-translated free-text answers coded
                    across three model passes (92%/94% agreement). External research boxes (ADP employees, Handshake US
                    graduates, NVIDIA AI-native startups) stay strictly separated from employer survey averages.
                  </StatusBanner>
                </div>

                <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                    <Compass aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                    Continue Exploring Across FutureWork 2032
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <Link
                      to="/trends/increasing-adoption-of-and-advances-in-generativ"
                      className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs no-underline hover:border-[var(--accent-primary)]"
                    >
                      <strong className="block text-[var(--text-primary)]">Gen &amp; Agentic AI Trend →</strong>
                      <span className="mt-0.5 block text-[var(--text-secondary)]">25 Macrotrends &amp; regional impact</span>
                    </Link>
                    <Link
                      to="/skills/ai-literacy"
                      className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs no-underline hover:border-[var(--accent-primary)]"
                    >
                      <strong className="block text-[var(--text-primary)]">AI Literacy Skill Dossier →</strong>
                      <span className="mt-0.5 block text-[var(--text-secondary)]">Heatmaps across 28 industries</span>
                    </Link>
                    <Link
                      to="/industries"
                      className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs no-underline hover:border-[var(--accent-primary)]"
                    >
                      <strong className="block text-[var(--text-primary)]">28 Industry Profiles →</strong>
                      <span className="mt-0.5 block text-[var(--text-secondary)]">Compare Telecoms, Finance, Healthcare, Manufacturing &amp; more</span>
                    </Link>
                    <Link
                      to="/transitions"
                      className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs no-underline hover:border-[var(--accent-primary)]"
                    >
                      <strong className="block text-[var(--text-primary)]">Career Transitions Explorer →</strong>
                      <span className="mt-0.5 block text-[var(--text-secondary)]">27-role pathways &amp; transferable skills</span>
                    </Link>
                    <Link
                      to="/workforce"
                      className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs no-underline hover:border-[var(--accent-primary)] sm:col-span-2 lg:col-span-4"
                    >
                      <strong className="block text-[var(--text-primary)]">Workforce Training &amp; Strategies Explorer →</strong>
                      <span className="mt-0.5 block text-[var(--text-secondary)]">100-worker training grid, employer strategies, barriers, policies &amp; 10 everyday scenarios</span>
                    </Link>
                  </div>
                </div>
              </div>
            </Container>
          </SectionBand>
        </>
      )}
      <RelatedStoryCallout
        storyId="ST-02"
        slug="will-ai-take-everyones-job"
        title="Will AI Take Everyone's Job?"
        reason="Step through GenAI job balance, augmentation models, and separate worker vs employer surveys."
      />
    </>
  );
}
