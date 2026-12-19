import { MotionConfig } from 'motion/react';
import { Component, Suspense, useEffect, type ErrorInfo, type ReactNode } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Container } from '@/components/layout/Container';
import { LoadingSpinner, ErrorFallback } from '@/components/feedback/FeedbackStates';
import { BreadcrumbTrail } from '@/components/navigation/BreadcrumbTrail';
import { SearchModal } from '@/components/navigation/SearchModal';
import { SiteFooter } from '@/components/navigation/SiteFooter';
import { SiteHeader } from '@/components/navigation/SiteHeader';
import { resolveRouteMeta } from '@/config/routes';

interface BoundaryState {
  hasError: boolean;
  message: string;
}

class RouteErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(err: Error): BoundaryState {
    return { hasError: true, message: err.message || 'Unexpected rendering error' };
  }

  componentDidCatch(err: Error, info: ErrorInfo) {
    console.error('FutureWork route boundary caught error:', err, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Container variant="story" className="py-12">
          <ErrorFallback
            title="Something went wrong displaying this view"
            message={this.state.message}
            onRetry={() => this.setState({ hasError: false, message: '' })}
          />
        </Container>
      );
    }
    return this.props.children;
  }
}

export function AppShell() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = resolveRouteMeta(pathname);
    document.title = meta.title;

    const ensureMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    ensureMeta('name', 'description', meta.description);
    ensureMeta('property', 'og:title', meta.title);
    ensureMeta('property', 'og:description', meta.description);
    ensureMeta('property', 'og:type', 'website');

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${window.location.origin}${pathname}`);

    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <SiteHeader />
        <BreadcrumbTrail />
        <main id="main-content" className="flex-1">
          <RouteErrorBoundary>
            <Suspense fallback={<LoadingSpinner />}>
              <Outlet />
            </Suspense>
          </RouteErrorBoundary>
        </main>
        <SiteFooter />
        <SearchModal />
      </div>
    </MotionConfig>
  );
}
