import { Link } from 'react-router-dom';
import { Container } from '@/components/layout/Container';
import { NAVIGATION_SPEC } from '@/config/routes';
import { useUiStore } from '@/stores/useUiStore';

const UPCOMING_HREFS = new Set([
  '/compare',
  '/career-navigator',
  '/report',
  '/glossary',
  '/methodology',
  '/sources',
]);

export function SiteFooter() {
  const { columns, attributionNotice } = NAVIGATION_SPEC.footer;
  const setSearchModalOpen = useUiStore((s) => s.setSearchModalOpen);
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-8 text-sm sm:py-12">
      <Container variant="wide">
        <div className="grid grid-cols-2 gap-6 sm:gap-8 md:grid-cols-4">
          {columns.map((col) => (
            <div key={col.title} className="min-w-0">
              <h2 className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                {col.title}
              </h2>
              <ul className="mt-3 space-y-2">
                {col.links.map((link) => (
                  <li key={link.href} className="min-w-0">
                    {link.href === '/search' ? (
                      <button
                        type="button"
                        onClick={() => setSearchModalOpen(true)}
                        className="inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 text-left text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)] hover:underline"
                      >
                        <span>{link.label}</span>
                      </button>
                    ) : (
                      <Link
                        to={link.href}
                        className="inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--accent-primary)] hover:underline"
                      >
                        <span>{link.label}</span>
                        {UPCOMING_HREFS.has(link.href) && (
                          <span className="rounded-[var(--radius-xs)] bg-[var(--bg-recessed)] px-1 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                            Upcoming
                          </span>
                        )}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-[var(--border-subtle)] pt-6 text-xs leading-relaxed text-[var(--text-muted)]">
          <p className="max-w-4xl">{attributionNotice}</p>
        </div>
      </Container>
    </footer>
  );
}
