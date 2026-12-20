import { RelatedStoryCallout } from '@/components/navigation/RelatedStoryCallout';
import { GitBranch } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SourceCitation } from '@/components/data/SourceReference';
import { ErrorFallback, SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { SectionJumpNav } from '@/components/navigation/SectionJumpNav';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import {
  TransitionsMeasurementAndScatterSection,
  TransitionsSkillProfilesSection,
} from '@/features/transitions/TransitionsEvidenceSections';
import {
  TransitionsFutureShiftsSection,
  TransitionsPathwayExplorerSection,
} from '@/features/transitions/TransitionsPathwayExplorer';
import {
  TransitionsGapDriversSection,
  TransitionsLinkedInBoxSection,
  TransitionsWalkthroughsAndSupportSection,
} from '@/features/transitions/TransitionsSkillsAndWalkthroughs';
import { loadPart1Dataset, type Part1DatasetMap } from '@/lib/data/client';
import {
  buildTransitionsHeadlineProvenance,
  resolveAllDecliningPathways,
} from '@/lib/data/stage8bTransitionsAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

const JUMP_ITEMS = [
  { id: 'skill-profiles', label: 'Skill Profiles' },
  { id: 'how-measured', label: 'How Moves Are Measured' },
  { id: 'role-explorer', label: '27-Role Explorer' },
  { id: 'future-shifts', label: '2027 → 2032 Shifts' },
  { id: 'gap-drivers', label: 'Skill Gap Drivers' },
  { id: 'linkedin-mobility', label: 'Industry Hiring (Box 4.1)' },
  { id: 'walkthroughs', label: 'Everyday Examples' },
];

export function TransitionsPage() {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const [searchParams, setSearchParams] = useSearchParams();
  const [transitions, setTransitions] = useState<Part1DatasetMap['job-transitions'] | null>(null);
  const [jobs, setJobs] = useState<Part1DatasetMap['occupations'] | null>(null);
  const [skills, setSkills] = useState<Part1DatasetMap['skills'] | null>(null);
  const [extData, setExtData] = useState<Part1DatasetMap['external-research'] | null>(null);
  const [trainingData, setTrainingData] = useState<Part1DatasetMap['training-and-roi'] | null>(null);
  const [strategiesData, setStrategiesData] = useState<
    Part1DatasetMap['workforce-strategies'] | null
  >(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeJumpId, setActiveJumpId] = useState<string>('skill-profiles');

  useEffect(() => {
    let active = true;
    Promise.all([
      loadPart1Dataset('job-transitions'),
      loadPart1Dataset('occupations'),
      loadPart1Dataset('skills'),
      loadPart1Dataset('external-research'),
      loadPart1Dataset('training-and-roi'),
      loadPart1Dataset('workforce-strategies'),
    ])
      .then(([tr, jb, sk, ext, training, strategies]) => {
        if (!active) return;
        setTransitions(tr);
        setJobs(jb);
        setSkills(sk);
        setExtData(ext);
        setTrainingData(training);
        setStrategiesData(strategies);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Unable to load Career Transitions research datasets.',
        );
      });
    return () => {
      active = false;
    };
  }, []);

  const resolvedPathways = useMemo(() => {
    if (!transitions || !jobs) return [];
    return resolveAllDecliningPathways(transitions, jobs);
  }, [transitions, jobs]);

  const allOccupationIds = useMemo(
    () => new Set((jobs?.occupations ?? []).map((o) => o.id)),
    [jobs],
  );

  // Neutral initial state: no role preselected unless explicitly passed via ?role=
  const rawRoleParam = searchParams.get('role');
  const selectedRoleId =
    rawRoleParam && resolvedPathways.some((p) => p.canonicalId === rawRoleParam)
      ? rawRoleParam
      : null;

  const handleSelectRole = (canonicalId: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (canonicalId) {
      next.set('role', canonicalId);
    } else {
      next.delete('role');
    }
    setSearchParams(next, { replace: true });
    if (canonicalId) {
      setTimeout(() => {
        const el = document.getElementById('role-explorer');
        if (el && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 40);
    }
  };

  useEffect(() => {
    if (!transitions || typeof IntersectionObserver === 'undefined') return;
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
      { rootMargin: '-120px 0px -55% 0px', threshold: 0.1 },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [transitions]);

  const headlineRecord = useMemo(() => buildTransitionsHeadlineProvenance(), []);

  if (loadError) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="story">
          <ErrorFallback message={loadError} />
        </Container>
      </SectionBand>
    );
  }

  if (!transitions || !jobs || !skills || !extData || !trainingData || !strategiesData) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="explorer">
          <div className="space-y-4">
            <SkeletonBlock heightClass="h-44" label="Loading Career Transitions Explorer" />
            <SkeletonBlock heightClass="h-72" label="Loading transition pathway datasets" />
          </div>
        </Container>
      </SectionBand>
    );
  }

  const clearCount = resolvedPathways.filter((p) => p.row.tier === 'Clear pathways').length;
  const stretchCount = resolvedPathways.filter((p) => p.row.tier === 'Stretch pathways').length;
  const limitedCount = resolvedPathways.filter((p) => p.row.tier === 'Limited pathways').length;

  return (
    <>
      {/* Hero & Headline Scope Strip */}
      <SectionBand
        surface="primary"
        bordered={false}
        className="bg-[linear-gradient(180deg,var(--bg-hero-wash)_0%,var(--bg-surface)_100%)] py-6 sm:py-10"
      >
        <Container variant="explorer">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="editorial-kicker">
                <GitBranch aria-hidden="true" className="h-3.5 w-3.5" />
                Career Transitions Explorer · Chapter 4 (pp. 64–78)
              </span>
              <BookmarkButton
                id="route-transitions"
                category="report"
                title="Career Transitions Explorer"
                route="/transitions"
              />
            </div>

            <div className="max-w-4xl space-y-3">
              <h1 className="font-editorial text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
                How do workers move between changing jobs — and which skills open doors?
              </h1>
              <p className="editorial-measure text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                {level === 'eli5'
                  ? 'When some jobs shrink, people often bring useful skills into other lines of work. Explore what the report counts across nearby jobs—without guessing anyone’s exact future.'
                  : level === 'detailed'
                    ? 'Synthesizes Chapter 4 WEF Survey 2026 × O*NET Related Occupations modeling (119 occupations, 29 skills, 27 declining roles mapped across pp. 64–78), plus isolated LinkedIn Box 4.1 cross-industry hires and supporting Figs 3.15 / 5.3.'
                    : 'Explore how job changes work across retail, warehousing, trades, craft work, offices, and technology—grounded in verified Chapter 4 skill similarity counts and transferable strengths.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">Modeled scope</span>
                <p className="font-tabular mt-1 text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                  {transitions.methodologyRules.coveredOnetRolesCount} roles ·{' '}
                  {transitions.methodologyRules.coveredOnetSkillsCount} skills
                </p>
                <span className="text-[11px] text-[var(--text-secondary)]">5 AI &amp; green skills excluded</span>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">27 declining roles (Fig 4.7)</span>
                <p className="font-tabular mt-1 text-xl font-bold text-[var(--accent-primary)] sm:text-2xl">
                  {clearCount} / {stretchCount} / {limitedCount}
                </p>
                <span className="text-[11px] text-[var(--text-secondary)]">Clear · Stretch · Limited</span>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">Fast-growth cutoff</span>
                <p className="font-tabular mt-1 text-xl font-bold text-[var(--data-growth)] sm:text-2xl">
                  ≥{transitions.methodologyRules.fastGrowingMedianThresholdPct}%
                </p>
                <span className="text-[11px] text-[var(--text-secondary)]">Median net growth (p. 71)</span>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">Employer expectation</span>
                <p className="font-tabular mt-1 text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                  19 / 100
                </p>
                <span className="text-[11px] text-[var(--text-secondary)]">
                  Expected reskilling &amp; redeployment (Fig 3.15 · not guaranteed)
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <SourceCitation records={[headlineRecord]} label="Inspect Chapter 4 sources (pp. 64–78)" />
            </div>

            <StatusBanner
              tone="info"
              title={
                level === 'detailed'
                  ? 'O*NET Modeling Scope & Exclusions (VL-004, VL-008, VL-009)'
                  : 'How to read these job-change counts fairly'
              }
            >
              {level === 'detailed'
                ? 'Chapter 4 restricts modeling to 119 roles and 29 skills present in both WEF Survey 2026 and O*NET Related Occupations—a lower bound on real-world mobility. Five emerging AI/energy skills lack O*NET ratings (VL-008); unlabeled scatter dots remain anonymous (VL-004); LinkedIn Box 4.1 stays strictly isolated (VL-009).'
                : 'These numbers come from surveyed large employers paired with an international occupation skill list. They show big-picture patterns—not a guaranteed next job, salary promise, or personal career score. Unlisted informal work and 5 newer AI/green skills are outside this count.'}
            </StatusBanner>
          </div>
        </Container>
      </SectionBand>

      <SectionJumpNav items={JUMP_ITEMS} activeId={activeJumpId} />

      <SectionBand surface="canvas" id="skill-profiles">
        <Container variant="explorer">
          <TransitionsSkillProfilesSection
            transitions={transitions}
            skills={skills}
            onSelectRole={handleSelectRole}
          />
        </Container>
      </SectionBand>

      <SectionBand surface="primary" id="how-measured">
        <Container variant="explorer">
          <TransitionsMeasurementAndScatterSection
            transitions={transitions}
            jobs={jobs}
            resolvedPathways={resolvedPathways}
            onSelectRole={handleSelectRole}
          />
        </Container>
      </SectionBand>

      <SectionBand surface="canvas" id="role-explorer">
        <Container variant="explorer">
          <TransitionsPathwayExplorerSection
            pathways={resolvedPathways}
            allOccupationIds={allOccupationIds}
            selectedRoleId={selectedRoleId}
            onSelectRole={handleSelectRole}
          />
        </Container>
      </SectionBand>

      <SectionBand surface="primary" id="future-shifts">
        <Container variant="explorer">
          <TransitionsFutureShiftsSection
            transitions={transitions}
            pathways={resolvedPathways}
            onSelectRole={handleSelectRole}
          />
        </Container>
      </SectionBand>

      <SectionBand surface="canvas" id="gap-drivers">
        <Container variant="explorer">
          <TransitionsGapDriversSection transitions={transitions} skills={skills} />
        </Container>
      </SectionBand>

      <SectionBand surface="primary" id="linkedin-mobility">
        <Container variant="explorer">
          <TransitionsLinkedInBoxSection extData={extData} />
        </Container>
      </SectionBand>

      <SectionBand surface="canvas" id="walkthroughs" bordered={false}>
        <Container variant="explorer">
          <TransitionsWalkthroughsAndSupportSection
            trainingData={trainingData}
            strategiesData={strategiesData}
          />
        </Container>
      </SectionBand>
      <RelatedStoryCallout
        storyId="ST-09"
        slug="moving-from-declining-to-growing-jobs"
        title="Changing Careers Without Starting From Zero"
        reason="A guided explanation of 27 declining-role pathways and why zero modeled ≠ zero real-world options."
      />
    </>
  );
}
