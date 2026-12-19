import { Container, SectionBand } from '@/components/layout/Container';
import { StatusBanner } from '@/components/feedback/FeedbackStates';

export function AboutPage() {
  return (
    <SectionBand surface="canvas" bordered={false}>
      <Container variant="story">
        <div className="space-y-6">
          <h1 className="font-editorial text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
            About FutureWork 2032 & Permissions
          </h1>

          <p className="editorial-measure text-base text-[var(--text-secondary)]">
            FutureWork 2032 is an independent educational data-journalism platform built to make
            findings from the 345-page World Economic Forum <em>Future of Jobs Report 2027</em>{' '}
            (December 2026 edition) understandable for students, workers, job seekers, educators, and
            researchers.
          </p>

          <StatusBanner tone="caution" title="Independent Educational Status & Copyright Notice (VL-001)">
            This platform is <strong>not</strong> affiliated with, sponsored by, or endorsed by the
            World Economic Forum. Public deployment of derivative visualizations and datasets
            remains subject to source publication copyright and data-reuse permissions.
          </StatusBanner>

          <div className="space-y-3 border-t border-[var(--border-subtle)] pt-5 text-sm text-[var(--text-secondary)]">
            <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
              Privacy & Transparency Guarantees
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Zero user accounts, server analytics, cookies, or tracking pixels.</li>
              <li>Reading level, theme, and bookmarks persist locally inside your own browser.</li>
              <li>
                All extracted values preserve exact source pages, units, denominators, and documented
                uncertainty (`~` geometry/colour bounds) rather than silent interpolation.
              </li>
            </ul>
          </div>
        </div>
      </Container>
    </SectionBand>
  );
}
