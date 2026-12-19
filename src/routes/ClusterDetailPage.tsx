import type { ProfileRecord } from '@schemas/part2';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyState, ErrorFallback, SkeletonBlock } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { ProfileDossierView } from '@/components/profiles/ProfileDossierSections';
import { buildCompareHref, pickFallbackCompareSlug } from '@/lib/data/compareParams';
import { loadPart2Profile } from '@/lib/data/client';
import { loadSectorExplorerIndex, type SectorExplorerIndex } from '@/lib/data/stage7bSectorAdapter';

interface ClusterLoadState {
  resolvedSlug: string;
  profile: ProfileRecord | null;
  sectorIndex: SectorExplorerIndex | null;
  notFound: boolean;
  error: string | null;
}

export function ClusterDetailPage() {
  const { clusterId = '' } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState<ClusterLoadState>({
    resolvedSlug: '',
    profile: null,
    sectorIndex: null,
    notFound: false,
    error: null,
  });

  useEffect(() => {
    let active = true;
    loadSectorExplorerIndex()
      .then(async (idx) => {
        if (!active) return;
        const match = idx.clusters.find((e) => e.slug === clusterId);
        if (!match) {
          setState({
            resolvedSlug: clusterId,
            profile: null,
            sectorIndex: idx,
            notFound: true,
            error: null,
          });
          return;
        }
        const prof = await loadPart2Profile('industry_cluster', clusterId);
        if (!active) return;
        setState({
          resolvedSlug: clusterId,
          profile: prof,
          sectorIndex: idx,
          notFound: false,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (!active) return;
        setState({
          resolvedSlug: clusterId,
          profile: null,
          sectorIndex: null,
          notFound: false,
          error: err instanceof Error ? err.message : 'Unable to load cluster profile',
        });
      });

    return () => {
      active = false;
    };
  }, [clusterId]);

  const isCurrent = state.resolvedSlug === clusterId;

  if (isCurrent && state.notFound) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="story">
          <EmptyState
            title="Industry cluster profile not available"
            description={`No covered Table A1 industry cluster matched "${clusterId}". Part II defines 17 industry clusters across pp. 306–339; geographic hubs and unmapped groupings are not included.`}
            actionLabel="Back to Cluster Explorer"
            onAction={() => navigate('/clusters')}
          />
        </Container>
      </SectionBand>
    );
  }

  if (state.error) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="story">
          <ErrorFallback
            title="Unable to load industry cluster dossier"
            message={state.error}
            onRetry={() => window.location.reload()}
          />
        </Container>
      </SectionBand>
    );
  }

  if (!isCurrent || !state.profile || !state.sectorIndex) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="explorer">
          <div className="space-y-4 py-8">
            <SkeletonBlock heightClass="h-44" label="Loading industry cluster dossier" />
            <SkeletonBlock heightClass="h-64" label="Loading Table A1 cluster benchmarks and roles" />
          </div>
        </Container>
      </SectionBand>
    );
  }

  const sectorEntry = state.sectorIndex.clusters.find((e) => e.slug === clusterId) ?? null;
  const fallbackCompare = pickFallbackCompareSlug(clusterId, [
    'healthcare',
    'consumers',
    'advanced-industrials',
  ]);

  return (
    <ProfileDossierView
      profile={state.profile}
      sectorSummaryEntry={sectorEntry}
      allIndustries={state.sectorIndex.industries}
      allClusters={state.sectorIndex.clusters}
      backLink={{ label: 'Back to 17-Cluster Explorer', to: '/clusters' }}
      compareHref={buildCompareHref(
        '/clusters',
        fallbackCompare ? [clusterId, fallbackCompare] : [clusterId],
        'clusters-compare',
      )}
    />
  );
}
