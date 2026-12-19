import {
  Bookmark,
  ChevronDown,
  Menu,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Container } from '@/components/layout/Container';
import { IconButton } from '@/components/ui/Button';
import { SegmentedControl } from '@/components/ui/Controls';
import { Accordion, Drawer } from '@/components/ui/Disclosure';
import { NAVIGATION_SPEC } from '@/config/routes';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import { useUiStore } from '@/stores/useUiStore';
import type { ExplanationLevel } from '@/types';

const LEVEL_OPTIONS: {
  value: ExplanationLevel;
  label: string;
  shortLabel: string;
  ariaLabel: string;
  title: string;
}[] = [
  {
    value: 'eli5',
    label: 'Easy',
    shortLabel: 'Easy',
    ariaLabel: 'Easy — Explain simply',
    title: 'Easy — Explain simply',
  },
  {
    value: 'simplified',
    label: 'Standard',
    shortLabel: 'Std',
    ariaLabel: 'Standard — Everyday explanation',
    title: 'Standard — Everyday explanation',
  },
  {
    value: 'detailed',
    label: 'Detailed',
    shortLabel: 'Detail',
    ariaLabel: 'Detailed — Research and methodology',
    title: 'Detailed — Research and methodology',
  },
];

const UPCOMING_HREFS = new Set([
  '/transitions',
  '/workforce',
  '/compare',
  '/career-navigator',
  '/stories',
  '/report',
  '/glossary',
  '/methodology',
  '/sources',
  '/search',
]);

export function SiteHeader() {
  const {
    resolvedTheme,
    toggleTheme,
    explanationLevel,
    setExplanationLevel,
    bookmarks,
  } = usePreferencesStore();
  const {
    isExploreMenuOpen,
    setExploreMenuOpen,
    isMobileDrawerOpen,
    setMobileDrawerOpen,
    setSearchModalOpen,
  } = useUiStore();

  const exploreBtnRef = useRef<HTMLButtonElement>(null);
  const megaMenuRef = useRef<HTMLDivElement>(null);

  const exploreItem = NAVIGATION_SPEC.header.primaryNav.find((n) => n.id === 'nav-explore');
  const exploreGroups = exploreItem?.groups ?? [];

  const isApplePlatform =
    typeof navigator !== 'undefined' &&
    /Mac|iPhone|iPad|iPod/i.test(`${navigator.platform ?? ''} ${navigator.userAgent ?? ''}`);
  const shortcutLabel = isApplePlatform ? '⌘K' : 'Ctrl+K';

  useEffect(() => {
    if (!isExploreMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExploreMenuOpen(false);
        exploreBtnRef.current?.focus();
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        megaMenuRef.current &&
        !megaMenuRef.current.contains(e.target as Node) &&
        !exploreBtnRef.current?.contains(e.target as Node)
      ) {
        setExploreMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isExploreMenuOpen, setExploreMenuOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-sm">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Container variant="wide">
        <div className="flex h-14 items-center justify-between gap-3 lg:h-16">
          {/* Brand */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              to="/"
              onClick={() => setExploreMenuOpen(false)}
              className="flex min-w-0 items-center gap-2 text-[var(--text-primary)] no-underline sm:gap-2.5"
            >
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent-primary)] text-[var(--text-inverse)] shadow-[var(--shadow-subtle)]"
              >
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
                  <rect x="3" y="14" width="4" height="7" rx="1" fill="currentColor" opacity="0.65" />
                  <rect x="10" y="9" width="4" height="12" rx="1" fill="currentColor" opacity="0.85" />
                  <rect x="17" y="4" width="4" height="17" rx="1" fill="currentColor" />
                </svg>
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-editorial text-base font-semibold tracking-tight whitespace-nowrap sm:text-lg">
                  FutureWork 2032
                </span>
                <span className="hidden text-[10px] font-medium tracking-wider text-[var(--text-muted)] uppercase sm:block">
                  Global Jobs Intelligence
                </span>
              </span>
            </Link>
            <span className="hidden shrink-0 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-[var(--text-secondary)] 2xl:inline-block">
              Independent Research
            </span>
          </div>

          {/* Primary 5-Slot Navigation (Desktop >= 1024px) */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            <NavLink
              to="/discover"
              className={({ isActive }) =>
                `rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--state-hover)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              Discover
            </NavLink>

            <button
              ref={exploreBtnRef}
              type="button"
              aria-expanded={isExploreMenuOpen}
              aria-controls="explore-mega-menu"
              onClick={() => setExploreMenuOpen(!isExploreMenuOpen)}
              className={`inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                isExploreMenuOpen
                  ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--state-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>Explore</span>
              <ChevronDown
                aria-hidden="true"
                className={`h-3.5 w-3.5 transition-transform duration-[var(--motion-instant)] ${
                  isExploreMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <NavLink
              to="/career-navigator"
              title="Upcoming interactive module preview"
              className={({ isActive }) =>
                `rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--state-hover)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              Career Navigator
              <span className="ml-1.5 hidden rounded bg-[var(--bg-recessed)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)] xl:inline">
                Soon
              </span>
            </NavLink>

            <NavLink
              to="/stories"
              title="Upcoming visual stories module preview"
              className={({ isActive }) =>
                `rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--state-hover)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              Stories
              <span className="ml-1.5 hidden rounded bg-[var(--bg-recessed)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)] xl:inline">
                Soon
              </span>
            </NavLink>

            <NavLink
              to="/report"
              title="Upcoming full report library preview"
              className={({ isActive }) =>
                `rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--state-hover)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              Report
              <span className="ml-1.5 hidden rounded bg-[var(--bg-recessed)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)] xl:inline">
                Soon
              </span>
            </NavLink>
          </nav>

          {/* Utility Controls */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              title={`Search FutureWork 2032 (${shortcutLabel})`}
              onClick={() => setSearchModalOpen(true)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] sm:px-2.5"
            >
              <Search aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span className="sr-only sm:not-sr-only">Search</span>
              <kbd
                aria-hidden="true"
                className="hidden rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)] md:inline"
              >
                {shortcutLabel}
              </kbd>
            </button>

            <div className="hidden md:block" title="Set global reading level for all pages">
              <SegmentedControl
                label="Global reading level across all pages"
                value={explanationLevel}
                options={LEVEL_OPTIONS}
                onChange={setExplanationLevel}
                size="sm"
              />
            </div>

            <Link
              to="/bookmarks"
              aria-label={`Saved bookmarks (${bookmarks.length})`}
              className="relative hidden h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-secondary)] hover:bg-[var(--state-hover)] hover:text-[var(--text-primary)] sm:inline-flex"
            >
              <Bookmark aria-hidden="true" className="h-4 w-4" />
              {bookmarks.length > 0 && (
                <span className="font-tabular absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent-primary)] px-1 text-[10px] font-semibold text-[var(--text-inverse)]">
                  {bookmarks.length}
                </span>
              )}
            </Link>

            <IconButton
              label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
              onClick={toggleTheme}
            >
              {resolvedTheme === 'dark' ? (
                <Sun aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Moon aria-hidden="true" className="h-4 w-4" />
              )}
            </IconButton>

            <IconButton
              label="Open navigation menu"
              className="lg:hidden"
              onClick={() => setMobileDrawerOpen(true)}
            >
              <Menu aria-hidden="true" className="h-5 w-5" />
            </IconButton>
          </div>
        </div>
      </Container>

      {/* Mobile Sticky Reading-Level Utility Strip (<768px) */}
      <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 px-3 py-1.5 md:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            Reading level
          </span>
          <SegmentedControl
            label="Mobile global reading level"
            value={explanationLevel}
            options={LEVEL_OPTIONS}
            onChange={setExplanationLevel}
            size="sm"
            compactLabels
          />
        </div>
      </div>

      {/* Desktop 3-Column Explore Mega-Menu */}
      {isExploreMenuOpen && (
        <div
          id="explore-mega-menu"
          ref={megaMenuRef}
          className="hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-6 shadow-[var(--shadow-popover)] lg:block"
        >
          <Container variant="wide">
            <div className="grid grid-cols-3 gap-8">
              {exploreGroups.map((group) => (
                <div key={group.groupId}>
                  <p className="mb-3 text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    {group.title}
                  </p>
                  <ul className="space-y-1.5">
                    {group.items.map((item) => (
                      <li key={item.href}>
                        <Link
                          to={item.href}
                          onClick={() => setExploreMenuOpen(false)}
                          className="block rounded-[var(--radius-sm)] px-2.5 py-2 no-underline transition-colors hover:bg-[var(--state-hover)]"
                        >
                          <span className="flex items-center justify-between gap-2 text-sm font-medium text-[var(--text-primary)]">
                            <span>{item.label}</span>
                            {UPCOMING_HREFS.has(item.href) && (
                              <span className="rounded-[var(--radius-xs)] bg-[var(--bg-recessed)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                                Upcoming
                              </span>
                            )}
                          </span>
                          <span className="block text-xs text-[var(--text-secondary)]">
                            {item.summary}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Container>

      {/* Mobile Sticky Reading-Level Utility Strip (<768px) */}
      <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 px-3 py-1.5 md:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            Reading level
          </span>
          <SegmentedControl
            label="Mobile global reading level"
            value={explanationLevel}
            options={LEVEL_OPTIONS}
            onChange={setExplanationLevel}
            size="sm"
            compactLabels
          />
        </div>
      </div>
        </div>
      )}

      {/* Mobile Slide-Over Navigation Drawer */}
      <Drawer
        open={isMobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        title="Navigate FutureWork 2032"
        side="right"
      >
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--bg-recessed)] p-3">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Reading Level</span>
            <SegmentedControl
              label="Mobile reading level"
              value={explanationLevel}
              options={LEVEL_OPTIONS}
              onChange={setExplanationLevel}
              size="sm"
            />
          </div>

          <nav aria-label="Mobile quick links" className="space-y-1">
            {[
              { label: 'Discover', to: '/discover' },
              { label: 'Career Navigator', to: '/career-navigator' },
              { label: 'Interactive Stories', to: '/stories' },
              { label: 'Report Library', to: '/report' },
              { label: `Bookmarks (${bookmarks.length})`, to: '/bookmarks' },
            ].map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileDrawerOpen(false)}
                className="flex min-h-11 items-center justify-between gap-2 rounded-[var(--radius-sm)] px-3 text-sm font-medium text-[var(--text-primary)] no-underline hover:bg-[var(--state-hover)]"
              >
                <span>{link.label}</span>
                {UPCOMING_HREFS.has(link.to) && (
                  <span className="rounded-[var(--radius-xs)] bg-[var(--bg-recessed)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                    Upcoming
                  </span>
                )}
              </Link>
            ))}
          </nav>

          <div className="border-t border-[var(--border-subtle)] pt-2">
            {exploreGroups.map((group, idx) => (
              <Accordion key={group.groupId} title={group.title} defaultOpen={idx === 0}>
                <ul className="space-y-1 pl-1">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        to={item.href}
                        onClick={() => setMobileDrawerOpen(false)}
                        className="flex min-h-10 flex-col justify-center rounded-[var(--radius-sm)] px-2 py-1.5 no-underline hover:bg-[var(--state-hover)]"
                      >
                        <span className="flex items-center justify-between gap-2 text-sm font-medium text-[var(--text-primary)]">
                          <span>{item.label}</span>
                          {UPCOMING_HREFS.has(item.href) && (
                            <span className="rounded-[var(--radius-xs)] bg-[var(--bg-recessed)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                              Upcoming
                            </span>
                          )}
                        </span>
                        <span className="text-xs text-[var(--text-muted)]">{item.summary}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Accordion>
            ))}
          </div>

          <p className="rounded-[var(--radius-sm)] bg-[var(--bg-recessed)] p-3 text-xs text-[var(--text-secondary)]">
            {NAVIGATION_SPEC.mobileDrawer.independentDisclaimer}
          </p>
        </div>
      </Drawer>
    </header>
  );
}
