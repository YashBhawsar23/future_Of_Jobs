import { ChevronRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Container } from '@/components/layout/Container';
import { buildBreadcrumbs } from '@/config/routes';

export function BreadcrumbTrail() {
  const { pathname } = useLocation();
  const crumbs = buildBreadcrumbs(pathname);

  if (crumbs.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
      <Container variant="wide">
        <ol className="flex flex-wrap items-center gap-1.5 py-2.5 text-xs text-[var(--text-secondary)]">
          {crumbs.map((c, idx) => {
            const isLast = idx === crumbs.length - 1;
            return (
              <li key={`${c.label}-${idx}`} className="flex items-center gap-1.5">
                {idx > 0 && <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 text-[var(--text-muted)]" />}
                {c.href && !isLast ? (
                  <Link
                    to={c.href}
                    className="rounded-[var(--radius-xs)] px-1 py-0.5 text-[var(--text-secondary)] no-underline hover:text-[var(--accent-primary)] hover:underline"
                  >
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="font-medium text-[var(--text-primary)]">
                    {c.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </Container>
    </nav>
  );
}
