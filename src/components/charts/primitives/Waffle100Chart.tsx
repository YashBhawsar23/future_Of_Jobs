import { useState } from 'react';

export interface WaffleCohort {
  id: string;
  label: string;
  count: number;
  tone: 'neutral' | 'accent' | 'growth' | 'decline' | 'estimated';
  description: string;
}

const TONE_SWATCH_CLASS: Record<WaffleCohort['tone'], string> = {
  neutral: 'bg-[var(--border-strong)]',
  accent: 'bg-[var(--accent-primary)]',
  growth: 'bg-[var(--data-growth)]',
  decline: 'bg-[var(--data-decline)]',
  estimated: 'bg-[var(--data-warning-graphic)]',
};

const TONE_SVG_FILL: Record<WaffleCohort['tone'], string> = {
  neutral: 'var(--border-strong)',
  accent: 'var(--accent-primary)',
  growth: 'var(--data-growth)',
  decline: 'var(--data-decline)',
  estimated: 'var(--data-warning-graphic)',
};

interface Waffle100ChartProps {
  cohorts: WaffleCohort[];
  ariaLabel: string;
}

export function Waffle100Chart({ cohorts, ariaLabel }: Waffle100ChartProps) {
  const [activeCohort, setActiveCohort] = useState<string | null>(null);

  const cells: { cohortId: string; tone: WaffleCohort['tone']; label: string }[] = [];
  for (const c of cohorts) {
    const clamped = Math.max(0, Math.round(c.count));
    for (let i = 0; i < clamped && cells.length < 100; i += 1) {
      cells.push({ cohortId: c.id, tone: c.tone, label: c.label });
    }
  }

  const trainingCount = cohorts
    .filter((c) => c.id !== 'no-train' && c.id !== 'none')
    .reduce((sum, c) => sum + c.count, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 sm:p-4 md:col-span-6">
          <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)]">
            <span>Each figure = 1 in 100 workers</span>
            {trainingCount > 0 && trainingCount < 100 && (
              <span className="font-tabular font-semibold text-[var(--text-primary)]">
                {trainingCount} in 100 need training
              </span>
            )}
          </div>

          <svg
            viewBox="0 0 342 308"
            role="img"
            aria-label={ariaLabel}
            className="w-full select-none"
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((row) => (
              <text
                key={`row-${row}`}
                x={22}
                y={row * 30 + 21}
                textAnchor="end"
                fontSize={9}
                fill="var(--text-muted)"
                className="font-tabular"
              >
                {(row + 1) * 10}
              </text>
            ))}

            {cells.map((cell, idx) => {
              const col = idx % 10;
              const row = Math.floor(idx / 10);
              const x = 32 + col * 30;
              const y = 4 + row * 30;
              const isFocused = activeCohort === cell.cohortId;
              const dimmed = activeCohort !== null && !isFocused;

              return (
                <g
                  key={idx}
                  transform={`translate(${x}, ${y})`}
                  opacity={dimmed ? 0.16 : 1}
                  style={{ transition: 'opacity var(--motion-fast) var(--motion-ease)' }}
                >
                  {isFocused && (
                    <rect
                      x={1}
                      y={0}
                      width={24}
                      height={26}
                      rx={4}
                      fill="none"
                      stroke="var(--accent-primary)"
                      strokeWidth={1.25}
                      opacity={0.55}
                    />
                  )}
                  <circle cx={13} cy={6.5} r={3.6} fill={TONE_SVG_FILL[cell.tone]} />
                  <path
                    d="M6.2 21.5c0-4.1 3-6.8 6.8-6.8s6.8 2.7 6.8 6.8v1.8H6.2v-1.8z"
                    fill={TONE_SVG_FILL[cell.tone]}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-2.5 md:col-span-6">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Select any group below to highlight its share of 100 workers:
          </p>
          {cohorts.map((c) => {
            const isSelected = activeCohort === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveCohort(isSelected ? null : c.id)}
                className={`flex w-full items-start gap-3 rounded-[var(--radius-sm)] border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] shadow-[var(--shadow-subtle)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--state-hover)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-1 h-3.5 w-3.5 shrink-0 rounded-[3px] ${TONE_SWATCH_CLASS[c.tone]}`}
                />
                <div className="flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">{c.label}</span>
                    <span className="font-tabular text-sm font-semibold text-[var(--text-primary)]">
                      {c.count}/100
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {c.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
