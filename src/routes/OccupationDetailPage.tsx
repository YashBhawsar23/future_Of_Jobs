import { ArrowLeft, ArrowRight, Bot, Compass, GitBranch, GitCompareArrows, Lightbulb } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MissingValueBlock, PrecisionBadge } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { AdaptiveProse } from '@/components/education/ExplanationSystem';
import { EmptyState, ErrorFallback, SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { EntityGeoAppearancesBox } from '@/components/profiles/EntityGeoAppearancesBox';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import {
  loadPart1Dataset,
  loadPart2SharedDataset,
  type Part1DatasetMap,
  type Part2SharedMap,
} from '@/lib/data/client';
import { buildCompareHref, pickFallbackCompareSlug } from '@/lib/data/compareParams';
import { getVerifiedEntityProfileCounts } from '@/lib/data/entityCountsLookup';
import { getOccupationEducationalContext, getOccupationPlainExplanation } from '@/lib/data/stage6JobsAdapter';
import { formatMetricValue } from '@/lib/formatting/metrics';

export function OccupationDetailPage() {
  const { occupationId = '' } = useParams();
  const [jobsData, setJobsData] = useState<Part1DatasetMap['occupations'] | null>(null);
  const [transitionsData, setTransitionsData] = useState<Part1DatasetMap['job-transitions'] | null>(null);
  const [entityLinks, setEntityLinks] = useState<Part2SharedMap['entity-relationships'] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      loadPart1Dataset('occupations'),
      loadPart1Dataset('job-transitions'),
      loadPart2SharedDataset('entity-relationships'),
    ])
      .then(([j, tr, er]) => {
        if (!active) return;
        setJobsData(j);
        setTransitionsData(tr);
        setEntityLinks(er);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load occupation details');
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

  if (!jobsData) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="story">
          <SkeletonBlock heightClass="h-80" label="Loading occupation profile" />
        </Container>
      </SectionBand>
    );
  }

  const occ = jobsData.occupations.find((o) => o.id === occupationId);
  if (!occ) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="story">
          <EmptyState
            title="Canonical occupation not found"
            description={`"${occupationId}" is not one of the 158 canonical Part I occupations. Two Aviation crew roles ("Commercial pilots", "Flight attendants") are excluded from global rankings under VL-018.`}
            actionLabel="Browse Jobs Explorer"
            onAction={() => {
              window.location.href = '/jobs';
            }}
          />
        </Container>
      </SectionBand>
    );
  }

  const peerSlug = pickFallbackCompareSlug(occ.id, [
    'agricultural-workers',
    'nurses',
    'construction-trades-workers',
  ]);
  const compareHref = buildCompareHref(
    '/jobs',
    peerSlug ? [occ.id, peerSlug] : [occ.id],
    'jobs-compare',
  );

  const netPct = Number(occ.netGrowthPct.value ?? 0);
  const crPct = Number(occ.jobCreationPct.value ?? 0);
  const dpPct = Number(occ.jobDisplacementPct.value ?? 0);
  const absNet = occ.absNetMillions?.value;
  const maxPctScale = Math.max(45, crPct, dpPct);

  const entityMatch = entityLinks?.links.find(
    (l) => l.entityType === 'occupation' && l.matchedPart1Id === occ.id,
  );
  const verifiedCounts = getVerifiedEntityProfileCounts(
    'occupation',
    occ.id,
    entityMatch?.occurrenceCountAcross109Profiles ?? 0,
  );
  const eduContext = getOccupationEducationalContext(occ);
  const pathwayRow = transitionsData?.decliningRolesPathways.find(
    (p) => p.role.toLowerCase() === occ.name.toLowerCase(),
  );

  const related = jobsData.occupations
    .filter(
      (o) =>
        o.id !== occ.id &&
        ((occ.jobFamily && o.jobFamily === occ.jobFamily) || o.outlookGroup === occ.outlookGroup),
    )
    .slice(0, 4);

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
                to="/jobs"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
              >
                <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
                Back to Jobs Explorer
              </Link>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/career-navigator?role=${occ.id}`}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  <Compass aria-hidden="true" className="h-3.5 w-3.5" />
                  Explore in Career Navigator
                </Link>
                <Link
                  to={compareHref}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:border-[var(--accent-primary)]"
                >
                  <GitCompareArrows aria-hidden="true" className="h-3.5 w-3.5" />
                  Compare role
                </Link>
                <BookmarkButton
                  id={`job-${occ.id}`}
                  route={`/jobs/${occ.id}`}
                  title={occ.name}
                  category="occupation"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="editorial-kicker">
                  Canonical Role #{occ.rankByNetGrowthPct} · {occ.outlookGroup}
                </span>
                {occ.jobFamily && (
                  <span className="rounded-[var(--radius-pill)] bg-[var(--bg-recessed)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                    {occ.jobFamily}
                  </span>
                )}
              </div>
              <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                {occ.name}
              </h1>
            </div>

            <AdaptiveProse
              allowLocalOverride
              levels={getOccupationPlainExplanation(occ)}
              methodologicalWarning="Surveyed large-employer expectations do not predict local pay, individual layoffs, or specific job offers."
            />

            <div className="rounded-[var(--radius-md)] border border-[var(--border-accent-soft)] bg-[var(--bg-canvas)] p-4">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--accent-primary)] uppercase">
                <Lightbulb aria-hidden="true" className="h-3.5 w-3.5" />
                Plain-Language Context &amp; Rate vs. Volume Example (Educational Illustration — Not a Survey Finding)
              </div>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{eduContext.everydaySummary}</p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{eduContext.pctVsVolumeExample}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <PrecisionBadge precision={occ.netGrowthPct.precision} uncertainty={occ.netGrowthPct.estimatedUncertainty} />
              <SourceCitation
                records={[
                  occ.jobCreationPct,
                  occ.jobDisplacementPct,
                  occ.netGrowthPct,
                  ...(occ.absNetMillions ? [occ.absNetMillions] : []),
                ]}
                label="Inspect Fig 2.2 / 2.3 sources (pp. 22–26)"
              />
            </div>
          </div>
        </Container>
      </SectionBand>

      <SectionBand surface="recessed">
        <Container variant="story">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Relative % Divergence */}
            <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                Relative Employment Rate (Fig 2.2)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                % of current role employment (2027–2032) · ~ ±0.5 pp vector tolerance
              </p>

              <dl className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">Created</dt>
                  <dd className="font-tabular text-lg font-bold text-[var(--data-growth)]">
                    +{crPct.toFixed(1)}%
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">Displaced</dt>
                  <dd className="font-tabular text-lg font-bold text-[var(--data-decline)]">
                    −{dpPct.toFixed(1)}%
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">Net Rate</dt>
                  <dd
                    className={`font-tabular text-lg font-bold ${
                      netPct >= 0 ? 'text-[var(--data-growth)]' : 'text-[var(--data-decline)]'
                    }`}
                  >
                    {netPct >= 0 ? `+${netPct.toFixed(1)}%` : `−${Math.abs(netPct).toFixed(1)}%`}
                  </dd>
                </div>
              </dl>

              <svg viewBox="0 0 300 18" className="w-full" aria-hidden="true">
                <rect x={0} y={3} width={149} height={12} rx={2} fill="var(--bg-recessed)" />
                <rect x={151} y={3} width={149} height={12} rx={2} fill="var(--bg-recessed)" />
                {dpPct > 0 && (
                  <rect
                    x={149 - (dpPct / maxPctScale) * 149}
                    y={3}
                    width={Math.max(3, (dpPct / maxPctScale) * 149)}
                    height={12}
                    rx={2}
                    fill="var(--data-decline)"
                  />
                )}
                {crPct > 0 && (
                  <rect
                    x={151}
                    y={3}
                    width={Math.max(3, (crPct / maxPctScale) * 149)}
                    height={12}
                    rx={2}
                    fill="var(--data-growth)"
                  />
                )}
                <line x1={150} x2={150} y1={0} y2={18} stroke="var(--border-strong)" strokeWidth={1.5} />
              </svg>
            </div>

            {/* Absolute Millions (if Top-15) or Honest Unavailable Notice */}
            <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                Projected Net Job Volume Shift (Fig 2.3 Top 15)
              </h2>
              {typeof absNet === 'number' ? (
                <>
                  <p className="text-xs text-[var(--text-muted)]">
                    Estimated net change in millions of covered roles (2027–2032, p. 26 · ±0.2M vector calibration)
                  </p>
                  <div className="rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-4 text-center">
                    <span className="text-xs text-[var(--text-muted)]">Net Volume Change (Fig 2.3)</span>
                    <p
                      className={`font-tabular mt-1 text-2xl font-bold ${
                        absNet >= 0 ? 'text-[var(--data-growth)]' : 'text-[var(--data-decline)]'
                      }`}
                    >
                      {formatMetricValue(absNet, {
                        unit: 'millions of jobs',
                        precision: 'geometry_estimated',
                        signed: true,
                        decimals: 1,
                      })}
                    </p>
                    <p className="mt-2 text-[11px] text-[var(--text-muted)]">
                      Figure 2.3 publishes the single primary net addition or loss bar in millions; separate gross creations and displacements in millions are unreported.
                    </p>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <MissingValueBlock label="Projected Net Volume (Millions)" reason="not_reported" />
                  <p className="text-xs text-[var(--text-secondary)]">
                    Figure 2.3 publishes volume estimates in millions only for the 15 roles with the
                    largest projected net job additions and 15 roles with the largest net job losses globally (p. 26). Remaining 128 roles remain unreported rather than zero.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Container>
      </SectionBand>

      {/* AI Depth, Transitions & Entity Coverage */}
      <SectionBand surface="primary">
        <Container variant="story">
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                  <Bot aria-hidden="true" className="h-4 w-4 text-[var(--accent-primary)]" />
                  <span>AI Deployment Depth (Fig 5.12)</span>
                </div>
                {occ.aiDeploymentDepthScore?.value !== null && occ.aiDeploymentDepthScore?.value !== undefined ? (
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    Indexed at <strong className="font-tabular text-[var(--text-primary)]">{occ.aiDeploymentDepthScore.value}</strong>{' '}
                    on Figure 5.12&apos;s bounded `2.0–4.0` deployment depth axis (not a probability of job replacement).
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-[var(--text-muted)]">
                    Not individually labeled on Figure 5.12 (only 33 named points appear alongside 45 anonymous points, VL-004).
                  </p>
                )}
              </div>

              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                  <GitBranch aria-hidden="true" className="h-4 w-4 text-[var(--accent-secondary)]" />
                  <span>Career Transition Modeling (Ch. 4)</span>
                </div>
                {occ.transitionTier ? (
                  <div className="mt-2 space-y-2 text-sm text-[var(--text-secondary)]">
                    <p>
                      Pathway tier: <strong className="text-[var(--text-primary)]">{occ.transitionTier.replace(/_/g, ' ')}</strong>
                      {pathwayRow ? ` · Viable pathways mapped: ${pathwayRow.viable2027 ?? 'N/A'} (2027) → ${pathwayRow.viable2032 ?? 'N/A'} (2032).` : '.'}
                    </p>
                    <Link
                      to={`/transitions?role=${encodeURIComponent(occ.id)}#role-explorer`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      Explore 9-bucket transition map
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[var(--text-muted)]">
                    Individual origin-to-destination skill transitions are not tabulated for growing or unmapped roles in Ch. 4.
                  </p>
                )}
              </div>
            </div>

            {verifiedCounts && (
              <EntityGeoAppearancesBox
                entityLabel={occ.name}
                verifiedCounts={verifiedCounts}
              />
            )}

            <StatusBanner tone="info" title="No Fabricated Job-Specific Skill Lists or Pay">
              The WEF Future of Jobs Report 2027 does not publish occupation-by-occupation salary figures
              or dedicated skill checklists for all 158 roles. Inspect general workforce skill shifts in{' '}
              <Link to="/skills" className="font-semibold underline">
                Skills Explorer
              </Link>{' '}
              and employer training expectations in{' '}
              <Link to="/workforce" className="font-semibold underline">
                Workforce Training &amp; Strategies
              </Link>
              .
            </StatusBanner>

            {related.length > 0 && (
              <div className="space-y-3 pt-2">
                <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                  Related Occupations
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {related.map((r) => (
                    <Link
                      key={r.id}
                      to={`/jobs/${r.id}`}
                      className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-sm font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)]"
                    >
                      <div>
                        <span className="block">{r.name}</span>
                        <span className="text-[11px] font-normal text-[var(--text-muted)]">
                          {occ.jobFamily && r.jobFamily === occ.jobFamily
                            ? `Same job family: ${r.jobFamily}`
                            : `Similar ${r.outlookGroup} outlook`}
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
