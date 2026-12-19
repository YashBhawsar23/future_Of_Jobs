import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { useMemo, useState } from 'react';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  sortValue?: (row: T) => number | string | null;
  render: (row: T) => React.ReactNode;
}

interface ChartDataTableProps<T> {
  caption: string;
  rows: T[];
  columns: DataTableColumn<T>[];
  getRowKey: (row: T, index: number) => string;
  maxHeightClass?: string;
}

export function ChartDataTable<T>({
  caption,
  rows,
  columns,
  getRowKey,
  maxHeightClass = 'max-h-96',
}: ChartDataTableProps<T>) {
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const sortedRows = useMemo(() => {
    if (!sortCol) return rows;
    const col = columns.find((c) => c.key === sortCol);
    if (!col?.sortValue) return rows;
    return [...rows].sort((a, b) => {
      const av = col.sortValue!(a);
      const bv = col.sortValue!(b);
      if (av === null && bv === null) return 0;
      if (av === null) return 1;
      if (bv === null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [rows, columns, sortCol, sortDir]);

  const toggleSort = (key: string) => {
    if (sortCol === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(key);
      setSortDir('desc');
    }
  };

  return (
    <div
      aria-label={`${caption} scrollable data table`}
      className={`overflow-auto rounded-[var(--radius-sm)] border border-[var(--border-subtle)] ${maxHeightClass}`}
    >
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 z-10 bg-[var(--bg-recessed)] text-xs font-semibold text-[var(--text-secondary)]">
          <tr>
            {columns.map((col, idx) => {
              const isSorted = sortCol === col.key;
              const ariaSort = isSorted
                ? sortDir === 'asc'
                  ? 'ascending'
                  : 'descending'
                : col.sortValue
                  ? 'none'
                  : undefined;

              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={ariaSort}
                  className={`border-b border-[var(--border-subtle)] px-3 py-2.5 whitespace-nowrap ${
                    idx === 0 ? 'sticky left-0 z-20 bg-[var(--bg-recessed)]' : ''
                  } ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                >
                  {col.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className={`inline-flex items-center gap-1 hover:text-[var(--text-primary)] ${
                        col.align === 'right' ? 'flex-row-reverse' : ''
                      }`}
                    >
                      <span>{col.header}</span>
                      {isSorted ? (
                        sortDir === 'asc' ? (
                          <ArrowUp aria-hidden="true" className="h-3 w-3" />
                        ) : (
                          <ArrowDown aria-hidden="true" className="h-3 w-3" />
                        )
                      ) : (
                        <ArrowUpDown aria-hidden="true" className="h-3 w-3 opacity-60" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {sortedRows.map((row, rIdx) => (
            <tr key={getRowKey(row, rIdx)} className="hover:bg-[var(--state-hover)]">
              {columns.map((col, cIdx) => (
                <td
                  key={col.key}
                  className={`px-3 py-2 text-sm text-[var(--text-primary)] ${
                    cIdx === 0
                      ? 'sticky left-0 bg-[var(--bg-surface)] font-medium'
                      : ''
                  } ${col.align === 'right' ? 'font-tabular text-right whitespace-nowrap' : ''}`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
