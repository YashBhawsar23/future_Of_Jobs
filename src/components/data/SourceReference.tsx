import { Check, Copy, ExternalLink, FileSearch } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Disclosure';
import { formatMetricValue, formatThresholdOperators } from '@/lib/formatting/metrics';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { PrecisionClass, ProvenanceRecord } from '@/types';

export interface DerivedCalculationTrace {
  inputs: string[];
  formula: string;
  roundingNote: string;
  resultingPrecisionLabel: string;
}

export interface EvidenceMetricSummary {
  title: string;
  displayedValue: string;
  precision: PrecisionClass | 'mixed';
  uncertainty?: string | null;
  calculationTrace?: DerivedCalculationTrace;
}

interface SourceCitationProps {
  records: ProvenanceRecord[];
  label?: string;
  metricSummary?: EvidenceMetricSummary;
}

function formatPages(pages: number | number[]): string {
  if (!Array.isArray(pages)) return `p. ${pages}`;
  if (pages.length === 2 && pages[1]! - pages[0]! > 10) {
    return `pp. ${pages[0]}–${pages[1]}`;
  }
  return `pp. ${pages.join(', ')}`;
}

function formatVerificationLabel(status: ProvenanceRecord['verificationStatus']): string {
  switch (status) {
    case 'visually_verified':
      return 'Matched to rendered WEF PDF page (source transcription verified)';
    case 'automatically_validated':
      return 'Automated schema & arithmetic check passed (not manually PDF-inspected)';
    case 'partially_extracted':
      return 'Partially extracted (see limitations)';
    case 'requires_manual_verification':
      return 'Requires manual verification';
    case 'blocked':
      return 'Blocked / unavailable';
    default:
      return 'Extracted';
  }
}

export function formatExtractionMethodLabel(
  method: ProvenanceRecord['extractionMethod'],
): string {
  switch (method) {
    case 'explicit_text':
      return 'Direct text / table readout';
    case 'table_value':
      return 'Published table value';
    case 'chart_label':
      return 'Direct chart label';
    case 'vector_geometry':
      return 'Chart bar measurement (PDF vector geometry)';
    case 'colour_interpolation':
      return 'Heatmap colour-scale estimate';
    case 'derived_calculation':
      return 'Calculated from published breakdown';
    case 'manual_transcription':
      return 'Manual report transcription';
    default:
      return 'Extracted record';
  }
}

/**
 * Resolves the metric denominator distinctly from the survey respondent population.
 * Prevents role-, skill-, or workforce-scaled metrics whose JSON `denominator` is `null`
 * from being conflated with the employer survey cohort.
 */
export function resolveProvenanceDenominator(rec: ProvenanceRecord): string {
  if (rec.denominator) {
    return rec.denominator;
  }

  const unitLower = rec.unit.trim().toLowerCase();
  const metricLower = rec.metricId.trim().toLowerCase();

  if (
    metricLower.includes('churn') ||
    unitLower.includes('covered roles')
  ) {
    return 'Covered formal jobs in profile roles represented by surveyed employers (role-based denominator; distinct from surveyed employer count)';
  }
  if (
    metricLower.includes('skill_disruption') ||
    unitLower.includes('core skills')
  ) {
    return 'Average employer estimate of existing core workplace skills evaluated (computed as 100% − % remaining unchanged; distinct from employer count)';
  }
  if (
    metricLower.includes('productivity') ||
    unitLower.includes('reported roles')
  ) {
    return 'Covered roles evaluated for AI productivity impact across surveyed employers (weighted role share; distinct from employer count)';
  }
  if (
    metricLower.includes('upskilling') ||
    unitLower === '% of workforce'
  ) {
    return 'Covered workforce scaled to a 100-worker proportion across surveyed employers (distinct from employer count)';
  }
  if (
    unitLower.includes('employers surveyed') ||
    metricLower.includes('workforce_increase') ||
    metricLower.includes('human_capital_constraints')
  ) {
    return 'All surveyed employers in this profile (employer-based metric)';
  }

  return `Not separately tabulated on this record; interpret against measurement unit (${rec.unit}) rather than equating to the survey population`;
}

export function formatHumanMetricName(rec: ProvenanceRecord): string {
  const scope = rec.skill ?? rec.occupation ?? rec.industry ?? rec.geography;
  const notePart = rec.methodologicalNotes?.includes('|')
    ? rec.methodologicalNotes.split('|')[1]?.trim()
    : null;
  const idLower = rec.metricId.toLowerCase();

  if (idLower.includes('citation_share') && rec.recordId.includes('generativ')) {
    return 'Generative and agentic AI transformation citation';
  }
  if (idLower.includes('deployment_depth') && notePart) {
    return `AI deployment depth expectation — ${notePart}`;
  }
  if (idLower.includes('expected_productivity') && notePart) {
    return `AI productivity expectation — ${notePart}`;
  }
  if (rec.recordId.startsWith('REC-PARTNER-ADP-B5-3')) {
    return `ADP surveyed employee productivity expectation (${rec.originalDisplayedValue ?? rec.value + '%'})`;
  }
  if (rec.recordId.startsWith('SKILL-')) {
    const skName = rec.skill ?? 'Skill metric';
    if (idLower.includes('increasing')) return `${skName} — rising demand share (2027–2032)`;
    if (idLower.includes('core')) return `${skName} — core importance today (2027)`;
    if (idLower.includes('hard')) return `${skName} — hard-to-hire prevalence (2027)`;
    if (idLower.includes('net')) return `${skName} — net importance change (2027–2032)`;
    return `${skName} — employer skill survey`;
  }
  if (idLower.includes('jobs_created')) {
    return scope ? `${scope} — gross jobs created` : 'Technology macrotrend — gross jobs created';
  }
  if (idLower.includes('jobs_displaced')) {
    return scope ? `${scope} — gross jobs displaced` : 'Technology macrotrend — gross jobs displaced';
  }
  if (idLower.includes('jobs_net')) {
    return scope ? `${scope} — published net employment change` : 'Technology macrotrend — published net job change';
  }
  if (idLower.includes('emerging_ai_task')) {
    return 'Emerging human-AI work pillars (multiple-response)';
  }
  if (idLower.includes('strategy') || rec.recordId.includes('513')) {
    return `Employer AI productivity strategy${notePart ? ` — ${notePart}` : ''}`;
  }
  if (idLower.includes('risk') || rec.recordId.includes('514')) {
    return `Employer AI workforce risk readiness${notePart ? ` — ${notePart}` : ''}`;
  }

  const fallback = rec.metricId.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return scope && scope !== 'Global' ? `${scope} — ${fallback}` : fallback;
}

export function SourceCitation({ records, label, metricSummary }: SourceCitationProps) {
  const [open, setOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const lead = records[0];

  if (!lead) return null;

  const artifact = lead.sourceFigure ?? lead.sourceTable ?? lead.sourceBox ?? lead.sourceSection;
  const entityScope = lead.industry ?? lead.geography;
  const scopePrefix =
    entityScope && lead.datasetId.startsWith('DS-P2') ? `${entityScope} · ` : '';
  const compactText =
    label ??
    `${lead.originalPublisher} (Future of Jobs Report 2027) · ${scopePrefix}${artifact} · ${formatPages(lead.sourcePage)}`;

  const handleCopy = async (rec: ProvenanceRecord) => {
    const scopePart = rec.geography
      ? `${rec.geography}, `
      : rec.industry
        ? `${rec.industry}, `
        : '';
    const citation = `${rec.originalPublisher}, Future of Jobs Report 2027 (Dec 2026), ${scopePart}${rec.sourceSection}, ${rec.sourceFigure ?? rec.sourceTable ?? rec.sourceBox ?? ''}, ${formatPages(rec.sourcePage)} [${rec.recordId}]`;
    try {
      await navigator.clipboard?.writeText(citation);
      setCopiedId(rec.recordId);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS test contexts
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex max-w-full min-w-0 items-start gap-1.5 rounded-[var(--radius-xs)] px-1.5 py-0.5 text-left text-xs text-[var(--text-secondary)] underline decoration-[var(--border-strong)] underline-offset-2 hover:text-[var(--accent-primary)]"
      >
        <FileSearch aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span className="min-w-0 break-words">{compactText}</span>
      </button>

      <EvidenceDrawer
        open={open}
        onClose={() => setOpen(false)}
        records={records}
        copiedId={copiedId}
        onCopy={handleCopy}
        metricSummary={metricSummary}
      />
    </>
  );
}

interface EvidenceDrawerProps {
  open: boolean;
  onClose: () => void;
  records: ProvenanceRecord[];
  copiedId: string | null;
  onCopy: (rec: ProvenanceRecord) => void;
  metricSummary?: EvidenceMetricSummary;
}

export function EvidenceDrawer({
  open,
  onClose,
  records,
  copiedId,
  onCopy,
  metricSummary,
}: EvidenceDrawerProps) {
  const explanationLevel = usePreferencesStore((s) => s.explanationLevel);
  const drawerTitle =
    explanationLevel === 'detailed' ? 'Source & Provenance Evidence' : 'Sources & data details';

  return (
    <Drawer open={open} onClose={onClose} title={drawerTitle} side="right">
      <div className="space-y-5 text-xs">
        <p className="rounded-[var(--radius-sm)] bg-[var(--bg-recessed)] p-3 text-[var(--text-secondary)]">
          Independent educational attribution ({explanationLevel} reading mode): data below traces
          directly to the{' '}
          <strong className="text-[var(--text-primary)]">
            WEF Future of Jobs Report 2027 (6th Edition)
          </strong>{' '}
          and preserves original extraction tolerances without post-hoc smoothing. Source fidelity
          checks verify match to the WEF PDF—not independent auditing of surveyed employer answers.
        </p>

        {metricSummary && (
          <div className="space-y-2.5 rounded-[var(--radius-md)] border border-[var(--border-accent-soft)] bg-[var(--bg-canvas)] p-3.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h4 className="font-editorial text-sm font-semibold text-[var(--text-primary)]">
                  {metricSummary.title}
                </h4>
                <p className="font-tabular mt-0.5 text-base font-bold text-[var(--accent-primary)]">
                  {metricSummary.displayedValue}
                </p>
              </div>
              <PrecisionBadge
                precision={metricSummary.precision}
                uncertainty={metricSummary.uncertainty}
                compact
              />
            </div>

            {metricSummary.calculationTrace && (
              <dl className="space-y-1.5 border-t border-[var(--border-subtle)] pt-2 text-[11px]">
                <div>
                  <dt className="font-semibold text-[var(--text-muted)]">Input values &amp; sources</dt>
                  <dd className="text-[var(--text-secondary)]">
                    <ul className="mt-0.5 list-disc space-y-0.5 pl-4">
                      {metricSummary.calculationTrace.inputs.map((inp) => (
                        <li key={inp}>{inp}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--text-muted)]">Calculation</dt>
                  <dd className="font-tabular text-[var(--text-primary)]">
                    {metricSummary.calculationTrace.formula}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--text-muted)]">Rounding treatment</dt>
                  <dd className="text-[var(--text-secondary)]">
                    {metricSummary.calculationTrace.roundingNote}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--text-muted)]">Resulting precision</dt>
                  <dd className="text-[var(--text-primary)]">
                    {metricSummary.calculationTrace.resultingPrecisionLabel}
                  </dd>
                </div>
              </dl>
            )}
          </div>
        )}

        {records.map((rec) => (
          <div
            key={rec.recordId}
            className="space-y-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h4 className="font-editorial text-sm font-semibold leading-snug text-[var(--text-primary)]">
                {formatHumanMetricName(rec)}
              </h4>
              <PrecisionBadge
                precision={rec.precision}
                uncertainty={rec.estimatedUncertainty}
                compact
              />
            </div>

            <dl className="grid grid-cols-3 gap-x-2 gap-y-1.5 text-xs">
              <dt className="text-[var(--text-muted)]">Displayed value</dt>
              <dd className="col-span-2 font-tabular font-semibold text-[var(--text-primary)]">
                {formatMetricValue(rec.value, {
                  unit: rec.unit,
                  precision: rec.precision,
                  missingReason: rec.missingReason,
                })}
                {rec.originalDisplayedValue && (
                  <span className="ml-1.5 font-normal text-[var(--text-muted)]">
                    (printed: {rec.originalDisplayedValue})
                  </span>
                )}
              </dd>

              <dt className="text-[var(--text-muted)]">Source</dt>
              <dd className="col-span-2 text-[var(--text-primary)]">
                {rec.sourceFigure ?? rec.sourceTable ?? rec.sourceBox ?? rec.sourceSection} (
                {formatPages(rec.sourcePage)})
              </dd>

              <dt className="text-[var(--text-muted)]">Publisher</dt>
              <dd className="col-span-2 text-[var(--text-primary)]">{rec.originalPublisher}</dd>

              <dt className="text-[var(--text-muted)]">Unit</dt>
              <dd className="col-span-2 text-[var(--text-secondary)]">
                {formatThresholdOperators(rec.unit, explanationLevel)}
              </dd>

              {rec.geography && !(rec.industry && rec.geography === 'Global') && (
                <>
                  <dt className="text-[var(--text-muted)]">Geography Scope</dt>
                  <dd className="col-span-2 text-[var(--text-primary)]">{rec.geography}</dd>
                </>
              )}

              {rec.industry && (
                <>
                  <dt className="text-[var(--text-muted)]">Industry / Sector Scope</dt>
                  <dd className="col-span-2 text-[var(--text-primary)]">{rec.industry}</dd>
                </>
              )}

              <dt className="text-[var(--text-muted)]">Time horizon</dt>
              <dd className="col-span-2 text-[var(--text-primary)]">{rec.timePeriod}</dd>

              {rec.population && (
                <>
                  <dt className="text-[var(--text-muted)]">Survey Population</dt>
                  <dd className="col-span-2 text-[var(--text-secondary)]">
                    {formatThresholdOperators(rec.population, explanationLevel)}
                  </dd>
                </>
              )}

              <dt className="text-[var(--text-muted)]">Metric Denominator / Base</dt>
              <dd className="col-span-2 text-[var(--text-secondary)]">
                {formatThresholdOperators(resolveProvenanceDenominator(rec), explanationLevel)}
              </dd>

              <dt className="text-[var(--text-muted)]">Extraction method</dt>
              <dd className="col-span-2 text-[var(--text-secondary)]">
                {formatExtractionMethodLabel(rec.extractionMethod)}
              </dd>

              <dt className="text-[var(--text-muted)]">Verification status</dt>
              <dd className="col-span-2 text-[var(--text-secondary)]">
                {formatVerificationLabel(rec.verificationStatus)}
              </dd>

              {rec.estimatedUncertainty && (
                <>
                  <dt className="text-[var(--text-muted)]">Tolerance</dt>
                  <dd className="col-span-2 text-[var(--data-estimated)]">
                    {rec.estimatedUncertainty}
                  </dd>
                </>
              )}
            </dl>

            <details className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-[11px]">
              <summary className="cursor-pointer font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                Technical provenance
              </summary>
              <div className="mt-2 space-y-1.5 text-[var(--text-secondary)]">
                <p>
                  Record ID:{' '}
                  <span className="font-mono break-all text-[var(--accent-primary)]">
                    {rec.recordId}
                  </span>
                </p>
                <p>
                  Dataset: <span className="font-mono">{rec.datasetId}</span> · Metric key:{' '}
                  <span className="font-mono">{rec.metricId}</span> · Extraction code:{' '}
                  <span className="font-mono">{rec.extractionMethod}</span>
                </p>
                {rec.methodologicalNotes && (
                  <p className="rounded bg-[var(--bg-recessed)] p-2">{rec.methodologicalNotes}</p>
                )}
              </div>
            </details>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {rec.ledgerIds.map((id) => (
                  <Link
                    key={id}
                    to={`/sources#${id}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 rounded bg-[var(--data-estimated-soft)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--data-warning)] no-underline hover:underline"
                  >
                    {id}
                    <ExternalLink aria-hidden="true" className="h-2.5 w-2.5" />
                  </Link>
                ))}
                <Link
                  to="/methodology"
                  onClick={onClose}
                  className="text-[11px] font-medium text-[var(--accent-primary)] hover:underline"
                >
                  Methodology
                </Link>
                <Link
                  to="/sources#provenance-guide"
                  onClick={onClose}
                  className="text-[11px] font-medium text-[var(--accent-primary)] hover:underline"
                >
                  Precision guide
                </Link>
                <Link
                  to="/report"
                  onClick={onClose}
                  className="text-[11px] font-medium text-[var(--accent-primary)] hover:underline"
                >
                  Report Library
                </Link>
              </div>

              <Button variant="subtle" size="sm" onClick={() => onCopy(rec)}>
                {copiedId === rec.recordId ? (
                  <>
                    <Check aria-hidden="true" className="h-3.5 w-3.5 text-[var(--data-growth)]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                    Copy citation
                  </>
                )}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Drawer>
  );
}
