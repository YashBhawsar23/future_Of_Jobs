import { Link } from 'react-router-dom';
import { Container } from '@/components/layout/Container';
import { NAVIGATION_SPEC } from '@/config/routes';
import { useUiStore } from '@/stores/useUiStore';

const UPCOMING_HREFS = new Set<string>();

export function SiteFooter() {
  const { columns, attributionNotice } = NAVIGATION_SPEC.footer;
  const setSearchModalOpen = useUiStore((s) => s.setSearchModalOpen);
  return (
    <footer className="editorial-paper-band editorial-rule-double py-10 text-sm sm:py-14">
      <Container variant="wide">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
          <div>
            <p className="font-editorial text-2xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl">
              FutureWork 2032
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              An independent educational publication exploring the future of work
            </p>
          </div>
          <p className="text-[11px] font-semibold tracking-[0.08em] text-[var(--text-muted)] uppercase">
            WEF Future of Jobs Report 2027 · 2027–2032
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6 sm:gap-8 md:grid-cols-4">
          {columns.map((col) => (
            <div key={col.title} className="min-w-0">
              <h2 className="text-[11px] font-bold tracking-[0.09em] text-[var(--text-primary)] uppercase">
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
