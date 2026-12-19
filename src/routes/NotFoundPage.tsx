import { ArrowLeft, Compass } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Container, SectionBand } from '@/components/layout/Container';

export function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <SectionBand surface="canvas" bordered={false}>
      <Container variant="story">
        <div className="space-y-5 py-8">
          <span className="font-mono text-xs font-semibold text-[var(--data-warning)] uppercase">
            404 · Route Not Found
          </span>
          <h1 className="font-editorial text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
            We couldn&apos;t find that page
          </h1>
          <p className="editorial-measure text-base text-[var(--text-secondary)]">
            No FutureWork 2032 route matches{' '}
            <code className="rounded bg-[var(--bg-recessed)] px-1.5 py-0.5 font-mono text-sm">
              {pathname}
            </code>
            . If you followed an outdated bookmark, try using Global Search (<kbd>⌘K</kbd>) or
            returning home.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/"
              className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-4 text-sm font-medium text-[var(--text-inverse)] no-underline hover:bg-[var(--accent-primary-hover)]"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Return Home
            </Link>
            <Link
              to="/economies"
              className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] no-underline hover:bg-[var(--state-hover)]"
            >
              <Compass aria-hidden="true" className="h-4 w-4" />
              Browse Economies
            </Link>
          </div>
        </div>
      </Container>
    </SectionBand>
  );
}
