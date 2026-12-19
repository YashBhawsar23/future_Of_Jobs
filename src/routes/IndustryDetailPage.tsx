import type { ProfileRecord } from '@schemas/part2';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyState, ErrorFallback, SkeletonBlock } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { ProfileDossierView } from '@/components/profiles/ProfileDossierSections';
import { buildCompareHref, pickFallbackCompareSlug } from '@/lib/data/compareParams';
import { loadPart2Profile } from '@/lib/data/client';
import { loadSectorExplorerIndex, type SectorExplorerIndex } from '@/lib/data/stage7bSectorAdapter';

interface IndustryLoadState {
  resolvedSlug: string;
  profile: ProfileRecord | null;
  sectorIndex: SectorExplorerIndex | null;
  notFound: boolean;
  error: string | null;
}

export function IndustryDetailPage() {
  const { industryId = '' } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState<IndustryLoadState>({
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
        const match = idx.industries.find((e) => e.slug === industryId);
        if (!match) {
          setState({
            resolvedSlug: industryId,
            profile: null,
            sectorIndex: idx,
            notFound: true,
            error: null,
          });
          return;
        }
        const prof = await loadPart2Profile('industry', industryId);
        if (!active) return;
        setState({
          resolvedSlug: industryId,
          profile: prof,
          sectorIndex: idx,
          notFound: false,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (!active) return;
        setState({
          resolvedSlug: industryId,
          profile: null,
          sectorIndex: null,
          notFound: false,
          error: err instanceof Error ? err.message : 'Unable to load industry profile',
        });
      });

    return () => {
      active = false;
    };
  }, [industryId]);

  const isCurrent = state.resolvedSlug === industryId;

  if (isCurrent && state.notFound) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="story">
          <EmptyState
            title="Industry profile not available"
            description={`No covered industry profile matched "${industryId}". Part II includes profiles for 28 industries meeting the minimum sample of at least 20 surveyed employers; non-profiled subsectors are not extrapolated.`}
            actionLabel="Back to Industry Explorer"
            onAction={() => navigate('/industries')}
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
            title="Unable to load industry dossier"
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
            <SkeletonBlock heightClass="h-44" label="Loading industry dossier" />
            <SkeletonBlock heightClass="h-64" label="Loading industry benchmarks and roles" />
          </div>
        </Container>
      </SectionBand>
    );
  }

  const sectorEntry = state.sectorIndex.industries.find((e) => e.slug === industryId) ?? null;
  const fallbackCompare = pickFallbackCompareSlug(industryId, [
    'care-personal-and-social-services',
    'telecommunications',
    'industrial-solutions-and-manufacturing',
  ]);

  return (
    <ProfileDossierView
      profile={state.profile}
      sectorSummaryEntry={sectorEntry}
      allIndustries={state.sectorIndex.industries}
      allClusters={state.sectorIndex.clusters}
      backLink={{ label: 'Back to 28-Industry Explorer', to: '/industries' }}
      compareHref={buildCompareHref(
        '/industries',
        fallbackCompare ? [industryId, fallbackCompare] : [industryId],
        'industries-compare',
      )}
    />
  );
}
