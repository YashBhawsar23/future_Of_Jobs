import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SearchModal } from '@/components/navigation/SearchModal';
import { SiteHeader } from '@/components/navigation/SiteHeader';
import { AiInteractiveScenarioSection } from '@/features/ai/AiScenarioAndConcepts';
import { clearDatasetCacheForTests } from '@/lib/data/client';
import { clearSectorIndexCacheForTests } from '@/lib/data/stage7bSectorAdapter';
import { OccupationDetailPage } from '@/routes/OccupationDetailPage';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import { useUiStore } from '@/stores/useUiStore';

function mockDiskFetch(delayGeoPromise?: Promise<void>) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (url.includes('/data/meta/metadata/geoExplorerIndex.json')) {
        if (delayGeoPromise) await delayGeoPromise;
        const body = readFileSync(
          resolve(process.cwd(), 'data/metadata/geoExplorerIndex.json'),
          'utf-8',
        );
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (url.includes('/data/meta/metadata/sectorExplorerIndex.json')) {
        const body = readFileSync(
          resolve(process.cwd(), 'data/metadata/sectorExplorerIndex.json'),
          'utf-8',
        );
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (url.includes('/data/part1/')) {
        const fname = url.split('/data/part1/')[1] ?? '';
        const body = readFileSync(resolve(process.cwd(), 'data/validated/part1', fname), 'utf-8');
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (url.includes('/data/part2/entity-relationships.json')) {
        const body = readFileSync(
          resolve(process.cwd(), 'data/validated/part2/entity-relationships.json'),
          'utf-8',
        );
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
    }),
  );
}

describe('Stage 8A-GA-R Remediation Integration Tests', () => {
  beforeEach(() => {
    clearDatasetCacheForTests();
    clearSectorIndexCacheForTests();
    vi.restoreAllMocks();
    usePreferencesStore.getState().setExplanationLevel('simplified');
    useUiStore.getState().setSearchModalOpen(false);
    useUiStore.getState().setMobileDrawerOpen(false);
    mockDiskFetch();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('prevents duplicate ?compare=agricultural-workers,agricultural-workers on OccupationDetailPage (GA-013)', async () => {
    render(
      <MemoryRouter initialEntries={['/jobs/agricultural-workers']}>
        <Routes>
          <Route path="/jobs/:occupationId" element={<OccupationDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const compareLink = await screen.findByRole('link', { name: /Compare role/i });
    const href = compareLink.getAttribute('href') ?? '';
    expect(href).toContain('compare=agricultural-workers,nurses');
    expect(href).not.toContain('agricultural-workers,agricultural-workers');
  }, 15_000);

  it('links Healthcare AI scenario to canonical /jobs/nurses and supports category filters across frontline roles (GA-001, GA-003)', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AiInteractiveScenarioSection />
      </MemoryRouter>,
    );

    const initialLink = screen.getByRole('link', { name: /Explore this occupation/i });
    expect(initialLink).toHaveAttribute('href', '/jobs/nurses');
    expect(initialLink.getAttribute('href')).not.toContain('nursing-professionals');

    await user.click(screen.getByRole('button', { name: /Frontline & Trades/i }));
    await user.click(screen.getByRole('tab', { name: /Agricultural & Farm Worker/i }));
    expect(screen.getByRole('link', { name: /Explore this occupation/i })).toHaveAttribute(
      'href',
      '/jobs/agricultural-workers',
    );
  });

  it('renders mobile header reading-level controls cleanly and switches explanation level globally (GA-006)', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <SiteHeader />
      </MemoryRouter>,
    );

    const easyButtons = screen.getAllByRole('radio', { name: /Easy/i });
    expect(easyButtons.length).toBeGreaterThanOrEqual(2);
    await user.click(easyButtons[easyButtons.length - 1]!);
    expect(usePreferencesStore.getState().explanationLevel).toBe('eli5');
  });

  it('handles SearchModal loading states cleanly without flashing false empty messages and resolves everyday aliases (GA-004, GA-011)', async () => {
    const user = userEvent.setup();

    let releaseGeo!: () => void;
    const delayedGeoPromise = new Promise<void>((resolveDelay) => {
      releaseGeo = resolveDelay;
    });
    mockDiskFetch(delayedGeoPromise);

    act(() => {
      useUiStore.getState().setSearchModalOpen(true);
    });

    render(
      <MemoryRouter>
        <SearchModal />
      </MemoryRouter>,
    );

    const input = screen.getByLabelText(/Search modules, jobs, skills, trends, and glossary terms/i);
    await user.type(input, 'Farmer');

    // While async geo index is still pending, never flash "No verified matches found"
    expect(screen.queryByText(/No verified matches found/i)).not.toBeInTheDocument();

    releaseGeo();

    await waitFor(() => {
      expect(screen.getByText('Agricultural workers')).toBeInTheDocument();
    });
    expect(screen.queryByText(/Entertainers and performers/i)).not.toBeInTheDocument();

    await user.clear(input);
    await user.type(input, 'Will AI take my job?');
    await waitFor(() => {
      expect(screen.getByText(/Will AI take my job\? — Augmentation/i)).toBeInTheDocument();
    });
  }, 15_000);
});
