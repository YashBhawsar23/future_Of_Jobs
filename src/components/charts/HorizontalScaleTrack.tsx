interface PercentageBarTrackProps {
  value: number | null;
  benchmarkPct?: number | null;
  benchmarkShape?: 'line' | 'diamond';
  barColor?: string;
  size?: 'sm' | 'md';
}

/**
 * Shared 0–100% HTML coordinate bar track so filled bars, global benchmark
 * markers, and axis ticks always share the exact same container bounds across
 * rankings, comparisons, and skill profiles.
 */
export function PercentageBarTrack({
  value,
  benchmarkPct = null,
  benchmarkShape = 'line',
  barColor = 'var(--accent-primary)',
  size = 'md',
}: PercentageBarTrackProps) {
  const heightCls = size === 'sm' ? 'h-2.5' : 'h-3.5';
  const clampedVal = value !== null ? Math.max(0, Math.min(100, value)) : null;
  const clampedBench = benchmarkPct !== null ? Math.max(0, Math.min(100, benchmarkPct)) : null;

  return (
    <div className="relative flex w-full items-center py-1">
      <div
        data-plot-track="true"
        className={`relative w-full ${heightCls} overflow-visible rounded-[3px] bg-[var(--bg-recessed)]`}
      >
        {/* Subtle 25/50/75% internal vertical guide hairlines matching axis ticks */}
        {[25, 50, 75].map((pct) => (
          <span
            key={pct}
            aria-hidden="true"
            style={{ left: `${pct}%` }}
            className="pointer-events-none absolute inset-y-0 w-px bg-[var(--border-subtle)]/70"
          />
        ))}

        {clampedVal !== null && clampedVal > 0 && (
          <div
            data-bar-fill="true"
            style={{ width: `${clampedVal}%`, backgroundColor: barColor }}
            className="h-full rounded-[3px]"
          />
        )}

        {clampedBench !== null &&
          (benchmarkShape === 'diamond' ? (
            <span
              data-benchmark-marker="true"
              aria-hidden="true"
              style={{ left: `${clampedBench}%` }}
              className="pointer-events-none absolute top-1/2 z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-[var(--text-primary)] bg-[var(--data-warning-graphic)] ring-1 ring-[var(--bg-surface)] shadow-xs"
            />
          ) : (
            <span
              data-benchmark-marker="true"
              aria-hidden="true"
              style={{ left: `${clampedBench}%` }}
              className="pointer-events-none absolute -top-1 -bottom-1 z-10 w-0.5 -translate-x-1/2 border-l-2 border-dashed border-[var(--text-primary)]"
            />
          ))}
      </div>
    </div>
  );
}

interface PercentageAxisTicksProps {
  ticks?: number[];
  unitSuffix?: string;
}

/**
 * Axis scale tick rail rendered inside the exact same plotting column width
 * as `PercentageBarTrack` so 0%..100% align strictly with bar bounds.
 */
export function PercentageAxisTicks({
  ticks = [0, 25, 50, 75, 100],
  unitSuffix = '%',
}: PercentageAxisTicksProps) {
  return (
    <div
      data-axis-scale="true"
      aria-hidden="true"
      className="relative h-5 w-full select-none text-[10px] font-tabular text-[var(--text-muted)]"
    >
      {ticks.map((t) => {
        const alignClass =
          t === 0
            ? 'left-0 translate-x-0 text-left'
            : t === 100
              ? 'left-full -translate-x-full text-right'
              : '-translate-x-1/2 text-center';
        return (
          <span key={t}>
            <span
              data-axis-tick={String(t)}
              style={{ left: `${t}%` }}
              className="absolute top-0 h-1.5 w-px bg-[var(--border-strong)]"
            />
            <span
              style={{ left: `${t}%` }}
              className={`absolute top-1.5 whitespace-nowrap leading-none ${alignClass}`}
            >
              {t}
              {unitSuffix}
            </span>
          </span>
        );
      })}
    </div>
  );
}

interface DivergingScaleAxisProps {
  negBound: number;
  posBound: number;
  unitSuffix?: string;
  ticksOverride?: number[];
}

export function buildDivergingTicks(negBound: number, posBound: number): number[] {
  const negStep = negBound >= 50 ? Math.round(negBound / 2) : negBound;
  const posStep = posBound >= 75 ? 50 : posBound >= 50 ? 25 : posBound;
  const set = new Set<number>([-negBound, 0, posBound]);
  if (negStep > 0 && negStep < negBound) set.add(-negStep);
  for (let v = posStep; v < posBound; v += posStep) set.add(v);
  return Array.from(set).sort((a, b) => a - b);
}

/**
 * Shared diverging numerical scale rail anchored to `negBound + posBound`.
 */
export function DivergingScaleAxis({
  negBound,
  posBound,
  unitSuffix = '%',
  ticksOverride,
}: DivergingScaleAxisProps) {
  const span = Math.max(1, negBound + posBound);
  const ticks = ticksOverride ?? buildDivergingTicks(negBound, posBound);

  return (
    <div
      data-diverging-axis="true"
      aria-hidden="true"
      className="relative h-5 w-full select-none border-b border-[var(--border-subtle)] text-[10px] font-tabular text-[var(--text-muted)]"
    >
      {ticks.map((val, idx) => {
        const pct = ((val + negBound) / span) * 100;
        const alignCls =
          idx === 0
            ? 'translate-x-0 text-left'
            : idx === ticks.length - 1
              ? '-translate-x-full text-right'
              : '-translate-x-1/2 text-center';
        const formatted =
          val > 0
            ? `+${val}${unitSuffix}`
            : val < 0
              ? `−${Math.abs(val)}${unitSuffix}`
              : `0${unitSuffix}`;
        return (
          <span key={val}>
            <span
              data-diverging-tick={String(val)}
              style={{ left: `${pct}%` }}
              className="absolute bottom-0 h-1.5 w-px bg-[var(--border-strong)]"
            />
            <span
              style={{ left: `${pct}%` }}
              className={`absolute top-0 whitespace-nowrap font-medium leading-none ${
                val === 0 ? 'font-bold text-[var(--text-primary)]' : ''
              } ${alignCls}`}
            >
              {formatted}
            </span>
          </span>
        );
      })}
    </div>
  );
}
