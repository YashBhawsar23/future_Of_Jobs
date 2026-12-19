import type { ProfileRecord } from '@schemas/part2';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyState, ErrorFallback, SkeletonBlock, StatusBanner } from '@/components/feedback/FeedbackStates';
import { Container, SectionBand } from '@/components/layout/Container';
import { ProfileDossierView } from '@/components/profiles/ProfileDossierSections';
import { loadPart2Profile } from '@/lib/data/client';
import { loadGeoExplorerIndex, type GeoExplorerIndex } from '@/lib/data/stage7aGeoAdapter';

interface RegionLoadState {
  resolvedSlug: string;
  profile: ProfileRecord | null;
  geoIndex: GeoExplorerIndex | null;
  notFound: boolean;
  error: string | null;
}

export function RegionDetailPage() {
  const { regionId = '' } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState<RegionLoadState>({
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
        const match = idx.regions.find((r) => r.slug === regionId);
        if (!match) {
          setState({
            resolvedSlug: regionId,
            profile: null,
            geoIndex: idx,
            notFound: true,
            error: null,
          });
          return;
        }
        const prof = await loadPart2Profile('region', regionId);
        if (!active) return;
        setState({
          resolvedSlug: regionId,
          profile: prof,
          geoIndex: idx,
          notFound: false,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (!active) return;
        setState({
          resolvedSlug: regionId,
          profile: null,
          geoIndex: null,
          notFound: false,
          error: err instanceof Error ? err.message : 'Unable to load region profile',
        });
      });

    return () => {
      active = false;
    };
  }, [regionId]);

  const isCurrent = state.resolvedSlug === regionId;
  if (isCurrent && state.notFound) {
    return (
      <SectionBand surface="canvas" bordered={false}>
        <Container variant="story">
          <EmptyState
            title="Regional profile not found"
            description={`No WEF Part II region matched "${regionId}". Browse all 9 headquarters-weighted regional profiles in the Region Explorer.`}
            actionLabel="Back to Region Explorer"
            onAction={() => navigate('/regions')}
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
          <SkeletonBlock heightClass="h-96" label={`Loading regional profile (${regionId})`} />
        </Container>
      </SectionBand>
    );
  }

  const summaryEntry = state.geoIndex.regions.find((r) => r.slug === state.profile!.slug) ?? null;

  return (
    <ProfileDossierView
      profile={state.profile}
      summaryEntry={summaryEntry}
      allEconomies={state.geoIndex.economies}
      allRegions={state.geoIndex.regions}
      backLink={{ label: 'Back to Region Explorer (9)', to: '/regions' }}
      compareHref={`/regions?compare=${encodeURIComponent(state.profile.slug)}#regions-compare`}
      extraContextBanner={
        <StatusBanner tone="caution" title="Headquarters Sampling Methodology (VL-019)">
          Regional profiles cover employers <strong>headquartered</strong> in {state.profile.name}. Do
          not treat regional values as averages of national economy profiles—covered economy totals
          range from 1 (Southern Asia, Central Asia) to 22 (Europe) based on survey sample size.
        </StatusBanner>
      }
    />
  );
}
