import storiesSpec from '@design/stories.json';
import { ArrowRight, BookOpen, Compass, Globe2, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CoverageWorldPreviewSvg } from '@/components/charts/EditorialVisuals';
import { MissingValueBlock } from '@/components/data/PrecisionBadge';
import { Container, SectionBand } from '@/components/layout/Container';

const FEATURED_PROFILE_PREVIEWS = [
  { label: 'Nigeria', type: 'Economy · pp. 183–184', to: '/economies/nigeria' },
  { label: 'Brazil', type: 'Economy · pp. 129–130', to: '/economies/brazil' },
  { label: 'Germany', type: 'Economy · pp. 147–148', to: '/economies/germany' },
  { label: 'Healthcare', type: 'Industry · pp. 277–278', to: '/industries/healthcare' },
  {
    label: 'Retail & Wholesale',
    type: 'Industry · pp. 263–264',
    to: '/industries/consumer-goods-retail-and-wholesale',
  },
  { label: 'India', type: 'Economy · pp. 153–154', to: '/economies/india' },
];

export function HomeWorldStoriesFooterSections() {
  const [leadStory, ...companionStories] = storiesSpec.stories.slice(0, 3);

  return (
    <>
      {/* Section 8: Geographic & Industry Exploration */}
      <SectionBand surface="primary" id="world-exploration">
        <Container variant="explorer">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-6">
              <span className="editorial-kicker">
                Explore Your World &amp; Sector · 109 Profiles Catalogued
              </span>
              <h2 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                55 economies, 9 regions, 28 industries, and 17 clusters—without inventing missing
                countries
              </h2>
              <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
                Only economies and sectors meeting the minimum 20-company survey threshold receive
                dedicated profiles. Uncovered nations remain explicitly labeled unavailable rather
                than guessed or filled with global averages.
              </p>

              <MissingValueBlock
                label="Unprofiled Jurisdictions Policy (Outside 55 Covered Economies)"
                reason="unavailable"
                ledgerId="VL-010"
              />

              <div className="flex flex-wrap gap-4 pt-1">
                <Link
                  to="/economies"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                >
                  Explore 55 Economies
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/regions"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                >
                  Explore 9 Regions
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/industries"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                >
                  Explore 28 Industries
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/clusters"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                >
                  Explore 17 Clusters
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 shadow-[var(--shadow-card)] lg:col-span-6">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                  <Globe2 aria-hidden="true" className="h-4 w-4 text-[var(--accent-primary)]" />
                  Profile Coverage Snapshot (Loaded on Demand)
                </span>
                <span className="font-tabular text-xs font-medium text-[var(--text-muted)]">
                  109 Profiles
                </span>
              </div>

              <CoverageWorldPreviewSvg />

              <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
                {[
                  { count: '55', label: 'Economies' },
                  { count: '9', label: 'Regions' },
                  { count: '28', label: 'Industries' },
                  { count: '17', label: 'Clusters' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5"
                  >
                    <span className="font-tabular block text-2xl font-bold text-[var(--text-primary)]">
                      {stat.count}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">{stat.label}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 pt-1">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Jump directly into live country or industry dossiers:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {FEATURED_PROFILE_PREVIEWS.map((p) => (
                    <Link
                      key={p.to}
                      to={p.to}
                      className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                    >
                      {p.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </SectionBand>

      {/* Section 9: Featured Interactive Stories (Asymmetrical Lead + 2 Companion Previews) */}
      <SectionBand surface="canvas" id="featured-stories">
        <Container variant="explorer">
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <span className="editorial-kicker">
                  <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
                  Visual Documentaries · Coming Soon
                </span>
                <h2 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                  Visual essays turning complex research into everyday clarity
                </h2>
              </div>
              <Link
                to="/stories"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
              >
                Browse All 12 Story Previews
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>

            {leadStory && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <article className="editorial-card-lift flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-accent-soft)] bg-[var(--bg-surface)] p-6 lg:col-span-7">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-[var(--radius-xs)] bg-[var(--accent-primary-soft)] px-2 py-0.5 font-semibold text-[var(--accent-primary)]">
                        Featured Story Preview
                      </span>
                      <span className="text-[var(--text-muted)]">
                        {leadStory.theme} · {leadStory.readingTimeMin} min read
                      </span>
                    </div>
                    <h3 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                      {leadStory.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      Key metrics covered: {leadStory.keyStats.join(' · ')}
                    </p>
                  </div>
                  <Link
                    to={`/stories/${leadStory.slug}`}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                  >
                    Preview Storyboard
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </article>

                <div className="flex flex-col gap-4 lg:col-span-5">
                  {companionStories.map((st) => (
                    <article
                      key={st.storyId}
                      className="editorial-card-lift flex flex-1 flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                    >
                      <div className="space-y-1.5">
                        <span className="text-xs font-medium text-[var(--text-muted)]">
                          {st.theme} · {st.readingTimeMin} min read
                        </span>
                        <h3 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                          {st.title}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)]">
                          Key metrics: {st.keyStats.join(' · ')}
                        </p>
                      </div>
                      <Link
                        to={`/stories/${st.slug}`}
                        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                      >
                        Story Preview
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </Link>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Container>
      </SectionBand>

      {/* Section 10: Prepare for Your Future (Career Navigator Preview) */}
      <SectionBand surface="recessed" id="prepare-future">
        <Container variant="story">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[var(--accent-secondary)] uppercase">
                <Compass aria-hidden="true" className="h-4 w-4" />
                Personal Exploration · Private Career Navigator (Coming Soon)
              </span>
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                Explore what changing skills mean for you—without fake career scores
              </h2>
              <p className="editorial-measure text-base text-[var(--text-secondary)]">
                Our upcoming browser-only Career Navigator helps you connect your role and
                interests to report-backed skill shifts privately on your device—keeping verified WEF
                statistics strictly separate from educational guidance and never inventing job-security scores.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/discover"
                  className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary)] px-4 text-sm font-semibold text-[var(--text-inverse)] no-underline shadow-[var(--shadow-subtle)] hover:bg-[var(--accent-primary-hover)]"
                >
                  Explore Guided Tracks Now
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <Link
                  to="/career-navigator"
                  className="inline-flex min-h-10 items-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)] no-underline hover:bg-[var(--state-hover)]"
                >
                  View Career Navigator Preview
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </SectionBand>

      {/* Section 11: Research Transparency & Independent Attribution */}
      <SectionBand surface="primary" id="transparency">
        <Container variant="explorer">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-3 lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--data-growth)] uppercase">
                <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                Research Transparency &amp; Independent Identity
              </div>
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                Every statistic traces back to the 345-page source report—with caveats intact
              </h2>
              <p className="editorial-measure text-sm leading-relaxed text-[var(--text-secondary)]">
                FutureWork 2032 is an independent educational data-journalism project and is{' '}
                <strong>not</strong> affiliated with the World Economic Forum. Estimates recovered
                from chart geometry or colour scales stay marked with <code>~</code>, and public
                deployment remains gated on source reuse permissions (<code>VL-001</code>).
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold">
                <Link to="/overview" className="text-[var(--accent-primary)] no-underline hover:underline">
                  Global Employment Overview →
                </Link>
                <Link to="/discover" className="text-[var(--accent-primary)] no-underline hover:underline">
                  Discover Hub →
                </Link>
                <Link to="/about" className="text-[var(--accent-primary)] no-underline hover:underline">
                  About &amp; Permissions →
                </Link>
                <Link to="/sources" className="text-[var(--accent-primary)] no-underline hover:underline">
                  Sources &amp; Ledger Preview →
                </Link>
              </div>
            </div>

            <dl className="grid grid-cols-3 gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 text-center shadow-[var(--shadow-subtle)] lg:col-span-5">
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Source pages accounted</dt>
                <dd className="font-tabular mt-1 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                  345
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Validated datapoints</dt>
                <dd className="font-tabular mt-1 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                  29,265
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Logged caveats (VL)</dt>
                <dd className="font-tabular mt-1 text-2xl font-bold text-[var(--data-estimated)] sm:text-3xl">
                  21
                </dd>
              </div>
            </dl>
          </div>
        </Container>
      </SectionBand>
    </>
  );
}
