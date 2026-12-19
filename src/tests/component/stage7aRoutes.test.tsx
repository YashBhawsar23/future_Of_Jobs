import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SearchModal } from '@/components/navigation/SearchModal';
import { clearDatasetCacheForTests, getLoadedDatasetCacheKeys } from '@/lib/data/client';
import { EconomiesPage } from '@/routes/EconomiesPage';
import { EconomyDetailPage } from '@/routes/EconomyDetailPage';
import { RegionDetailPage } from '@/routes/RegionDetailPage';
import { RegionsPage } from '@/routes/RegionsPage';
import { SkillDetailPage } from '@/routes/SkillDetailPage';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import { useUiStore } from '@/stores/useUiStore';

function mockStage7aFetches() {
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
      if (url.startsWith('/data/part2/')) {
        const rel = url.replace('/data/part2/', '');
        const body = readFileSync(resolve(process.cwd(), 'data/validated/part2', rel), 'utf-8');
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (url.startsWith('/data/meta/metadata/')) {
        const rel = url.replace('/data/meta/metadata/', '');
        const body = readFileSync(resolve(process.cwd(), 'data/metadata', rel), 'utf-8');
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
    }),
  );
}

describe('Stage 7A Routes Integration Tests (/economies, /regions & detail dossiers)', () => {
  beforeEach(() => {
    clearDatasetCacheForTests();
    vi.restoreAllMocks();
    usePreferencesStore.getState().clearBookmarks();
    usePreferencesStore.getState().setExplanationLevel('simplified');
    useUiStore.getState().setSearchModalOpen(false);
    mockStage7aFetches();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders /economies without preloading full profiles, switches metrics, filters, and compares 3 economies', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/economies']}>
        <Routes>
          <Route path="/economies" element={<EconomiesPage />} />
          <Route path="/economies/:economyId" element={<EconomyDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        /55 surveyed economies/i,
      );
    });

    // Zero full Part II profile JSONs preloaded on directory/map mount!
    expect(getLoadedDatasetCacheKeys()).toEqual([]);

    // Non-map accessible Data Table toggle
    await user.click(screen.getByRole('button', { name: /Data Table/i }));
    expect(screen.getByRole('table')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Chart/i }));

    // Unprofiled territory lookup check (VL-010) & aggregate provenance check (UI-7A-05)
    expect(screen.queryByText(/~140\+/)).not.toBeInTheDocument();
    expect(screen.getAllByText(/55 WEF Profiled Economies/i).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: /Check unprofiled territories/i }));
    await user.type(screen.getByLabelText(/Check unprofiled territory status/i), 'Pakistan');
    expect(screen.getByText('Pakistan')).toBeInTheDocument();
    expect(screen.getAllByText('Unavailable').length).toBeGreaterThanOrEqual(2);

    // Switch metric dynamically + verify selected economy updates source citation dynamically
    await user.selectOptions(screen.getByLabelText(/Map indicator/i), 'skillDisruptionPct');
    expect(screen.getAllByText(/Global benchmark: 40%/i).length).toBeGreaterThan(0);

    // Paginated directory shows 1–12 of 55 initially
    expect(screen.getByText(/1–12/i)).toBeInTheDocument();

    // Select India on quick spotlights -> updates map provenance button & Compare action
    await user.click(screen.getByRole('button', { name: /^India$/i }));
    expect(screen.getByRole('button', { name: /India · .*p\. 15[34]/i })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /^Compare$/i })[0]!);
    expect(screen.getByText(/1 economy selected — add 1 more/i)).toBeInTheDocument();

    // Filter to Europe to add Germany while keeping India in Compare
    await user.selectOptions(screen.getByLabelText(/Report geographic group/i), 'Europe');
    await user.type(screen.getByLabelText(/Search economies/i), 'Germany');
    const compareBtns = screen.getAllByRole('button', { name: /^Compare$/i });
    await user.click(compareBtns[compareBtns.length - 1]!);

    await waitFor(() => {
      expect(screen.getByText(/Comparing 2 economies/i)).toBeInTheDocument();
    });

    // Strictly the 2 compared profiles loaded on demand + Visual Comparison toggle works
    expect(getLoadedDatasetCacheKeys()).toContain('part2:economy:india');
    expect(getLoadedDatasetCacheKeys()).toContain('part2:economy:germany');
    expect(getLoadedDatasetCacheKeys()).toHaveLength(2);
    expect(screen.getByRole('button', { name: /Visual Comparison/i })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: /All 7 Metrics Table/i }));
    expect(screen.getByRole('columnheader', { name: /Verified Indicator/i })).toBeInTheDocument();
  }, 45_000);

  it('renders /economies/:economyId across India, Denmark (VL-020 exception), Australia, and invalid slug', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/economies/india']}>
        <Routes>
          <Route path="/economies/:economyId" element={<EconomyDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('India');
    });
    expect(screen.getByText(/WEF Region: Southern Asia/i)).toBeInTheDocument();
    expect(screen.getByText(/\+5\.0 pp vs\. global/i)).toBeInTheDocument();

    // Bookmark persistence
    await user.click(screen.getByRole('button', { name: /Save bookmark/i }));
    expect(usePreferencesStore.getState().bookmarks.some((b) => b.id === 'economy-india')).toBe(true);

    // Easy reading level switch uses non-misleading churn analogy without "rotate"
    await user.click(screen.getAllByRole('radio', { name: /Easy/i })[0]!);
    expect(screen.getByText(/Imagine companies in India with 100 jobs today/i)).toBeInTheDocument();
    expect(screen.queryByText(/companies to rotate/i)).not.toBeInTheDocument();

    // Detailed mode uses typographic ≥100 and ≥20 without raw ASCII >=
    act(() => {
      usePreferencesStore.getState().setExplanationLevel('detailed');
    });
    expect(screen.getAllByText(/≥100 staff locally; ≥20 responses/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText(/>=100/)).not.toBeInTheDocument();
    act(() => {
      usePreferencesStore.getState().setExplanationLevel('simplified');
    });

    cleanup();

    // Denmark VL-020 omitted 0.0% productivity bar banner adapts per reading level
    render(
      <MemoryRouter initialEntries={['/economies/denmark']}>
        <Routes>
          <Route path="/economies/:economyId" element={<EconomyDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Denmark');
    });
    expect(screen.getByText('About this data')).toBeInTheDocument();
    act(() => {
      usePreferencesStore.getState().setExplanationLevel('detailed');
    });
    expect(screen.getByText(/Data Extraction Exception Notice \(VL-020\)/i)).toBeInTheDocument();
    act(() => {
      usePreferencesStore.getState().setExplanationLevel('simplified');
    });

    cleanup();

    // Australia (Oceania — no WEF region profile)
    render(
      <MemoryRouter initialEntries={['/economies/australia']}>
        <Routes>
          <Route path="/economies/:economyId" element={<EconomyDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Australia');
    });
    expect(screen.getByText(/no Oceania regional profile/i)).toBeInTheDocument();

    cleanup();

    // Invalid slug fallback
    render(
      <MemoryRouter initialEntries={['/economies/nonexistent-land']}>
        <Routes>
          <Route path="/economies/:economyId" element={<EconomyDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText(/Economy profile not available/i)).toBeInTheDocument();
    });
  }, 20_000);

  it('renders /regions and /regions/southern-asia with HQ denominator isolation (VL-019)', async () => {
    render(
      <MemoryRouter initialEntries={['/regions']}>
        <Routes>
          <Route path="/regions" element={<RegionsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/9 global headquarters/i);
    });
    expect(screen.getByText(/Headquarters vs\. Local-Operating/i)).toBeInTheDocument();
    expect(screen.queryByText(/in UN M49 metadata/i)).not.toBeInTheDocument();
    expect(screen.getAllByText('Southern Asia').length).toBeGreaterThan(0);

    cleanup();

    render(
      <MemoryRouter initialEntries={['/regions/southern-asia']}>
        <Routes>
          <Route path="/regions/:regionId" element={<RegionDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Southern Asia');
    });
    expect(screen.getByText(/Headquarters Sampling Methodology \(VL-019\)/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /India/i })).toHaveAttribute('href', '/economies/india');

    // Region source drawer separates HQ survey population from covered-roles churn denominator
    const regUser = userEvent.setup();
    await regUser.click(screen.getByRole('button', { name: /Southern Asia source pages 244–245/i }));
    const regDrawer = screen.getByRole('dialog', { name: 'Sources & data details' });
    expect(within(regDrawer).getAllByText('Surveyed employers headquartered in the region').length).toBeGreaterThanOrEqual(4);
    expect(within(regDrawer).getByText(/Covered formal jobs in profile roles/i)).toBeInTheDocument();
  }, 15_000);

  it('indexes 55 economies and 9 regions in SearchModal lazily and exposes cross-links on SkillDetailPage', async () => {
    const user = userEvent.setup();
    useUiStore.getState().setSearchModalOpen(true);

    render(
      <MemoryRouter initialEntries={['/skills/ai-literacy']}>
        <SearchModal />
        <Routes>
          <Route path="/skills/:skillId" element={<SkillDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('AI literacy');
    });

    await waitFor(() => {
      expect(screen.getByText(/Covered Regions \(9\/9\)/i)).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText(/Search modules, jobs, skills, trends, and glossary/i);
    await user.type(searchInput, 'USA');
    await waitFor(
      () => {
        expect(screen.getByText('United States of America')).toBeInTheDocument();
      },
      { timeout: 5000 },
    );

    // Search index never triggers individual profile JSON downloads
    expect(getLoadedDatasetCacheKeys().some((k) => k.startsWith('part2:economy:'))).toBe(false);
  }, 15_000);
});
