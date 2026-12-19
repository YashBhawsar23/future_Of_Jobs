import { ArrowRight, ChevronDown, ChevronRight, Layers, Table2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSectorUiVocabulary, type SectorSummaryEntry } from '@/lib/data/stage7bSectorAdapter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

interface SectorClusterRelationshipExplorerProps {
  id?: string;
  clusters: SectorSummaryEntry[];
  industries: SectorSummaryEntry[];
}

export function SectorClusterRelationshipExplorer({
  id = 'cluster-ecosystem-map',
  clusters,
  industries,
}: SectorClusterRelationshipExplorerProps) {
  const level = usePreferencesStore((s) => s.explanationLevel);
  const vocab = getSectorUiVocabulary(level);
  const [viewMode, setViewMode] = useState<'grouped' | 'matrix'>('grouped');
  const [compositionFilter, setCompositionFilter] = useState<'all' | 'multi' | 'single'>('all');
  const [expandedSlug, setExpandedSlug] = useState<string | null>(
    clusters[0]?.slug ?? null,
  );

  const industryBySlug = useMemo(() => {
    const map = new Map<string, SectorSummaryEntry>();
    for (const ind of industries) map.set(ind.slug, ind);
    return map;
  }, [industries]);

  const filteredClusters = useMemo(() => {
    if (compositionFilter === 'multi') {
      return clusters.filter((c) => c.relatedIndustrySlugs.length > 1);
    }
    if (compositionFilter === 'single') {
      return clusters.filter((c) => c.relatedIndustrySlugs.length === 1);
    }
    return clusters;
  }, [clusters, compositionFilter]);

  return (
    <div
      id={id}
      className="scroll-mt-24 space-y-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[var(--tracking-eyebrow)] text-[var(--accent-primary)]">
            <Layers aria-hidden="true" className="h-3.5 w-3.5" />
            Annex Table A1 Taxonomy (17 Clusters → 28 Industries)
          </div>
          <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
            How do all 28 industries map into the 17 WEF clusters?
          </h2>
          <p className="editorial-measure text-xs leading-relaxed text-[var(--text-secondary)]">
            {vocab.clusterDistinction}
          </p>
        </div>

        <div
          role="group"
          aria-label="Cluster mapping view mode"
          className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5"
        >
          <button
            type="button"
            aria-pressed={viewMode === 'grouped'}
            onClick={() => setViewMode('grouped')}
            className={`inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-xs)] px-2.5 text-xs font-semibold transition-colors ${
              viewMode === 'grouped'
                ? 'bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Layers aria-hidden="true" className="h-3.5 w-3.5" />
            Ecosystem Accordions
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'matrix'}
            onClick={() => setViewMode('matrix')}
            className={`inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-xs)] px-2.5 text-xs font-semibold transition-colors ${
              viewMode === 'matrix'
                ? 'bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Table2 aria-hidden="true" className="h-3.5 w-3.5" />
            Table A1 Matrix
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by cluster size">
        {[
          { key: 'all' as const, label: `All ${clusters.length} clusters` },
          {
            key: 'multi' as const,
            label: `Multi-industry (${clusters.filter((c) => c.relatedIndustrySlugs.length > 1).length})`,
          },
          {
            key: 'single' as const,
            label: `1-to-1 industry mapping (${clusters.filter((c) => c.relatedIndustrySlugs.length === 1).length})`,
          },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={compositionFilter === item.key}
            onClick={() => setCompositionFilter(item.key)}
            className={`rounded-[var(--radius-pill)] border px-3 py-1 text-xs font-medium transition-colors ${
              compositionFilter === item.key
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {viewMode === 'grouped' ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredClusters.map((cluster) => {
            const isOpen = expandedSlug === cluster.slug;
            const members = cluster.relatedIndustrySlugs
              .map((s) => industryBySlug.get(s))
              .filter((x): x is SectorSummaryEntry => Boolean(x));

            return (
              <div
                key={cluster.profileId}
                className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedSlug(isOpen ? null : cluster.slug)}
                    className="flex min-w-0 flex-1 items-start gap-2 text-left"
                  >
                    {isOpen ? (
                      <ChevronDown
                        aria-hidden="true"
                        className="mt-1 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                      />
                    ) : (
                      <ChevronRight
                        aria-hidden="true"
                        className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)]"
                      />
                    )}
                    <span className="min-w-0">
                      <span className="block font-editorial text-base font-semibold text-[var(--text-primary)]">
                        {cluster.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-[var(--text-muted)]">
                        {members.length}{' '}
                        {members.length === 1 ? 'constituent industry' : 'constituent industries'} ·{' '}
                        <span className="font-tabular">
                          {cluster.metrics.labourChurnPct.value}% job changes
                        </span>{' '}
                        · pp. {cluster.sourcePages[0]}–{cluster.sourcePages[1]}
                      </span>
                    </span>
                  </button>

                  <Link
                    to={`/clusters/${cluster.slug}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:border-[var(--accent-primary)]"
                  >
                    Cluster
                    <ArrowRight aria-hidden="true" className="h-3 w-3" />
                  </Link>
                </div>

                {isOpen && (
                  <div className="mt-3 space-y-2 border-t border-[var(--border-subtle)] pt-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Constituent Part II industries:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {members.map((ind) => (
                        <Link
                          key={ind.slug}
                          to={`/industries/${ind.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                        >
                          <span>{ind.name}</span>
                          <span className="font-tabular text-[11px] text-[var(--text-muted)]">
                            {ind.metrics.labourChurnPct.value}% churn
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] uppercase text-[var(--text-muted)]">
              <tr>
                <th className="p-3">Table A1 Cluster (17)</th>
                <th className="p-3 text-right">Cluster Churn</th>
                <th className="p-3 text-right">Skill Shift</th>
                <th className="p-3">Mapped Constituent Industries (28)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredClusters.map((cluster) => {
                const members = cluster.relatedIndustrySlugs
                  .map((s) => industryBySlug.get(s))
                  .filter((x): x is SectorSummaryEntry => Boolean(x));
                return (
                  <tr key={cluster.profileId}>
                    <td className="p-3 align-top font-semibold text-[var(--accent-primary)]">
                      <Link to={`/clusters/${cluster.slug}`} className="no-underline hover:underline">
                        {cluster.name}
                      </Link>
                      <span className="mt-0.5 block text-[11px] font-normal text-[var(--text-muted)]">
                        pp. {cluster.sourcePages[0]}–{cluster.sourcePages[1]}
                      </span>
                    </td>
                    <td className="font-tabular p-3 align-top text-right font-semibold text-[var(--text-primary)]">
                      {cluster.metrics.labourChurnPct.value}%
                    </td>
                    <td className="font-tabular p-3 align-top text-right text-[var(--text-secondary)]">
                      {cluster.metrics.skillDisruptionPct.value}%
                    </td>
                    <td className="p-3 align-top">
                      <div className="flex flex-wrap gap-1.5">
                        {members.map((ind) => (
                          <Link
                            key={ind.slug}
                            to={`/industries/${ind.slug}`}
                            className="inline-flex items-center gap-1 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)] no-underline hover:border-[var(--accent-primary)]"
                          >
                            {ind.name} ({ind.metrics.labourChurnPct.value}%)
                          </Link>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
