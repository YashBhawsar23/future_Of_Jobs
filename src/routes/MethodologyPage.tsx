import { AlertCircle, ArrowRight, FlaskConical } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ErrorFallback, SkeletonBlock } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { loadPart1Dataset, type Part1DatasetMap } from '@/lib/data/client';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

const METHODOLOGY_NAV = [
  { id: 'how-it-works', label: 'How it works' },
  { id: 'survey-coverage', label: 'Survey coverage' },
  { id: 'employment-projections', label: 'Jobs projections' },
  { id: 'geographic-methodology', label: 'Geography' },
  { id: 'industry-methodology', label: 'Industries' },
  { id: 'skills-methodology', label: 'Skills' },
  { id: 'ai-methodology', label: 'AI & automation' },
  { id: 'mobility-methodology', label: 'Career transitions' },
  { id: 'training-methodology', label: 'Training (100 workers)' },
  { id: 'partner-research', label: 'Partner studies' },
  { id: 'statistical-guide', label: 'Reading numbers' },
  { id: 'limits', label: 'What it cannot tell you' },
];

export default function MethodologyPage() {
  const { hash } = useLocation();
  const level = usePreferencesStore((s) => s.explanationLevel);

  const [meta, setMeta] = useState<Part1DatasetMap['report-metadata'] | null>(null);
  const [methodology, setMethodology] = useState<Part1DatasetMap['methodology'] | null>(null);
  const [partners, setPartners] = useState<Part1DatasetMap['external-research'] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    document.title = 'Research Methodology — FutureWork 2032';
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      loadPart1Dataset('report-metadata'),
      loadPart1Dataset('methodology'),
      loadPart1Dataset('external-research'),
    ])
      .then(([m, me, ex]) => {
        if (cancelled) return;
        setMeta(m);
        setMethodology(me);
        setPartners(ex);
        setLoadError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load methodology datasets.');
      });
    return () => {
      cancelled = true;
    };
  }, [retryToken]);

  useEffect(() => {
    if (!hash || !methodology) return;
    const el = document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash, methodology]);

  const isLoading = (!meta || !methodology) && !loadError;

  return (
    <div className="min-w-0">
      <SectionBand surface="canvas" className="border-b border-[var(--border-subtle)] py-10 sm:py-14">
        <Container className="space-y-5">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--accent-primary)]">
              <FlaskConical aria-hidden="true" className="h-3.5 w-3.5" />
              Research Methodology &amp; Interpretation Guide
            </span>
            <h1 className="font-editorial text-4xl font-bold leading-[1.06] tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
              How this research was produced—and how to read it carefully
            </h1>
            <p className="editorial-measure text-base leading-relaxed text-[var(--text-secondary)]">
              {level === 'eli5'
                ? 'This guide explains in plain words who answered the survey, how the researchers turned answers into projections, and what the report cannot predict.'
                : 'Understand the World Economic Forum Future of Jobs Survey 2026 methodology separately from how FutureWork 2032 extracts, validates, and visualizes its published findings.'}
            </p>
          </div>
          <nav aria-label="Methodology sections" className="flex flex-wrap gap-1.5">
            {METHODOLOGY_NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="inline-flex min-h-8 items-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-secondary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </Container>
      </SectionBand>

      {loadError ? (
        <SectionBand surface="primary" className="py-10">
          <Container>
            <ErrorFallback
              title="Unable to load methodology content"
              message={loadError}
              onRetry={() => {
                setLoadError(null);
                setRetryToken((n) => n + 1);
              }}
            />
          </Container>
        </SectionBand>
      ) : isLoading || !meta || !methodology ? (
        <SectionBand surface="primary" className="py-10">
          <Container>
            <SkeletonBlock heightClass="h-64" label="Loading methodology documentation" />
          </Container>
        </SectionBand>
      ) : (
        <SectionBand surface="primary" className="py-10">
          <Container className="space-y-10">
            {/* 1. Research Process Diagram (WEF vs FutureWork 2032) */}
            <section id="how-it-works" className="scroll-mt-24 space-y-4">
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                How the original research works
              </h2>
              <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
                {methodology.surveyDesign.overview}
              </p>
              <div
                role="img"
                aria-label="Five-step flow of the original World Economic Forum research process: 1,568 employers respond, responses are organized into five survey sections, formal employment baselines are applied, projections and profiles are published, and results are interpreted with limitations."
                className="grid gap-3 md:grid-cols-5"
              >
                {[
                  { n: '1', t: 'Employer survey', d: '1,568 large organizations answered 36 questions in 15 languages (May–Sep 2026).' },
                  { n: '2', t: 'Organize answers', d: 'Grouped across 55 economies, 9 regions, 28 industries, and 17 clusters.' },
                  { n: '3', t: 'Apply baselines', d: 'Employment projections scaled to ~1.48B formal roles (separate from the 1,568 surveyed employers).' },
                  { n: '4', t: 'Publish report', d: 'WEF published 345 pages of chapters, charts, partner boxes, and profiles.' },
                  { n: '5', t: 'Read with limits', d: 'Interpret expectations carefully—not as guaranteed future outcomes.' },
                ].map((step) => (
                  <div
                    key={step.n}
                    className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-xs"
                  >
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-primary-soft)] font-tabular text-xs font-bold text-[var(--accent-primary)]">
                      {step.n}
                    </span>
                    <p className="mt-2 font-semibold text-[var(--text-primary)]">{step.t}</p>
                    <p className="mt-1 text-[var(--text-secondary)]">{step.d}</p>
                  </div>
                ))}
              </div>
              <p className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)]/50 px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
                FutureWork 2032 did <strong>not</strong> conduct the WEF survey. It extracts,
                validates, and explains the published report independently.{' '}
                <Link to="/sources#workflow" className="font-semibold text-[var(--accent-primary)] underline">
                  See how FutureWork 2032 processes data →
                </Link>
              </p>
            </section>

            {/* 2. Survey Coverage */}
            <section id="survey-coverage" className="scroll-mt-24 space-y-3 border-t border-[var(--border-subtle)] pt-8">
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                Survey coverage &amp; representativeness
              </h2>
              <ul className="editorial-measure list-disc space-y-1.5 pl-5 text-sm text-[var(--text-secondary)]">
                <li>
                  <strong>Direct survey sample:</strong> {meta.survey.respondentsCount.toLocaleString()}{' '}
                  large employers ({level === 'detailed' ? '≥500 employees globally' : 'at least 500 employees globally'})
                  representing over {meta.survey.workersRepresentedMillions} million workers.
                </li>
                <li>
                  <strong>Publication threshold:</strong> {level === 'detailed' ? '≥20' : 'at least 20'} valid
                  company responses required per economy or industry (pp. 107–108).
                </li>
                <li>
                  <strong>Formal employment focus:</strong> Excludes enterprises below the
                  500-employee global threshold and informal economy employment from direct
                  sampling (pp. 11, 107, 110).
                </li>
                <li>
                  <strong>Scaled global projection baseline:</strong> ~1.48 billion covered formal
                  workers (~48% of global employment) — distinct from the 1,568 direct respondents
                  {level === 'detailed' ? ' (VL-006)' : ''}.
                </li>
              </ul>
            </section>

            {/* 3–9 Domain Methodology Cards */}
            <div className="grid gap-5 border-t border-[var(--border-subtle)] pt-8 md:grid-cols-2">
              <section id="employment-projections" className="scroll-mt-24 space-y-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 text-sm">
                <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                  Employment projections (Figures 2.2 &amp; 2.3)
                </h2>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Net employment change equals projected job creation minus projected displacement
                  across covered formal roles (2027–2032). Percentage change (Figure 2.2, pp. 22–24)
                  and absolute millions (Figure 2.3, p. 26; 30 Top-15 roles only) measure different
                  things—neither equals total job openings or vacancies.
                </p>
                <Link to="/jobs" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline">
                  Explore Jobs Explorer <ArrowRight aria-hidden="true" className="h-3 w-3" />
                </Link>
              </section>

              <section id="geographic-methodology" className="scroll-mt-24 space-y-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 text-sm">
                <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                  Geographic methodology (Economies vs. Regions)
                </h2>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Economy profiles (55 economies, pp. 119–228) include employers operating locally
                  (at least 100 local staff). Regional profiles (9 regions, pp. 230–247) group
                  employers weighted by company <strong>headquarters</strong>—not simple averages of
                  member countries{level === 'detailed' ? ' (VL-019)' : ''}.
                </p>
                <Link to="/regions" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline">
                  Explore Regions <ArrowRight aria-hidden="true" className="h-3 w-3" />
                </Link>
              </section>

              <section id="industry-methodology" className="scroll-mt-24 space-y-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 text-sm">
                <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                  Industry &amp; cluster methodology
                </h2>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  28 industries are grouped into 17 Annex Table A1 clusters. Although Annex p. 110
                  mentions per-sector employee estimates, no sector headcounts appear in Part II
                  profiles—so none are fabricated{level === 'detailed' ? ' (VL-002)' : ''}.
                </p>
                <Link to="/industries" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline">
                  Explore Industries <ArrowRight aria-hidden="true" className="h-3 w-3" />
                </Link>
              </section>

              <section id="skills-methodology" className="scroll-mt-24 space-y-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 text-sm">
                <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                  Skills methodology (Figures 3.3, 3.6 &amp; 3.10)
                </h2>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Measures employer ratings of 34 global skills: current core prevalence (Fig 3.3,
                  p. 37), expected rise/decline (Fig 3.6, p. 43), and hard-to-hire shares (Figure
                  3.10, p. 50). Employer skill demand is distinct from personal worker ability or
                  occupation-specific checklists.
                </p>
                <Link to="/skills" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline">
                  Explore Skills Explorer <ArrowRight aria-hidden="true" className="h-3 w-3" />
                </Link>
              </section>

              <section id="ai-methodology" className="scroll-mt-24 space-y-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 text-sm">
                <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                  AI &amp; automation methodology (Figure 5.12, p. 97)
                </h2>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Distinguishes expected AI deployment depth, augmentation, full automation, and
                  observed adoption. On Figure 5.12 (p. 97), 33 roles are named while 45 dots remain
                  unidentified—kept strictly anonymous{level === 'detailed' ? ' (VL-004)' : ''}. AI
                  depth never equals individual job-loss probability.
                </p>
                <Link to="/ai" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline">
                  Explore AI &amp; Automation <ArrowRight aria-hidden="true" className="h-3 w-3" />
                </Link>
              </section>

              <section id="mobility-methodology" className="scroll-mt-24 space-y-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 text-sm">
                <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                  Occupational mobility (Figure 4.7, pp. 72, 77)
                </h2>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Maps 27 declining origin occupations across 119 WEF–O*NET matched roles using 29
                  skills (5 emerging AI/green skills lack O*NET ratings
                  {level === 'detailed' ? ', VL-008' : ''}). Zero modelled pathways never means zero
                  real-world career opportunities.
                </p>
                <Link to="/transitions" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline">
                  Explore Career Transitions <ArrowRight aria-hidden="true" className="h-3 w-3" />
                </Link>
              </section>
            </div>

            {/* 100-Worker Training */}
            <section id="training-methodology" className="scroll-mt-24 space-y-2 border-t border-[var(--border-subtle)] pt-8">
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                Workforce training &amp; 100-worker framework (Figure 3.15, p. 58)
              </h2>
              <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
                Across every 100 covered formal workers at surveyed large employers: <strong>36</strong>{' '}
                are expected not to require formal training, <strong>31</strong> upskilled inside
                their current role, <strong>19</strong> reskilled for a different role, and{' '}
                <strong>14</strong> unlikely to receive needed training. Notice the distinct
                conditional denominator: <strong>14 of 64</strong> workers needing training is
                approximately <strong>21.9%</strong>—distinct from 14 of all 100 workers.
              </p>
              <Link to="/workforce#training-100" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline">
                Open 100-worker training grid <ArrowRight aria-hidden="true" className="h-3 w-3" />
              </Link>
            </section>

            {/* Partner Research Isolation */}
            {partners && (
              <section id="partner-research" className="scroll-mt-24 space-y-3 border-t border-[var(--border-subtle)] pt-8">
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                  External partner research ({partners.partners.length} studies — isolated)
                </h2>
                <p className="editorial-measure text-sm text-[var(--text-secondary)]">
                  Partner boxes draw from separate populations and cannot be pooled into a single
                  survey average with the 1,568-employer WEF survey. Where referenced together on
                  this platform, comparisons are clearly labelled as separate descriptive benchmarks
                  {level === 'detailed' ? ' (VL-009)' : ''}.
                </p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {partners.partners.map((p) => (
                    <div
                      key={p.partnerId}
                      className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
                    >
                      <p className="font-semibold text-[var(--text-primary)]">{p.partnerName}</p>
                      <p className="mt-1 text-[var(--text-secondary)]">{p.samplePopulation}</p>
                      <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                        {p.geographyScope} · pp. {p.pages.join(', ')}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Statistical Interpretation */}
            <section id="statistical-guide" className="scroll-mt-24 space-y-3 border-t border-[var(--border-subtle)] pt-8">
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                Statistical interpretation guide
              </h2>
              <p className="editorial-measure text-sm text-[var(--text-secondary)]">
                Extraction and verification labels describe how FutureWork 2032 obtained and
                checked a number—they are <strong>not</strong> statistical confidence intervals
                supplied by the original researchers. Explore interactive examples in the{' '}
                <Link to="/glossary#stat-examples" className="font-semibold text-[var(--accent-primary)] underline">
                  Glossary
                </Link>{' '}
                or inspect every provenance category in the{' '}
                <Link to="/sources#provenance-guide" className="font-semibold text-[var(--accent-primary)] underline">
                  Sources Centre
                </Link>
                .
              </p>
            </section>

            {/* What the Report Cannot Tell You */}
            <section
              id="limits"
              className="scroll-mt-24 space-y-3 rounded-[var(--radius-md)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-recessed)]/50 p-5"
            >
              <h2 className="flex items-center gap-2 font-editorial text-xl font-semibold text-[var(--text-primary)]">
                <AlertCircle aria-hidden="true" className="h-5 w-5 text-[var(--text-muted)]" />
                What the report cannot tell you
              </h2>
              <ul className="grid gap-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:grid-cols-2">
                <li>• Guaranteed future employment outcomes</li>
                <li>• Individual job-loss or AI replacement probability</li>
                <li>• Personal career suitability or strengths</li>
                <li>• Local salaries, living costs, or take-home pay</li>
                <li>• City-level vacancies or hiring probabilities</li>
                <li>• Exact training prices, durations, or ROI guarantees</li>
              </ul>
            </section>
          </Container>
        </SectionBand>
      )}
    </div>
  );
}
