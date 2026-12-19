import { CheckCircle2, HelpCircle, MinusCircle, Sparkles } from 'lucide-react';
import { Tooltip } from '@/components/ui/Disclosure';
import {
  classifyMissingDisplay,
  describePrecisionLabel,
  formatMetricValue,
} from '@/lib/formatting/metrics';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { MissingReason, PrecisionClass } from '@/types';

interface PrecisionBadgeProps {
  precision: PrecisionClass | 'mixed';
  uncertainty?: string | null;
  compact?: boolean;
  mixedDetails?: string;
}

export function PrecisionBadge({
  precision,
  uncertainty,
  compact = false,
  mixedDetails,
}: PrecisionBadgeProps) {
  const isMixed = precision === 'mixed';
  const isEst = precision === 'geometry_estimated' || precision === 'colour_estimated';
  const isUnavail = precision === 'unavailable';

  const label = isMixed
    ? compact
      ? 'Mixed: Pub. & ~Est.'
      : 'Mixed Precision (Published integers + ~Est. geometry bars)'
    : compact
      ? isEst
        ? `~ Est.${uncertainty ? ` (${uncertainty.split('(')[0]?.trim()})` : ''}`
        : precision === 'derived'
          ? 'Calculated'
          : isUnavail
            ? 'Unavailable'
            : precision === 'independently_corroborated'
              ? 'Cross-checked'
              : 'Published'
      : describePrecisionLabel(precision);

  const tooltipText = isMixed
    ? mixedDetails ??
      'Card mixes explicitly published whole-integer headlines with PDF vector-geometry estimates (~±0.5 pp) and/or calculated derived shares. Open any source citation for metric-by-metric precision.'
    : uncertainty
      ? `${describePrecisionLabel(precision)} — Tolerance: ${uncertainty}`
      : describePrecisionLabel(precision);

  const colorClasses =
    isEst || isMixed
      ? 'border-[var(--data-warning-graphic)] bg-[var(--data-estimated-soft)] text-[var(--data-estimated)]'
      : isUnavail
        ? 'border-[var(--border-subtle)] bg-[var(--data-missing-bg)] text-[var(--data-missing)]'
        : 'border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-secondary)]';

  return (
    <Tooltip content={tooltipText}>
      <button
        type="button"
        className={`inline-flex cursor-help items-center gap-1 rounded-[var(--radius-xs)] border px-2 py-0.5 text-xs font-medium ${colorClasses}`}
      >
        {isEst || isMixed ? (
          <HelpCircle aria-hidden="true" className="h-3 w-3 shrink-0" />
        ) : isUnavail ? (
          <MinusCircle aria-hidden="true" className="h-3 w-3 shrink-0" />
        ) : precision === 'derived' ? (
          <Sparkles aria-hidden="true" className="h-3 w-3 shrink-0" />
        ) : (
          <CheckCircle2 aria-hidden="true" className="h-3 w-3 shrink-0 text-[var(--data-growth)]" />
        )}
        <span>{label}</span>
      </button>
    </Tooltip>
  );
}

interface TabularStatProps {
  label: string;
  value: number | string | null | undefined;
  unit?: string;
  precision?: PrecisionClass;
  uncertainty?: string | null;
  missingReason?: MissingReason | null;
  signed?: boolean;
  decimals?: number;
  tone?: 'default' | 'growth' | 'decline' | 'accent';
  benchmarkText?: string;
  subtitle?: string;
}

const TONE_CLASS = {
  default: 'text-[var(--text-primary)]',
  growth: 'text-[var(--data-growth)]',
  decline: 'text-[var(--data-decline)]',
  accent: 'text-[var(--accent-primary)]',
};

export function TabularStat({
  label,
  value,
  unit,
  precision = 'explicitly_published',
  uncertainty,
  missingReason,
  signed = false,
  decimals,
  tone = 'default',
  benchmarkText,
  subtitle,
}: TabularStatProps) {
  const formatted = formatMetricValue(value, { unit, precision, signed, decimals, missingReason });
  const isMissing = value === null || value === undefined;

  return (
    <div className="border-t border-[var(--border-subtle)] pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--text-secondary)]">{label}</span>
        {precision !== 'explicitly_published' && (
          <PrecisionBadge precision={precision} uncertainty={uncertainty} compact />
        )}
      </div>
      <p
        className={`font-tabular mt-1 text-2xl font-semibold tracking-tight sm:text-3xl ${
          isMissing ? 'text-[var(--data-missing)]' : TONE_CLASS[tone]
        }`}
      >
        {formatted}
      </p>
      {benchmarkText && (
        <p className="font-tabular mt-1 text-xs text-[var(--text-secondary)]">
          ◆ {benchmarkText}
        </p>
      )}
      {subtitle && <p className="mt-1 text-xs text-[var(--text-muted)]">{subtitle}</p>}
    </div>
  );
}

export function MissingValueBlock({
  label,
  reason,
  ledgerId,
}: {
  label: string;
  reason?: MissingReason | null;
  ledgerId?: string;
}) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  return (
    <div className="missing-hatch rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-2 text-xs">
      <span className="font-semibold text-[var(--text-primary)]">{label}: </span>
      <span className="text-[var(--data-missing)]">{classifyMissingDisplay(reason)}</span>
      {ledgerId && level === 'detailed' && (
        <span className="ml-1.5 font-mono text-[11px] text-[var(--text-muted)]">({ledgerId})</span>
      )}
    </div>
  );
}
