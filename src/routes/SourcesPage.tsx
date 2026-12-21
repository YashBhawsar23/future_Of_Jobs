import { ExternalLink, Search, ShieldCheck, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { EmptyState, ErrorFallback, SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { loadPart1Dataset, type Part1DatasetMap } from '@/lib/data/client';
import {
  LEDGER_STATUS_META,
  PUBLIC_VERIFICATION_LEDGER,
  VERIFIED_PROVENANCE_TOTALS,
  type PublicLedgerCategory,
  type PublicLedgerStatus,
} from '@/lib/stage11/verificationLedgerPublic';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

const CATEGORIES: ('All' | PublicLedgerCategory)[] = [
  'All',
  'Source & permissions',
  'Survey coverage',
  'Statistical precision',
  'Geographic comparability',
  'Occupational modelling',
  'Missing data',
  'Partner research',
  'Interpretation restrictions',
];

export default function SourcesPage() {
  const { hash } = useLocation();
  const level = usePreferencesStore((s) => s.explanationLevel);

  const [meta, setMeta] = useState<Part1DatasetMap['report-metadata'] | null>(null);
  const [partners, setPartners] = useState<Part1DatasetMap['external-research'] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | PublicLedgerCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | PublicLedgerStatus>('All');

  useEffect(() => {
    document.title = 'Sources & Research Transparency — FutureWork 2032';
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadPart1Dataset('report-metadata'), loadPart1Dataset('external-research')])
      .then(([m, ex]) => {
        if (cancelled) return;
        setMeta(m);
        setPartners(ex);
        setLoadError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load source metadata.');
      });
    return () => {
      cancelled = true;
    };
  }, [retryToken]);

  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [hash, meta]);

  const filteredLedger = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PUBLIC_VERIFICATION_LEDGER.filter((item) => {
      if (catFilter !== 'All' && item.category !== catFilter) return false;
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.easyTitle.toLowerCase().includes(q) ||
        item.plainExplanation.toLowerCase().includes(q) ||
        item.easyExplanation.toLowerCase().includes(q) ||
        item.affectedFeatures.toLowerCase().includes(q)
      );
    });
  }, [query, catFilter, statusFilter]);

  const isLoading = !meta && !loadError;

  return (
    <div className="min-w-0">
      {/* Hero */}
      <SectionBand surface="canvas" className="border-b border-[var(--border-subtle)] py-10 sm:py-14">
        <Container className="space-y-4">
          <span className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--accent-primary)]">
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
            Sources &amp; Research Transparency Centre
          </span>
          <h1 className="font-editorial text-4xl font-bold leading-[1.06] tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
            Where every figure comes from—and its limits
          </h1>
          <p className="editorial-measure text-base leading-relaxed text-[var(--text-secondary)]">
            {level === 'eli5'
              ? 'See where every number comes from, which studies were separate from the main survey, and where the report has limits.'
              : 'Inspect the primary World Economic Forum report, eight supplementary partner studies, provenance categories, and the complete public-safe verification and limitations ledger (VL-001 through VL-023).'}
          </p>
        </Container>
      </SectionBand>

      {loadError ? (
        <SectionBand surface="primary" className="py-10">
          <Container>
            <ErrorFallback
              title="Unable to load source metadata"
              message={loadError}
              onRetry={() => {
                setLoadError(null);
                setRetryToken((n) => n + 1);
              }}
            />
          </Container>
        </SectionBand>
      ) : isLoading || !meta ? (
        <SectionBand surface="primary" className="py-10">
          <Container>
            <SkeletonBlock heightClass="h-64" label="Loading source registry" />
          </Container>
        </SectionBand>
      ) : (
        <SectionBand surface="primary" className="py-10">
          <Container className="space-y-10">
            {/* Primary Source & Permissions */}
            <section id="permissions" className="scroll-mt-24 space-y-4">
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                Primary source &amp; permissions
              </h2>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                      {meta.report.title}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {meta.report.publisher} · {meta.report.edition} · {meta.report.publicationDate} ·{' '}
                      {meta.report.pageCount} pages
                      {meta.report.isbn ? ` · ISBN ${meta.report.isbn}` : ''}
                    </p>
                  </div>
                  {meta.report.sourceUrl && (
                    <a
                      href={meta.report.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-3 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
                    >
                      Publisher page
                      <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
                <p className="mt-3 text-xs text-[var(--text-secondary)]">
                  {meta.report.copyrightNotice}
                </p>
              </div>

              <StatusBanner
                tone="caution"
                title={
                  level === 'eli5'
                    ? 'Independent project — permission still required before public release'
                    : 'Independent project — public deployment gated (VL-001)'
                }
              >
                FutureWork 2032 is an independent educational data-journalism project and is{' '}
                <strong>not</strong> affiliated with, endorsed by, or sponsored by the World Economic
                Forum. Attribution does not establish redistribution rights; public deployment
                remains gated on confirming applicable permissions.{' '}
                <Link to="/about" className="font-semibold underline">
                  Read About &amp; Permissions
                </Link>
                .
              </StatusBanner>
            </section>

            {/* Supplementary Sources */}
            {partners && (
              <section id="supplementary" className="scroll-mt-24 space-y-3 border-t border-[var(--border-subtle)] pt-8">
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                  Supplementary partner research ({partners.partners.length} organizations)
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Each partner covers a separate group of people and is never pooled into a single
                  WEF survey average. Where referenced alongside WEF findings, comparisons are
                  labelled separately.
                </p>
                <div className="grid gap-3 md:grid-cols-2">
                  {partners.partners.map((p) => (
                    <div
                      key={p.partnerId}
                      className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-semibold text-[var(--text-primary)]">{p.partnerName}</h3>
                        <span className="font-mono text-[11px] text-[var(--text-muted)]">
                          pp. {p.pages.join(', ')}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[var(--text-secondary)]">{p.samplePopulation}</p>
                      <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                        {p.geographyScope} · {p.timePeriod}
                      </p>
                      <p className="mt-1.5 text-[11px] text-[var(--data-estimated)]">
                        {p.methodologicalCaveat}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* How FutureWork 2032 Processes Data */}
            <section id="workflow" className="scroll-mt-24 space-y-3 border-t border-[var(--border-subtle)] pt-8">
              <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                How FutureWork 2032 processes information
              </h2>
              <p className="editorial-measure text-xs text-[var(--text-secondary)]">
                Separate from the original WEF survey, our platform follows a documented 9-step
                workflow: (1) Report inventory → (2) Structured extraction → (3) Canonical data
                structuring → (4) Automated validation → (5) Targeted visual cross-checking → (6)
                Source provenance tracking → (7) Plain-language interpretation → (8) Interactive
                visualization → (9) Public limitations tracking.
              </p>
            </section>

            {/* Data Provenance Guide */}
            <section id="provenance-guide" className="scroll-mt-24 space-y-4 border-t border-[var(--border-subtle)] pt-8">
              <div className="space-y-1">
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                  Data provenance &amp; precision guide
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Provenance categories explain how each value was obtained—not a ranking of
                  usefulness. Derived values are not automatically less reliable than printed
                  values, and printed values still reflect survey scope limits.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { label: 'Published', tech: 'explicitly_published', d: 'Directly printed in report text, table, or chart label.' },
                  { label: 'Cross-checked', tech: 'independently_corroborated', d: 'Chart bar value corroborated against a printed integer label.' },
                  { label: 'Chart estimate (~)', tech: 'geometry_estimated', d: level === 'eli5' ? 'Measured carefully from the length of a printed chart bar.' : 'Measured from PDF vector bar lengths or marker coordinates (±0.2–0.5 pp).' },
                  { label: 'Colour estimate (~)', tech: 'colour_estimated', d: level === 'eli5' ? 'Estimated from the shade of colour inside a grid chart (±1–2 percentage points).' : 'Recovered from heatmap RGB fill gradients (±1–2 pp tolerance).' },
                  { label: 'Calculated', tech: 'derived', d: 'Arithmetic combination of published inputs (shown with formula trace).' },
                  { label: 'Unavailable', tech: 'unavailable', d: 'Not published in the report—kept null rather than treated as zero.' },
                ].map((c) => (
                  <div
                    key={c.tech}
                    className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-xs"
                  >
                    <p className="font-semibold text-[var(--text-primary)]">{c.label}</p>
                    {level === 'detailed' && (
                      <p className="font-mono text-[10px] text-[var(--accent-primary)]">{c.tech}</p>
                    )}
                    <p className="mt-1 text-[var(--text-secondary)]">{c.d}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)]/50 p-4 text-xs">
                <p className="font-semibold text-[var(--text-primary)]">
                  {level === 'eli5'
                    ? 'Records showing where information came from and how it was checked (not counts of unique findings)'
                    : 'Verified provenance record counts (not counts of unique findings)'}
                </p>
                {level === 'eli5' ? (
                  <p className="mt-1 font-tabular text-[var(--text-secondary)]">
                    Part I: <strong>{VERIFIED_PROVENANCE_TOTALS.part1Records.toLocaleString()}</strong>{' '}
                    source records ({VERIFIED_PROVENANCE_TOTALS.part1Precision.explicitly_published.toLocaleString()} printed directly,{' '}
                    {VERIFIED_PROVENANCE_TOTALS.part1Precision.geometry_estimated.toLocaleString()} estimated from charts,{' '}
                    {VERIFIED_PROVENANCE_TOTALS.part1Precision.derived} calculated,{' '}
                    {VERIFIED_PROVENANCE_TOTALS.part1Precision.independently_corroborated} checked against another source or chart,{' '}
                    {VERIFIED_PROVENANCE_TOTALS.part1Precision.unavailable} unavailable) · Colour-coded grid charts:{' '}
                    <strong>{VERIFIED_PROVENANCE_TOTALS.heatmapCells.toLocaleString()}</strong> individual values ·
                    Part II ({VERIFIED_PROVENANCE_TOTALS.part2Profiles} country, region, and industry profiles):{' '}
                    <strong>{VERIFIED_PROVENANCE_TOTALS.part2Records.toLocaleString()}</strong> source records ·
                    Total combined records: <strong>{VERIFIED_PROVENANCE_TOTALS.combinedDatapoints.toLocaleString()}</strong>.
                  </p>
                ) : (
                  <p className="mt-1 font-tabular text-[var(--text-secondary)]">
                    Part I: <strong>{VERIFIED_PROVENANCE_TOTALS.part1Records.toLocaleString()}</strong>{' '}
                    records ({VERIFIED_PROVENANCE_TOTALS.part1Precision.explicitly_published.toLocaleString()} published,{' '}
                    {VERIFIED_PROVENANCE_TOTALS.part1Precision.geometry_estimated.toLocaleString()} geometry-estimated,{' '}
                    {VERIFIED_PROVENANCE_TOTALS.part1Precision.derived} derived,{' '}
                    {VERIFIED_PROVENANCE_TOTALS.part1Precision.independently_corroborated} corroborated,{' '}
                    {VERIFIED_PROVENANCE_TOTALS.part1Precision.unavailable} unavailable) · Heatmaps:{' '}
                    <strong>{VERIFIED_PROVENANCE_TOTALS.heatmapCells.toLocaleString()}</strong> cells ·
                    Part II ({VERIFIED_PROVENANCE_TOTALS.part2Profiles} profiles):{' '}
                    <strong>{VERIFIED_PROVENANCE_TOTALS.part2Records.toLocaleString()}</strong> records ·
                    Combined: <strong>{VERIFIED_PROVENANCE_TOTALS.combinedDatapoints.toLocaleString()}</strong>.
                  </p>
                )}
              </div>
            </section>

            {/* Verification & Limitations Ledger */}
            <section id="ledger" className="scroll-mt-24 space-y-4 border-t border-[var(--border-subtle)] pt-8">
              <div className="space-y-1">
                <h2 className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                  {level === 'eli5'
                    ? `Data checks & known limits (${PUBLIC_VERIFICATION_LEDGER.length} notes)`
                    : `Verification & limitations ledger (${PUBLIC_VERIFICATION_LEDGER.length} entries)`}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {level === 'eli5'
                    ? 'Plain-language notes showing what the report cannot tell you, what we explain clearly on the website, what we checked and corrected, and what still needs permission.'
                    : 'Public-safe summary distinguishing permanent research limitations, mitigated UI disclosures, resolved extraction issues, and the open VL-001 deployment gate.'}
                </p>
              </div>

              <div className="grid min-w-0 gap-3 md:grid-cols-12">
                <div className="relative min-w-0 md:col-span-5">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  />
                  <label htmlFor="ledger-search" className="sr-only">
                    Search limitations ledger
                  </label>
                  <input
                    id="ledger-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      level === 'eli5'
                        ? 'Search topic, note, or limitation...'
                        : 'Search VL ID, topic, or limitation...'
                    }
                    className="min-h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] pl-9 pr-8 text-sm text-[var(--text-primary)] [&::-webkit-search-cancel-button]:hidden"
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Clear ledger search"
                      onClick={() => setQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                    >
                      <X aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <select
                  aria-label="Filter by category"
                  value={catFilter}
                  onChange={(e) => setCatFilter(e.target.value as 'All' | PublicLedgerCategory)}
                  className="min-h-10 min-w-0 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] md:col-span-4"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'All' | PublicLedgerStatus)}
                  className="min-h-10 min-w-0 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] md:col-span-3"
                >
                  <option value="All">All statuses</option>
                  <option value="release_blocker">
                    {level === 'eli5' ? 'Permission still required' : 'Open release gate'}
                  </option>
                  <option value="permanent_limitation">
                    {level === 'eli5' ? 'Information the report cannot provide' : 'Permanent report limitation'}
                  </option>
                  <option value="platform_limitation">
                    {level === 'eli5' ? 'Information not fully available here' : 'Documented platform limit'}
                  </option>
                  <option value="mitigated">
                    {level === 'eli5' ? 'Limitation explained on the website' : 'Mitigated (disclosed)'}
                  </option>
                  <option value="resolved">
                    {level === 'eli5' ? 'Checked and corrected' : 'Verified & resolved'}
                  </option>
                </select>
              </div>

              {filteredLedger.length === 0 ? (
                <EmptyState
                  title="No matching ledger entries"
                  description="Clear your search or filters to view all 23 entries."
                  actionLabel="Reset filters"
                  onAction={() => {
                    setQuery('');
                    setCatFilter('All');
                    setStatusFilter('All');
                  }}
                />
              ) : (
                <div className="space-y-2.5">
                  {filteredLedger.map((entry) => {
                    const st = LEDGER_STATUS_META[entry.status];
                    const isTarget = hash === `#${entry.id}`;
                    return (
                      <article
                        key={entry.id}
                        id={entry.id}
                        className={`scroll-mt-24 space-y-2 rounded-[var(--radius-md)] border p-4 text-xs ${
                          isTarget
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/25'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              {level === 'detailed' && (
                                <span className="font-mono text-[11px] font-bold text-[var(--accent-primary)]">
                                  {entry.id}
                                </span>
                              )}
                              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                                {level === 'eli5' ? entry.easyTitle : entry.title}
                              </h3>
                            </div>
                            <p className="text-[11px] text-[var(--text-muted)]">
                              {entry.category} · {entry.sourcePages} · Affects:{' '}
                              {level === 'eli5' ? entry.easyAffectedFeatures : entry.affectedFeatures}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-[var(--radius-xs)] border px-2 py-0.5 text-[10px] font-semibold ${st.badgeClass}`}
                            >
                              {level === 'eli5' ? st.easyLabel : st.label}
                            </span>
                            <BookmarkButton
                              id={`ledger-${entry.id}`}
                              route={`/sources#${entry.id}`}
                              title={`${entry.id}: ${entry.title}`}
                              category="report"
                            />
                          </div>
                        </div>
                        <p className="leading-relaxed text-[var(--text-secondary)]">
                          {level === 'eli5' ? entry.easyExplanation : entry.plainExplanation}
                        </p>
                        <p className="text-[var(--text-primary)]">
                          <strong>{level === 'eli5' ? 'What this means for you:' : 'How to read it:'}</strong>{' '}
                          {level === 'eli5' ? entry.easyInterpretation : entry.practicalInterpretation}{' '}
                          <Link
                            to={`/methodology#${entry.methodologyAnchor}`}
                            className="font-semibold text-[var(--accent-primary)] hover:underline"
                          >
                            Methodology →
                          </Link>
                        </p>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </Container>
        </SectionBand>
      )}
    </div>
  );
}
