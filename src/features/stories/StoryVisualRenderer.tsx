import { useMemo, useState } from 'react';
import { ChartFrame } from '@/components/charts/ChartFrame';
import {
  PercentageAxisTicks,
  PercentageBarTrack,
} from '@/components/charts/HorizontalScaleTrack';
import {
  buildAdpPracticeRankPairs,
  buildStrategyRows,
  buildTraining100WorkerModel,
} from '@/lib/data/stage8cWorkforceAdapter';
import type { LoadedStoryDataBundle } from '@/lib/stories/storyVisualData';
import type { StoryVisualKind } from '@/lib/stories/storyTypes';
import type { ProvenanceRecord } from '@/types';

interface StoryVisualRendererProps {
  kind: StoryVisualKind;
  storyId: string;
  activeStep: number;
  bundle: LoadedStoryDataBundle;
  trainingBucketOverride?: string | null;
  onTrainingBucketOverride?: (value: string | null) => void;
}

const FEATURED_GEO_SLUGS = ['nigeria', 'niger', 'india', 'brazil', 'germany'] as const;
const FEATURED_SECTOR_SLUGS = [
  'care-personal-and-social-services',
  'healthcare',
  'consumer-goods-retail-and-wholesale',
  'education-training-and-employment-services',
  'industrial-solutions-and-manufacturing',
  'information-and-technology-services',
  'supply-chain-logistics-and-transportation',
  'engineering-construction-and-built-environment',
  'agriculture-food-and-beverage',
] as const;

function num(v: number | string | null | undefined): number {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return 0;
}

function makeGeoProv(
  slug: string,
  name: string,
  metricId: string,
  value: number,
  unit: string,
  page: number,
  fig: string,
  recordId: string,
  precision: ProvenanceRecord['precision'],
  method: ProvenanceRecord['extractionMethod'],
): ProvenanceRecord {
  return {
    recordId,
    datasetId: 'DS-GEO-META',
    metricId,
    value,
    originalDisplayedValue: `${value}%`,
    unit,
    timePeriod: '2027–2032',
    geography: name,
    industry: null,
    occupation: null,
    skill: null,
    population: `Surveyed large employers operating in ${name}`,
    denominator:
      metricId === 'aiMacrotrendPct'
        ? '% of surveyed employers selecting generative AI trend'
        : metricId === 'skillDisruptionPct'
          ? 'Average share of existing core skills evaluated (100% − % unchanged)'
          : 'Covered formal jobs in profile roles represented by surveyed employers',
    sourcePage: page,
    sourceFigure: fig,
    sourceTable: null,
    sourceBox: null,
    sourceSection: `Part II Economy Profile (${slug})`,
    originalPublisher: 'World Economic Forum',
    extractionMethod: method,
    precision,
    estimatedUncertainty: precision === 'geometry_estimated' ? '±1–2 pp chart estimate' : null,
    verificationStatus: 'automatically_validated',
    methodologicalNotes: `Validated Part II economy index metric for ${name}. Missing economies ≠ zero (VL-010).`,
    ledgerIds: ['VL-006', 'VL-010', 'VL-019'],
    missingReason: null,
  };
}

function makeSectorProv(
  name: string,
  metricId: string,
  value: number,
  unit: string,
  page: number,
  fig: string,
  recordId: string,
  precision: ProvenanceRecord['precision'],
  method: ProvenanceRecord['extractionMethod'],
): ProvenanceRecord {
  return {
    recordId,
    datasetId: 'DS-SECTOR-META',
    metricId,
    value,
    originalDisplayedValue: `${value}%`,
    unit,
    timePeriod: '2027–2032',
    geography: 'Global (by industry)',
    industry: name,
    occupation: null,
    skill: null,
    population: `Surveyed employers operating in ${name} (≥20 responses; multi-sector firms may report across up to 3 sectors)`,
    denominator:
      metricId === 'skillDisruptionPct'
        ? 'Average share of existing core skills evaluated'
        : metricId === 'upskillingPlannedPct'
          ? 'Covered formal workforce in surveyed sector firms'
          : 'Covered formal jobs in profile roles represented by surveyed sector employers',
    sourcePage: page,
    sourceFigure: fig,
    sourceTable: null,
    sourceBox: null,
    sourceSection: 'Part II Industry Profiles',
    originalPublisher: 'World Economic Forum',
    extractionMethod: method,
    precision,
    estimatedUncertainty: precision === 'geometry_estimated' ? '±1–2 pp chart estimate' : null,
    verificationStatus: 'automatically_validated',
    methodologicalNotes: `Validated Part II sector index metric. No sector-level headcounts invented (VL-002).`,
    ledgerIds: ['VL-002', 'VL-006'],
    missingReason: null,
  };
}

export function StoryVisualRenderer({
  kind,
  storyId,
  activeStep,
  bundle,
  trainingBucketOverride = null,
  onTrainingBucketOverride,
}: StoryVisualRendererProps) {
  const [aiView, setAiView] = useState<'balance' | 'depth' | 'productivity'>('balance');
  const [macroView, setMacroView] = useState<'net' | 'churn'>('net');
  const [declineMetric, setDeclineMetric] = useState<'millions' | 'percent'>('millions');
  const [growMetric, setGrowMetric] = useState<'percent' | 'millions'>('percent');
  const [userGuess, setUserGuess] = useState<'specialists' | 'frontline' | null>(null);
  const [skillsView, setSkillsView] = useState<'core' | 'rising' | 'roi' | 'indeed'>('core');
  const [tierFilter, setTierFilter] = useState<'All' | 'Clear pathways' | 'Stretch pathways' | 'Limited pathways'>('All');
  const [geoMetric, setGeoMetric] = useState<'labourChurnPct' | 'aiMacrotrendPct' | 'skillDisruptionPct'>('labourChurnPct');
  const [sectorMetric, setSectorMetric] = useState<'labourChurnPct' | 'skillDisruptionPct' | 'upskillingPlannedPct'>('labourChurnPct');
  const [workforceView, setWorkforceView] = useState<'adp' | 'strategies'>('adp');
  const [localBucketOverride, setLocalBucketOverride] = useState<string | null>(null);

  const selectedBucketId = onTrainingBucketOverride ? trainingBucketOverride : localBucketOverride;
  const setSelectedBucketId = onTrainingBucketOverride ?? setLocalBucketOverride;

  const activeTrainingBucketId = useMemo(() => {
    if (selectedBucketId === 'all') return null;
    if (selectedBucketId) return selectedBucketId;
    if (activeStep === 0) return 'no_training_needed';
    if (activeStep === 1) return 'upskilled_in_post';
    if (activeStep === 2) return 'reskilled_redeployed';
    if (activeStep === 3) return 'unlikely_to_receive';
    return null;
  }, [activeStep, selectedBucketId]);

  if (kind === 'employment_waterfall') {
    const g = bundle.part1['global-employment'];
    if (!g) return null;
    const find = (metricId: string) => g.headlineProjections.find((r) => r.metricId === metricId);
    const baseRec = find('covered_formal_workforce_base');
    const crRec = find('projected_jobs_created_millions');
    const dpRec = find('projected_jobs_displaced_millions');
    const netRec = find('projected_net_growth_millions');
    const baseM = num(baseRec?.value ?? 1480);
    const crM = num(crRec?.value ?? 217);
    const dpM = num(dpRec?.value ?? 128);
    const netM = num(netRec?.value ?? 89);
    const churnM = crM + dpM;

    const rows = [
      { key: 'base', label: 'Covered formal base (2027)', valueM: baseM, sharePct: 100, note: '~48% of global ILO employment', color: 'var(--text-muted)', step: 0 },
      { key: 'created', label: 'Expected jobs created', valueM: crM, sharePct: Number(((crM / baseM) * 100).toFixed(1)), note: '15% rounded (14.7% unrounded)', color: 'var(--data-growth)', step: 1 },
      { key: 'displaced', label: 'Expected jobs displaced', valueM: dpM, sharePct: Number(((dpM / baseM) * 100).toFixed(1)), note: '9% rounded (8.6% unrounded)', color: 'var(--data-decline)', step: 2 },
      { key: 'net', label: 'Expected net balance (+)', valueM: netM, sharePct: Number(((netM / baseM) * 100).toFixed(1)), note: '6% rounded (217M − 128M)', color: 'var(--accent-primary)', step: 3 },
      { key: 'churn', label: 'Gross structural churn', valueM: churnM, sharePct: Number(((churnM / baseM) * 100).toFixed(1)), note: '23% rounded (217M + 128M)', color: 'var(--data-warning-graphic)', step: 3 },
    ];
    const provs = [baseRec, crRec, dpRec, netRec].filter(Boolean) as ProvenanceRecord[];

    return (
      <ChartFrame
        id="story-visual-waterfall"
        question="How do 217M created and 128M displaced jobs add up?"
        takeaway="Net growth (+89M) looks calm—but gross churn (345M roles in motion) is nearly four times larger."
        unitAndHorizon="Millions of formal jobs & % of 1.48B base · 2027–2032"
        precision="explicitly_published"
        provenanceRecords={provs}
        accessibleSummary="Comparison of 1,480M formal baseline, 217M created, 128M displaced, +89M net growth, and 345M gross structural churn."
        tableRows={rows}
        getRowKey={(r) => r.key}
        tableColumns={[
          { key: 'label', header: 'Measure', render: (r) => r.label },
          { key: 'valueM', header: 'Millions', render: (r) => `${r.valueM.toLocaleString()}M`, align: 'right' },
          { key: 'sharePct', header: '% of 1.48B base', render: (r) => `${r.sharePct}%`, align: 'right' },
          { key: 'note', header: 'Note', render: (r) => r.note },
        ]}
      >
        <div className="space-y-4">
          <div className="space-y-3">
            {rows.map((row) => {
              const highlighted = row.step === activeStep || activeStep === 4;
              const widthPct = row.key === 'base' ? 100 : Math.max(4, (row.valueM / 400) * 100);
              return (
                <div
                  key={row.key}
                  className={`rounded-[var(--radius-sm)] border p-3 transition-colors ${
                    highlighted
                      ? 'border-[var(--accent-primary)]/60 bg-[var(--accent-primary-soft)]/25'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 opacity-80'
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                    <span className="font-medium text-[var(--text-primary)]">{row.label}</span>
                    <span className="font-tabular font-semibold text-[var(--text-primary)]">
                      {row.key === 'net' ? '+' : row.key === 'displaced' ? '−' : ''}
                      {row.valueM.toLocaleString()}M{' '}
                      <span className="font-normal text-[var(--text-muted)]">({row.sharePct}%)</span>
                    </span>
                  </div>
                  <div className="mt-2 h-3 w-full rounded-[3px] bg-[var(--bg-recessed)]">
                    <div
                      className="h-full rounded-[3px]"
                      style={{
                        width: `${Math.min(100, widthPct)}%`,
                        backgroundColor: row.color,
                      }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {row.key === 'base'
                      ? `${row.note} (reference bar scaled separately from 0–400M flow bars below)`
                      : row.note}
                  </p>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Note: The 1,480M baseline bar is a full-width reference; flow bars scale relative to 400M so creation, displacement, net balance, and gross churn remain easy to compare.
          </p>
        </div>
      </ChartFrame>
    );
  }

  if (kind === 'macro_families_bars') {
    const m = bundle.part1.macrotrends;
    if (!m) return null;
    const rows = m.families.map((f) => ({
      id: f.id,
      name: f.name,
      created: num(f.jobsCreatedMillions?.value),
      displaced: num(f.jobsDisplacedMillions?.value),
      net: num(f.jobsNetMillions?.value),
      churn: Number((num(f.jobsCreatedMillions?.value) + num(f.jobsDisplacedMillions?.value)).toFixed(1)),
      citationPct: f.anyTrendSelectedPct?.value ?? null,
    }));
    const sorted = [...rows].sort((a, b) =>
      macroView === 'net' ? b.net - a.net : b.churn - a.churn,
    );
    const maxScale = macroView === 'net' ? 30 : 140;
    const provs = m.families
      .flatMap((f) => [f.jobsCreatedMillions, f.jobsDisplacedMillions, f.jobsNetMillions])
      .filter(Boolean) as ProvenanceRecord[];

    return (
      <ChartFrame
        id="story-visual-macro"
        question="How do the 5 macrotrend families compare?"
        takeaway={
          macroView === 'net'
            ? 'Demographics (+22M net) nearly equals Technology (+23M net), while Climate adds +10M net.'
            : 'Technology accounts for 127M gross churn—nearly 3× Demographics (44M).'
        }
        unitAndHorizon="Millions of attributed formal jobs · 2027–2032 (116M gross unattributed)"
        precision="explicitly_published"
        provenanceRecords={provs}
        accessibleSummary="Comparison of 5 macrotrend families by net attributed jobs and gross churn."
        controls={
          <div role="group" aria-label="Macrotrend metric view" className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-0.5">
            {([['net', 'Net Balance (M)'], ['churn', 'Gross Churn (M)']] as const).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                aria-pressed={macroView === val}
                onClick={() => setMacroView(val)}
                className={`min-h-8 rounded-[var(--radius-xs)] px-2.5 text-xs font-medium ${
                  macroView === val ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        }
        tableRows={sorted}
        getRowKey={(r) => r.id}
        tableColumns={[
          { key: 'name', header: 'Macrotrend family', render: (r) => r.name },
          { key: 'created', header: 'Created (M)', render: (r) => r.created.toFixed(1), align: 'right' },
          { key: 'displaced', header: 'Displaced (M)', render: (r) => r.displaced.toFixed(1), align: 'right' },
          { key: 'net', header: 'Net (M)', render: (r) => (r.net >= 0 ? `+${r.net}` : String(r.net)), align: 'right' },
          { key: 'churn', header: 'Gross churn (M)', render: (r) => r.churn.toFixed(1), align: 'right' },
        ]}
      >
        <div className="space-y-3">
          {sorted.map((r) => {
            const val = macroView === 'net' ? r.net : r.churn;
            const widthPct = (Math.abs(val) / maxScale) * 100;
            const barColor =
              val < 0
                ? 'var(--data-decline)'
                : macroView === 'churn'
                  ? 'var(--data-warning-graphic)'
                  : 'var(--data-growth)';
            return (
              <div key={r.id} className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <span className="font-medium text-[var(--text-primary)]">{r.name}</span>
                  <span className="font-tabular font-semibold text-[var(--text-primary)]">
                    {macroView === 'net' ? (val > 0 ? `+${val}M` : `${val}M`) : `${val}M churn`}
                  </span>
                </div>
                <PercentageBarTrack value={Math.min(100, widthPct)} barColor={barColor} />
                <p className="text-xs text-[var(--text-muted)]">
                  {r.created}M created · {r.displaced}M displaced
                  {r.citationPct !== null ? ` · ${r.citationPct}% firms cite` : ' · family citation % omitted in PDF prose'}
                </p>
              </div>
            );
          })}
          <p className="pt-1 text-xs text-[var(--text-muted)]">
            Note: 116M gross churn (19M net) cannot be attributed to single trends due to &lt;3 respondent pairs (VL-007).
          </p>
        </div>
      </ChartFrame>
    );
  }

  if (kind === 'ai_task_balance') {
    const macro = bundle.part1.macrotrends;
    const ai = bundle.part1['ai-transformation'];
    const ext = bundle.part1['external-research'];
    if (!macro || !ai || !ext) return null;

    const genAi = macro.trends.find(
      (t) => t.id === 'increasing-adoption-of-and-advances-in-generativ',
    );
    const cr = num(genAi?.jobsCreatedMillions?.value ?? 18.65);
    const dp = num(genAi?.jobsDisplacedMillions?.value ?? 18.27);
    const net = num(genAi?.jobsNetMillions?.value ?? 0.4);

    const deployRows = ai.deploymentDepthByRoleOutlook
      .filter((r) => r.methodologicalNotes?.startsWith('Global |'))
      .map((r) => ({
        id: r.recordId,
        label: (r.methodologicalNotes ?? '').replace(/^Global \|\s*/, ''),
        pct: num(r.value),
        rec: r,
      }));
    const prodRows = ai.expectedProductivityByRoleOutlook
      .filter((r) => r.methodologicalNotes?.startsWith('Global |'))
      .map((r) => ({
        id: r.recordId,
        label: (r.methodologicalNotes ?? '').replace(/^Global \|\s*/, ''),
        pct: num(r.value),
        rec: r,
      }));

    const adpPartner = ext.partners.find((p) => p.partnerId === 'PARTNER-ADP');
    const adpGainPct = adpPartner
      ? adpPartner.metrics
          .filter((m) => m.recordId.startsWith('REC-PARTNER-ADP-B5-3-employees-increase'))
          .reduce((acc, m) => acc + num(m.value), 0)
      : 51;

    const effectiveView =
      aiView !== 'balance' ? aiView : activeStep === 1 ? 'depth' : activeStep === 2 ? 'productivity' : 'balance';

    const provs =
      effectiveView === 'balance'
        ? ([genAi?.jobsCreatedMillions, genAi?.jobsDisplacedMillions, genAi?.jobsNetMillions].filter(Boolean) as ProvenanceRecord[])
        : effectiveView === 'depth'
          ? deployRows.map((r) => r.rec)
          : prodRows.map((r) => r.rec);

    const activeTableRows =
      effectiveView === 'balance'
        ? [
            { id: 'cr', label: 'Created (GenAI attributed)', value: `${cr}M`, note: 'Vector-geometry estimate (Fig 2.6)' },
            { id: 'dp', label: 'Displaced (GenAI attributed)', value: `${dp}M`, note: 'Vector-geometry estimate (Fig 2.6)' },
            { id: 'net', label: 'Published net', value: `+${net}M`, note: 'Nearly balanced overall' },
          ]
        : (effectiveView === 'depth' ? deployRows : prodRows).map((r) => ({
            id: r.id,
            label: r.label,
            value: `${r.pct}%`,
            note: r.rec.precision === 'geometry_estimated' ? 'Geometry estimated' : 'Explicitly published',
          }));

    return (
      <ChartFrame
        id="story-visual-ai"
        question={
          effectiveView === 'balance'
            ? 'How balanced are Generative AI job creations vs displacements?'
            : effectiveView === 'depth'
              ? 'How deeply do employers plan to deploy AI across roles?'
              : 'What productivity shifts do employers expect from AI?'
        }
        takeaway={
          effectiveView === 'balance'
            ? `Nearly balanced globally: ${cr}M created vs ${dp}M displaced (+${net}M net).`
            : effectiveView === 'depth'
              ? 'Augmentation (40%) + human-overseen automation (22%) outweigh limited-intervention automation (16%). PDF sum = 99%.'
              : `71% of covered roles expected to see productivity gains. Isolated ADP worker survey (n=39,049): ${adpGainPct}% expect gains.`
        }
        unitAndHorizon={
          effectiveView === 'balance'
            ? 'Millions of formal jobs · Fig 2.6 (p. 29)'
            : effectiveView === 'depth'
              ? '% of covered roles (weighted) · Fig 5.11 (p. 92)'
              : '% of covered roles (weighted) · Fig 5.10 (p. 91)'
        }
        precision={effectiveView === 'depth' ? 'explicitly_published' : 'mixed'}
        provenanceRecords={provs}
        accessibleSummary="Generative AI job balance, deployment depth, and productivity expectations."
        controls={
          <div role="group" aria-label="AI visualization lens" className="inline-flex flex-wrap rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-0.5">
            {([
              ['balance', 'GenAI Balance (M)'],
              ['depth', 'Deployment (Fig 5.11)'],
              ['productivity', 'Productivity (Fig 5.10)'],
            ] as const).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                aria-pressed={effectiveView === val}
                onClick={() => setAiView(val)}
                className={`min-h-8 rounded-[var(--radius-xs)] px-2.5 text-xs font-medium ${
                  effectiveView === val ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        }
        tableRows={activeTableRows}
        getRowKey={(r) => r.id}
        tableColumns={[
          { key: 'label', header: 'Category', render: (r) => r.label },
          { key: 'value', header: 'Value', render: (r) => r.value, align: 'right' },
          { key: 'note', header: 'Precision / note', render: (r) => r.note },
        ]}
      >
        {effectiveView === 'balance' ? (
          <div className="space-y-4">
            {[
              { label: 'Created (GenAI attributed)', value: cr, color: 'var(--data-growth)', prefix: '+' },
              { label: 'Displaced (GenAI attributed)', value: dp, color: 'var(--data-decline)', prefix: '−' },
              { label: 'Published net difference', value: net, color: 'var(--accent-primary)', prefix: '+' },
            ].map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-[var(--text-primary)]">{bar.label}</span>
                  <span className="font-tabular font-semibold text-[var(--text-primary)]">
                    {bar.prefix}
                    {bar.value}M
                  </span>
                </div>
                <PercentageBarTrack value={Math.max(2, (bar.value / 25) * 100)} barColor={bar.color} />
              </div>
            ))}
            <p className="text-xs text-[var(--text-muted)]">
              Scaled to 0–25M. Remember: near-zero global net does not stop substantial shifts inside specific occupations.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {(effectiveView === 'depth' ? deployRows : prodRows).map((r) => (
              <div key={r.id} className="space-y-1">
                <div className="flex justify-between gap-2 text-xs sm:text-sm">
                  <span className="text-[var(--text-primary)]">{r.label}</span>
                  <span className="shrink-0 font-tabular font-semibold text-[var(--text-primary)]">{r.pct}%</span>
                </div>
                <PercentageBarTrack
                  value={r.pct}
                  barColor={
                    r.label.toLowerCase().includes('decrease')
                      ? 'var(--data-decline)'
                      : r.label.toLowerCase().includes('too early') || r.label.toLowerCase().includes('not measured')
                        ? 'var(--text-muted)'
                        : 'var(--accent-primary)'
                  }
                  size="sm"
                />
              </div>
            ))}
            <PercentageAxisTicks />
            {effectiveView === 'productivity' && (
              <div className="mt-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)]/60 p-3 text-xs text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Isolated external partner benchmark (ADP Box 5.3, VL-009):</strong>{' '}
                In a separate global survey of 39,049 employees across 37 economies, {adpGainPct}% expect AI productivity gains. Do not subtract directly from WEF’s 71% weighted employer role share.
              </div>
            )}
          </div>
        )}
      </ChartFrame>
    );
  }

  if (kind === 'declining_jobs_dual') {
    const occ = bundle.part1.occupations;
    if (!occ) return null;
    const declining = occ.occupations.filter((o) => o.outlookGroup === 'declining');
    const byMillions = [...declining]
      .filter((o) => typeof o.absNetMillions?.value === 'number')
      .sort((a, b) => num(a.absNetMillions?.value) - num(b.absNetMillions?.value))
      .slice(0, 8);
    const byPercent = [...declining]
      .sort((a, b) => num(a.netGrowthPct.value) - num(b.netGrowthPct.value))
      .slice(0, 8);
    const list = declineMetric === 'millions' ? byMillions : byPercent;
    const maxAbs = declineMetric === 'millions' ? 12 : 35;

    return (
      <ChartFrame
        id="story-visual-declining"
        question="Which declining roles lose the most people vs fastest percent?"
        takeaway="Cashiers (−11.0M) lose more than twice as many total positions as Stock clerks (−5.2M), despite a smaller % drop."
        unitAndHorizon={
          declineMetric === 'millions'
            ? 'Net millions projected (Fig 2.3) · 2027–2032'
            : 'Net % change projected (Fig 2.2) · 2027–2032'
        }
        precision="mixed"
        provenanceRecords={list.map((o) => (declineMetric === 'millions' && o.absNetMillions ? o.absNetMillions : o.netGrowthPct))}
        accessibleSummary="Top 8 declining occupations toggled between net millions and net percentage contraction."
        controls={
          <div role="group" aria-label="Declining jobs metric" className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-0.5">
            {([['millions', 'Total Lost (M)'], ['percent', 'Decline Rate (%)']] as const).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                aria-pressed={declineMetric === val}
                onClick={() => setDeclineMetric(val)}
                className={`min-h-8 rounded-[var(--radius-xs)] px-2.5 text-xs font-medium ${
                  declineMetric === val ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        }
        tableRows={list.map((o) => ({
          id: o.id,
          name: o.name,
          pct: num(o.netGrowthPct.value),
          millions: typeof o.absNetMillions?.value === 'number' ? o.absNetMillions.value : null,
        }))}
        getRowKey={(r) => r.id}
        tableColumns={[
          { key: 'name', header: 'Occupation', render: (r) => r.name },
          { key: 'pct', header: 'Net %', render: (r) => `${r.pct}%`, align: 'right' },
          { key: 'millions', header: 'Net M', render: (r) => (r.millions !== null ? `${r.millions}M` : 'Not published'), align: 'right' },
        ]}
      >
        <div className="space-y-2.5">
          {list.map((o) => {
            const val = declineMetric === 'millions' ? num(o.absNetMillions?.value) : num(o.netGrowthPct.value);
            return (
              <div key={o.id} className="space-y-1">
                <div className="flex justify-between gap-2 text-xs sm:text-sm">
                  <span className="text-[var(--text-primary)]">{o.name}</span>
                  <span className="shrink-0 font-tabular font-semibold text-[var(--data-decline,var(--text-primary))]">
                    {declineMetric === 'millions' ? `${val}M` : `${val}%`}
                  </span>
                </div>
                <PercentageBarTrack value={Math.min(100, (Math.abs(val) / maxAbs) * 100)} barColor="var(--data-decline)" size="sm" />
              </div>
            );
          })}
          <p className="text-xs text-[var(--text-muted)]">
            A −15% decline still leaves roughly 85% of covered positions active by 2032.
          </p>
        </div>
      </ChartFrame>
    );
  }

  if (kind === 'growing_jobs_dual') {
    const occ = bundle.part1.occupations;
    if (!occ) return null;
    const growing = occ.occupations.filter((o) => o.outlookGroup === 'growing');
    const byPercent = [...growing]
      .sort((a, b) => num(b.netGrowthPct.value) - num(a.netGrowthPct.value))
      .slice(0, 8);
    const byMillions = [...growing]
      .filter((o) => typeof o.absNetMillions?.value === 'number')
      .sort((a, b) => num(b.absNetMillions?.value) - num(a.absNetMillions?.value))
      .slice(0, 8);
    const list = growMetric === 'percent' ? byPercent : byMillions;
    const maxAbs = growMetric === 'percent' ? 50 : 14;

    return (
      <ChartFrame
        id="story-visual-growing-dual"
        question="Fastest percentage growth vs most total new jobs"
        takeaway="Security specialists grow +44%—yet Agricultural workers (+7.87%) add +12.0M net jobs."
        unitAndHorizon={
          growMetric === 'percent'
            ? 'Net % growth (Fig 2.2) · 2027–2032'
            : 'Net millions added (Fig 2.3) · 2027–2032'
        }
        precision="mixed"
        provenanceRecords={list.map((o) => (growMetric === 'millions' && o.absNetMillions ? o.absNetMillions : o.netGrowthPct))}
        accessibleSummary="Interactive comparison of fastest growing jobs by percentage versus largest total job additions in millions."
        controls={
          <div role="group" aria-label="Growth metric toggle" className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-0.5">
            {([['percent', 'Fastest % (Fig 2.2)'], ['millions', 'Most Jobs M (Fig 2.3)']] as const).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                aria-pressed={growMetric === val}
                onClick={() => setGrowMetric(val)}
                className={`min-h-8 rounded-[var(--radius-xs)] px-2.5 text-xs font-medium ${
                  growMetric === val ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        }
        tableRows={list.map((o) => ({
          id: o.id,
          name: o.name,
          pct: num(o.netGrowthPct.value),
          millions: typeof o.absNetMillions?.value === 'number' ? o.absNetMillions.value : null,
        }))}
        getRowKey={(r) => r.id}
        tableColumns={[
          { key: 'name', header: 'Occupation', render: (r) => r.name },
          { key: 'pct', header: 'Net %', render: (r) => `+${r.pct}%`, align: 'right' },
          { key: 'millions', header: 'Net M', render: (r) => (r.millions !== null ? `+${r.millions}M` : 'Not published'), align: 'right' },
        ]}
      >
        <div className="space-y-4">
          {storyId === 'ST-12' && (
            <div
              role="region"
              aria-label="Optional predict and reveal question"
              className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--accent-primary-soft)]/35 p-3.5"
            >
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                Optional quick guess: which creates MORE total new jobs by 2032?
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={userGuess === 'specialists'}
                  onClick={() => {
                    setUserGuess('specialists');
                    setGrowMetric('percent');
                  }}
                  className={`min-h-8 rounded-[var(--radius-sm)] border px-3 text-xs font-medium ${
                    userGuess === 'specialists' ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--accent-primary)]' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                  }`}
                >
                  +40% tech/security specialists
                </button>
                <button
                  type="button"
                  aria-pressed={userGuess === 'frontline'}
                  onClick={() => {
                    setUserGuess('frontline');
                    setGrowMetric('millions');
                  }}
                  className={`min-h-8 rounded-[var(--radius-sm)] border px-3 text-xs font-medium ${
                    userGuess === 'frontline' ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--accent-primary)]' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                  }`}
                >
                  +8%–14% farming &amp; construction
                </button>
              </div>
              {userGuess && (
                <p className="mt-2 text-xs text-[var(--text-secondary)]" aria-live="polite">
                  {userGuess === 'frontline'
                    ? 'Spot on—large starting workforce size multiplies modest % rates into +12.0M (farming) and +9.69M (construction) projected net additions.'
                    : 'Common surprise! Small specialist groups post huge % speeds (+44%), yet farming (+12.0M) and construction (+9.69M) show much larger projected net additions. Toggle to Most Jobs (M) to compare.'}
                </p>
              )}
            </div>
          )}

          <div className="space-y-2.5">
            {list.map((o) => {
              const val = growMetric === 'percent' ? num(o.netGrowthPct.value) : num(o.absNetMillions?.value);
              return (
                <div key={o.id} className="space-y-1">
                  <div className="flex justify-between gap-2 text-xs sm:text-sm">
                    <span className="text-[var(--text-primary)]">{o.name}</span>
                    <span className="shrink-0 font-tabular font-semibold text-[var(--text-primary)]">
                      {growMetric === 'percent' ? `+${val}%` : `+${val}M`}
                    </span>
                  </div>
                  <PercentageBarTrack value={Math.min(100, (val / maxAbs) * 100)} barColor="var(--data-growth)" size="sm" />
                </div>
              );
            })}
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Where Fig 2.2 specialist roles have no published volume bar in the report, we mark millions as Not published rather than estimating (VL-005).
          </p>
        </div>
      </ChartFrame>
    );
  }

  if (kind === 'training_100_step') {
    const training = bundle.part1['training-and-roi'];
    if (!training) return null;
    const model = buildTraining100WorkerModel(training);

    const cells: { bucketId: string; colorVar: string; label: string }[] = [];
    for (const b of model.buckets) {
      for (let i = 0; i < b.count; i += 1) {
        cells.push({ bucketId: b.id, colorVar: b.colorVar, label: b.shortLabel });
      }
    }

    return (
      <ChartFrame
        id="story-visual-training100"
        question="Out of 100 covered workers, who is expected to get training?"
        takeaway={`${model.needTrainingCount} of 100 need training. ${model.unmetCount} of those ${model.needTrainingCount} (${model.conditionalUnmetSharePct}% derived) are unlikely to receive it.`}
        unitAndHorizon="Workers per 100 covered formal workers · Fig 3.15 (p. 58)"
        precision="explicitly_published"
        provenanceRecords={model.buckets.map((b) => b.provenance)}
        accessibleSummary={`100-worker breakdown: ${model.buckets.map((b) => `${b.count} ${b.shortLabel}`).join(', ')}.`}
        tableRows={model.buckets.map((b) => ({
          id: b.id,
          label: b.label,
          count: b.count,
          conditional: b.id === 'unlikely_to_receive' ? `${model.conditionalUnmetSharePct}% of 64 needing training` : b.id === 'no_training_needed' ? 'Not in needing-training base' : 'In 64 needing-training base',
        }))}
        getRowKey={(r) => r.id}
        tableColumns={[
          { key: 'label', header: 'Outcome group', render: (r) => r.label },
          { key: 'count', header: 'Per 100 workers', render: (r) => String(r.count), align: 'right' },
          { key: 'conditional', header: 'Denominator note', render: (r) => r.conditional },
        ]}
      >
        <div className="space-y-4">
          <div role="region" aria-label="Filter 100-worker outcome group" className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={activeTrainingBucketId === null}
              onClick={() => setSelectedBucketId('all')}
              className={`min-h-8 rounded-[var(--radius-sm)] border px-2.5 text-xs font-medium ${
                activeTrainingBucketId === null ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              Show all 100
            </button>
            {model.buckets.map((b) => {
              const active = activeTrainingBucketId === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedBucketId(b.id)}
                  className={`inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 text-xs font-medium ${
                    active ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                  }`}
                >
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: b.colorVar }} />
                  {b.shortLabel}: {b.count}
                </button>
              );
            })}
          </div>

          <div
            role="img"
            aria-label={`Grid of 100 dots representing ${model.buckets.map((b) => `${b.count} ${b.shortLabel}`).join(', ')}`}
            className="grid grid-cols-10 gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 sm:gap-2 sm:p-4"
          >
            {cells.map((cell, i) => {
              const dimmed = activeTrainingBucketId !== null && cell.bucketId !== activeTrainingBucketId;
              return (
                <span
                  key={i}
                  aria-hidden="true"
                  className={`aspect-square w-full rounded-[4px] transition-opacity duration-150 ${dimmed ? 'opacity-20' : 'opacity-95'}`}
                  style={{ backgroundColor: cell.colorVar }}
                />
              );
            })}
          </div>

          <p className="text-xs text-[var(--text-muted)]">
            Denominator check: {model.unmetCount}% of ALL 100 covered workers vs{' '}
            <strong>{model.conditionalUnmetSharePct}%</strong> of the {model.needTrainingCount} workers needing training (derived: {model.unmetCount} ÷ {model.needTrainingCount}).
          </p>
        </div>
      </ChartFrame>
    );
  }

  if (kind === 'skills_bar_switch') {
    const skills = bundle.part1.skills;
    const training = bundle.part1['training-and-roi'];
    const ext = bundle.part1['external-research'];
    if (!skills || !training || !ext) return null;

    const effective =
      skillsView !== 'core'
        ? skillsView
        : storyId === 'ST-06' && activeStep === 1
          ? 'roi'
          : storyId === 'ST-06' && activeStep === 2
            ? 'indeed'
            : activeStep === 1 && storyId === 'ST-08'
              ? 'rising'
              : 'core';

    const topSkills = [...skills.skills]
      .sort((a, b) =>
        effective === 'rising'
          ? num(b.increasingUsePct.value) - num(a.increasingUsePct.value)
          : num(b.coreShare2027Pct.value) - num(a.coreShare2027Pct.value),
      )
      .slice(0, 7);

    const roiRows = training.roiTimeframesGlobal.map((r) => ({
      id: r.recordId,
      label: r.methodologicalNotes ?? r.recordId,
      value: num(r.value),
      rec: r,
    }));

    const indeedPartner = ext.partners.find((p) => p.partnerId === 'PARTNER-INDEED');
    const indeedRows = (indeedPartner?.metrics ?? []).map((m) => ({
      id: m.recordId,
      label: m.recordId
        .replace('REC-PARTNER-INDEED-B3-5-us_postings_training_', '')
        .replace(/_pct$/, '')
        .replace(/_/g, ' '),
      value: num(m.value),
      rec: m,
    }));

    const coursera = ext.partners.find((p) => p.partnerId === 'PARTNER-COURSERA');
    const coEnrolRec = coursera?.metrics.find(
      (m) => m.recordId === 'REC-PARTNER-COURSERA-B3-3-coursera_top_pair_tech_human_learners_pct',
    );

    const tableRows =
      effective === 'roi'
        ? roiRows.map((r) => ({ id: r.id, label: r.label, val: `${r.value}%` }))
        : effective === 'indeed'
          ? indeedRows.map((r) => ({ id: r.id, label: r.label, val: `${r.value}%` }))
          : topSkills.map((s) => ({
              id: s.id,
              label: s.name,
              val: `${effective === 'rising' ? num(s.increasingUsePct.value) : num(s.coreShare2027Pct.value)}%`,
            }));

    const provs =
      effective === 'roi'
        ? roiRows.map((r) => r.rec)
        : effective === 'indeed'
          ? indeedRows.map((r) => r.rec)
          : topSkills.map((s) => (effective === 'rising' ? s.increasingUsePct : s.coreShare2027Pct));

    return (
      <ChartFrame
        id="story-visual-skills"
        question={
          effective === 'core'
            ? 'Top core skills today (2027)'
            : effective === 'rising'
              ? 'Fastest rising skill demand (2027–2032)'
              : effective === 'roi'
                ? 'How long until training pays off? (Fig 3.17)'
                : 'US job ads mentioning training (Indeed Box 3.5 — isolated)'
        }
        takeaway={
          effective === 'core'
            ? 'Human judgment (Resilience 46%, Analytical 45%, Creative 42%) anchors the top 5 alongside AI.'
            : effective === 'rising'
              ? 'AI literacy (82%) and AI/data (80%) rise fastest alongside resilience (63%) and creativity (62%).'
              : effective === 'roi'
                ? '54% of employers expect training payback to take 6 months or longer (34% 6–12 mo + 20% >1 yr).'
                : 'US-only partner data: security ads mention training far more often (31%) than tech ads (1%).'
        }
        unitAndHorizon={
          effective === 'indeed'
            ? '% of US postings mentioning training · Isolated external sample (VL-009)'
            : '% of surveyed employers · 2027–2032'
        }
        precision="explicitly_published"
        provenanceRecords={provs}
        accessibleSummary="Switchable view of top core skills, rising skills, training ROI payback, and isolated US Indeed postings."
        controls={
          <div role="group" aria-label="Skills story lens" className="inline-flex flex-wrap rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-0.5">
            {([
              ['core', 'Core 2027'],
              ['rising', 'Rising 2032'],
              ['roi', 'ROI Payback'],
              ['indeed', 'US Ads (Indeed)'],
            ] as const).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                aria-pressed={effective === val}
                onClick={() => setSkillsView(val)}
                className={`min-h-8 rounded-[var(--radius-xs)] px-2.5 text-xs font-medium ${
                  effective === val ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        }
        tableRows={tableRows}
        getRowKey={(r) => r.id}
        tableColumns={[
          { key: 'label', header: 'Item', render: (r) => r.label },
          { key: 'val', header: 'Share', render: (r) => r.val, align: 'right' },
        ]}
      >
        <div className="space-y-2.5">
          {tableRows.map((row) => (
            <div key={row.id} className="space-y-1">
              <div className="flex justify-between gap-2 text-xs sm:text-sm">
                <span className="capitalize text-[var(--text-primary)]">{row.label}</span>
                <span className="shrink-0 font-tabular font-semibold text-[var(--text-primary)]">{row.val}</span>
              </div>
              <PercentageBarTrack
                value={parseFloat(row.val)}
                barColor={effective === 'indeed' ? 'var(--data-warning-graphic)' : effective === 'roi' ? 'var(--accent-primary)' : 'var(--data-growth)'}
                size="sm"
              />
            </div>
          ))}
          <PercentageAxisTicks />
          {storyId === 'ST-08' && coEnrolRec && (
            <div className="mt-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)]/60 p-3 text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Isolated Coursera Box 3.3 note (VL-009):</strong>{' '}
              {num(coEnrolRec.value)}% of top learner skill-pairs blended tech + human skills on Coursera—a separate online-learner sample from WEF employers.
            </div>
          )}
        </div>
      </ChartFrame>
    );
  }

  if (kind === 'frontline_vs_tech_sectors') {
    const secIndex = bundle.sectorIndex;
    const occ = bundle.part1.occupations;
    if (!secIndex) return null;
    const selected = FEATURED_SECTOR_SLUGS.map((slug) =>
      secIndex.industries.find((s) => s.slug === slug),
    ).filter(Boolean);

    const rows = selected.map((s) => ({
      slug: s!.slug,
      name: s!.name,
      value: s!.metrics[sectorMetric].value,
      globalValue: s!.metrics[sectorMetric].globalValue,
      page: s!.metrics[sectorMetric].sourcePage,
      fig: s!.metrics[sectorMetric].sourceFigure,
      recordId: s!.metrics[sectorMetric].recordId,
      precision: s!.metrics[sectorMetric].precision,
      method: s!.metrics[sectorMetric].extractionMethod,
    }));

    const topOccs = occ
      ? [...occ.occupations]
          .filter((o) => typeof o.absNetMillions?.value === 'number' && num(o.absNetMillions?.value) > 0)
          .sort((a, b) => num(b.absNetMillions?.value) - num(a.absNetMillions?.value))
          .slice(0, 5)
      : [];

    const metricLabel =
      sectorMetric === 'labourChurnPct'
        ? 'Labour churn (%)'
        : sectorMetric === 'skillDisruptionPct'
          ? 'Core skill disruption (%)'
          : 'Planned upskilling (%)';

    return (
      <ChartFrame
        id="story-visual-sectors"
        question={`Frontline vs digital sectors: ${metricLabel}`}
        takeaway={
          sectorMetric === 'labourChurnPct'
            ? 'Care & social services (34%) and Healthcare (26%) exceed IT Services (23%) in formal churn.'
            : sectorMetric === 'skillDisruptionPct'
              ? 'Core skill disruption sits in a tight 38%–43% band across farming, care, retail, factories, and IT.'
              : 'Manufacturing and Transport plan 52% upskilling—matching IT Services (52%).'
        }
        unitAndHorizon={`${metricLabel} · Diamond = global benchmark · Part II profiles`}
        precision="mixed"
        provenanceRecords={rows.map((r) =>
          makeSectorProv(r.name, sectorMetric, r.value, '%', r.page, r.fig, r.recordId, r.precision, r.method),
        )}
        accessibleSummary={`Comparison of ${selected.length} frontline and technology industries by ${metricLabel}.`}
        controls={
          <div role="group" aria-label="Sector indicator selector" className="inline-flex flex-wrap rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-0.5">
            {([
              ['labourChurnPct', 'Churn (%)'],
              ['skillDisruptionPct', 'Skill Disruption (%)'],
              ['upskillingPlannedPct', 'Upskilling (%)'],
            ] as const).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                aria-pressed={sectorMetric === val}
                onClick={() => setSectorMetric(val)}
                className={`min-h-8 rounded-[var(--radius-xs)] px-2.5 text-xs font-medium ${
                  sectorMetric === val ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        }
        legend={
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rotate-45 border border-[var(--text-primary)] bg-[var(--data-warning-graphic)]" />
            Global benchmark ({rows[0]?.globalValue ?? '—'}%)
          </span>
        }
        tableRows={rows}
        getRowKey={(r) => r.slug}
        tableColumns={[
          { key: 'name', header: 'Industry', render: (r) => r.name },
          { key: 'value', header: metricLabel, render: (r) => `${r.value}%`, align: 'right' },
          { key: 'globalValue', header: 'Global ref', render: (r) => `${r.globalValue}%`, align: 'right' },
        ]}
      >
        <div className="space-y-4">
          <div className="space-y-2.5">
            {[...rows]
              .sort((a, b) => b.value - a.value)
              .map((r) => (
                <div key={r.slug} className="space-y-1">
                  <div className="flex justify-between gap-2 text-xs sm:text-sm">
                    <span className="text-[var(--text-primary)]">{r.name}</span>
                    <span className="shrink-0 font-tabular font-semibold text-[var(--text-primary)]">{r.value}%</span>
                  </div>
                  <PercentageBarTrack
                    value={r.value}
                    benchmarkPct={r.globalValue}
                    benchmarkShape="diamond"
                    barColor={r.slug === 'information-and-technology-services' ? 'var(--accent-primary)' : 'var(--data-growth)'}
                    size="sm"
                  />
                </div>
              ))}
            <PercentageAxisTicks />
          </div>

          {storyId === 'ST-13' && topOccs.length > 0 && (
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)]/50 p-3">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                Top 5 net job additions worldwide (Fig 2.3):
              </p>
              <ul className="mt-1.5 grid gap-1 text-xs text-[var(--text-secondary)] sm:grid-cols-2">
                {topOccs.map((o) => (
                  <li key={o.id} className="font-tabular">
                    {o.name}: <strong>+{num(o.absNetMillions?.value)}M</strong> (+{num(o.netGrowthPct.value)}%)
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </ChartFrame>
    );
  }

  if (kind === 'transitions_tiers_shift') {
    const jt = bundle.part1['job-transitions'];
    if (!jt) return null;
    const filtered = jt.decliningRolesPathways
      .filter((r) => tierFilter === 'All' || r.tier === tierFilter)
      .slice(0, 12);

    const tierCounts = {
      'Clear pathways': jt.decliningRolesPathways.filter((r) => r.tier === 'Clear pathways').length,
      'Stretch pathways': jt.decliningRolesPathways.filter((r) => r.tier === 'Stretch pathways').length,
      'Limited pathways': jt.decliningRolesPathways.filter((r) => r.tier === 'Limited pathways').length,
    };

    const prov: ProvenanceRecord = {
      recordId: 'TRANS-FIG-4-7-SUMMARY',
      datasetId: 'DS-TRANSITIONS',
      metricId: 'viable_destination_count_2027_vs_2032',
      value: jt.decliningRolesPathways.length,
      originalDisplayedValue: '27 declining roles modeled',
      unit: 'count of modeled close growing destinations',
      timePeriod: '2027 → 2032',
      geography: 'Global (US O*NET taxonomy mapping)',
      industry: null,
      occupation: null,
      skill: null,
      population: '119 WEF–O*NET matched occupations (subset of 158)',
      denominator: 'Count of close growing roles passing skill-overlap threshold (not individual hiring odds)',
      sourcePage: 72,
      sourceFigure: 'Figure 4.7',
      sourceTable: null,
      sourceBox: null,
      sourceSection: 'Chapter 4 Career transitions',
      originalPublisher: 'World Economic Forum',
      extractionMethod: 'explicit_text',
      precision: 'explicitly_published',
      estimatedUncertainty: null,
      verificationStatus: 'automatically_validated',
      methodologicalNotes: 'Zero modeled viable pathways ≠ zero real-world career opportunities (VL-008).',
      ledgerIds: ['VL-004', 'VL-008'],
      missingReason: null,
    };

    return (
      <ChartFrame
        id="story-visual-transitions"
        question="How do modeled viable destinations shift from 2027 to 2032?"
        takeaway={`27 declining origin roles: ${tierCounts['Clear pathways']} Clear, ${tierCounts['Stretch pathways']} Stretch, ${tierCounts['Limited pathways']} Limited. Zero modeled ≠ zero real-world options.`}
        unitAndHorizon="Count of modeled close growing roles · Fig 4.7 (pp. 72–77)"
        precision="explicitly_published"
        provenanceRecords={[prov]}
        accessibleSummary="2027 versus 2032 modeled viable destination counts across declining roles filtered by pathway tier."
        controls={
          <div role="group" aria-label="Filter pathway tier" className="inline-flex flex-wrap rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-0.5">
            {(['All', 'Clear pathways', 'Stretch pathways', 'Limited pathways'] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={tierFilter === t}
                onClick={() => setTierFilter(t)}
                className={`min-h-8 rounded-[var(--radius-xs)] px-2.5 text-xs font-medium ${
                  tierFilter === t ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {t === 'All' ? 'All (27)' : t.replace(' pathways', '')}
              </button>
            ))}
          </div>
        }
        tableRows={filtered.map((r) => ({
          role: r.role,
          tier: r.tier,
          v2027: r.viable2027,
          v2032: r.viable2032,
          delta:
            r.viable2032 !== null && r.viable2027 !== null
              ? r.viable2032 - r.viable2027
              : null,
        }))}
        getRowKey={(r) => r.role}
        tableColumns={[
          { key: 'role', header: 'Origin role', render: (r) => r.role },
          { key: 'tier', header: 'Tier', render: (r) => r.tier },
          { key: 'v2027', header: '2027', render: (r) => (r.v2027 !== null ? String(r.v2027) : 'N/A'), align: 'right' },
          { key: 'v2032', header: '2032', render: (r) => (r.v2032 !== null ? String(r.v2032) : 'N/A'), align: 'right' },
          {
            key: 'delta',
            header: 'Shift',
            render: (r) =>
              r.delta === null ? 'N/A' : r.delta > 0 ? `+${r.delta}` : String(r.delta),
            align: 'right',
          },
        ]}
      >
        <div className="space-y-2.5">
          {filtered.map((r) => {
            const delta =
              r.viable2032 !== null && r.viable2027 !== null
                ? r.viable2032 - r.viable2027
                : null;
            return (
              <div key={r.role} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-2.5 text-xs">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-medium text-[var(--text-primary)]">{r.role}</span>
                  <span className="font-tabular text-[var(--text-secondary)]">
                    2027: <strong>{r.viable2027 ?? 'N/A'}</strong> → 2032: <strong>{r.viable2032 ?? 'N/A'}</strong>{' '}
                    {delta !== null && (
                      <span className={delta > 0 ? 'text-[var(--data-growth)]' : delta < 0 ? 'text-[var(--data-decline)]' : ''}>
                        ({delta > 0 ? `+${delta}` : delta})
                      </span>
                    )}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="w-10 text-[10px] text-[var(--text-muted)]">2027</span>
                  <div className="h-2 flex-1 rounded-[2px] bg-[var(--bg-recessed)]">
                    <div className="h-full rounded-[2px] bg-[var(--text-muted)]" style={{ width: `${r.viable2027 !== null ? Math.min(100, (r.viable2027 / 14) * 100) : 0}%` }} />
                  </div>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="w-10 text-[10px] text-[var(--text-muted)]">2032</span>
                  <div className="h-2 flex-1 rounded-[2px] bg-[var(--bg-recessed)]">
                    <div className="h-full rounded-[2px] bg-[var(--accent-primary)]" style={{ width: `${r.viable2032 !== null ? Math.min(100, (r.viable2032 / 14) * 100) : 0}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
          <p className="text-xs text-[var(--text-muted)]">
            Showing up to 12 roles from the 27-role Figure 4.7 sample. Visit <span className="font-medium">/transitions</span> to inspect all 27. Zero modeled pathways reflect strict O*NET cutoffs—never zero real-world options.
          </p>
        </div>
      </ChartFrame>
    );
  }

  if (kind === 'global_regions_contrast') {
    const geo = bundle.geoIndex;
    if (!geo) return null;
    const rows = FEATURED_GEO_SLUGS.map((slug) => geo.economies.find((e) => e.slug === slug))
      .filter(Boolean)
      .map((e) => ({
        slug: e!.slug,
        name: e!.name,
        value: e!.metrics[geoMetric].value,
        globalValue: e!.metrics[geoMetric].globalValue,
        page: e!.metrics[geoMetric].sourcePage,
        fig: e!.metrics[geoMetric].sourceFigure,
        recordId: e!.metrics[geoMetric].recordId,
        precision: e!.metrics[geoMetric].precision,
        method: e!.metrics[geoMetric].extractionMethod,
      }));
    const metricLabel =
      geoMetric === 'labourChurnPct'
        ? 'Labour churn (%)'
        : geoMetric === 'aiMacrotrendPct'
          ? 'AI macrotrend citation (%)'
          : 'Core skill disruption (%)';

    return (
      <ChartFrame
        id="story-visual-geo"
        question={`Five economies side by side: ${metricLabel}`}
        takeaway={
          geoMetric === 'labourChurnPct'
            ? 'Nigeria and Niger (38%) show nearly double Germany’s churn (20%).'
            : geoMetric === 'aiMacrotrendPct'
              ? 'AI citation spans 44.4% (Nigeria) to 81.9% (India)—showing divergent local priorities.'
              : 'Core skill disruption remains tight (37%–42%) across very different economies.'
        }
        unitAndHorizon={`${metricLabel} · Diamond = global benchmark · Unprofiled countries ≠ zero (VL-010)`}
        precision="mixed"
        provenanceRecords={rows.map((r) =>
          makeGeoProv(r.slug, r.name, geoMetric, r.value, '%', r.page, r.fig, r.recordId, r.precision, r.method),
        )}
        accessibleSummary={`Comparison of Nigeria, Niger, India, Brazil, and Germany on ${metricLabel}.`}
        controls={
          <div role="group" aria-label="Economy comparison metric" className="inline-flex flex-wrap rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-0.5">
            {([
              ['labourChurnPct', 'Churn (%)'],
              ['aiMacrotrendPct', 'AI Citations (%)'],
              ['skillDisruptionPct', 'Skill Disruption (%)'],
            ] as const).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                aria-pressed={geoMetric === val}
                onClick={() => setGeoMetric(val)}
                className={`min-h-8 rounded-[var(--radius-xs)] px-2.5 text-xs font-medium ${
                  geoMetric === val ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        }
        legend={
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rotate-45 border border-[var(--text-primary)] bg-[var(--data-warning-graphic)]" />
            Global benchmark ({rows[0]?.globalValue ?? '—'}%)
          </span>
        }
        tableRows={rows}
        getRowKey={(r) => r.slug}
        tableColumns={[
          { key: 'name', header: 'Economy', render: (r) => r.name },
          { key: 'value', header: metricLabel, render: (r) => `${r.value}%`, align: 'right' },
          { key: 'globalValue', header: 'Global ref', render: (r) => `${r.globalValue}%`, align: 'right' },
        ]}
      >
        <div className="space-y-3">
          {[...rows]
            .sort((a, b) => b.value - a.value)
            .map((r) => (
              <div key={r.slug} className="space-y-1">
                <div className="flex justify-between gap-2 text-sm">
                  <span className="font-medium text-[var(--text-primary)]">{r.name}</span>
                  <span className="font-tabular font-semibold text-[var(--text-primary)]">{r.value}%</span>
                </div>
                <PercentageBarTrack
                  value={r.value}
                  benchmarkPct={r.globalValue}
                  benchmarkShape="diamond"
                  barColor="var(--accent-primary)"
                />
              </div>
            ))}
          <PercentageAxisTicks />
        </div>
      </ChartFrame>
    );
  }

  // adp_worker_vs_employer
  const ext = bundle.part1['external-research'];
  const ws = bundle.part1['workforce-strategies'];
  if (!ext || !ws) return null;
  const adpPairs = buildAdpPracticeRankPairs(ext).slice(0, 8);
  const stratRows = buildStrategyRows(ws).slice(0, 8);

  return (
    <ChartFrame
      id="story-visual-adp-wef"
      question={
        workforceView === 'adp'
          ? 'Worker vs employer priority ranks (ADP Box 5.2 — isolated)'
          : 'WEF employer workforce strategies (multi-select %)'
      }
      takeaway={
        workforceView === 'adp'
          ? 'Rank 1 = highest priority. Workers rank higher wages #1 vs employers #4, and working hours #3 vs #7.'
          : 'Multi-select employer plans mix restructuring, permanent hiring, and targeted attrition—not one single lever.'
      }
      unitAndHorizon={
        workforceView === 'adp'
          ? 'Ordinal rank 1–15 (lower = higher priority) · Isolated ADP partner study (VL-009)'
          : '% of surveyed WEF employers (multi-select; sums exceed 100%)'
      }
      precision="explicitly_published"
      provenanceRecords={
        workforceView === 'adp'
          ? adpPairs.flatMap((p) => [p.employeeRecord, p.employerRecord])
          : stratRows.map((s) => s.provenance)
      }
      accessibleSummary={
        workforceView === 'adp'
          ? 'Isolated ADP ranking comparison between employees and employers.'
          : 'Multi-select WEF employer workforce strategy shares.'
      }
      controls={
        <div role="group" aria-label="Workers vs employers view" className="inline-flex flex-wrap rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-0.5">
          {([
            ['adp', 'ADP Ranks (Isolated)'],
            ['strategies', 'WEF Strategies (%)'],
          ] as const).map(([val, lbl]) => (
            <button
              key={val}
              type="button"
              aria-pressed={workforceView === val}
              onClick={() => setWorkforceView(val)}
              className={`min-h-8 rounded-[var(--radius-xs)] px-2.5 text-xs font-medium ${
                workforceView === val ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]' : 'text-[var(--text-secondary)]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      }
      tableRows={
        workforceView === 'adp'
          ? adpPairs.map((p) => ({
              id: p.practice,
              label: p.practice,
              col1: `#${p.employeeRank}`,
              col2: `#${p.employerRank}`,
            }))
          : stratRows.map((s) => ({
              id: s.recordId,
              label: s.label,
              col1: `${s.valuePct}%`,
              col2: s.category,
            }))
      }
      getRowKey={(r) => r.id}
      tableColumns={
        workforceView === 'adp'
          ? [
              { key: 'label', header: 'Practice', render: (r) => r.label },
              { key: 'col1', header: 'Employee rank', render: (r) => r.col1, align: 'right' },
              { key: 'col2', header: 'Employer rank', render: (r) => r.col2, align: 'right' },
            ]
          : [
              { key: 'label', header: 'Strategy', render: (r) => r.label },
              { key: 'col1', header: 'Share', render: (r) => r.col1, align: 'right' },
              { key: 'col2', header: 'Type', render: (r) => r.col2 },
            ]
      }
    >
      {workforceView === 'adp' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-4 text-xs text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[var(--accent-primary)]" />
              Employee rank
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[var(--data-warning-graphic)]" />
              Employer rank
            </span>
          </div>
          {adpPairs.map((p) => {
            const leftPct = (Math.min(p.employeeRank, p.employerRank) - 1) / 14 * 100;
            const widthPct = (Math.abs(p.employeeRank - p.employerRank) / 14) * 100;
            return (
              <div key={p.practice} className="space-y-1">
                <div className="flex flex-wrap justify-between gap-2 text-xs sm:text-sm">
                  <span className="text-[var(--text-primary)]">{p.practice}</span>
                  <span className="shrink-0 font-tabular text-xs text-[var(--text-secondary)]">
                    Workers <strong>#{p.employeeRank}</strong> · Employers <strong>#{p.employerRank}</strong>
                  </span>
                </div>
                <div className="relative h-4 w-full rounded-[3px] bg-[var(--bg-recessed)]">
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 h-1 -translate-y-1/2 bg-[var(--border-strong)]"
                    style={{ left: `${leftPct}%`, width: `${Math.max(0.5, widthPct)}%` }}
                  />
                  <span
                    aria-hidden="true"
                    title={`Employee rank #${p.employeeRank}`}
                    className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--bg-surface)] bg-[var(--accent-primary)]"
                    style={{ left: `${((p.employeeRank - 1) / 14) * 100}%` }}
                  />
                  <span
                    aria-hidden="true"
                    title={`Employer rank #${p.employerRank}`}
                    className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--bg-surface)] bg-[var(--data-warning-graphic)]"
                    style={{ left: `${((p.employerRank - 1) / 14) * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
          <div className="flex justify-between text-[10px] font-tabular text-[var(--text-muted)]">
            <span>#1 Highest priority</span>
            <span>#8</span>
            <span>#15 Lowest ranked</span>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {stratRows.map((s) => (
            <div key={s.recordId} className="space-y-1">
              <div className="flex justify-between gap-2 text-xs sm:text-sm">
                <span className="text-[var(--text-primary)]">{s.label}</span>
                <span className="shrink-0 font-tabular font-semibold text-[var(--text-primary)]">
                  {s.valuePct}%
                </span>
              </div>
              <PercentageBarTrack
                value={s.valuePct}
                barColor={
                  s.category === 'Contraction'
                    ? 'var(--data-decline)'
                    : s.category === 'Expansion'
                      ? 'var(--data-growth)'
                      : 'var(--accent-primary)'
                }
                size="sm"
              />
            </div>
          ))}
          <PercentageAxisTicks />
        </div>
      )}
    </ChartFrame>
  );
}
