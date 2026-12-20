import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearDatasetCacheForTests, getLoadedDatasetCacheKeys } from '@/lib/data/client';
import CareerNavigatorPage from '@/routes/CareerNavigatorPage';
import ComparePage from '@/routes/ComparePage';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

function mockStage10Fetches() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.startsWith('/data/part1/')) {
        const body = readFileSync(
          resolve(process.cwd(), 'data/validated/part1', url.replace('/data/part1/', '')),
          'utf-8',
        );
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (url === '/data/meta/metadata/geoExplorerIndex.json') {
        const body = readFileSync(
          resolve(process.cwd(), 'data/metadata/geoExplorerIndex.json'),
          'utf-8',
        );
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (url === '/data/meta/metadata/sectorExplorerIndex.json') {
        const body = readFileSync(
          resolve(process.cwd(), 'data/metadata/sectorExplorerIndex.json'),
          'utf-8',
        );
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (url.startsWith('/data/part2/')) {
        const body = readFileSync(
          resolve(process.cwd(), 'data/validated/part2', url.replace('/data/part2/', '')),
          'utf-8',
        );
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      return new Response(JSON.stringify({ error: `Unexpected fetch: ${url}` }), { status: 404 });
    }),
  );
}

describe('Stage 10 Routes Integration Tests', () => {
  beforeEach(() => {
    clearDatasetCacheForTests();
    vi.restoreAllMocks();
    window.localStorage.clear();
    usePreferencesStore.getState().setExplanationLevel('simplified');
    usePreferencesStore.getState().setTheme('light');
    mockStage10Fetches();
  });

  it('renders Career Navigator neutrally, selects non-tech occupation, shows evidence availability, handles unsupported search & zero Part II profiles', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/career-navigator']}>
        <Routes>
          <Route path="/career-navigator" element={<CareerNavigatorPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Choose an occupation to inspect/i)).toBeInTheDocument();
    });

    // Zero preselected role, zero individual Part II profile fetches
    expect(screen.queryByText(/What information is available for this job\?/i)).not.toBeInTheDocument();
    expect(getLoadedDatasetCacheKeys().some((k) => k.startsWith('part2:'))).toBe(false);

    // ST10-001: neutral alphabetical default count and Show more / Show all
    expect(screen.getByText(/Showing/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show all (158)' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Explore skills employers value globally/i })).toBeInTheDocument();

    // Select Agricultural workers (non-tech role)
    await user.click(screen.getByRole('button', { name: /Agricultural workers \(Farming\)/i }));
    await waitFor(() => {
      expect(screen.getByText(/What information is available for this job\?/i)).toBeInTheDocument();
      expect(screen.getByText('~+12M')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /View selected occupation/i })).toBeInTheDocument();
    });

    // Search unsupported role -> honest empty state
    const input = screen.getByLabelText(/Search 158 canonical occupations/i);
    await user.type(input, 'astrologer-xyz');
    expect(screen.getByText(/Occupation not represented in this report/i)).toBeInTheDocument();
  });

  it('ST10-007: preserves selections across reading-level switches and handles invalid URL / corrupted storage', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('fw2032_navigator_state', '{corrupt');
    render(
      <MemoryRouter initialEntries={['/career-navigator?role=not-a-real-job&economy=atlantis']}>
        <Routes>
          <Route path="/career-navigator" element={<CareerNavigatorPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText(/Occupation identifier not found/i)).toBeInTheDocument();
      expect(screen.getByText(/Economy not profiled in this dataset/i)).toBeInTheDocument();
    });

    // Select Cashiers and verify Detailed mode reveals p. 97 and VL-008
    await user.click(screen.getByRole('button', { name: /Cashiers \(Retail\)/i }));
    await waitFor(() => {
      expect(screen.getByText(/~2\.28 \/ 5/)).toBeInTheDocument();
    });
    usePreferencesStore.getState().setExplanationLevel('detailed');
    await waitFor(() => {
      expect(screen.getByText(/Evidence availability across report figures/i)).toBeInTheDocument();
      expect(screen.getAllByText(/p\. 97/i).length).toBeGreaterThanOrEqual(1);
    });
  });

  it('handles HTTP error and Retry recovery on Career Navigator', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('boom', { status: 500 })));
    render(
      <MemoryRouter initialEntries={['/career-navigator']}>
        <Routes>
          <Route path="/career-navigator" element={<CareerNavigatorPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText(/Unable to load Career Navigator datasets/i)).toBeInTheDocument();
    });
    mockStage10Fetches();
    await user.click(screen.getByRole('button', { name: /Retry/i }));
    await waitFor(() => {
      expect(screen.getByText(/Choose an occupation to inspect/i)).toBeInTheDocument();
    });
  });

  it('renders Compare Centre neutrally, compares occupations with missing value honesty, blocks mixed type param, and switches to Data Table', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter
        initialEntries={[
          '/compare?type=occupation&ids=security-management-specialists,agricultural-workers&metric=occ_net_millions',
        ]}
      >
        <Routes>
          <Route path="/compare" element={<ComparePage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Not published in Figure 2\.3/i)).toBeInTheDocument();
      expect(screen.getAllByText('~+12M').length).toBeGreaterThanOrEqual(1);
      expect(screen.getByRole('button', { name: /View comparison results/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Data Table' }));
    expect(screen.getAllByText('Unavailable').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Precision')).toBeInTheDocument();
    expect(screen.getByText('Estimate (~)')).toBeInTheDocument();
  });

  it('ST10-007: resets incompatible selections across domain switches and retries failed profile requests', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/compare?type=economy&ids=nigeria,brazil']}>
        <Routes>
          <Route path="/compare" element={<ComparePage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText(/Comparing 2 economies/i)).toBeInTheDocument();
    });

    // Switch domain to Skills -> clears economy selection cleanly
    await user.click(screen.getByRole('button', { name: /^Skills/i }));
    await waitFor(() => {
      expect(screen.getByText(/Selected \(0\/4\)/i)).toBeInTheDocument();
    });

    // Simulate single failed profile request under Economy (clear cache so brazil.json re-fetches)
    clearDatasetCacheForTests();
    const origFetch = globalThis.fetch;
    vi.stubGlobal('fetch', async (input: RequestInfo | URL) => {
      if (String(input).includes('/data/part2/economies/brazil.json')) {
        return new Response('boom', { status: 500 });
      }
      return origFetch(input);
    });
    await user.click(screen.getByRole('button', { name: /Nigeria, Brazil & Germany/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Retry loading profiles/i })).toBeInTheDocument();
    });
    vi.stubGlobal('fetch', origFetch);
    await user.click(screen.getByRole('button', { name: /Retry loading profiles/i }));
    await waitFor(() => {
      expect(screen.getByText(/Comparing 3 economies/i)).toBeInTheDocument();
    });
  });

  it('blocks incompatible economy + region URL comparison cleanly (VL-019)', async () => {
    render(
      <MemoryRouter initialEntries={['/compare?type=economy&with=region&ids=nigeria,brazil']}>
        <Routes>
          <Route path="/compare" element={<ComparePage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText(/Incompatible cross-type comparison blocked/i)).toBeInTheDocument();
    });
  });
});
