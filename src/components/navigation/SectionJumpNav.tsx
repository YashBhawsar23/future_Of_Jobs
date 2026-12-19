export interface JumpNavItem {
  id: string;
  label: string;
}

interface SectionJumpNavProps {
  items: JumpNavItem[];
  activeId?: string;
  sticky?: boolean;
}

/**
 * Accessible horizontal section jump rail for long research views.
 * Uses plain anchor links without scroll-hijacking.
 */
export function SectionJumpNav({ items, activeId, sticky = false }: SectionJumpNavProps) {
  return (
    <nav
      aria-label="On this page"
      className={`${
        sticky ? 'sticky top-[57px] z-20 shadow-[var(--shadow-subtle)] lg:top-[65px] ' : ''
      }border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-sm`}
    >
      <div className="mx-auto flex max-w-[1280px] items-center gap-2 overflow-x-auto px-4 py-2.5 sm:px-6 md:px-8 lg:px-10">
        <span className="shrink-0 text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
          Jump to:
        </span>
        <ul className="flex items-center gap-1.5">
          {items.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id} className="shrink-0">
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={`inline-flex min-h-8 items-center rounded-[var(--radius-pill)] border px-3 py-1 text-xs font-medium whitespace-nowrap no-underline transition-colors ${
                    isActive
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-semibold text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
