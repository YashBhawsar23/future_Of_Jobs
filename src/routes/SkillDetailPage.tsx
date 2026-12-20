import { ArrowLeft, ArrowRight, GraduationCap, Lightbulb } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChartDataTable } from '@/components/charts/ChartDataTable';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { AdaptiveProse } from '@/components/education/ExplanationSystem';
import { EmptyState, ErrorFallback, SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { EntityGeoAppearancesBox } from '@/components/profiles/EntityGeoAppearancesBox';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import {
  loadPart1Dataset,
  loadPart2SharedDataset,
  resolveHeatmapCellProvenance,
  type Part1DatasetMap,
  type Part2SharedMap,
} from '@/lib/data/client';
import { getVerifiedEntityProfileCounts } from '@/lib/data/entityCountsLookup';
import {
  getSkillEducationalCopy,
  getSkillEntityLink,
  getSkillThreeLevelProse,
} from '@/lib/data/stage6SkillsAdapter';

export function SkillDetailPage() {
  const { skillId = '' } = useParams();
  const [skillsData, setSkillsData] = useState<Part1DatasetMap['skills'] | null>(null);
  const [entityLinks, setEntityLinks] = useState<Part2SharedMap['entity-relationships'] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      loadPart1Dataset('skills'),
      loadPart2SharedDataset('entity-relationships'),
    ])
      .then(([s, er]) => {
        if (!active) return;
        setSkillsData(s);
        setEntityLinks(er);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load skill profile');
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

  if (!skillsData) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="story">
          <SkeletonBlock heightClass="h-80" label="Loading skill details" />
        </Container>
      </SectionBand>
    );
  }

  const skill = skillsData.skills.find((s) => s.id === skillId);
  if (!skill) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="story">
          <EmptyState
            title="Skill not found"
            description={`No validated canonical skill matched "${skillId}". Browse all 34 skills in the Skills Explorer.`}
            actionLabel="Back to Skills Explorer"
            onAction={() => {
              window.location.href = '/skills';
            }}
          />
        </Container>
      </SectionBand>
    );
  }

  const copy = getSkillEducationalCopy(skill);
  const profileLink = getSkillEntityLink(skill.id, entityLinks);
  const verifiedCounts = getVerifiedEntityProfileCounts(
    'skill',
    skill.id,
    profileLink?.occurrenceCountAcross109Profiles ?? 0,
  );

  // Extract 28-industry slice across Figs 3.4, 3.8, 3.12 with deterministic provenance
  const fig34 = skillsData.heatmaps.fig3_4_coreImportanceByIndustry.cells.filter(
    (c) => c.skillId === skill.id,
  );
  const fig38 = skillsData.heatmaps.fig3_8_skillEvolutionByIndustry.cells.filter(
    (c) => c.skillId === skill.id,
  );
  const fig312 = skillsData.heatmaps.fig3_12_hardToHireByIndustry.cells.filter(
    (c) => c.skillId === skill.id,
  );

  const industryRows = [...fig34]
    .map((c34) => {
      const c38 = fig38.find((x) => x.industryIndex === c34.industryIndex);
      const c312 = fig312.find((x) => x.industryIndex === c34.industryIndex);
      return {
        industryIndex: c34.industryIndex,
        industryName: c34.industryName,
        core2027: c34.value,
        evoNet: c38?.value ?? null,
        h2h: c312?.value ?? null,
      };
    })
    .sort((a, b) => Number(b.evoNet ?? -999) - Number(a.evoNet ?? -999));

  const sampleCellProvenance = fig34[0]
    ? resolveHeatmapCellProvenance({
        figureId: 'Figure 3.4',
        sourcePage: 40,
        skillId: skill.id,
        skillName: skill.name,
        industryIndex: fig34[0].industryIndex,
        industryName: fig34[0].industryName,
        value: fig34[0].value,
      })
    : null;

  const regionalEvo = skillsData.regionalEvolutionMatrix.filter(
    (r) => r.skill === skill.name || r.recordId.toLowerCase().includes(skill.id),
  );

  const related = skillsData.skills.filter(
    (s) => s.id !== skill.id && (s.category === skill.category || s.quadrant2032 === skill.quadrant2032),
  ).slice(0, 4);

  const net = Number(skill.netIncrease2027to2032Pp.value ?? 0);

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
                to="/skills"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
              >
                <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
                Back to Skills Explorer
              </Link>
              <BookmarkButton
                id={`skill-${skill.id}`}
                route={`/skills/${skill.id}`}
                title={skill.name}
                category="skill"
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="editorial-kicker">
                  <GraduationCap aria-hidden="true" className="h-3.5 w-3.5" />
                  {skill.category}
                </span>
                <span className="rounded-[var(--radius-pill)] bg-[var(--accent-primary-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-primary)]">
                  {skill.quadrant2032}
                </span>
              </div>
              <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                {skill.name}
              </h1>
            </div>

            <AdaptiveProse
              allowLocalOverride
              levels={getSkillThreeLevelProse(skill)}
              methodologicalWarning={
                skill.excludedFromOnetPathways
                  ? 'Excluded from Chapter 4 O*NET transition pathway modeling because emerging AI and energy skills lack baseline O*NET ratings.'
                  : undefined
              }
            />
            {skill.excludedFromOnetPathways && (
              <p className="text-xs">
                <Link
                  to="/transitions#gap-drivers"
                  className="font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  See how this exclusion is disclosed in Career Transitions Explorer →
                </Link>
              </p>
            )}

            {/* Clearly separated Everyday Educational Example */}
            <div className="rounded-[var(--radius-md)] border border-[var(--border-accent-soft)] bg-[var(--bg-canvas)] p-4">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--accent-primary)] uppercase">
                <Lightbulb aria-hidden="true" className="h-3.5 w-3.5" />
                Everyday Practical Example (Educational Illustration — Not a Survey Finding)
              </div>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{copy.example}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <PrecisionBadge precision={skill.netIncrease2027to2032Pp.precision} />
              <SourceCitation
                records={[
                  skill.coreShare2027Pct,
                  skill.netIncrease2027to2032Pp,
                  skill.hardToHire2027Pct,
                ]}
                label="Inspect global Chapter 3 sources (pp. 37, 43, 50)"
              />
            </div>
          </div>
        </Container>
      </SectionBand>

      {/* Global Metrics */}
      <SectionBand surface="recessed">
        <Container variant="story">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <span className="text-xs text-[var(--text-muted)]">Core Share (2027)</span>
              <p className="font-tabular mt-1 text-2xl font-bold text-[var(--text-primary)]">
                {skill.coreShare2027Pct.value}%
              </p>
              <span className="text-[11px] text-[var(--text-secondary)]">Fig 3.3 (p. 37)</span>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <span className="text-xs text-[var(--text-muted)]">Net Change (2027–2032)</span>
              <p className="font-tabular mt-1 text-2xl font-bold text-[var(--data-growth)]">
                {net >= 0 ? `+${net}` : `−${Math.abs(net)}`} pp
              </p>
              <span className="text-[11px] text-[var(--text-secondary)]">
                {skill.increasingUsePct.value}% up vs {skill.decreasingUsePct.value}% down
              </span>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <span className="text-xs text-[var(--text-muted)]">Hard-to-Hire Overall</span>
              <p className="font-tabular mt-1 text-2xl font-bold text-[var(--text-primary)]">
                {skill.hardToHire2027Pct.value}%
              </p>
              <span className="text-[11px] text-[var(--text-secondary)]">Fig 3.10 (p. 50)</span>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <span className="text-xs text-[var(--text-muted)]">Hard-to-Hire Among Core</span>
              <p className="font-tabular mt-1 text-2xl font-bold text-[var(--data-estimated)]">
                ~{skill.hardToHireAmongCorePct.value}%
              </p>
              <span className="text-[11px] text-[var(--text-secondary)]">Fig 3.13 bubble (±2 pp)</span>
            </div>
          </div>
        </Container>
      </SectionBand>

      {/* 28-Industry Colour-Estimated Slice + Profile Links */}
      <SectionBand surface="primary">
        <Container variant="story">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                  Across All 28 Industries (Heatmaps Figs 3.4, 3.8 &amp; 3.12)
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  All values carry `~` calibrated colour-interpolation tolerance (±1–2 pp, VL-003).
                </p>
              </div>
              {sampleCellProvenance && (
                <SourceCitation records={[sampleCellProvenance]} label="Heatmap cell provenance (VL-003)" />
              )}
            </div>

            <ChartDataTable
              caption={`${skill.name} estimated ratings across 28 industries (Figures 3.4, 3.8, and 3.12)`}
              rows={industryRows}
              getRowKey={(row) => String(row.industryIndex)}
              columns={[
                {
                  key: 'industry',
                  header: 'Industry (28)',
                  sortValue: (row) => row.industryName,
                  render: (row) => (
                    <span className="font-medium text-[var(--text-primary)]">{row.industryName}</span>
                  ),
                },
                {
                  key: 'core',
                  header: 'Core 2027 (Fig 3.4)',
                  align: 'right',
                  sortValue: (row) => row.core2027,
                  render: (row) => <span className="font-tabular">~{row.core2027}%</span>,
                },
                {
                  key: 'net',
                  header: 'Net Rise (Fig 3.8)',
                  align: 'right',
                  sortValue: (row) => row.evoNet,
                  render: (row) => (
                    <span className="font-tabular font-semibold text-[var(--data-growth)]">
                      {row.evoNet !== null ? `~${row.evoNet >= 0 ? `+${row.evoNet}` : row.evoNet} pp` : '—'}
                    </span>
                  ),
                },
                {
                  key: 'h2h',
                  header: 'Hard to Hire (Fig 3.12)',
                  align: 'right',
                  sortValue: (row) => row.h2h,
                  render: (row) => <span className="font-tabular">~{row.h2h}%</span>,
                },
              ]}
            />

            {regionalEvo.length > 0 && (
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <h3 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
                  Regional Net Evolution Spread (Fig 3.7)
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
                  {regionalEvo.map((rec) => (
                    <div
                      key={rec.recordId}
                      className="flex items-center justify-between rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] px-3 py-2"
                    >
                      <span className="text-[var(--text-secondary)]">{rec.geography}</span>
                      <strong className="font-tabular text-[var(--accent-primary)]">
                        +{rec.value} pp
                      </strong>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {verifiedCounts && (
              <EntityGeoAppearancesBox
                entityLabel={skill.name}
                verifiedCounts={verifiedCounts}
                isSkill
              />
            )}

            <StatusBanner tone="info" title="No Fabricated Learning Time or Salary Estimates">
              The report does not publish course hours needed or salary premiums per skill. Use{' '}
              <Link to="/jobs" className="font-semibold underline">
                Jobs Explorer
              </Link>{' '}
              for occupation outlooks and{' '}
              <Link to="/workforce" className="font-semibold underline">
                Workforce Training &amp; Strategies
              </Link>{' '}
              for employer training expectations.
            </StatusBanner>

            {related.length > 0 && (
              <div className="space-y-3">
                <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                  Related Skills
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {related.map((r) => (
                    <Link
                      key={r.id}
                      to={`/skills/${r.id}`}
                      className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-sm font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)]"
                    >
                      <div>
                        <span className="block">{r.name}</span>
                        <span className="text-[11px] font-normal text-[var(--text-muted)]">
                          {r.category === skill.category
                            ? `Shared category: ${r.category}`
                            : `Same 2032 quadrant: ${r.quadrant2032}`}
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
