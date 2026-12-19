import navigationManifest from '@design/navigation.json';
import routesManifest from '@design/routes.json';
import type { LegacyRedirect, RouteDefinition } from '@/types';

export const CANONICAL_ROUTES: RouteDefinition[] = routesManifest.routes;
export const LEGACY_REDIRECTS: LegacyRedirect[] = routesManifest.legacyRedirects;
export const NAVIGATION_SPEC = navigationManifest;

export interface BreadcrumbSegment {
  label: string;
  href?: string;
}

const SEGMENT_LABELS: Record<string, string> = {
  discover: 'Discover',
  overview: 'Global Overview',
  trends: 'Forces of Change',
  jobs: 'Jobs Explorer',
  skills: 'Skills Explorer',
  ai: 'AI & Automation',
  transitions: 'Career Transitions',
  economies: 'Economies',
  regions: 'Regions',
  industries: 'Industries',
  clusters: 'Industry Clusters',
  workforce: 'Workforce Strategies',
  compare: 'Comparison Centre',
  'career-navigator': 'Career Navigator',
  stories: 'Interactive Stories',
  report: 'Report Library',
  glossary: 'Glossary',
  methodology: 'Methodology',
  sources: 'Sources & Verification',
  about: 'About & Permissions',
  bookmarks: 'Bookmarks',
  search: 'Search',
  'design-system': 'Design System Showcase',
};

function formatDynamicSlug(slug: string): string {
  return decodeURIComponent(slug)
    .split('-')
    .map((part) => (part.length > 0 ? part[0]!.toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

export function buildBreadcrumbs(pathname: string): BreadcrumbSegment[] {
  if (pathname === '/' || pathname === '') return [];
  const parts = pathname.split('/').filter(Boolean);
  const crumbs: BreadcrumbSegment[] = [{ label: 'Home', href: '/' }];

  let acc = '';
  for (let i = 0; i < parts.length; i += 1) {
    const raw = parts[i]!;
    acc += `/${raw}`;
    const isLast = i === parts.length - 1;
    const label = SEGMENT_LABELS[raw] ?? formatDynamicSlug(raw);
    crumbs.push(isLast ? { label } : { label, href: acc });
  }
  return crumbs;
}

export function resolveRouteMeta(pathname: string): {
  title: string;
  description: string;
  routeId: string;
} {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const exact = CANONICAL_ROUTES.find((r) => r.path === normalized);
  if (exact) {
    return {
      title: exact.titleTemplate,
      description: `${exact.purpose} Independent educational platform analyzing the WEF Future of Jobs Report 2027.`,
      routeId: exact.routeId,
    };
  }

  // Match parameterized routes such as /jobs/:occupationId
  const segments = normalized.split('/').filter(Boolean);
  const matched = CANONICAL_ROUTES.find((r) => {
    const patternSegments = r.path.split('/').filter(Boolean);
    if (patternSegments.length !== segments.length) return false;
    return patternSegments.every((seg, idx) => seg.startsWith(':') || seg === segments[idx]);
  });

  if (matched) {
    const entitySlug = segments[segments.length - 1] ?? '';
    const entityLabel = formatDynamicSlug(entitySlug);
    const title = matched.titleTemplate.replace(/\{\{[^}]+\}\}/g, entityLabel);
    return {
      title,
      description: `${matched.purpose} Independent educational synthesis of WEF Future of Jobs Report 2027.`,
      routeId: matched.routeId,
    };
  }

  if (normalized.startsWith('/dev/')) {
    return {
      title: 'Design System & Component Showcase (Dev) | FutureWork 2032',
      description: 'Internal development showcase and real-data integration preview.',
      routeId: 'DEV-SHOWCASE',
    };
  }

  return {
    title: 'Page Not Found | FutureWork 2032',
    description: 'Requested FutureWork 2032 resource could not be located.',
    routeId: 'RT-404',
  };
}
