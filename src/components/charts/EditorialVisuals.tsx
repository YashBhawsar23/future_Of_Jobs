import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatMetricValue } from '@/lib/formatting/metrics';
import type { OccupationComparisonRow } from '@/lib/data/stage5Adapters';

interface HeroScaleRibbonSvgProps {
  formalBaseMillions: number;
  createdMillions: number;
  displacedMillions: number;
  netMillions: number;
}

/**
 * Editorial scale graphic anchoring 217M created, 128M displaced, and +89M net change
 * proportionally against the 1,480M (1.48B) covered formal workforce baseline.
 */
export function HeroScaleRibbonSvg({
  formalBaseMillions,
  createdMillions,
  displacedMillions,
  netMillions,
}: HeroScaleRibbonSvgProps) {
  const safeBase = Math.max(formalBaseMillions, 1480);
  const trackW = 540;
  const createdW = (createdMillions / safeBase) * trackW;
  const displacedW = (displacedMillions / safeBase) * trackW;
  const netW = (Math.max(0, netMillions) / safeBase) * trackW;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <span className="font-semibold text-[var(--text-primary)]">
          Proportional Scale: Job Shifts vs. {(safeBase / 1000).toFixed(2)}B Covered Formal Roles
        </span>
        <span className="font-tabular text-[var(--text-muted)]">
          23% gross churn ({createdMillions + displacedMillions}M combined openings + losses)
        </span>
      </div>

      <svg
        viewBox="0 0 560 118"
        role="img"
        aria-label={`Proportional scale diagram showing ${createdMillions} million jobs created and ${displacedMillions} million jobs displaced yielding +${netMillions} million net growth relative to ${formalBaseMillions} million covered formal employees`}
        className="w-full"
      >
        {/* Row 1: 1.48B Baseline Envelope */}
        <text x={0} y={18} fontSize={12} fontWeight={600} fill="var(--text-secondary)">
          Baseline (1.48B)
        </text>
        <rect x={115} y={4} width={trackW * 0.8} height={20} rx={4} fill="var(--bg-recessed)" stroke="var(--border-subtle)" />
        <text x={115 + trackW * 0.8 - 8} y={18} textAnchor="end" fontSize={11} fontWeight={600} fill="var(--text-muted)" className="font-tabular">
          100% formal baseline
        </text>

        {/* Row 2: +217M Created vs -128M Displaced */}
        <text x={0} y={56} fontSize={12} fontWeight={600} fill="var(--text-secondary)">
          Added vs. Ending
        </text>
        <rect x={115} y={41} width={trackW * 0.8} height={22} rx={4} fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
        <rect x={115} y={41} width={createdW * 0.8} height={22} rx={4} fill="var(--data-growth)" />
        <rect x={115 + createdW * 0.8 + 4} y={41} width={displacedW * 0.8} height={22} rx={4} fill="var(--data-decline)" />
        <text x={115 + createdW * 0.8 + displacedW * 0.8 + 12} y={56} fontSize={12} fontWeight={700} fill="var(--text-primary)" className="font-tabular">
          +{createdMillions}M opened · −{displacedMillions}M ending
        </text>

        {/* Row 3: Net Growth */}
        <text x={0} y={96} fontSize={12} fontWeight={600} fill="var(--text-secondary)">
          Net Balance
        </text>
        <rect x={115} y={81} width={trackW * 0.8} height={20} rx={4} fill="var(--bg-canvas)" stroke="var(--border-subtle)" />
        <rect x={115} y={81} width={netW * 0.8} height={20} rx={4} fill="var(--accent-primary)" />
        <text x={115 + netW * 0.8 + 10} y={95} fontSize={12} fontWeight={700} fill="var(--accent-primary)" className="font-tabular">
          +{netMillions}M net (+6% overall)
        </text>
      </svg>
    </div>
  );
}

interface HeadlineWaterfallSvgProps {
  createdMillions: number;
  displacedMillions: number;
  netMillions: number;
  mode?: 'net' | 'gross';
}

/**
 * Lightweight, accessible SVG waterfall illustrating Creation - Displacement = Net
 * on a unified zero baseline (or Total Gross Churn = Created + Displaced).
 */
export function HeadlineWaterfallSvg({
  createdMillions,
  displacedMillions,
  netMillions,
  mode = 'net',
}: HeadlineWaterfallSvgProps) {
  const [focusedBar, setFocusedBar] = useState<'created' | 'displaced' | 'net' | null>(null);

  const maxAxis = Math.max(createdMillions + displacedMillions, createdMillions, 240);
  const scaleMax =
    mode === 'gross' ? Math.max(360, maxAxis * 1.1) : Math.max(250, createdMillions * 1.15);

  const chartH = 220;
  const padT = 30;
  const padB = 34;
  const plotH = chartH - padT - padB;
  const yOf = (val: number) => padT + plotH - (Math.max(0, val) / scaleMax) * plotH;
  const baseZeroY = yOf(0);

  const createdTop = yOf(createdMillions);
  const createdHeight = Math.max(4, baseZeroY - createdTop);

  const displacedTop =
    mode === 'gross' ? yOf(createdMillions + displacedMillions) : yOf(createdMillions);
  const displacedHeight =
    mode === 'gross'
      ? Math.max(4, yOf(createdMillions) - displacedTop)
      : Math.max(4, yOf(netMillions) - createdTop);

  const netTop =
    mode === 'gross'
      ? yOf(createdMillions + displacedMillions)
      : yOf(Math.max(0, netMillions));
  const netHeight = Math.max(4, baseZeroY - netTop);

  const ticks = mode === 'gross' ? [0, 100, 200, 300, 350] : [0, 50, 100, 150, 200, 250];

  return (
    <div className="space-y-3">
      <svg
        viewBox="0 0 600 248"
        role="img"
        aria-label={
          mode === 'net'
            ? `Waterfall chart: ${createdMillions} million created minus ${displacedMillions} million displaced equals +${netMillions} million net employment growth`
            : `Gross structural churn chart: ${createdMillions} million created plus ${displacedMillions} million displaced equals ${(createdMillions + displacedMillions).toFixed(1)} million combined job openings and displacements`
        }
        className="w-full overflow-visible"
      >
        {ticks.map((t) => {
          const y = yOf(t);
          return (
            <g key={t}>
              <line
                x1={52}
                x2={580}
                y1={y}
                y2={y}
                stroke="var(--chart-gridline)"
                strokeDasharray={t === 0 ? undefined : '4 4'}
                strokeWidth={t === 0 ? 1.5 : 1}
              />
              <text
                x={44}
                y={y + 4}
                textAnchor="end"
                fill="var(--chart-axis)"
                fontSize={11}
                className="font-tabular"
              >
                {t}M
              </text>
            </g>
          );
        })}

        <g
          opacity={focusedBar && focusedBar !== 'created' ? 0.35 : 1}
          onMouseEnter={() => setFocusedBar('created')}
          onMouseLeave={() => setFocusedBar(null)}
        >
          <rect
            x={95}
            y={createdTop}
            width={92}
            height={createdHeight}
            rx={4}
            fill="var(--data-growth)"
          />
          <text
            x={141}
            y={createdTop - 9}
            textAnchor="middle"
            fill="var(--data-growth)"
            fontSize={13}
            fontWeight={700}
            className="font-tabular"
          >
            ▲ +{createdMillions}M
          </text>
          <text
            x={141}
            y={baseZeroY + 18}
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize={12}
            fontWeight={600}
          >
            Jobs Created
          </text>
        </g>

        <line
          x1={187}
          x2={265}
          y1={createdTop}
          y2={createdTop}
          stroke="var(--border-strong)"
          strokeDasharray="3 3"
        />

        <g
          opacity={focusedBar && focusedBar !== 'displaced' ? 0.35 : 1}
          onMouseEnter={() => setFocusedBar('displaced')}
          onMouseLeave={() => setFocusedBar(null)}
        >
          <rect
            x={265}
            y={displacedTop}
            width={92}
            height={displacedHeight}
            rx={4}
            fill="var(--data-decline)"
          />
          <text
            x={311}
            y={displacedTop - 9}
            textAnchor="middle"
            fill="var(--data-decline)"
            fontSize={13}
            fontWeight={700}
            className="font-tabular"
          >
            {mode === 'gross' ? `+ ${displacedMillions}M` : `▼ −${displacedMillions}M`}
          </text>
          <text
            x={311}
            y={baseZeroY + 18}
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize={12}
            fontWeight={600}
          >
            Jobs Displaced
          </text>
        </g>

        <line
          x1={357}
          x2={435}
          y1={mode === 'gross' ? displacedTop : netTop}
          y2={mode === 'gross' ? displacedTop : netTop}
          stroke="var(--border-strong)"
          strokeDasharray="3 3"
        />

        <g
          opacity={focusedBar && focusedBar !== 'net' ? 0.35 : 1}
          onMouseEnter={() => setFocusedBar('net')}
          onMouseLeave={() => setFocusedBar(null)}
        >
          <rect
            x={435}
            y={netTop}
            width={92}
            height={netHeight}
            rx={4}
            fill="var(--accent-primary)"
          />
          <text
            x={481}
            y={netTop - 9}
            textAnchor="middle"
            fill="var(--accent-primary)"
            fontSize={13}
            fontWeight={700}
            className="font-tabular"
          >
            {mode === 'gross'
              ? `${(createdMillions + displacedMillions).toFixed(0)}M Moves`
              : `${netMillions >= 0 ? '+' : '−'}${Math.abs(netMillions)}M Net`}
          </text>
          <text
            x={481}
            y={baseZeroY + 18}
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize={12}
            fontWeight={600}
          >
            {mode === 'gross' ? 'Gross Churn' : 'Net Change'}
          </text>
        </g>
      </svg>

      <div className="flex flex-wrap gap-2 text-xs">
        <button
          type="button"
          onClick={() => setFocusedBar(focusedBar === 'created' ? null : 'created')}
          aria-pressed={focusedBar === 'created'}
          className={`rounded-[var(--radius-xs)] border px-2.5 py-1.5 font-medium transition-colors ${
            focusedBar === 'created'
              ? 'border-[var(--data-growth)] bg-[var(--data-growth-soft)] text-[var(--text-primary)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
          }`}
        >
          ▲ Created: <strong className="font-tabular text-[var(--data-growth)]">+{createdMillions}M</strong>
        </button>
        <button
          type="button"
          onClick={() => setFocusedBar(focusedBar === 'displaced' ? null : 'displaced')}
          aria-pressed={focusedBar === 'displaced'}
          className={`rounded-[var(--radius-xs)] border px-2.5 py-1.5 font-medium transition-colors ${
            focusedBar === 'displaced'
              ? 'border-[var(--data-decline)] bg-[var(--data-decline-soft)] text-[var(--text-primary)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
          }`}
        >
          ▼ Displaced: <strong className="font-tabular text-[var(--data-decline)]">−{displacedMillions}M</strong>
        </button>
        <button
          type="button"
          onClick={() => setFocusedBar(focusedBar === 'net' ? null : 'net')}
          aria-pressed={focusedBar === 'net'}
          className={`rounded-[var(--radius-xs)] border px-2.5 py-1.5 font-medium transition-colors ${
            focusedBar === 'net'
              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
          }`}
        >
          {mode === 'gross'
            ? `Gross Moves: ${(createdMillions + displacedMillions).toFixed(0)}M`
            : `Net Balance: ${netMillions >= 0 ? '+' : '−'}${Math.abs(netMillions)}M`}
        </button>
      </div>
    </div>
  );
}

interface OccupationBarbellListProps {
  rows: OccupationComparisonRow[];
  metricMode: 'percentage' | 'millions';
}

/**
 * Crisp theme-aware SVG diverging bar preview separating relative % rates cleanly
 * from absolute million job creation/displacement rankings (with print-safe SVG fills).
 */
export function OccupationBarbellList({ rows, metricMode }: OccupationBarbellListProps) {
  const maxAbs =
    metricMode === 'percentage'
      ? Math.max(50, ...rows.map((r) => Math.max(Math.abs(r.createdPct), Math.abs(r.displacedPct))))
      : Math.max(
          15,
          ...rows.map((r) =>
            Math.max(
              Math.abs(r.absCreationMillions ?? 0),
              Math.abs(r.absDisplacementMillions ?? 0),
            ),
          ),
        );

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)]">
        <span>{metricMode === 'millions' ? '▼ Net decline (−M)' : '▼ Jobs displaced'}</span>
        <span>0 baseline</span>
        <span>{metricMode === 'millions' ? '▲ Net addition (+M)' : '▲ Jobs created'}</span>
      </div>

      <ul className="divide-y divide-[var(--border-subtle)]">
        {rows.map((row) => {
          const posVal =
            metricMode === 'percentage' ? row.createdPct : (row.absCreationMillions ?? 0);
          const negVal =
            metricMode === 'percentage' ? row.displacedPct : (row.absDisplacementMillions ?? 0);
          const netVal =
            metricMode === 'percentage' ? row.netPct : (row.absNetMillions ?? 0);

          const leftPct = Math.min(100, (Math.abs(negVal) / maxAbs) * 100);
          const rightPct = Math.min(100, (Math.abs(posVal) / maxAbs) * 100);
          const halfTrack = 135;
          const leftW = (leftPct / 100) * halfTrack;
          const rightW = (rightPct / 100) * halfTrack;

          const leftLabel =
            Math.abs(negVal) > 0
              ? `−${Math.abs(negVal).toFixed(metricMode === 'percentage' ? 0 : 1)}${
                  metricMode === 'percentage' ? '%' : 'M'
                }`
              : metricMode === 'millions'
                ? '—'
                : '0';

          const rightLabel =
            Math.abs(posVal) > 0
              ? `+${Math.abs(posVal).toFixed(metricMode === 'percentage' ? 0 : 1)}${
                  metricMode === 'percentage' ? '%' : 'M'
                }`
              : metricMode === 'millions'
                ? '—'
                : '0';

          return (
            <li key={row.id} className="py-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <Link
                  to={`/jobs/${row.id}`}
                  className="font-medium text-[var(--text-primary)] no-underline hover:text-[var(--accent-primary)] hover:underline"
                >
                  {row.name}
                </Link>
                <span
                  className={`font-tabular text-xs font-semibold ${
                    netVal >= 0 ? 'text-[var(--data-growth)]' : 'text-[var(--data-decline)]'
                  }`}
                >
                  {netVal >= 0 ? '▲ ' : '▼ '}
                  {formatMetricValue(netVal, {
                    unit: metricMode === 'percentage' ? '%' : 'millions of jobs',
                    precision: 'geometry_estimated',
                    signed: true,
                    decimals: 1,
                  })}{' '}
                  net
                </span>
              </div>

              <div className="mt-1.5 flex items-center gap-2">
                <span
                  className="font-tabular w-12 shrink-0 text-right text-[11px] text-[var(--data-decline)]"
                  title={
                    metricMode === 'millions' && Math.abs(negVal) === 0
                      ? 'Separate gross displacement in millions is not published in Figure 2.3'
                      : undefined
                  }
                >
                  {leftLabel}
                </span>

                <svg
                  viewBox="0 0 280 14"
                  aria-hidden="true"
                  className="h-3.5 min-w-0 flex-1"
                  preserveAspectRatio="none"
                >
                  <rect x={0} y={2} width={139} height={10} rx={2} fill="var(--bg-recessed)" />
                  <rect x={141} y={2} width={139} height={10} rx={2} fill="var(--bg-recessed)" />
                  {leftW > 0 && (
                    <rect
                      x={139 - leftW}
                      y={2}
                      width={Math.max(3, leftW)}
                      height={10}
                      rx={2}
                      fill="var(--data-decline)"
                    />
                  )}
                  {rightW > 0 && (
                    <rect
                      x={141}
                      y={2}
                      width={Math.max(3, rightW)}
                      height={10}
                      rx={2}
                      fill="var(--data-growth)"
                    />
                  )}
                  <line x1={140} x2={140} y1={0} y2={14} stroke="var(--border-strong)" strokeWidth={1.5} />
                </svg>

                <span
                  className="font-tabular w-12 shrink-0 text-left text-[11px] text-[var(--data-growth)]"
                  title={
                    metricMode === 'millions' && Math.abs(posVal) === 0
                      ? 'Separate gross additions in millions are not published in Figure 2.3'
                      : undefined
                  }
                >
                  {rightLabel}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

interface SkillCore40StripProps {
  disruptionPct: number;
  unchangedPct: number;
}

/**
 * Print-safe SVG 100% composition bar showing expected shifting vs. stable core skills.
 */
export function SkillCore40Strip({ disruptionPct, unchangedPct }: SkillCore40StripProps) {
  const wShift = Math.max(0, Math.min(100, disruptionPct)) * 4;
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between text-xs font-medium text-[var(--text-secondary)]">
        <span>Skills expected to shift ({disruptionPct}%)</span>
        <span>Core skills expected to remain ({unchangedPct}%)</span>
      </div>
      <svg
        viewBox="0 0 400 28"
        role="img"
        aria-label={`${disruptionPct} percent of worker core skills are expected to change by 2032, while ${unchangedPct} percent remain unchanged`}
        className="w-full"
      >
        <rect x={0} y={0} width={400} height={28} rx={6} fill="var(--bg-recessed)" stroke="var(--border-subtle)" />
        <rect x={0} y={0} width={wShift} height={28} rx={6} fill="var(--accent-primary)" />
        <text
          x={wShift / 2}
          y={18}
          textAnchor="middle"
          fill="var(--text-inverse)"
          fontSize={12}
          fontWeight={700}
          className="font-tabular"
        >
          {disruptionPct}% Shifting
        </text>
        <text
          x={wShift + (400 - wShift) / 2}
          y={18}
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize={12}
          fontWeight={600}
          className="font-tabular"
        >
          {unchangedPct}% Stable Core
        </text>
      </svg>
    </div>
  );
}

/**
 * Horizontal SVG deployment spectrum for WEF Fig 5.11 (AI deployment depth by share of roles).
 */
export function AiDeploymentDepthSvg({
  segments,
}: {
  segments: { label: string; pct: number; fill: string }[];
}) {
  const positioned = segments.reduce<{ label: string; pct: number; fill: string; x: number; w: number }[]>(
    (acc, seg) => {
      const prev = acc[acc.length - 1];
      const x = prev ? prev.x + prev.w : 0;
      const w = (seg.pct / 100) * 400;
      acc.push({ ...seg, x, w });
      return acc;
    },
    [],
  );

  return (
    <div className="space-y-2.5">
      <div className="flex items-baseline justify-between text-xs font-medium text-[var(--text-secondary)]">
        <span>Workplace AI Deployment Depth Across Roles (Fig 5.11)</span>
        <span className="font-tabular font-semibold text-[var(--text-primary)]">79% deploying AI</span>
      </div>
      <svg
        viewBox="0 0 400 24"
        role="img"
        aria-label="100 percent stacked bar of workplace AI deployment across roles: 79 percent active deployment versus 20 percent not deployed or planned"
        className="w-full"
      >
        {positioned.map((seg, i) => (
          <rect
            key={seg.label + i}
            x={seg.x}
            y={2}
            width={Math.max(1, seg.w - 1)}
            height={20}
            rx={2}
            fill={seg.fill}
          />
        ))}
      </svg>
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--text-secondary)]">
        {segments.map((seg) => (
          <span key={seg.label} className="inline-flex items-center gap-1.5">
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <rect width="10" height="10" rx="2" fill={seg.fill} />
            </svg>
            <span>
              {seg.label} <strong className="font-tabular">{seg.pct}%</strong>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Lightweight regional representation schematic showing covered economies vs uncovered baseline
 * without falsely claiming country-by-country projection parity or preloading 109 JSONs.
 */
export function CoverageWorldPreviewSvg() {
  const regionalNodes = [
    { name: 'Americas', x: 75, y: 65, covered: 10 },
    { name: 'Europe', x: 215, y: 42, covered: 22 },
    { name: 'MENA & Africa', x: 225, y: 95, covered: 11 },
    { name: 'Asia-Pacific', x: 335, y: 68, covered: 12 },
  ];
  return (
    <svg
      viewBox="0 0 420 138"
      role="img"
      aria-label="Schematic world coverage summary highlighting 55 covered economies across global regions alongside uncovered jurisdictions marked unavailable"
      className="w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2"
    >
      <defs>
        <pattern id="uncoveredHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="var(--border-subtle)" strokeWidth="2" />
        </pattern>
      </defs>
      <rect x={8} y={8} width={404} height={122} rx={6} fill="url(#uncoveredHatch)" />
      {regionalNodes.map((n) => (
        <g key={n.name} transform={`translate(${n.x}, ${n.y})`}>
          <circle r={24} fill="var(--accent-primary-soft)" stroke="var(--accent-primary)" strokeWidth={1.5} />
          <text
            y={-2}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill="var(--accent-primary)"
            className="font-tabular"
          >
            {n.covered}
          </text>
          <text y={11} textAnchor="middle" fontSize={8.5} fontWeight={600} fill="var(--text-primary)">
            {n.name}
          </text>
        </g>
      ))}
      <text x={210} y={124} textAnchor="middle" fontSize={9} fill="var(--text-muted)">
        55 covered economies (solid) · Other jurisdictions not profiled in dataset remain unavailable (hatched)
      </text>
    </svg>
  );
}
