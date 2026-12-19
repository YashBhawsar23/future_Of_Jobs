import { ChevronLeft, ChevronRight, LayoutGrid, List } from 'lucide-react';
import { useMemo, useState } from 'react';

export type DirectoryViewMode = 'cards' | 'compact';

/**
 * Reusable filter-aware client pagination hook designed for Stage 6 (25 trends,
 * 158 occupations, 34 skills) and Stage 7A/7B (55 economies, 9 regions, 28 industries).
 * Resets synchronously when filterKey changes without cascading effect re-renders.
 */
export function useDirectoryPagination<T>(
  items: T[],
  pageSize: number,
  filterKey: string,
) {
  const [navState, setNavState] = useState<{
    filterKey: string;
    page: number;
    showAll: boolean;
  }>({ filterKey, page: 1, showAll: false });

  const isSynced = navState.filterKey === filterKey;
  const page = isSynced ? navState.page : 1;
  const showAll = isSynced ? navState.showAll : false;

  const setPage = (nextPage: number) => {
    setNavState({ filterKey, page: nextPage, showAll });
  };

  const setShowAll = (updater: boolean | ((prev: boolean) => boolean)) => {
    const nextShow = typeof updater === 'function' ? updater(showAll) : updater;
    setNavState({ filterKey, page: 1, showAll: nextShow });
  };

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);

  const visibleItems = useMemo(() => {
    if (showAll) return items;
    const start = (safePage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, pageSize, safePage, showAll]);

  const rangeStart = totalItems === 0 ? 0 : showAll ? 1 : (safePage - 1) * pageSize + 1;
  const rangeEnd = totalItems === 0 ? 0 : showAll ? totalItems : Math.min(totalItems, safePage * pageSize);

  return {
    page: safePage,
    setPage,
    showAll,
    setShowAll,
    totalItems,
    totalPages,
    visibleItems,
    rangeStart,
    rangeEnd,
  };
}

interface ExplorerDirectoryToolbarProps {
  entityPluralLabel: string;
  rangeStart: number;
  rangeEnd: number;
  totalItems: number;
  viewMode: DirectoryViewMode;
  onViewModeChange: (next: DirectoryViewMode) => void;
  showAll: boolean;
  onToggleShowAll: () => void;
  pageSize: number;
}

export function ExplorerDirectoryToolbar({
  entityPluralLabel,
  rangeStart,
  rangeEnd,
  totalItems,
  viewMode,
  onViewModeChange,
  showAll,
  onToggleShowAll,
  pageSize,
}: ExplorerDirectoryToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs">
      <p role="status" aria-live="polite" className="text-[var(--text-secondary)]">
        Showing{' '}
        <strong className="font-tabular text-[var(--text-primary)]">
          {totalItems === 0 ? '0' : `${rangeStart}–${rangeEnd}`}
        </strong>{' '}
        of <strong className="font-tabular text-[var(--text-primary)]">{totalItems}</strong>{' '}
        {entityPluralLabel}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        {totalItems > pageSize && (
          <button
            type="button"
            onClick={onToggleShowAll}
            className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-medium text-[var(--accent-primary)] hover:border-[var(--accent-primary)]"
          >
            {showAll ? `Show ${pageSize} per page` : `View all ${totalItems}`}
          </button>
        )}

        <div
          role="group"
          aria-label="Directory layout view"
          className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-0.5"
        >
          <button
            type="button"
            aria-pressed={viewMode === 'cards'}
            onClick={() => onViewModeChange('cards')}
            className={`inline-flex items-center gap-1 rounded-[var(--radius-xs)] px-2 py-1 font-medium ${
              viewMode === 'cards'
                ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-[var(--shadow-subtle)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <LayoutGrid aria-hidden="true" className="h-3.5 w-3.5" />
            Cards
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'compact'}
            onClick={() => onViewModeChange('compact')}
            className={`inline-flex items-center gap-1 rounded-[var(--radius-xs)] px-2 py-1 font-medium ${
              viewMode === 'compact'
                ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-[var(--shadow-subtle)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <List aria-hidden="true" className="h-3.5 w-3.5" />
            Compact list
          </button>
        </div>
      </div>
    </div>
  );
}

interface ExplorerDirectoryPaginationProps {
  page: number;
  totalPages: number;
  showAll: boolean;
  onPageChange: (nextPage: number) => void;
  entityPluralLabel: string;
}

export function ExplorerDirectoryPagination({
  page,
  totalPages,
  showAll,
  onPageChange,
  entityPluralLabel,
}: ExplorerDirectoryPaginationProps) {
  if (showAll || totalPages <= 1) return null;

  const pageNumbers: (number | 'ellipsis-left' | 'ellipsis-right')[] = [];
  for (let p = 1; p <= totalPages; p += 1) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) {
      pageNumbers.push(p);
    } else if (p < page && pageNumbers[pageNumbers.length - 1] !== 'ellipsis-left') {
      pageNumbers.push('ellipsis-left');
    } else if (p > page && pageNumbers[pageNumbers.length - 1] !== 'ellipsis-right') {
      pageNumbers.push('ellipsis-right');
    }
  }

  return (
    <nav
      aria-label={`Pagination for ${entityPluralLabel}`}
      className="flex flex-wrap items-center justify-between gap-3 pt-2"
    >
      <span className="font-tabular text-xs text-[var(--text-muted)]">
        Page {page} of {totalPages}
      </span>

      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          className="inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-45 hover:border-[var(--border-strong)]"
        >
          <ChevronLeft aria-hidden="true" className="h-3.5 w-3.5" />
          Previous
        </button>

        {pageNumbers.map((tok) =>
          typeof tok === 'string' ? (
            <span key={tok} className="px-1.5 text-xs text-[var(--text-muted)]">
              …
            </span>
          ) : (
            <button
              key={tok}
              type="button"
              aria-current={tok === page ? 'page' : undefined}
              onClick={() => onPageChange(tok)}
              className={`font-tabular min-h-9 min-w-9 rounded-[var(--radius-sm)] border px-2 text-xs font-semibold ${
                tok === page
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tok}
            </button>
          ),
        )}

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          className="inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-45 hover:border-[var(--border-strong)]"
        >
          Next
          <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </div>
    </nav>
  );
}
