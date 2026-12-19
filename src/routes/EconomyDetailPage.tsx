import type { ProfileRecord } from '@schemas/part2';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyState, ErrorFallback, SkeletonBlock } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { ProfileDossierView } from '@/components/profiles/ProfileDossierSections';
import { loadPart2Profile } from '@/lib/data/client';
import { loadGeoExplorerIndex, type GeoExplorerIndex } from '@/lib/data/stage7aGeoAdapter';

interface EconomyLoadState {
  resolvedSlug: string;
  profile: ProfileRecord | null;
  geoIndex: GeoExplorerIndex | null;
  notFound: boolean;
  error: string | null;
}

export function EconomyDetailPage() {
  const { economyId = '' } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState<EconomyLoadState>({
    resolvedSlug: '',
    profile: null,
    geoIndex: null,
    notFound: false,
    error: null,
  });

  useEffect(() => {
    let active = true;
    loadGeoExplorerIndex()
      .then(async (idx) => {
        if (!active) return;
        const match = idx.economies.find((e) => e.slug === economyId);
        if (!match) {
          setState({
            resolvedSlug: economyId,
            profile: null,
            geoIndex: idx,
            notFound: true,
            error: null,
          });
          return;
        }
        const prof = await loadPart2Profile('economy', economyId);
        if (!active) return;
        setState({
          resolvedSlug: economyId,
          profile: prof,
          geoIndex: idx,
          notFound: false,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (!active) return;
        setState({
          resolvedSlug: economyId,
          profile: null,
          geoIndex: null,
          notFound: false,
          error: err instanceof Error ? err.message : 'Unable to load economy profile',
        });
      });

    return () => {
      active = false;
    };
  }, [economyId]);

  const isCurrent = state.resolvedSlug === economyId;
  if (isCurrent && state.notFound) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="story">
          <EmptyState
            title="Economy profile not available"
            description={`No covered economy profile matched "${economyId}". The report includes profiles for 55 economies meeting the minimum sample of at least 20 surveyed employers; other countries are not profiled and are never estimated.`}
            actionLabel="Back to Economy Explorer"
            onAction={() => navigate('/economies')}
          />
        </Container>
      </SectionBand>
    );
  }

  if (isCurrent && state.error) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="story">
          <ErrorFallback message={state.error} />
        </Container>
      </SectionBand>
    );
  }

  if (!isCurrent || !state.profile || !state.geoIndex) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="explorer">
          <SkeletonBlock heightClass="h-96" label={`Loading economy profile (${economyId})`} />
        </Container>
      </SectionBand>
    );
  }

  const summaryEntry = state.geoIndex.economies.find((e) => e.slug === state.profile!.slug) ?? null;

  return (
    <ProfileDossierView
      profile={state.profile}
      summaryEntry={summaryEntry}
      allEconomies={state.geoIndex.economies}
      allRegions={state.geoIndex.regions}
      backLink={{ label: 'Back to Economy Explorer (55)', to: '/economies' }}
      compareHref={`/economies?compare=${encodeURIComponent(state.profile.slug)}#economies-compare`}
    />
  );
}
