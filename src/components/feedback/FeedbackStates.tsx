import { AlertTriangle, Info, RefreshCw, SearchX } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';

export function LoadingSpinner({ label = 'Loading validated research data...' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-sm text-[var(--text-secondary)]" role="status">
      <span
        aria-hidden="true"
        className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--border-strong)] border-t-[var(--accent-primary)]"
      />
      <span>{label}</span>
    </div>
  );
}

export function SkeletonBlock({ heightClass = 'h-64', label = 'Loading content' }: { heightClass?: string; label?: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)]/70 ${heightClass}`}
    >
      <span className="sr-only">{label}</span>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-recessed)]/50 px-6 py-10 text-center">
      <SearchX aria-hidden="true" className="mb-3 h-6 w-6 text-[var(--text-muted)]" />
      <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[var(--text-secondary)]">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

interface ErrorFallbackProps {
  title?: string;
  message: string;
  datasetId?: string;
  onRetry?: () => void;
}

export function ErrorFallback({
  title = 'Unable to load dataset',
  message,
  datasetId,
  onRetry,
}: ErrorFallbackProps) {
  return (
    <div
      role="alert"
      className="rounded-[var(--radius-md)] border border-[var(--data-error)] bg-[var(--data-decline-soft)] p-5 text-[var(--text-primary)]"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[var(--data-error)]" />
        <div className="flex-1">
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{message}</p>
          {datasetId && (
            <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">Dataset: {datasetId}</p>
          )}
          {onRetry && (
            <Button variant="secondary" size="sm" onClick={onRetry} className="mt-3">
              <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
              Retry loading
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

interface StatusBannerProps {
  tone?: 'info' | 'caution';
  title: string;
  children: ReactNode;
  className?: string;
}

export function StatusBanner({ tone = 'info', title, children, className = '' }: StatusBannerProps) {
  const isCaution = tone === 'caution';
  return (
    <div
      role="status"
      className={`rounded-[var(--radius-md)] border px-4 py-3 text-sm ${
        isCaution
          ? 'border-[var(--data-warning-graphic)] bg-[var(--data-estimated-soft)] text-[var(--text-primary)]'
          : 'border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-primary)]'
      } ${className}`}
    >
      <div className="flex items-start gap-2.5">
        {isCaution ? (
          <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--data-warning)]" />
        ) : (
          <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
        )}
        <div>
          <p className="font-semibold">{title}</p>
          <div className="mt-0.5 text-[var(--text-secondary)]">{children}</div>
        </div>
      </div>
    </div>
  );
}
