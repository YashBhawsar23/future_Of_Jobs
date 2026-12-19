import type { ExplanationLevel, MissingReason, PrecisionClass } from '@/types';

export interface FormatMetricOptions {
  unit?: string;
  precision?: PrecisionClass;
  decimals?: number;
  signed?: boolean;
  missingReason?: MissingReason | null;
}

const MISSING_LABELS: Record<MissingReason, string> = {
  not_reported: 'Not reported',
  not_applicable: 'Not applicable',
  unavailable: 'Unavailable',
  suppressed: 'Suppressed in source',
  unlabelled: 'Unlabelled in source',
  extraction_failed: 'Extraction unavailable',
  requires_manual_verification: 'Pending manual check',
  conflicting_source_values: 'Conflicting source figures',
};

export function classifyMissingDisplay(reason?: MissingReason | null): string {
  if (!reason) return 'Unavailable';
  return MISSING_LABELS[reason];
}

export function isEstimatedPrecision(precision?: PrecisionClass): boolean {
  return precision === 'geometry_estimated' || precision === 'colour_estimated';
}

export function formatPrecisionPrefix(precision?: PrecisionClass): string {
  return isEstimatedPrecision(precision) ? '~' : '';
}

/**
 * Formats numbers while enforcing source precision rules:
 * - Missing/null values never coerce to 0.
 * - Geometry/colour estimates avoid false multi-decimal precision and carry '~'.
 * - Percentage-point changes use 'pp' cleanly without masquerading as percentages.
 */
export function formatMetricValue(
  value: number | string | null | undefined,
  options: FormatMetricOptions = {},
): string {
  if (value === null || value === undefined || (typeof value === 'number' && Number.isNaN(value))) {
    return classifyMissingDisplay(options.missingReason);
  }

  if (typeof value === 'string') {
    return value;
  }

  const { unit = '', precision, signed = false } = options;
  const maxDecimals =
    options.decimals !== undefined
      ? options.decimals
      : precision === 'colour_estimated'
        ? 0
        : precision === 'geometry_estimated'
          ? 1
          : Number.isInteger(value)
            ? 0
            : 1;

  const rounded = Number(value.toFixed(maxDecimals));
  const signPrefix = signed && rounded > 0 ? '+' : rounded < 0 ? '−' : '';
  const absFormatted = Math.abs(rounded).toLocaleString('en-US', {
    minimumFractionDigits: maxDecimals > 0 && !Number.isInteger(rounded) ? maxDecimals : 0,
    maximumFractionDigits: maxDecimals,
  });

  const tilde = formatPrecisionPrefix(precision);
  const normalizedUnit = unit.trim().toLowerCase();

  if (normalizedUnit === '%' || normalizedUnit.startsWith('% of')) {
    return `${tilde}${signPrefix}${absFormatted}%`;
  }
  if (normalizedUnit === 'percentage points' || normalizedUnit === 'pp') {
    return `${tilde}${signPrefix}${absFormatted} pp`;
  }
  if (normalizedUnit === 'millions of jobs' || normalizedUnit === 'millions') {
    return `${tilde}${signPrefix}${absFormatted}M`;
  }
  if (normalizedUnit === 'billions of jobs' || normalizedUnit === 'billions') {
    return `${tilde}${signPrefix}${absFormatted}B`;
  }
  if (normalizedUnit === 'usd') {
    return `${tilde}${signPrefix}$${absFormatted}`;
  }

  return unit ? `${tilde}${signPrefix}${absFormatted} ${unit}` : `${tilde}${signPrefix}${absFormatted}`;
}

export function formatAbsoluteMillions(millions: number | null | undefined, signed = false): string {
  if (millions === null || millions === undefined || Number.isNaN(millions)) {
    return 'Unavailable';
  }
  if (Math.abs(millions) >= 1000) {
    const billions = millions / 1000;
    const sign = signed && billions > 0 ? '+' : billions < 0 ? '−' : '';
    return `${sign}${Math.abs(billions).toFixed(2)}B`;
  }
  const sign = signed && millions > 0 ? '+' : millions < 0 ? '−' : '';
  const val = Number.isInteger(millions) ? Math.abs(millions).toString() : Math.abs(millions).toFixed(1);
  return `${sign}${val}M`;
}

export function formatPercentagePointDiff(
  targetPct: number | null | undefined,
  referencePct: number | null | undefined,
  precision?: PrecisionClass,
): string {
  if (
    targetPct === null ||
    targetPct === undefined ||
    referencePct === null ||
    referencePct === undefined
  ) {
    return 'Unavailable';
  }
  const diff = targetPct - referencePct;
  return formatMetricValue(diff, {
    unit: 'pp',
    precision,
    decimals: precision === 'explicitly_published' ? 0 : 1,
    signed: true,
  });
}

export function describePrecisionLabel(precision?: PrecisionClass): string {
  switch (precision) {
    case 'explicitly_published':
      return 'Published figure';
    case 'independently_corroborated':
      return 'Cross-checked figure';
    case 'geometry_estimated':
      return 'Geometry-estimated (~ ±0.5 pp)';
    case 'colour_estimated':
      return 'Colour-interpolated (~ ±1–2 pp)';
    case 'derived':
      return 'Calculated from report totals';
    case 'unavailable':
    default:
      return 'Unavailable in report';
  }
}

/**
 * Normalizes threshold operators in presentation copy while keeping underlying validated JSONs immutable:
 * - ELI5 & Simplified render "at least 100", "at least 20"
 * - Detailed renders typographic "≥100", "≥20"
 */
export function formatThresholdOperators(text: string, level: ExplanationLevel): string {
  if (level === 'detailed') {
    return text.replace(/>=\s*/g, '≥').replace(/\bat least (?=\d)/gi, '≥');
  }
  return text.replace(/>=\s*/g, 'at least ').replace(/≥\s*/g, 'at least ');
}
