import { median } from 'd3-array';
import { scaleLinear, scaleSqrt } from 'd3-scale';
import { ArrowDownUp } from 'lucide-react';
import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ExplorerDirectoryPagination,
  useDirectoryPagination,
} from '@/components/data/ExplorerDirectoryControls';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { Button } from '@/components/ui/Button';
import { SegmentedControl, Select } from '@/components/ui/Controls';
import { resolveHeatmapCellProvenance, type Part1DatasetMap } from '@/lib/data/client';
import {
  buildHeatmapIndex,
  getHeatmapCellBg,
  type CanonicalSkill,
  type HeatmapKey,
} from '@/lib/data/stage6SkillsAdapter';

const QUADRANT_FILL: Record<CanonicalSkill['quadrant2032'], string> = {
  'Core skills 2032': 'var(--accent-primary)',
  'Emerging Skills': 'var(--data-growth)',
  'Steady skills': 'var(--data-neutral)',
  'Out of focus skills': 'var(--data-warning-graphic)',
};

/**
 * Interactive SVG Quadrant Scatter (Fig 3.13, p. 53) scaled cleanly via d3-scale.
 */
export function SkillQuadrantScatterSvg({ skills }: { skills: CanonicalSkill[] }) {
  const [selectedId, setSelectedId] = useState<string>('ai-literacy');
  const activeSkill = skills.find((s) => s.id === selectedId) ?? skills[0]!;

  const w = 680;
  const h = 380;
  const pad = { top: 24, right: 24, bottom: 44, left: 54 };

  const xValues = skills.map((s) => Number(s.coreShare2027Pct.value ?? 0));
  const yValues = skills.map((s) => Number(s.netIncrease2027to2032Pp.value ?? 0));
  const rValues = skills.map((s) => Number(s.hardToHireAmongCorePct.value ?? 10));

  const xScale = scaleLinear().domain([0, 95]).range([pad.left, w - pad.right]);
  const yScale = scaleLinear().domain([-20, 90]).range([h - pad.bottom, pad.top]);
  const rScale = scaleSqrt()
    .domain([0, Math.max(40, ...rValues)])
    .range([5, 17]);

  const medX = median(xValues) ?? 25;
  const medY = median(yValues) ?? 35;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-8">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          role="group"
          aria-label="Four-quadrant portfolio scatter plot mapping all 34 skills by 2027 core importance on horizontal axis and 2027 to 2032 net increase on vertical axis"
          className="w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
        >
          {/* Quadrant grid lines */}
          {[0, 20, 40, 60, 80].map((tx) => (
            <line
              key={`gx-${tx}`}
              x1={xScale(tx)}
              x2={xScale(tx)}
              y1={pad.top}
              y2={h - pad.bottom}
              stroke="var(--chart-gridline)"
              strokeDasharray="3 3"
            />
          ))}
          {[-10, 0, 20, 40, 60, 80].map((ty) => (
            <line
              key={`gy-${ty}`}
              x1={pad.left}
              x2={w - pad.right}
              y1={yScale(ty)}
              y2={yScale(ty)}
              stroke={ty === 0 ? 'var(--border-strong)' : 'var(--chart-gridline)'}
              strokeDasharray={ty === 0 ? undefined : '3 3'}
            />
          ))}

          {/* Median crosshairs */}
          <line
            x1={xScale(medX)}
            x2={xScale(medX)}
            y1={pad.top}
            y2={h - pad.bottom}
            stroke="var(--text-muted)"
            strokeWidth={1.25}
            strokeDasharray="6 4"
          />
          <line
            x1={pad.left}
            x2={w - pad.right}
            y1={yScale(medY)}
            y2={yScale(medY)}
            stroke="var(--text-muted)"
            strokeWidth={1.25}
            strokeDasharray="6 4"
          />

          {/* Quadrant corner annotations */}
          <text x={pad.left + 8} y={pad.top + 14} fontSize={10} fontWeight={700} fill="var(--data-growth)">
            EMERGING SKILLS
          </text>
          <text x={w - pad.right - 8} y={pad.top + 14} textAnchor="end" fontSize={10} fontWeight={700} fill="var(--accent-primary)">
            CORE SKILLS 2032
          </text>
          <text x={pad.left + 8} y={h - pad.bottom - 8} fontSize={10} fontWeight={600} fill="var(--data-warning)">
            OUT OF FOCUS
          </text>
          <text x={w - pad.right - 8} y={h - pad.bottom - 8} textAnchor="end" fontSize={10} fontWeight={600} fill="var(--data-neutral)">
            STEADY SKILLS
          </text>

          {/* Axis labels */}
          <text x={(pad.left + w - pad.right) / 2} y={h - 10} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--text-secondary)">
            Core skill importance in 2027 (% of employers) →
          </text>
          <text
            transform={`translate(16, ${(pad.top + h - pad.bottom) / 2}) rotate(-90)`}
            textAnchor="middle"
            fontSize={11}
            fontWeight={600}
            fill="var(--text-secondary)"
          >
            Expected net rise 2027–2032 (pp) →
          </text>

          {/* Bubbles */}
          {skills.map((sk) => {
            const cx = xScale(Number(sk.coreShare2027Pct.value ?? 0));
            const cy = yScale(Number(sk.netIncrease2027to2032Pp.value ?? 0));
            const r = rScale(Number(sk.hardToHireAmongCorePct.value ?? 10));
            const isSel = sk.id === activeSkill.id;
            return (
              <g key={sk.id}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={QUADRANT_FILL[sk.quadrant2032]}
                  fillOpacity={isSel ? 0.95 : 0.65}
                  stroke={isSel ? 'var(--text-primary)' : 'var(--bg-surface)'}
                  strokeWidth={isSel ? 2.5 : 1}
                  tabIndex={0}
                  role="button"
                  aria-label={`${sk.name}: ${sk.coreShare2027Pct.value}% core 2027, +${sk.netIncrease2027to2032Pp.value} pp expected rise (${sk.quadrant2032})`}
                  onClick={() => setSelectedId(sk.id)}
                  onMouseEnter={() => setSelectedId(sk.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(sk.id);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive Selected Bubble Inspector */}
      <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 lg:col-span-4">
        <div className="space-y-1">
          <span className="text-[11px] font-bold tracking-wider text-[var(--accent-primary)] uppercase">
            Selected Bubble · Fig 3.13
          </span>
          <h3 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
            {activeSkill.name}
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            {activeSkill.category} · <strong>{activeSkill.quadrant2032}</strong>
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-3 border-y border-[var(--border-subtle)] py-3 text-xs">
          <div>
            <dt className="text-[var(--text-muted)]">Core share (2027)</dt>
            <dd className="font-tabular text-lg font-bold text-[var(--text-primary)]">
              {activeSkill.coreShare2027Pct.value}%
            </dd>
          </div>
          <div>
            <dt className="text-[var(--text-muted)]">Net increase (pp)</dt>
            <dd className="font-tabular text-lg font-bold text-[var(--data-growth)]">
              +{activeSkill.netIncrease2027to2032Pp.value} pp
            </dd>
          </div>
          <div>
            <dt className="text-[var(--text-muted)]">Hard-to-hire (global)</dt>
            <dd className="font-tabular text-sm font-semibold text-[var(--text-primary)]">
              {activeSkill.hardToHire2027Pct.value}%
            </dd>
          </div>
          <div>
            <dt className="text-[var(--text-muted)]">Bubble size (core H2H)</dt>
            <dd className="font-tabular text-sm font-semibold text-[var(--data-estimated)]">
              ~{activeSkill.hardToHireAmongCorePct.value}%
            </dd>
          </div>
        </dl>

        <p className="text-[11px] text-[var(--text-muted)]">
          Bubble area scales by hard-to-hire share among core selectors (±2 pp vector calibration).
        </p>

        <Link
          to={`/skills/${activeSkill.id}`}
          className="inline-flex w-full items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-3 py-2 text-xs font-semibold text-[var(--text-inverse)] no-underline hover:bg-[var(--accent-primary-hover)]"
        >
          Open {activeSkill.name} Profile →
        </Link>
      </div>
    </div>
  );
}

interface SkillHeatmapMatrixProps {
  heatmapKey: HeatmapKey;
  matrix: Part1DatasetMap['skills']['heatmaps'][HeatmapKey];
  skillsFilterIds?: Set<string>;
}

type HeatmapExploreMode = 'matrix' | 'focused' | 'cells';
type FocusAxis = 'by-industry' | 'by-skill';

/**
 * Accessible 34x28 colour-interpolated heatmap providing:
 * 1) Interactive Full 34x28 Matrix with roving tabIndex keyboard nav & matching colour legends,
 * 2) Focused Exploration Mode (By Industry OR By Skill across 28 industries, desktop + mobile),
 * 3) Paginated Full-Cell Accessible Table exposing all 952 underlying cells per figure.
 */
export function SkillHeatmapMatrix({
  heatmapKey,
  matrix,
  skillsFilterIds,
}: SkillHeatmapMatrixProps) {
  const indexed = useMemo(() => buildHeatmapIndex(matrix), [matrix]);
  const visibleSkills = useMemo(
    () =>
      skillsFilterIds
        ? indexed.skills.filter((s) => skillsFilterIds.has(s.id))
        : indexed.skills,
    [indexed.skills, skillsFilterIds],
  );

  const [viewMode, setViewMode] = useState<HeatmapExploreMode>('matrix');
  const [focusAxis, setFocusAxis] = useState<FocusAxis>('by-industry');
  const [selectedIndustryIdx, setSelectedIndustryIdx] = useState<number>(
    indexed.industries[0]?.index ?? 1,
  );
  const [selectedSkillId, setSelectedSkillId] = useState<string>(
    visibleSkills[0]?.id ?? 'ai-literacy',
  );
  const [focusSortDesc, setFocusSortDesc] = useState<boolean>(true);
  const [focusCoord, setFocusCoord] = useState<{ row: number; col: number }>({ row: 0, col: 0 });
  const [cellFilterSkill, setCellFilterSkill] = useState<string>('all');
  const [cellFilterInd, setCellFilterInd] = useState<string>('all');
  const gridRef = useRef<HTMLTableSectionElement | null>(null);

  const safeRow = Math.min(focusCoord.row, Math.max(0, visibleSkills.length - 1));
  const safeCol = Math.min(focusCoord.col, Math.max(0, indexed.industries.length - 1));
  const activeSkill = visibleSkills[safeRow];
  const activeInd = indexed.industries[safeCol];
  const activeCell =
    activeSkill && activeInd
      ? indexed.cellMap.get(`${activeSkill.id}::${activeInd.index}`) ?? null
      : null;

  const provenanceRec =
    activeCell &&
    resolveHeatmapCellProvenance({
      figureId: matrix.figureId as 'Figure 3.4' | 'Figure 3.8' | 'Figure 3.12',
      sourcePage: matrix.sourcePage as 40 | 46 | 47 | 52,
      skillId: activeCell.skillId,
      skillName: activeCell.skillName,
      industryIndex: activeCell.industryIndex,
      industryName: activeCell.industryName,
      value: activeCell.value,
    });

  const moveFocus = (nextRow: number, nextCol: number) => {
    setFocusCoord({ row: nextRow, col: nextCol });
    const btn = gridRef.current?.querySelector<HTMLButtonElement>(
      `button[data-rc="${nextRow}-${nextCol}"]`,
    );
    btn?.focus();
  };

  const handleCellKeyDown = (e: KeyboardEvent<HTMLButtonElement>, row: number, col: number) => {
    const maxR = visibleSkills.length - 1;
    const maxC = indexed.industries.length - 1;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveFocus(Math.min(maxR, row + 1), col);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveFocus(Math.max(0, row - 1), col);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      moveFocus(row, Math.min(maxC, col + 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      moveFocus(row, Math.max(0, col - 1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      moveFocus(row, 0);
    } else if (e.key === 'End') {
      e.preventDefault();
      moveFocus(row, maxC);
    }
  };

  const selectedIndustryObj =
    indexed.industries.find((i) => i.index === selectedIndustryIdx) ?? indexed.industries[0];
  const focusedSkillObj =
    visibleSkills.find((s) => s.id === selectedSkillId) ?? visibleSkills[0];

  const isPercentUnit = matrix.unit.toLowerCase().includes('%');
  const formatCellVal = (val: number | null) => {
    if (val === null) return 'Not reported';
    if (matrix.scaleMin < 0) {
      return `~${val > 0 ? `+${val}` : val} pp`;
    }
    return isPercentUnit ? `~${val}%` : `~${val}`;
  };

  const focusedRows = useMemo(() => {
    if (focusAxis === 'by-industry' && selectedIndustryObj) {
      return visibleSkills
        .map((sk) => {
          const cell = indexed.cellMap.get(`${sk.id}::${selectedIndustryObj.index}`);
          return {
            key: sk.id,
            label: sk.name,
            href: `/skills/${sk.id}`,
            value: cell?.value ?? null,
            cell,
          };
        })
        .sort((a, b) => {
          const diff = Number(a.value ?? -999) - Number(b.value ?? -999);
          return focusSortDesc ? -diff : diff;
        });
    }
    if (focusAxis === 'by-skill' && focusedSkillObj) {
      return indexed.industries
        .map((ind) => {
          const cell = indexed.cellMap.get(`${focusedSkillObj.id}::${ind.index}`);
          return {
            key: String(ind.index),
            label: ind.name,
            href: undefined,
            value: cell?.value ?? null,
            cell,
          };
        })
        .sort((a, b) => {
          const diff = Number(a.value ?? -999) - Number(b.value ?? -999);
          return focusSortDesc ? -diff : diff;
        });
    }
    return [];
  }, [focusAxis, selectedIndustryObj, focusedSkillObj, visibleSkills, indexed, focusSortDesc]);

  const filteredAllCells = useMemo(() => {
    return matrix.cells.filter((c) => {
      if (skillsFilterIds && !skillsFilterIds.has(c.skillId)) return false;
      if (cellFilterSkill !== 'all' && c.skillId !== cellFilterSkill) return false;
      if (cellFilterInd !== 'all' && String(c.industryIndex) !== cellFilterInd) return false;
      return true;
    });
  }, [matrix.cells, skillsFilterIds, cellFilterSkill, cellFilterInd]);

  const cellPagination = useDirectoryPagination(
    filteredAllCells,
    28,
    `${heatmapKey}|${cellFilterSkill}|${cellFilterInd}|${skillsFilterIds?.size ?? 34}`,
  );

  const legendGradient =
    matrix.scaleMin < 0
      ? 'bg-[linear-gradient(90deg,color-mix(in_srgb,var(--data-decline)_38%,var(--bg-surface)),var(--bg-surface),color-mix(in_srgb,var(--data-growth)_38%,var(--bg-surface)))]'
      : 'bg-[linear-gradient(90deg,color-mix(in_srgb,var(--accent-primary)_6%,var(--bg-surface)),color-mix(in_srgb,var(--accent-primary)_40%,var(--bg-surface)))]';

  return (
    <div className="space-y-4" data-heatmap-key={heatmapKey}>
      {/* View Switcher + Calibration Context */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          label="Heatmap exploration mode"
          value={viewMode}
          options={[
            { value: 'matrix', label: 'Full 34×28 Grid' },
            { value: 'focused', label: 'Focused Explorer' },
            { value: 'cells', label: `All ${filteredAllCells.length} Cells (Table)` },
          ]}
          onChange={setViewMode}
          size="sm"
        />

        <span className="text-[11px] text-[var(--text-muted)]">
          Metric unit: <strong className="text-[var(--text-primary)]">{matrix.unit}</strong> · Scale{' '}
          {matrix.scaleMin} to {matrix.scaleMax}
        </span>
      </div>

      {/* Active Cell Provenance & Calibration Inspector */}
      {activeCell && provenanceRec && (
        <div
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-sm)] border border-[var(--border-accent-soft)] bg-[var(--bg-canvas)] p-3.5 text-xs"
        >
          <div className="space-y-0.5">
            <span className="font-semibold text-[var(--text-muted)] uppercase">
              Inspected Heatmap Cell · {matrix.figureId} (p. {matrix.sourcePage})
            </span>
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {activeCell.skillName} × {activeCell.industryName}
            </p>
            <p className="text-[var(--text-secondary)]">
              Estimated from chart colours:{' '}
              <strong className="font-tabular text-base text-[var(--accent-primary)]">
                {formatCellVal(activeCell.value)}
              </strong>{' '}
              ({activeCell.estimatedUncertainty})
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <PrecisionBadge precision="colour_estimated" uncertainty="±1–2 pp" compact />
            <SourceCitation records={[provenanceRec]} label="Inspect cell provenance (VL-003)" />
          </div>
        </div>
      )}

      {/* Mode 1: Focused Exploration Mode (Skill <-> Industry on Desktop & Mobile) */}
      {viewMode === 'focused' && (
        <div className="space-y-4 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap items-end gap-3">
              <SegmentedControl
                label="Focused slice axis"
                value={focusAxis}
                options={[
                  { value: 'by-industry', label: '1 Industry → All Skills' },
                  { value: 'by-skill', label: '1 Skill → 28 Industries' },
                ]}
                onChange={setFocusAxis}
                size="sm"
              />

              {focusAxis === 'by-industry' ? (
                <div className="min-w-[230px]">
                  <Select
                    label="Choose industry (28)"
                    value={String(selectedIndustryObj?.index ?? 1)}
                    options={indexed.industries.map((ind) => ({
                      value: String(ind.index),
                      label: ind.name,
                    }))}
                    onChange={(e) => setSelectedIndustryIdx(Number(e.target.value))}
                  />
                </div>
              ) : (
                <div className="min-w-[230px]">
                  <Select
                    label={`Choose skill (${visibleSkills.length})`}
                    value={focusedSkillObj?.id ?? ''}
                    options={visibleSkills.map((sk) => ({
                      value: sk.id,
                      label: sk.name,
                    }))}
                    onChange={(e) => setSelectedSkillId(e.target.value)}
                  />
                </div>
              )}
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setFocusSortDesc((v) => !v)}
            >
              <ArrowDownUp aria-hidden="true" className="h-3.5 w-3.5" />
              {focusSortDesc ? 'Highest → Lowest' : 'Lowest → Highest'}
            </Button>
          </div>

          <ul className="divide-y divide-[var(--border-subtle)] rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs">
            {focusedRows.map((row) => {
              const val = Number(row.value ?? 0);
              const denom = Math.max(Math.abs(matrix.scaleMax), Math.abs(matrix.scaleMin), 1);
              const barPct = Math.min(100, (Math.abs(val) / denom) * 100);
              const barColor =
                val < 0
                  ? 'var(--data-decline)'
                  : matrix.scaleMin < 0
                    ? 'var(--data-growth)'
                    : 'var(--accent-primary)';
              return (
                <li
                  key={row.key}
                  className="grid grid-cols-1 gap-2 py-2.5 sm:grid-cols-12 sm:items-center"
                >
                  <div className="sm:col-span-5">
                    {row.href ? (
                      <Link
                        to={row.href}
                        className="font-semibold text-[var(--text-primary)] no-underline hover:text-[var(--accent-primary)] hover:underline"
                      >
                        {row.label}
                      </Link>
                    ) : (
                      <span className="font-semibold text-[var(--text-primary)]">{row.label}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 sm:col-span-7">
                    <svg
                      viewBox="0 0 200 10"
                      aria-hidden="true"
                      className="h-2.5 min-w-0 flex-1"
                      preserveAspectRatio="none"
                    >
                      <rect x={0} y={1} width={200} height={8} rx={3} fill="var(--bg-recessed)" />
                      <rect
                        x={0}
                        y={1}
                        width={Math.max(3, (barPct / 100) * 200)}
                        height={8}
                        rx={3}
                        fill={barColor}
                      />
                    </svg>
                    <span className="font-tabular w-20 shrink-0 text-right font-bold text-[var(--text-primary)]">
                      {formatCellVal(row.value)}
                    </span>
                    {row.cell && (
                      <button
                        type="button"
                        onClick={() => {
                          const rIdx = visibleSkills.findIndex((s) => s.id === row.cell!.skillId);
                          const cIdx = indexed.industries.findIndex(
                            (i) => i.index === row.cell!.industryIndex,
                          );
                          if (rIdx >= 0 && cIdx >= 0) setFocusCoord({ row: rIdx, col: cIdx });
                        }}
                        className="shrink-0 text-[11px] font-medium text-[var(--accent-primary)] hover:underline"
                      >
                        Cite
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Mode 2: Full 34x28 Scrollable Keyboard Grid + Mobile Spotlight Hint */}
      {viewMode === 'matrix' && (
        <div className="space-y-2.5">
          {/* Quick Single-Industry Spotlight on narrow screens */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs lg:hidden">
            <span>Prefer single-column cards on phone?</span>
            <button
              type="button"
              onClick={() => setViewMode('focused')}
              className="font-semibold text-[var(--accent-primary)] hover:underline"
            >
              Switch to Focused Explorer →
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
            <span>
              Arrow keys move focus · Hover or click any cell to read full industry name &amp; cite {matrix.figureId}
            </span>
            <div className="flex items-center gap-2">
              <span>{matrix.scaleMin < 0 ? `Neg (${matrix.scaleMin})` : `Low (${matrix.scaleMin})`}</span>
              <span className={`inline-flex h-2.5 w-24 rounded-full border border-[var(--border-subtle)] ${legendGradient}`} />
              <span>{matrix.scaleMin < 0 ? `Pos (+${matrix.scaleMax})` : `High (${matrix.scaleMax})`}</span>
            </div>
          </div>

          <div
            role="region"
            aria-label={`${matrix.figureId} scrollable skill by industry matrix (scroll horizontally and vertically)`}
            className="max-h-[460px] overflow-auto rounded-[var(--radius-sm)] border border-[var(--border-subtle)]"
          >
            <table role="grid" className="w-max border-collapse text-[11px]">
              <thead className="sticky top-0 z-10 bg-[var(--bg-surface)]">
                <tr>
                  <th className="sticky left-0 z-20 min-w-[180px] border-b border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-left font-semibold text-[var(--text-primary)]">
                    Skill ({visibleSkills.length}) ↓ · Industry ({indexed.industries.length}) →
                  </th>
                  {indexed.industries.map((ind, colIdx) => (
                    <th
                      key={ind.index}
                      className={`min-w-[46px] max-w-[88px] border-b border-[var(--border-subtle)] p-1.5 text-center font-medium text-[var(--text-muted)] ${
                        colIdx === safeCol ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]' : ''
                      }`}
                      title={ind.name}
                    >
                      <span className="line-clamp-2 leading-tight">{ind.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody ref={gridRef}>
                {visibleSkills.map((sk, rowIdx) => (
                  <tr key={sk.id}>
                    <th
                      scope="row"
                      className={`sticky left-0 z-10 border-b border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-left font-medium ${
                        rowIdx === safeRow ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      <Link to={`/skills/${sk.id}`} className="no-underline hover:underline">
                        {sk.name}
                      </Link>
                    </th>
                    {indexed.industries.map((ind, colIdx) => {
                      const c = indexed.cellMap.get(`${sk.id}::${ind.index}`);
                      const val = c?.value ?? null;
                      const isFocused = rowIdx === safeRow && colIdx === safeCol;
                      return (
                        <td
                          key={`${sk.id}-${ind.index}`}
                          role="gridcell"
                          aria-selected={isFocused}
                          style={{ backgroundColor: getHeatmapCellBg(val, matrix.scaleMin, matrix.scaleMax) }}
                          className="border-b border-[var(--border-subtle)] p-0"
                        >
                          <button
                            type="button"
                            data-rc={`${rowIdx}-${colIdx}`}
                            tabIndex={isFocused ? 0 : -1}
                            onClick={() => setFocusCoord({ row: rowIdx, col: colIdx })}
                            onFocus={() => setFocusCoord({ row: rowIdx, col: colIdx })}
                            onKeyDown={(e) => handleCellKeyDown(e, rowIdx, colIdx)}
                            aria-label={`${sk.name} in ${ind.name}: ${formatCellVal(val)}`}
                            title={`${sk.name} × ${ind.name}: ${formatCellVal(val)} (±1–2 pp)`}
                            className={`font-tabular block h-full w-full cursor-pointer px-1.5 py-1.5 text-center font-medium text-[var(--text-primary)] ${
                              isFocused ? 'outline-2 outline-offset-[-2px] outline-[var(--focus-ring)]' : ''
                            }`}
                          >
                            {val !== null ? `~${val}` : '—'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Mode 3: Complete Paginated Full-Cell Accessible Table (all 952 cells per figure) */}
      {viewMode === 'cells' && (
        <div className="space-y-4 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="Filter cells by skill"
              value={cellFilterSkill}
              options={[
                { value: 'all', label: `All visible skills (${visibleSkills.length})` },
                ...visibleSkills.map((sk) => ({ value: sk.id, label: sk.name })),
              ]}
              onChange={(e) => setCellFilterSkill(e.target.value)}
            />
            <Select
              label="Filter cells by industry"
              value={cellFilterInd}
              options={[
                { value: 'all', label: `All ${indexed.industries.length} industries` },
                ...indexed.industries.map((ind) => ({
                  value: String(ind.index),
                  label: ind.name,
                })),
              ]}
              onChange={(e) => setCellFilterInd(e.target.value)}
            />
          </div>

          <p role="status" aria-live="polite" className="text-xs text-[var(--text-secondary)]">
            Showing{' '}
            <strong className="font-tabular text-[var(--text-primary)]">
              {cellPagination.totalItems === 0 ? '0' : `${cellPagination.rangeStart}–${cellPagination.rangeEnd}`}
            </strong>{' '}
            of <strong className="font-tabular text-[var(--text-primary)]">{cellPagination.totalItems}</strong>{' '}
            underlying cells ({matrix.figureId}, p. {matrix.sourcePage} · each value colour-estimated at ±1–2 pp).
          </p>

          <div className="overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <table className="w-full border-collapse text-left text-xs">
              <caption className="sr-only">
                {matrix.figureId} complete underlying cells with skill, industry, metric unit, calibrated value, and precision
              </caption>
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-secondary)] uppercase">
                <tr>
                  <th scope="col" className="px-3 py-2.5">Skill</th>
                  <th scope="col" className="px-3 py-2.5">Industry</th>
                  <th scope="col" className="px-3 py-2.5">Metric ({matrix.figureId})</th>
                  <th scope="col" className="px-3 py-2.5 text-right">Estimated Value</th>
                  <th scope="col" className="px-3 py-2.5">Precision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {cellPagination.visibleItems.map((cell) => (
                  <tr key={`${cell.skillId}-${cell.industryIndex}`}>
                    <td className="px-3 py-2 font-medium text-[var(--text-primary)]">
                      <Link to={`/skills/${cell.skillId}`} className="no-underline hover:text-[var(--accent-primary)] hover:underline">
                        {cell.skillName}
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-[var(--text-secondary)]">{cell.industryName}</td>
                    <td className="px-3 py-2 text-[var(--text-muted)]">{matrix.unit}</td>
                    <td className="font-tabular px-3 py-2 text-right font-bold text-[var(--accent-primary)]">
                      {formatCellVal(cell.value)}
                    </td>
                    <td className="px-3 py-2">
                      <PrecisionBadge precision="colour_estimated" uncertainty="±1–2 pp" compact />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ExplorerDirectoryPagination
            page={cellPagination.page}
            totalPages={cellPagination.totalPages}
            showAll={cellPagination.showAll}
            onPageChange={cellPagination.setPage}
            entityPluralLabel="heatmap cells"
          />
        </div>
      )}
    </div>
  );
}
