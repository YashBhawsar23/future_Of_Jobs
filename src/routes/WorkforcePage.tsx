import { RelatedStoryCallout } from '@/components/navigation/RelatedStoryCallout';
import { GraduationCap } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { SourceCitation } from '@/components/data/SourceReference';
import { ErrorFallback, SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { SectionJumpNav } from '@/components/navigation/SectionJumpNav';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import {
  WorkforceDeliveryAndRoiSection,
  WorkforceProfileComparisonSection,
} from '@/features/workforce/WorkforceDeliveryAndComparisons';
import {
  WorkforcePolicyAndInclusionSection,
  WorkforceScenariosAndMythsSection,
} from '@/features/workforce/WorkforcePolicyScenariosAndMyths';
import {
  WorkforceBarriersAndTalentSection,
  WorkforceStrategiesSection,
} from '@/features/workforce/WorkforceStrategiesAndBarriers';
import {
  WorkforceConceptsSection,
  WorkforceTraining100Section,
} from '@/features/workforce/WorkforceTrainingSections';
import { loadPart1Dataset, type Part1DatasetMap } from '@/lib/data/client';
import { loadGeoExplorerIndex, type GeoExplorerIndex } from '@/lib/data/stage7aGeoAdapter';
import { loadSectorExplorerIndex, type SectorExplorerIndex } from '@/lib/data/stage7bSectorAdapter';
import {
  buildTraining100WorkerModel,
  buildWorkforceHeadlineProvenance,
} from '@/lib/data/stage8cWorkforceAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

const JUMP_ITEMS = [
  { id: 'training-100', label: '100-Worker Training' },
  { id: 'concepts', label: 'Key Terms' },
  { id: 'strategies', label: 'Employer Strategies' },
  { id: 'barriers', label: 'Barriers & Talent' },
  { id: 'delivery-roi', label: 'Delivery & Assessment' },
  { id: 'compare-profiles', label: 'Industries & Economies' },
  { id: 'policy-inclusion', label: 'Policy & Inclusion' },
  { id: 'scenarios-myths', label: 'Scenarios & Myths' },
];

export function WorkforcePage() {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const [training, setTraining] = useState<Part1DatasetMap['training-and-roi'] | null>(null);
  const [strategies, setStrategies] = useState<Part1DatasetMap['workforce-strategies'] | null>(null);
  const [extData, setExtData] = useState<Part1DatasetMap['external-research'] | null>(null);
  const [geoIndex, setGeoIndex] = useState<GeoExplorerIndex | null>(null);
  const [sectorIndex, setSectorIndex] = useState<SectorExplorerIndex | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeJumpId, setActiveJumpId] = useState<string>('training-100');

  useEffect(() => {
    let active = true;
    Promise.all([
      loadPart1Dataset('training-and-roi'),
      loadPart1Dataset('workforce-strategies'),
      loadPart1Dataset('external-research'),
      loadGeoExplorerIndex(),
      loadSectorExplorerIndex(),
    ])
      .then(([tr, st, ext, geo, sec]) => {
        if (!active) return;
        setTraining(tr);
        setStrategies(st);
        setExtData(ext);
        setGeoIndex(geo);
        setSectorIndex(sec);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(
          err instanceof Error ? err.message : 'Unable to load Workforce Training & Strategies datasets.',
        );
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!training || typeof IntersectionObserver === 'undefined') return;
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
  }, [training]);

  const model = useMemo(
    () => (training ? buildTraining100WorkerModel(training) : null),
    [training],
  );
  const headlineRecord = useMemo(() => buildWorkforceHeadlineProvenance(), []);

  if (loadError) {
    return (
      <SectionBand surface="canvas">
        <Container variant="explorer">
          <ErrorFallback
            title="Unable to load Workforce Training & Strategies data"
            message={loadError}
          />
        </Container>
      </SectionBand>
    );
  }

  if (!training || !strategies || !extData || !geoIndex || !sectorIndex || !model) {
    return (
      <SectionBand surface="canvas">
        <Container variant="explorer" className="space-y-6 py-8">
          <SkeletonBlock heightClass="h-12" label="Loading Workforce Training Explorer" />
          <SkeletonBlock heightClass="h-32" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <SkeletonBlock heightClass="h-24" />
            <SkeletonBlock heightClass="h-24" />
            <SkeletonBlock heightClass="h-24" />
            <SkeletonBlock heightClass="h-24" />
          </div>
          <SkeletonBlock heightClass="h-80" />
        </Container>
      </SectionBand>
    );
  }

  return (
    <>
      <SectionBand
        surface="primary"
        bordered={false}
        className="bg-[linear-gradient(180deg,var(--bg-hero-wash)_0%,var(--bg-surface)_100%)] pb-10"
      >
        <Container variant="explorer">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="editorial-kicker">
                <GraduationCap aria-hidden="true" className="h-3.5 w-3.5" />
                Workforce Training &amp; Strategies · Chapters 3 &amp; 5
              </span>
              <BookmarkButton
                id="route-workforce"
                category="report"
                title="Workforce Training & Strategies Explorer"
                route="/workforce"
              />
            </div>

            <div className="max-w-4xl space-y-3">
              <h1 className="font-editorial text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
                How can workers and organizations prepare for the future of work?
              </h1>
              <p className="editorial-measure text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                {level === 'eli5'
                  ? 'Most changing jobs do not mean starting over. See how many workers are expected to get training, how employers plan to adapt, and why access to learning matters for everyone.'
                  : level === 'detailed'
                    ? 'Synthesizes Chapter 3 training, skill disruption, and ROI findings (Figs 3.1, 3.14–3.18), Chapter 5 workforce size, barriers, strategies, talent practices, pools, assessments, and policy priorities (Figs 5.1–5.9), plus isolated partner boxes (Indeed B3.5, Workhuman B5.1, ADP B5.2).'
                    : 'Explore how training needs, employer strategies, hiring barriers, and public policies shape workforce preparation across diverse jobs and industries—not just technology.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">Need training (derived)</span>
                <p className="font-tabular mt-1 text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                  {model.needTrainingCount} / 100
                </p>
                <span className="text-[11px] text-[var(--text-secondary)]">Covered workers (31+19+14)</span>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">Expected trained (derived)</span>
                <p className="font-tabular mt-1 text-xl font-bold text-[var(--data-growth)] sm:text-2xl">
                  {model.expectedTrainedCount} / 100
                </p>
                <span className="text-[11px] text-[var(--text-secondary)]">Upskilled (31) + reskilled (19)</span>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">Expected access gap</span>
                <p className="font-tabular mt-1 text-xl font-bold text-[var(--data-decline)] sm:text-2xl">
                  {model.unmetCount} / 100
                </p>
                <span className="text-[11px] text-[var(--text-secondary)]">
                  ~{model.conditionalUnmetSharePct}% of 64 needing training
                </span>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">Top employer plan</span>
                <p className="font-tabular mt-1 text-xl font-bold text-[var(--accent-primary)] sm:text-2xl">
                  59%
                </p>
                <span className="text-[11px] text-[var(--text-secondary)]">Restructure jobs (Fig 5.3 · not guaranteed)</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <SourceCitation records={[headlineRecord]} label="Inspect Chapters 3 & 5 sources" />
            </div>

            <StatusBanner
              tone="info"
              title={
                level === 'detailed'
                  ? 'Employer Survey Expectations, Denominators & Partner Isolation (VL-006, VL-009, VL-013, VL-021)'
                  : 'How to read these workforce figures accurately'
              }
            >
              {level === 'detailed'
                ? 'WEF Survey 2026 covers large formal employers (≥500 staff globally). Figures 3.15–3.16 count covered workers per 100; Figures 5.3–5.9 report multi-select shares of surveyed employers (exceeding 100%). External partner boxes (Indeed B3.5, Workhuman B5.1, ADP B5.2) stay strictly isolated.'
                : 'These numbers report surveyed large employers’ expectations and plans—not guaranteed training, job offers, or future outcomes. Small businesses and informal workers fall outside the employer survey.'}
            </StatusBanner>
          </div>
        </Container>
      </SectionBand>

      <SectionJumpNav items={JUMP_ITEMS} activeId={activeJumpId} />

      <SectionBand surface="canvas" id="training-100">
        <Container variant="explorer">
          <WorkforceTraining100Section training={training} />
        </Container>
      </SectionBand>

      <SectionBand surface="primary" id="concepts">
        <Container variant="explorer">
          <WorkforceConceptsSection />
        </Container>
      </SectionBand>

      <SectionBand surface="canvas" id="strategies">
        <Container variant="explorer">
          <WorkforceStrategiesSection strategies={strategies} />
        </Container>
      </SectionBand>

      <SectionBand surface="primary" id="barriers">
        <Container variant="explorer">
          <WorkforceBarriersAndTalentSection strategies={strategies} extData={extData} />
        </Container>
      </SectionBand>

      <SectionBand surface="canvas" id="delivery-roi">
        <Container variant="explorer">
          <WorkforceDeliveryAndRoiSection
            training={training}
            strategies={strategies}
            extData={extData}
          />
        </Container>
      </SectionBand>

      <SectionBand surface="primary" id="compare-profiles">
        <Container variant="explorer">
          <WorkforceProfileComparisonSection geoIndex={geoIndex} sectorIndex={sectorIndex} />
        </Container>
      </SectionBand>

      <SectionBand surface="canvas" id="policy-inclusion">
        <Container variant="explorer">
          <WorkforcePolicyAndInclusionSection strategies={strategies} />
        </Container>
      </SectionBand>

      <SectionBand surface="primary" id="scenarios-myths">
        <Container variant="explorer">
          <WorkforceScenariosAndMythsSection />
        </Container>
      </SectionBand>
      <RelatedStoryCallout
        storyId="ST-05"
        slug="workforce-of-100-people"
        title="What Happens to a Workforce of 100 People?"
        reason="Step visually through 36 unchanged, 31 upskilled, 19 reskilled, and 14 unlikely trained."
      />
    </>
  );
}
