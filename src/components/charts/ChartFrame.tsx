import { BarChart3, Table2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { ChartDataTable, type DataTableColumn } from '@/components/charts/ChartDataTable';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { EmptyState, ErrorFallback, SkeletonBlock } from '@/components/feedback/FeedbackStates';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { PrecisionClass, ProvenanceRecord } from '@/types';

interface ChartFrameProps<T> {
  id?: string;
  question: string;
  takeaway: string | { eli5?: string; simplified: string; detailed?: string };
  unitAndHorizon: string;
  precision: PrecisionClass | 'mixed';
  uncertainty?: string | null;
  mixedDetails?: string;
  provenanceRecords: ProvenanceRecord[];
  accessibleSummary: string;
  controls?: ReactNode;
  legend?: ReactNode;
  children: ReactNode;
  tableRows?: T[];
  tableColumns?: DataTableColumn<T>[];
  getRowKey?: (row: T, index: number) => string;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyMessage?: string;
  onResetEmpty?: () => void;
  error?: string | null;
  onRetry?: () => void;
}

export function ChartFrame<T>({
  id,
  question,
  takeaway,
  unitAndHorizon,
  precision,
  uncertainty,
  mixedDetails,
  provenanceRecords,
  accessibleSummary,
  controls,
  legend,
  children,
  tableRows,
  tableColumns,
  getRowKey,
  isLoading = false,
  isEmpty = false,
  emptyMessage = 'No matching data points for the active filters.',
  onResetEmpty,
  error,
  onRetry,
}: ChartFrameProps<T>) {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const level = usePreferencesStore((s) => s.explanationLevel);

  const resolvedTakeaway =
    typeof takeaway === 'string'
      ? takeaway
      : level === 'eli5'
        ? takeaway.eli5 ?? takeaway.simplified
        : level === 'detailed'
          ? takeaway.detailed ?? takeaway.simplified
          : takeaway.simplified;

  const canShowTable = Boolean(tableRows && tableColumns && getRowKey);

  return (
    <figure
      id={id}
      className="editorial-surface-clean scroll-mt-24 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] border-t-2 border-t-[var(--border-ink)] p-4 sm:p-6"
    >
      <figcaption className="space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h3 className="font-editorial text-lg font-semibold leading-snug text-[var(--text-primary)] sm:text-xl">
              {question}
            </h3>
            <p className="editorial-measure text-sm text-[var(--text-secondary)]">
              {resolvedTakeaway}
            </p>
          </div>

          {canShowTable && (
            <div
              role="group"
              aria-label="Visualization display format"
              className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-0.5"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'chart'}
                onClick={() => setViewMode('chart')}
                className={`inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-xs)] px-2.5 text-xs font-medium ${
                  viewMode === 'chart'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <BarChart3 aria-hidden="true" className="h-3.5 w-3.5" />
                Chart
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'table'}
                onClick={() => setViewMode('table')}
                className={`inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-xs)] px-2.5 text-xs font-medium ${
                  viewMode === 'table'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Table2 aria-hidden="true" className="h-3.5 w-3.5" />
                Data Table
              </button>
            </div>
          )}
        </div>

        {(controls || legend) && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {controls && <div className="flex flex-wrap items-center gap-2">{controls}</div>}
            {legend && <div className="flex flex-wrap items-center gap-3 text-xs">{legend}</div>}
          </div>
        )}
      </figcaption>

      <p className="sr-only">{accessibleSummary}</p>

      <div className="mt-4">
        {isLoading ? (
          <SkeletonBlock heightClass="h-72" label="Loading chart data" />
        ) : error ? (
          <ErrorFallback message={error} onRetry={onRetry} />
        ) : isEmpty ? (
          <EmptyState
            title="No data matches selection"
            description={emptyMessage}
            actionLabel={onResetEmpty ? 'Reset filters' : undefined}
            onAction={onResetEmpty}
          />
        ) : viewMode === 'table' && canShowTable ? (
          <ChartDataTable
            caption={`${question} — data table`}
            rows={tableRows!}
            columns={tableColumns!}
            getRowKey={getRowKey!}
          />
        ) : (
          children
        )}
      </div>

      <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
        <div className="flex flex-wrap items-center gap-2">
          <span>{unitAndHorizon}</span>
          <span aria-hidden="true">·</span>
          <PrecisionBadge
            precision={precision}
            uncertainty={uncertainty}
            mixedDetails={mixedDetails}
            compact
          />
        </div>
        <SourceCitation records={provenanceRecords} />
      </footer>
    </figure>
  );
}
