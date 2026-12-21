import { useState } from 'react';

/**
 * Six purposeful, keyboard-accessible, non-forecast statistical-literacy examples.
 * Every numeric demonstration uses clearly labelled hypothetical values.
 */
export function InteractiveStatExamples() {
  const [activeTab, setActiveTab] = useState<
    'pct_vs_jobs' | 'gross_vs_net' | 'pct_vs_pp' | 'missing_vs_zero' | 'est_vs_pub' | 'multi_response'
  >('pct_vs_jobs');

  // 1. % vs number of jobs
  const [smallBase, setSmallBase] = useState(100);
  const [smallPct, setSmallPct] = useState(40);
  const [largeBase, setLargeBase] = useState(10000);
  const [largePct, setLargePct] = useState(5);

  // 2. Gross vs net
  const [created, setCreated] = useState(25);
  const [displaced, setDisplaced] = useState(15);

  // 3. % vs pp
  const [startPct, setStartPct] = useState(20);
  const [endPct, setEndPct] = useState(30);

  // 4. Missing vs zero
  const [treatMissingAsZero, setTreatMissingAsZero] = useState(false);

  // 6. Multiple response
  const [choiceA, setChoiceA] = useState(72);
  const [choiceB, setChoiceB] = useState(58);
  const [choiceC, setChoiceC] = useState(44);

  const smallAdded = Math.round((smallBase * smallPct) / 100);
  const largeAdded = Math.round((largeBase * largePct) / 100);
  const net = created - displaced;
  const churn = created + displaced;
  const ppDiff = endPct - startPct;
  const relPct = startPct > 0 ? Number((((endPct - startPct) / startPct) * 100).toFixed(1)) : null;

  const tabs: { id: typeof activeTab; label: string }[] = [
    { id: 'pct_vs_jobs', label: '% growth vs. jobs' },
    { id: 'gross_vs_net', label: 'Gross vs. net' },
    { id: 'pct_vs_pp', label: '% vs. percentage points' },
    { id: 'missing_vs_zero', label: 'Missing vs. zero' },
    { id: 'est_vs_pub', label: 'Estimates vs. printed' },
    { id: 'multi_response', label: 'Over 100% totals' },
  ];

  return (
    <div
      id="stat-examples"
      tabIndex={-1}
      className="scroll-mt-24 space-y-5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] sm:p-6"
    >
      <div className="space-y-1.5">
        <span className="inline-block rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
          Illustrative example — not a report finding
        </span>
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
          Interactive guides to reading statistics
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Adjust these hypothetical examples to build confidence reading charts and percentages
          across the platform.
        </p>
      </div>

      <div role="tablist" aria-label="Statistical literacy examples" className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            onClick={() => setActiveTab(t.id)}
            className={`min-h-9 rounded-[var(--radius-sm)] border px-3 text-xs font-medium transition-colors ${
              activeTab === t.id
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'pct_vs_jobs' && (
        <div role="tabpanel" className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs">
            <p className="font-semibold text-[var(--text-primary)]">Small occupation (fast %)</p>
            <label className="block space-y-1">
              <span>Starting jobs: {smallBase.toLocaleString()}</span>
              <input
                type="range"
                min={50}
                max={2000}
                step={50}
                value={smallBase}
                onChange={(e) => setSmallBase(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <label className="block space-y-1">
              <span>Growth rate: +{smallPct}%</span>
              <input
                type="range"
                min={0}
                max={100}
                value={smallPct}
                onChange={(e) => setSmallPct(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <p className="font-tabular text-lg font-bold text-[var(--accent-primary)]">
              +{smallAdded.toLocaleString()} jobs added
            </p>
          </div>
          <div className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs">
            <p className="font-semibold text-[var(--text-primary)]">Large occupation (modest %)</p>
            <label className="block space-y-1">
              <span>Starting jobs: {largeBase.toLocaleString()}</span>
              <input
                type="range"
                min={1000}
                max={20000}
                step={500}
                value={largeBase}
                onChange={(e) => setLargeBase(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <label className="block space-y-1">
              <span>Growth rate: +{largePct}%</span>
              <input
                type="range"
                min={0}
                max={40}
                value={largePct}
                onChange={(e) => setLargePct(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <p className="font-tabular text-lg font-bold text-[var(--data-growth)]">
              +{largeAdded.toLocaleString()} jobs added
            </p>
          </div>
          <p className="text-xs text-[var(--text-secondary)] md:col-span-2">
            Result:{' '}
            {largeAdded > smallAdded
              ? `The larger group adds ${(largeAdded - smallAdded).toLocaleString()} more jobs despite growing at a lower percentage rate.`
              : smallAdded > largeAdded
                ? `The smaller group adds ${(smallAdded - largeAdded).toLocaleString()} more jobs.`
                : 'Both groups add the same number of jobs.'}
          </p>
        </div>
      )}

      {activeTab === 'gross_vs_net' && (
        <div role="tabpanel" className="space-y-4 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1">
              <span>New roles created: <strong>+{created}</strong></span>
              <input
                type="range"
                min={0}
                max={50}
                value={created}
                onChange={(e) => setCreated(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <label className="block space-y-1">
              <span>Existing roles displaced: <strong>−{displaced}</strong></span>
              <input
                type="range"
                min={0}
                max={50}
                value={displaced}
                onChange={(e) => setDisplaced(Number(e.target.value))}
                className="w-full"
              />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <p className="text-[var(--text-muted)]">Net change (created − displaced)</p>
              <p className="font-tabular mt-1 text-xl font-bold text-[var(--text-primary)]">
                {net > 0 ? `+${net}` : net === 0 ? '0' : `−${Math.abs(net)}`}
              </p>
            </div>
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <p className="text-[var(--text-muted)]">Total churn (created + displaced)</p>
              <p className="font-tabular mt-1 text-xl font-bold text-[var(--accent-primary)]">
                {churn}
              </p>
            </div>
          </div>
          <p className="text-[var(--text-secondary)]">
            Even when net change is zero, workers still experience {churn} combined shifts across
            newly added and shrinking roles.
          </p>
        </div>
      )}

      {activeTab === 'pct_vs_pp' && (
        <div role="tabpanel" className="space-y-4 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1">
              <span>Starting share: <strong>{startPct}%</strong></span>
              <input
                type="range"
                min={0}
                max={90}
                value={startPct}
                onChange={(e) => setStartPct(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <label className="block space-y-1">
              <span>Ending share: <strong>{endPct}%</strong></span>
              <input
                type="range"
                min={0}
                max={100}
                value={endPct}
                onChange={(e) => setEndPct(Number(e.target.value))}
                className="w-full"
              />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <p className="text-[var(--text-muted)]">Difference in percentage points (pp)</p>
              <p className="font-tabular mt-1 text-xl font-bold text-[var(--text-primary)]">
                {ppDiff > 0 ? `+${ppDiff} pp` : ppDiff === 0 ? '0 pp' : `−${Math.abs(ppDiff)} pp`}
              </p>
            </div>
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <p className="text-[var(--text-muted)]">Relative % change from start</p>
              <p className="font-tabular mt-1 text-xl font-bold text-[var(--accent-primary)]">
                {relPct === null
                  ? 'Undefined (cannot divide by 0%)'
                  : relPct > 0
                    ? `+${relPct}%`
                    : relPct < 0
                      ? `−${Math.abs(relPct)}%`
                      : '0%'}
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'missing_vs_zero' && (
        <div role="tabpanel" className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-[var(--text-primary)]">
              Compare how an unreported region looks when misread as 0%
            </p>
            <button
              type="button"
              aria-pressed={treatMissingAsZero}
              onClick={() => setTreatMissingAsZero((v) => !v)}
              className="min-h-8 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--bg-surface)] px-3 font-medium text-[var(--accent-primary)]"
            >
              {treatMissingAsZero ? 'Show honestly (Unavailable)' : 'Preview mistake (Treat as 0%)'}
            </button>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span>Covered place A</span>
              <span className="font-tabular font-semibold">40%</span>
            </div>
            <div className="h-3 w-full rounded bg-[var(--bg-recessed)]">
              <div className="h-full w-[40%] rounded bg-[var(--accent-primary)]" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Uncovered place B (no data)</span>
              <span className="font-tabular font-semibold">
                {treatMissingAsZero ? '0% (misleading!)' : 'Unavailable'}
              </span>
            </div>
            {treatMissingAsZero ? (
              <div className="h-3 w-full rounded bg-[var(--bg-recessed)]">
                <div className="h-full w-[1px] bg-[var(--data-decline)]" />
              </div>
            ) : (
              <div className="rounded border border-dashed border-[var(--border-strong)] bg-[var(--bg-recessed)]/60 px-3 py-1 text-[var(--text-muted)]">
                Not profiled in dataset — never treated as zero.
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'est_vs_pub' && (
        <div role="tabpanel" className="grid gap-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs sm:grid-cols-3">
          <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <p className="font-semibold text-[var(--text-primary)]">Directly printed</p>
            <p className="font-tabular mt-1 text-xl font-bold">24%</p>
            <p className="mt-1 text-[var(--text-muted)]">Rounded whole-number label printed in report prose or table.</p>
          </div>
          <div className="rounded border border-[var(--data-warning-graphic)] bg-[var(--data-estimated-soft)] p-3">
            <p className="font-semibold text-[var(--text-primary)]">Chart estimate (~)</p>
            <p className="font-tabular mt-1 text-xl font-bold text-[var(--data-estimated)]">~23.6%</p>
            <p className="mt-1 text-[var(--text-secondary)]">Measured from printed vector bar geometry (±0.2–0.5 pp tolerance).</p>
          </div>
          <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <p className="font-semibold text-[var(--text-primary)]">Why they differ slightly</p>
            <p className="mt-1 text-[var(--text-secondary)]">
              Both represent the same underlying bar—the printed label simply rounds off the
              decimal. Neither implies false exactness.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'multi_response' && (
        <div role="tabpanel" className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs">
          <p className="text-[var(--text-secondary)]">
            When employers can pick multiple options simultaneously, individual shares can sum well
            above 100%.
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1">
              <span>Option A: {choiceA}%</span>
              <input type="range" min={0} max={100} value={choiceA} onChange={(e) => setChoiceA(Number(e.target.value))} className="w-full" />
            </label>
            <label className="block space-y-1">
              <span>Option B: {choiceB}%</span>
              <input type="range" min={0} max={100} value={choiceB} onChange={(e) => setChoiceB(Number(e.target.value))} className="w-full" />
            </label>
            <label className="block space-y-1">
              <span>Option C: {choiceC}%</span>
              <input type="range" min={0} max={100} value={choiceC} onChange={(e) => setChoiceC(Number(e.target.value))} className="w-full" />
            </label>
          </div>
          <p className="font-tabular font-semibold text-[var(--text-primary)]">
            Sum of shares: {choiceA + choiceB + choiceC}%{' '}
            {choiceA + choiceB + choiceC > 100
              ? '(valid because respondents can select more than one option)'
              : '(still valid as non-exclusive choices)'}
          </p>
        </div>
      )}
    </div>
  );
}
