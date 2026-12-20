import { lazy } from 'react';
import { createBrowserRouter, Navigate, useParams } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { LEGACY_REDIRECTS } from '@/config/routes';
import { HomePage } from '@/routes/HomePage';
import { NotFoundPage } from '@/routes/NotFoundPage';
import { PlaceholderPage } from '@/routes/PlaceholderPage';

function LegacyParamRedirect({ to }: { to: string }) {
  const params = useParams();
  let resolved = to;
  for (const [k, v] of Object.entries(params)) {
    if (v) resolved = resolved.replace(`:${k}`, encodeURIComponent(v));
  }
  return <Navigate to={resolved} replace />;
}

const DiscoverPage = lazy(() =>
  import('@/routes/DiscoverPage').then((m) => ({ default: m.DiscoverPage })),
);
const OverviewPage = lazy(() =>
  import('@/routes/OverviewPage').then((m) => ({ default: m.OverviewPage })),
);
const TrendsPage = lazy(() =>
  import('@/routes/TrendsPage').then((m) => ({ default: m.TrendsPage })),
);
const TrendDetailPage = lazy(() =>
  import('@/routes/TrendDetailPage').then((m) => ({ default: m.TrendDetailPage })),
);
const JobsPage = lazy(() =>
  import('@/routes/JobsPage').then((m) => ({ default: m.JobsPage })),
);
const OccupationDetailPage = lazy(() =>
  import('@/routes/OccupationDetailPage').then((m) => ({ default: m.OccupationDetailPage })),
);
const SkillsPage = lazy(() =>
  import('@/routes/SkillsPage').then((m) => ({ default: m.SkillsPage })),
);
const SkillDetailPage = lazy(() =>
  import('@/routes/SkillDetailPage').then((m) => ({ default: m.SkillDetailPage })),
);
const AiExplorerPage = lazy(() =>
  import('@/routes/AiExplorerPage').then((m) => ({ default: m.AiExplorerPage })),
);
const TransitionsPage = lazy(() =>
  import('@/routes/TransitionsPage').then((m) => ({ default: m.TransitionsPage })),
);
const WorkforcePage = lazy(() =>
  import('@/routes/WorkforcePage').then((m) => ({ default: m.WorkforcePage })),
);
const StoriesPage = lazy(() =>
  import('@/routes/StoriesPage').then((m) => ({ default: m.default })),
);
const StoryDetailPage = lazy(() =>
  import('@/routes/StoryDetailPage').then((m) => ({ default: m.default })),
);
const CareerNavigatorPage = lazy(() =>
  import('@/routes/CareerNavigatorPage').then((m) => ({ default: m.default })),
);
const ComparePage = lazy(() =>
  import('@/routes/ComparePage').then((m) => ({ default: m.default })),
);
const ReportLibraryPage = lazy(() =>
  import('@/routes/ReportLibraryPage').then((m) => ({ default: m.default })),
);
const GlossaryPage = lazy(() =>
  import('@/routes/GlossaryPage').then((m) => ({ default: m.default })),
);
const MethodologyPage = lazy(() =>
  import('@/routes/MethodologyPage').then((m) => ({ default: m.default })),
);
const SourcesPage = lazy(() =>
  import('@/routes/SourcesPage').then((m) => ({ default: m.default })),
);
const EconomiesPage = lazy(() =>
  import('@/routes/EconomiesPage').then((m) => ({ default: m.EconomiesPage })),
);
const EconomyDetailPage = lazy(() =>
  import('@/routes/EconomyDetailPage').then((m) => ({ default: m.EconomyDetailPage })),
);
const RegionsPage = lazy(() =>
  import('@/routes/RegionsPage').then((m) => ({ default: m.RegionsPage })),
);
const RegionDetailPage = lazy(() =>
  import('@/routes/RegionDetailPage').then((m) => ({ default: m.RegionDetailPage })),
);
const IndustriesPage = lazy(() =>
  import('@/routes/IndustriesPage').then((m) => ({ default: m.IndustriesPage })),
);
const IndustryDetailPage = lazy(() =>
  import('@/routes/IndustryDetailPage').then((m) => ({ default: m.IndustryDetailPage })),
);
const ClustersPage = lazy(() =>
  import('@/routes/ClustersPage').then((m) => ({ default: m.ClustersPage })),
);
const ClusterDetailPage = lazy(() =>
  import('@/routes/ClusterDetailPage').then((m) => ({ default: m.ClusterDetailPage })),
);
const AboutPage = lazy(() =>
  import('@/routes/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const BookmarksPage = lazy(() =>
  import('@/routes/BookmarksPage').then((m) => ({ default: m.BookmarksPage })),
);

const ENABLE_SHOWCASE =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_SHOWCASE === 'true';

const DevDesignShowcasePage = ENABLE_SHOWCASE
  ? lazy(() =>
      import('@/routes/DevDesignShowcasePage').then((m) => ({
        default: m.DevDesignShowcasePage,
      })),
    )
  : null;

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'discover', element: <DiscoverPage /> },
      { path: 'overview', element: <OverviewPage /> },
      { path: 'trends', element: <TrendsPage /> },
      { path: 'trends/:trendId', element: <TrendDetailPage /> },
      { path: 'jobs', element: <JobsPage /> },
      { path: 'jobs/:occupationId', element: <OccupationDetailPage /> },
      { path: 'skills', element: <SkillsPage /> },
      { path: 'skills/:skillId', element: <SkillDetailPage /> },
      { path: 'ai', element: <AiExplorerPage /> },
      { path: 'transitions', element: <TransitionsPage /> },
      { path: 'economies', element: <EconomiesPage /> },
      { path: 'economies/:economyId', element: <EconomyDetailPage /> },
      { path: 'regions', element: <RegionsPage /> },
      { path: 'regions/:regionId', element: <RegionDetailPage /> },
      { path: 'industries', element: <IndustriesPage /> },
      { path: 'industries/:industryId', element: <IndustryDetailPage /> },
      { path: 'clusters', element: <ClustersPage /> },
      { path: 'clusters/:clusterId', element: <ClusterDetailPage /> },
      { path: 'workforce', element: <WorkforcePage /> },
      { path: 'compare', element: <ComparePage /> },
      { path: 'career-navigator', element: <CareerNavigatorPage /> },
      { path: 'stories', element: <StoriesPage /> },
      { path: 'stories/:storySlug', element: <StoryDetailPage /> },
      { path: 'report', element: <ReportLibraryPage /> },
      { path: 'report/:chapterId', element: <ReportLibraryPage /> },
      {
        path: 'report/:chapterId/:sectionId',
        element: <ReportLibraryPage />,
      },
      { path: 'glossary', element: <GlossaryPage /> },
      { path: 'methodology', element: <MethodologyPage /> },
      { path: 'sources', element: <SourcesPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'bookmarks', element: <BookmarksPage /> },
      { path: 'search', element: <PlaceholderPage routeId="RT-SEARCH" /> },

      // Documented legacy Stage 2A route aliases
      ...LEGACY_REDIRECTS.map((r) => ({
        path: r.from.replace(/^\//, ''),
        element: <LegacyParamRedirect to={r.to} />,
      })),

      ...(DevDesignShowcasePage
        ? [{ path: 'dev/design-system', element: <DevDesignShowcasePage /> }]
        : []),

      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
