import { ArrowLeft, Calendar, Layers } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Container, SectionBand } from '@/components/layout/Container';
import { StatusBanner } from '@/components/feedback/FeedbackStates';
import { CANONICAL_ROUTES } from '@/config/routes';

interface PlaceholderPageProps {
  routeId: string;
}

export function PlaceholderPage({ routeId }: PlaceholderPageProps) {
  const { pathname } = useLocation();
  const params = useParams();
  const routeSpec = CANONICAL_ROUTES.find((r) => r.routeId === routeId);

  const paramPairs = Object.entries(params).filter(([, v]) => Boolean(v));

  return (
    <SectionBand surface="canvas" bordered={false}>
      <Container variant="story">
        <div className="space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
              <Calendar aria-hidden="true" className="h-3.5 w-3.5" />
              Scheduled for {routeSpec?.plannedStage ?? 'Upcoming Stage'} · Upcoming Module Preview
            </span>
            <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              {(routeSpec?.titleTemplate.split(' | ')[0] ?? 'Upcoming Module').replace(
                /\{\{[^}]+\}\}/g,
                paramPairs[0]?.[1] ?? 'Module',
              )}
            </h1>
            <p className="editorial-measure text-base text-[var(--text-secondary)]">
              {routeSpec?.purpose ??
                'This planned FutureWork 2032 route is scheduled for implementation in an upcoming release stage.'}
            </p>
          </div>

          <StatusBanner tone="info" title="Upcoming Module Preview — Scheduled in Roadmap">
            Existing research explorers (Home, Discover, Global Overview, Forces of Change, Jobs,
            Skills, AI &amp; Automation, Economies, Regions, Industries, and Clusters) are live now.
            Dedicated interactive experiences for{' '}
            <code className="font-mono text-xs">{pathname}</code> will launch in{' '}
            <strong>{routeSpec?.plannedStage ?? 'a subsequent stage'}</strong>.
          </StatusBanner>

          {paramPairs.length > 0 && (
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm">
              <p className="font-semibold text-[var(--text-primary)]">Resolved Route Parameters</p>
              <dl className="mt-2 grid grid-cols-2 gap-2 text-xs">
                {paramPairs.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="font-mono text-[var(--text-muted)]">:{k}</dt>
                    <dd className="font-mono text-[var(--text-primary)]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {routeSpec && (
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Layers aria-hidden="true" className="h-4 w-4 text-[var(--accent-primary)]" />
                <span>Verified Stage 2 Dataset Bindings ({routeSpec.routeId})</span>
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Source scope: {routeSpec.sourceCoverage}
              </p>
              <ul className="mt-3 space-y-1">
                {routeSpec.requiredDataFiles.map((file) => (
                  <li key={file} className="font-mono text-xs text-[var(--text-secondary)]">
                    · {file}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/"
              className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] no-underline hover:bg-[var(--state-hover)]"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Back to Foundation Home
            </Link>
            {(import.meta.env.DEV || import.meta.env.VITE_ENABLE_SHOWCASE === 'true') && (
              <Link
                to="/dev/design-system"
                className="inline-flex min-h-10 items-center rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-4 text-sm font-medium text-[var(--text-inverse)] no-underline hover:bg-[var(--accent-primary-hover)]"
              >
                Inspect Dev Showcase & Live Data Preview
              </Link>
            )}
          </div>
        </div>
      </Container>
    </SectionBand>
  );
}
