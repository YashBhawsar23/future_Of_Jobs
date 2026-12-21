import { ArrowLeft, ArrowRight, Globe2, Layers, Lightbulb } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { AdaptiveProse } from '@/components/education/ExplanationSystem';
import { EmptyState, ErrorFallback, SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { EntityGeoAppearancesBox } from '@/components/profiles/EntityGeoAppearancesBox';
import {
  loadPart1Dataset,
  loadPart2SharedDataset,
  type Part1DatasetMap,
  type Part2SharedMap,
} from '@/lib/data/client';
import { getVerifiedEntityProfileCounts } from '@/lib/data/entityCountsLookup';
import {
  getTrendEducationalContext,
  getTrendEntitySummary,
  getTrendPlainExplanation,
} from '@/lib/data/stage6TrendsAdapter';
import { formatMetricValue } from '@/lib/formatting/metrics';

export function TrendDetailPage() {
  const { trendId = '' } = useParams();
  const [macroData, setMacroData] = useState<Part1DatasetMap['macrotrends'] | null>(null);
  const [entityLinks, setEntityLinks] = useState<Part2SharedMap['entity-relationships'] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      loadPart1Dataset('macrotrends'),
      loadPart2SharedDataset('entity-relationships'),
    ])
      .then(([m, er]) => {
        if (!active) return;
        setMacroData(m);
        setEntityLinks(er);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load macrotrend details');
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="story">
          <ErrorFallback message={error} />
        </Container>
      </SectionBand>
    );
  }

  if (!macroData) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="story">
          <SkeletonBlock heightClass="h-80" label="Loading macrotrend profile" />
        </Container>
      </SectionBand>
    );
  }

  const trend = macroData.trends.find((t) => t.id === trendId);
  if (!trend) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="story">
          <EmptyState
            title="Macrotrend not found"
            description={`No validated macrotrend matched identifier "${trendId}". Browse all 25 macrotrends in Forces of Change.`}
            actionLabel="Back to Forces of Change"
            onAction={() => {
              window.location.href = '/trends';
            }}
          />
        </Container>
      </SectionBand>
    );
  }

  const relatedTrends = macroData.trends.filter(
    (t) => t.familyId === trend.familyId && t.id !== trend.id,
  );
  const profileLink = getTrendEntitySummary(trend.id, entityLinks);
  const verifiedCounts = getVerifiedEntityProfileCounts(
    'macrotrend',
    trend.id,
    profileLink?.occurrenceCountAcross109Profiles ?? 0,
  );
  const eduContext = getTrendEducationalContext(trend);

  const posPct = Number(trend.netPositivePct.value ?? 0);
  const negPct = Number(trend.netNegativePct.value ?? 0);
  const netImpPp = Number(trend.netImpactPp.value ?? 0);
  const crM = Number(trend.jobsCreatedMillions.value ?? 0);
  const dpM = Math.abs(Number(trend.jobsDisplacedMillions.value ?? 0));
  const netM = Number(trend.jobsNetMillions.value ?? 0);

  return (
    <>
      <SectionBand
        surface="primary"
        bordered={false}
        className="bg-[linear-gradient(180deg,var(--bg-hero-wash)_0%,var(--bg-surface)_100%)]"
      >
        <Container variant="story">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                to={`/trends?family=${trend.familyId}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
              >
                <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
                Back to {trend.familyName}
              </Link>
              <BookmarkButton
                id={`trend-${trend.id}`}
                route={`/trends/${trend.id}`}
                title={trend.name}
                category="trend"
              />
            </div>

            <div className="space-y-2">
              <span className="editorial-kicker">
                <Layers aria-hidden="true" className="h-3.5 w-3.5" />
                Macrotrend Profile · {trend.familyName}
              </span>
              <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                {trend.name}
              </h1>
            </div>

            <AdaptiveProse
              allowLocalOverride
              levels={getTrendPlainExplanation(trend)}
              methodologicalWarning="Percentages selecting the trend vs. expected business impact use distinct employer denominators; formal job attributions exclude unattributed churn (116M) and informal workers."
            />

            <div className="rounded-[var(--radius-md)] border border-[var(--border-accent-soft)] bg-[var(--bg-canvas)] p-4">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--accent-primary)] uppercase">
                <Lightbulb aria-hidden="true" className="h-3.5 w-3.5" />
                Real-World Example &amp; Why Employers Track This (Educational Illustration — Not a Survey Finding)
              </div>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{eduContext.everydayExample}</p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Why it matters: {eduContext.whyItMatters}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <PrecisionBadge precision={trend.citationSharePct.precision} />
              <SourceCitation
                records={[
                  trend.citationSharePct,
                  trend.netImpactPp,
                  trend.jobsNetMillions,
                  trend.jobsCreatedMillions,
                  trend.jobsDisplacedMillions,
                ]}
                label="Inspect source figures & pages (pp. 13, 14, 30)"
              />
            </div>
          </div>
        </Container>
      </SectionBand>

      <SectionBand surface="recessed">
        <Container variant="story">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Business Transformation Sentiment */}
            <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                Employer Selection &amp; Impact Polarity
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Figs 1.1–1.2 · Selecting-employer impact denominator
              </p>
              <dl className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">Employers citing driver</dt>
                  <dd className="font-tabular text-2xl font-bold text-[var(--accent-primary)]">
                    {trend.citationSharePct.value}%
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">Net business expectation</dt>
                  <dd
                    className={`font-tabular text-2xl font-bold ${
                      netImpPp >= 0 ? 'text-[var(--data-growth)]' : 'text-[var(--data-decline)]'
                    }`}
                  >
                    {netImpPp >= 0 ? '+' : '−'}
                    {Math.abs(netImpPp)} pp
                  </dd>
                </div>
              </dl>

              <div className="space-y-1.5 pt-2">
                <svg viewBox="0 0 300 18" className="w-full" aria-hidden="true">
                  <rect x={0} y={2} width={(posPct / 100) * 300} height={14} rx={3} fill="var(--data-growth)" />
                  <rect
                    x={(posPct / 100) * 300}
                    y={2}
                    width={(negPct / 100) * 300}
                    height={14}
                    rx={3}
                    fill="var(--data-decline)"
                  />
                </svg>
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--data-growth)] font-tabular font-semibold">
                    ▲ {posPct}% positive
                  </span>
                  <span className="text-[var(--data-decline)] font-tabular font-semibold">
                    ▼ {negPct}% negative
                  </span>
                </div>
              </div>
            </div>

            {/* Formal Employment Attribution */}
            <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                Attributed Formal Job Shifts (2027–2032)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {trend.jobsNetMillions.sourceFigure ?? 'Figure 2.6'} (p.{' '}
                {trend.jobsNetMillions.sourcePage ?? 29}) · Millions of covered formal jobs
              </p>
              <dl className="grid grid-cols-3 gap-3 pt-2">
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">Added</dt>
                  <dd className="font-tabular text-xl font-bold text-[var(--data-growth)]">
                    +{crM}M
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">Displaced</dt>
                  <dd className="font-tabular text-xl font-bold text-[var(--data-decline)]">
                    −{dpM}M
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">Net Balance</dt>
                  <dd
                    className={`font-tabular text-xl font-bold ${
                      netM >= 0 ? 'text-[var(--data-growth)]' : 'text-[var(--data-decline)]'
                    }`}
                  >
                    {formatMetricValue(netM, { unit: 'millions of jobs', signed: true })}
                  </dd>
                </div>
              </dl>
              <p className="border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
                Note: Employer job attribution links roles specifically tied to this force without
                implying single-cause causality.
              </p>
            </div>
          </div>
        </Container>
      </SectionBand>

      {/* Profile Coverage & Source Boundaries */}
      <SectionBand surface="primary">
        <Container variant="story">
          <div className="space-y-6">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Globe2 aria-hidden="true" className="h-4 w-4 text-[var(--accent-primary)]" />
                <span>Economies, Regions &amp; Industries Coverage</span>
              </div>
              {verifiedCounts ? (
                <div className="mt-3">
                  <EntityGeoAppearancesBox
                    entityLabel={trend.name}
                    verifiedCounts={verifiedCounts}
                  />
                </div>
              ) : (
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Cross-profile trend links were unavailable for this record.
                </p>
              )}
            </div>

            <StatusBanner tone="info" title="Why Job-by-Job & Skill-by-Trend Matrices Are Omitted">
              The WEF Future of Jobs Report 2027 does not publish individual occupation-to-macrotrend
              or skill-to-macrotrend regression matrices across all 25 trends. Rather than inventing
              unsupported links, inspect{' '}
              <Link to="/jobs" className="font-semibold underline">
                Jobs Explorer
              </Link>{' '}
              and{' '}
              <Link to="/skills" className="font-semibold underline">
                Skills Explorer
              </Link>{' '}
              for global rankings.
            </StatusBanner>

            {relatedTrends.length > 0 && (
              <div className="space-y-3 pt-2">
                <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                  Other Forces in {trend.familyName}
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {relatedTrends.map((rel) => (
                      <Link
                        key={rel.id}
                        to={`/trends/${rel.id}`}
                        className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-sm font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)]"
                      >
                        <div>
                          <span className="block">{rel.name}</span>
                          <span className="text-[11px] font-normal text-[var(--text-muted)]">
                            Shared force: {trend.familyName}
                          </span>
                        </div>
                        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                      </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Container>
      </SectionBand>
    </>
  );
}
