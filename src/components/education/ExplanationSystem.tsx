import { AlertCircle, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SegmentedControl } from '@/components/ui/Controls';
import { Dialog } from '@/components/ui/Disclosure';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { ExplanationLevel } from '@/types';

export interface MultiLevelCopy {
  eli5?: string;
  simplified: string;
  detailed?: string;
}

const LEVEL_SHORT_LABELS: {
  value: ExplanationLevel;
  label: string;
  ariaLabel: string;
  title: string;
}[] = [
  { value: 'eli5', label: 'Easy', ariaLabel: 'Easy — Explain simply', title: 'Easy — Explain simply' },
  {
    value: 'simplified',
    label: 'Standard',
    ariaLabel: 'Standard — Everyday explanation',
    title: 'Standard — Everyday explanation',
  },
  {
    value: 'detailed',
    label: 'Detailed',
    ariaLabel: 'Detailed — Research and methodology',
    title: 'Detailed — Research and methodology',
  },
];

const LEVEL_FRIENDLY_NAME: Record<ExplanationLevel, string> = {
  eli5: 'Easy',
  simplified: 'Standard',
  detailed: 'Detailed',
};

interface AdaptiveProseProps {
  levels: MultiLevelCopy;
  allowLocalOverride?: boolean;
  methodologicalWarning?: string;
  className?: string;
}

export function AdaptiveProse({
  levels,
  allowLocalOverride = false,
  methodologicalWarning,
  className = '',
}: AdaptiveProseProps) {
  const globalLevel = usePreferencesStore((s) => s.explanationLevel);
  const [overrideState, setOverrideState] = useState<{
    level: ExplanationLevel;
    syncedGlobal: ExplanationLevel;
  } | null>(null);

  // When the header global reading level changes, stale local overrides clear synchronously
  const localOverride =
    overrideState && overrideState.syncedGlobal === globalLevel ? overrideState.level : null;
  const activeLevel = localOverride ?? globalLevel;

  const text =
    activeLevel === 'eli5'
      ? levels.eli5 ?? levels.simplified
      : activeLevel === 'detailed'
        ? levels.detailed ?? levels.simplified
        : levels.simplified;

  const fallbackUsed =
    (activeLevel === 'eli5' && !levels.eli5) || (activeLevel === 'detailed' && !levels.detailed);

  return (
    <div className={`space-y-2.5 ${className}`}>
      {allowLocalOverride && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
              {localOverride
                ? `This section only: ${LEVEL_FRIENDLY_NAME[activeLevel]}`
                : `Reading level (Global): ${LEVEL_FRIENDLY_NAME[activeLevel]}`}
              {fallbackUsed ? ' (showing standard baseline)' : ''}
            </span>
            {localOverride && (
              <button
                type="button"
                onClick={() => setOverrideState(null)}
                className="text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Use global
              </button>
            )}
          </div>
          <SegmentedControl
            label="This section reading level"
            value={activeLevel}
            options={LEVEL_SHORT_LABELS}
            onChange={(next) =>
              setOverrideState(
                next === globalLevel ? null : { level: next, syncedGlobal: globalLevel },
              )
            }
            size="sm"
          />
        </div>
      )}

      <p className="editorial-measure text-base leading-relaxed text-[var(--text-secondary)]">
        {text}
      </p>

      {methodologicalWarning && (
        <p className="editorial-measure flex items-start gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-3 py-2 text-xs text-[var(--text-secondary)]">
          <AlertCircle aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--data-warning)]" />
          <span>{methodologicalWarning}</span>
        </p>
      )}
    </div>
  );
}

interface GlossaryTermProps {
  termId: string;
  term: string;
  eli5: string;
  simplified: string;
  detailed: string;
  sourcePages?: number[];
}

export function GlossaryTerm({
  termId,
  term,
  eli5,
  simplified,
  detailed,
  sourcePages,
}: GlossaryTermProps) {
  const [open, setOpen] = useState(false);
  const level = usePreferencesStore((s) => s.explanationLevel);

  const definition = level === 'eli5' ? eli5 : level === 'detailed' ? detailed : simplified;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline cursor-pointer border-b border-dotted border-[var(--accent-primary)] font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
      >
        {term}
      </button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={term}
        description={`Glossary definition (${LEVEL_FRIENDLY_NAME[level]} level)`}
        maxWidthClass="max-w-lg"
      >
        <div className="space-y-4 text-sm">
          <p className="leading-relaxed text-[var(--text-primary)]">{definition}</p>
          {sourcePages && sourcePages.length > 0 && (
            <p className="text-xs text-[var(--text-muted)]">
              WEF Report 2027 pages: {sourcePages.join(', ')}
            </p>
          )}
          <div className="flex justify-end border-t border-[var(--border-subtle)] pt-3">
            <Link
              to={`/glossary#${termId}`}
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
            >
              <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
              Glossary directory (Upcoming stage)
            </Link>
          </div>
        </div>
      </Dialog>
    </>
  );
}
