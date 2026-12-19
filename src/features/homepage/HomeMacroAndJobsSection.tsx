import { ArrowRight, Cpu, Globe, Leaf, TrendingUp, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { OccupationBarbellList } from '@/components/charts/EditorialVisuals';
import { AdaptiveProse } from '@/components/education/ExplanationSystem';
import { SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { SegmentedControl } from '@/components/ui/Controls';
import { useProgressiveVisible } from '@/hooks/useProgressiveVisible';
import { loadPart1Dataset, type Part1DatasetMap } from '@/lib/data/client';
import { selectOccupationHighlights } from '@/lib/data/stage5Adapters';
import { formatMetricValue } from '@/lib/formatting/metrics';

const FAMILY_ICON: Record<string, typeof Cpu> = {
  tech: Cpu,
  demographics: Users,
  geopolitics: Globe,
  macroeconomics: TrendingUp,
  climate: Leaf,
};

interface HomeMacroSectionProps {
  macroData: Part1DatasetMap['macrotrends'] | null;
}

export function HomeMacroSection({ macroData }: HomeMacroSectionProps) {
  const [selectedFamilyId, setSelectedFamilyId] = useState<string>('tech');

  if (!macroData) {
    return (
      <SectionBand surface="canvas" id="forces-of-change">
        <Container variant="explorer">
          <SkeletonBlock heightClass="h-64" label="Loading macrotrend drivers" />
        </Container>
      </SectionBand>
    );
  }

  const activeFamily =
    macroData.families.find((f) => f.id === selectedFamilyId) ?? macroData.families[0]!;
  const familyTrends = macroData.trends
    .filter((t) => t.familyId === activeFamily.id)
    .slice(0, 4);
  const ActiveIcon = FAMILY_ICON[activeFamily.id] ?? TrendingUp;

  return (
    <SectionBand surface="canvas" id="forces-of-change">
      <Container variant="explorer">
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="space-y-2 lg:col-span-7">
              <span className="editorial-kicker">
                The Forces Reshaping Work · 5 Trend Groups
              </span>
              <h2 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                Technology is the loudest force—but living costs, demographics, trade, and climate
                shift millions of jobs too
              </h2>
            </div>
            <div className="lg:col-span-5">
              <AdaptiveProse
                levels={{
                  eli5: 'Five big waves push jobs to change at once: new tech, aging workers, prices, global trade rules, and clean energy.',
                  simplified:
                    'Employers point to multiple forces working together rather than AI alone. Select a category below to compare expected job additions versus losses.',
                  detailed:
                    'Combines Chapter 1 employer citation shares with Figure 2.5 macrotrend job attributions (2027–2032); 116M gross churn remained unattributed across sparse pairs.',
                }}
              />
            </div>
          </div>

          {/* Family Selector Tabs */}
          <div role="tablist" aria-label="Macrotrend families" className="flex flex-wrap gap-2">
            {macroData.families.map((fam) => {
              const isSelected = fam.id === activeFamily.id;
              const Icon = FAMILY_ICON[fam.id] ?? TrendingUp;
              return (
                <button
                  key={fam.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setSelectedFamilyId(fam.id)}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] border px-3.5 py-2 text-left text-xs font-semibold transition-colors sm:text-sm ${
                    isSelected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)] shadow-[var(--shadow-subtle)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--state-hover)]'
                  }`}
                >
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{fam.name}</span>
                </button>
              );
            })}
          </div>

          {/* Asymmetric Editorial Breakdown */}
          <div className="grid grid-cols-1 gap-8 border-t border-[var(--border-subtle)] pt-6 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
                  <ActiveIcon aria-hidden="true" className="h-5 w-5" />
                </span>
                <h3 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                  {activeFamily.name}
                </h3>
              </div>

              <dl className="grid grid-cols-2 gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">Employers citing trend</dt>
                  <dd className="font-tabular mt-0.5 text-2xl font-bold text-[var(--text-primary)]">
                    {formatMetricValue(activeFamily.anyTrendSelectedPct.value, {
                      unit: '%',
                      precision: activeFamily.anyTrendSelectedPct.precision,
                      missingReason: activeFamily.anyTrendSelectedPct.missingReason,
                    })}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">Expected Net Balance</dt>
                  <dd
                    className={`font-tabular mt-0.5 text-2xl font-bold ${
                      Number(activeFamily.jobsNetMillions.value ?? 0) >= 0
                        ? 'text-[var(--data-growth)]'
                        : 'text-[var(--data-decline)]'
                    }`}
                  >
                    {formatMetricValue(activeFamily.jobsNetMillions.value, {
                      unit: 'millions of jobs',
                      signed: true,
                    })}
                  </dd>
                </div>
                <div className="border-t border-[var(--border-subtle)] pt-3">
                  <dt className="text-xs text-[var(--text-muted)]">Roles attributed added</dt>
                  <dd className="font-tabular text-lg font-semibold text-[var(--data-growth)]">
                    ▲{' '}
                    {formatMetricValue(activeFamily.jobsCreatedMillions.value, {
                      unit: 'millions of jobs',
                      signed: true,
                    })}
                  </dd>
                </div>
                <div className="border-t border-[var(--border-subtle)] pt-3">
                  <dt className="text-xs text-[var(--text-muted)]">Roles attributed fading</dt>
                  <dd className="font-tabular text-lg font-semibold text-[var(--data-decline)]">
                    ▼{' '}
                    {formatMetricValue(-Math.abs(Number(activeFamily.jobsDisplacedMillions.value ?? 0)), {
                      unit: 'millions of jobs',
                      signed: true,
                    })}
                  </dd>
                </div>
              </dl>

              <Link
                to="/trends"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
              >
                Explore all 25 Forces of Change
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-3 lg:col-span-7">
              <p className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Top Specific Drivers in {activeFamily.name}
              </p>
              <ul className="divide-y divide-[var(--border-subtle)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4">
                {familyTrends.map((tr) => {
                  const cite = Number(tr.citationSharePct.value ?? 0);
                  const netImp = Number(tr.netImpactPp.value ?? 0);
                  return (
                    <li key={tr.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                      <div className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-[var(--text-primary)]">
                          {tr.name}
                        </span>
                        <span className="font-tabular text-xs text-[var(--text-secondary)]">
                          Net business expectation:{' '}
                          <strong
                            className={
                              netImp >= 0 ? 'text-[var(--data-growth)]' : 'text-[var(--data-decline)]'
                            }
                          >
                            {netImp >= 0 ? '+' : '−'}
                            {Math.abs(netImp)} pp
                          </strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <svg width="96" height="10" viewBox="0 0 96 10" aria-hidden="true">
                          <rect x={0} y={1} width={96} height={8} rx={4} fill="var(--bg-recessed)" />
                          <rect
                            x={0}
                            y={1}
                            width={Math.min(96, (cite / 100) * 96)}
                            height={8}
                            rx={4}
                            fill="var(--accent-primary)"
                          />
                        </svg>
                        <span className="font-tabular w-10 text-right text-sm font-bold text-[var(--text-primary)]">
                          {cite}%
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </Container>
    </SectionBand>
  );
}

export function HomeJobsPreviewSection() {
  const { ref, visible } = useProgressiveVisible('350px');
  const [jobsData, setJobsData] = useState<Part1DatasetMap['occupations'] | null>(null);
  const [metricMode, setMetricMode] = useState<'percentage' | 'millions'>('percentage');

  useEffect(() => {
    if (!visible || jobsData) return;
    let active = true;
    loadPart1Dataset('occupations')
      .then((d) => {
        if (active) setJobsData(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [visible, jobsData]);

  const highlights = jobsData ? selectOccupationHighlights(jobsData) : null;

  return (
    <SectionBand surface="primary" id="jobs-preview">
      <div ref={ref}>
        <Container variant="explorer">
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
              <div className="space-y-2 lg:col-span-7">
                <span className="editorial-kicker">
                  Fastest-Growing vs. Biggest-Hiring Jobs · 158 Occupations
                </span>
                <h2 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                  Fast percentage growth doesn&apos;t always mean the most total jobs
                </h2>
              </div>
              <div className="lg:col-span-5">
                <AdaptiveProse
                  levels={{
                    eli5: 'A tiny club of 2 people adding 1 friend grows 50%, while a huge school adding 50 kids grows only 5%—yet way more kids joined the big school!',
                    simplified:
                      'Specialized AI and security roles lead percentage speed, whereas massive everyday professions like farmworkers, delivery drivers, nurses, and clerks account for millions of workers added or fading.',
                    detailed:
                      'Figure 2.2 (p. 24) tracks percentage growth/decline across 158 occupations via vector geometry (±0.5 pp), while Figure 2.3 (p. 26) isolates only the Top-15 largest absolute gains and losses in millions.',
                  }}
                />
              </div>
            </div>

            <StatusBanner tone="caution" title="Rate (%) vs. Volume (Millions) Distinction">
              Switch below between <strong>Percentage Speed (Fig 2.2)</strong> and{' '}
              <strong>Total Workers in Millions (Fig 2.3 Top 15)</strong>. We never mix percentage
              rankings and total headcounts on the same axis.
            </StatusBanner>

            <ChartFrame
              question={
                metricMode === 'percentage'
                  ? 'Fastest Growing & Contracting Roles by Percentage Rate (2027–2032)'
                  : 'Largest Total Job Additions & Displacements in Millions (2027–2032)'
              }
              takeaway={{
                eli5:
                  metricMode === 'percentage'
                    ? 'Tech and green engineering roles grow fastest in percentage speed.'
                    : 'Farming, delivery, nursing, and retail clerical work shift the most total workers.',
                simplified:
                  metricMode === 'percentage'
                    ? 'Top 5 fastest-growing vs. Top 5 fastest-declining roles by percentage rate.'
                    : 'Top 5 largest job-adding vs. Top 5 largest job-displacing roles by headcount volume.',
              }}
              unitAndHorizon={
                metricMode === 'percentage'
                  ? '% of current role employment · Fig 2.2 · 2027–2032'
                  : 'Millions of jobs · Fig 2.3 Top 15 · 2027–2032'
              }
              precision="geometry_estimated"
              uncertainty={
                metricMode === 'percentage'
                  ? '±0.5 pp vector calibration (VL-005)'
                  : '±0.2M net volume calibration (VL-005)'
              }
              provenanceRecords={
                highlights
                  ? metricMode === 'percentage'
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
                  : []
              }
              accessibleSummary="Comparison of growing and declining occupations toggled between relative percentage rate and absolute millions."
              controls={
                <SegmentedControl
                  label="Occupation ranking metric"
                  value={metricMode}
                  options={[
                    { value: 'percentage', label: 'Fastest % Rate (Fig 2.2)' },
                    { value: 'millions', label: 'Most Jobs in Millions (Fig 2.3)' },
                  ]}
                  onChange={setMetricMode}
                  size="sm"
                />
              }
              isLoading={!highlights}
              tableRows={
                highlights
                  ? metricMode === 'percentage'
                    ? [...highlights.fastestGrowingPct, ...highlights.fastestDecliningPct]
                    : [...highlights.largestCreatedMillions, ...highlights.largestDisplacedMillions]
                  : []
              }
              tableColumns={[
                { key: 'name', header: 'Occupation', render: (r) => r.name },
                {
                  key: 'val',
                  header: metricMode === 'percentage' ? 'Net Rate (%)' : 'Net Volume (M)',
                  align: 'right',
                  render: (r) =>
                    formatMetricValue(
                      metricMode === 'percentage' ? r.netPct : r.absNetMillions,
                      {
                        unit: metricMode === 'percentage' ? '%' : 'millions of jobs',
                        precision: 'geometry_estimated',
                        signed: true,
                      },
                    ),
                },
              ]}
              getRowKey={(r) => r.id}
            >
              {highlights && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4">
                    <p className="mb-3 text-xs font-bold tracking-wider text-[var(--data-growth)] uppercase">
                      {metricMode === 'percentage'
                        ? 'Top 5 Fastest Growing (%)'
                        : 'Top 5 Largest Additions (Millions)'}
                    </p>
                    <OccupationBarbellList
                      rows={
                        metricMode === 'percentage'
                          ? highlights.fastestGrowingPct
                          : highlights.largestCreatedMillions
                      }
                      metricMode={metricMode}
                    />
                  </div>
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4">
                    <p className="mb-3 text-xs font-bold tracking-wider text-[var(--data-decline)] uppercase">
                      {metricMode === 'percentage'
                        ? 'Top 5 Fastest Declining (%)'
                        : 'Top 5 Largest Displacements (Millions)'}
                    </p>
                    <OccupationBarbellList
                      rows={
                        metricMode === 'percentage'
                          ? highlights.fastestDecliningPct
                          : highlights.largestDisplacedMillions
                      }
                      metricMode={metricMode}
                    />
                  </div>
                </div>
              )}
            </ChartFrame>

            <div className="flex justify-end">
              <Link
                to="/jobs"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
              >
                Search All 158 Roles in Jobs Explorer
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Container>
      </div>
    </SectionBand>
  );
}
