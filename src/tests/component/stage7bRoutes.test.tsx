import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SearchModal } from '@/components/navigation/SearchModal';
import { clearDatasetCacheForTests, getLoadedDatasetCacheKeys } from '@/lib/data/client';
import { ClusterDetailPage } from '@/routes/ClusterDetailPage';
import { ClustersPage } from '@/routes/ClustersPage';
import { IndustriesPage } from '@/routes/IndustriesPage';
import { IndustryDetailPage } from '@/routes/IndustryDetailPage';
import { SkillDetailPage } from '@/routes/SkillDetailPage';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import { useUiStore } from '@/stores/useUiStore';

function mockStage7bFetches() {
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

describe('Stage 7B Routes Integration Tests (/industries, /clusters & detail dossiers)', () => {
  beforeEach(() => {
    clearDatasetCacheForTests();
    vi.restoreAllMocks();
    usePreferencesStore.getState().clearBookmarks();
    usePreferencesStore.getState().setExplanationLevel('simplified');
    useUiStore.getState().setSearchModalOpen(false);
    mockStage7bFetches();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders /industries without preloading 28 full JSONs, toggles scatter table, ranks metrics, filters, and compares', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/industries']}>
        <Routes>
          <Route path="/industries" element={<IndustriesPage />} />
          <Route path="/industries/:industryId" element={<IndustryDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        /How will different industries change by 2032/i,
      );
    });

    // Zero full Part II industry JSONs preloaded on initial landing render!
    expect(getLoadedDatasetCacheKeys()).toEqual([]);

    // Data Table toggle on scatter plot
    const toggleButtons = screen.getAllByRole('button', { name: /Data Table/i });
    await user.click(toggleButtons[0]!);
    expect(screen.getByRole('table')).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /^Chart$/i })[0]!);

    // Search filters across all 28 industries (aliases & top roles) and resets pagination
    const searchInput = screen.getByLabelText(/Search industries, roles & skills/i);
    await user.type(searchInput, 'Commercial pilots');
    expect(
      screen.getByText(
        (_, node) =>
          node?.tagName === 'P' &&
          /Showing\s+1–1\s+of\s+1\s+industries/i.test(node.textContent ?? ''),
      ),
    ).toBeInTheDocument();

    // Activate Compare & add second industry -> triggers lazy load for comparison
    const firstCompareBtns = screen.getAllByRole('button', { name: /^Compare$/i });
    await user.click(firstCompareBtns[firstCompareBtns.length - 1]!);
    await user.clear(searchInput);

    await user.type(searchInput, 'Automotive');
    const secondCompareBtns = screen.getAllByRole('button', { name: /^Compare$/i });
    await user.click(secondCompareBtns[secondCompareBtns.length - 1]!);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Comparing 2 industries/i }),
      ).toBeInTheDocument();
    });
    expect(screen.getByText(/Comparison Reminder:/i)).toBeInTheDocument();
  }, 25_000);

  it('renders Aviation (VL-018 missing benchmarks), Investors (VL-017 <6 roles), and handles invalid slugs cleanly', async () => {
    render(
      <MemoryRouter initialEntries={['/industries/aviation']}>
        <Routes>
          <Route path="/industries/:industryId" element={<IndustryDetailPage />} />
          <Route path="/clusters/:clusterId" element={<ClusterDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Aviation');
    });
    expect(screen.getAllByText(/Commercial pilots/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Global unavailable/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/Table A1 Cluster: Transport/i)).toBeInTheDocument();

    cleanup();

    render(
      <MemoryRouter initialEntries={['/industries/institutional-and-private-investors']}>
        <Routes>
          <Route path="/industries/:industryId" element={<IndustryDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        'Institutional and private investors',
      );
    });
    expect(screen.getByText(/Reports all 4 published key roles/i)).toBeInTheDocument();

    cleanup();

    render(
      <MemoryRouter initialEntries={['/industries/unknown-sector-xyz']}>
        <Routes>
          <Route path="/industries/:industryId" element={<IndustryDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Industry profile not available')).toBeInTheDocument();
    });
  });

  it('renders /clusters ecosystem explorer, Table A1 matrix, and cluster detail bidirectional industry links', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/clusters']}>
        <Routes>
          <Route path="/clusters" element={<ClustersPage />} />
          <Route path="/clusters/:clusterId" element={<ClusterDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        /connected industries move together/i,
      );
    });
    expect(getLoadedDatasetCacheKeys()).toEqual([]);

    await user.click(screen.getByRole('button', { name: /Table A1 Matrix/i }));
    const tables = screen.getAllByRole('table');
    expect(tables.length).toBeGreaterThanOrEqual(1);

    cleanup();

    render(
      <MemoryRouter initialEntries={['/clusters/healthcare']}>
        <Routes>
          <Route path="/clusters/:clusterId" element={<ClusterDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Healthcare');
    });
    expect(
      screen.getByRole('heading', { name: /Constituent Industries Covered in Healthcare \(2\)/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Care, personal and social services/i })).toBeInTheDocument();
  }, 20_000);

  it('opens global search indexing 28 industries & 17 clusters, and displays covered industries on SkillDetailPage', async () => {
    const user = userEvent.setup();
    act(() => {
      useUiStore.getState().setSearchModalOpen(true);
    });

    render(
      <MemoryRouter initialEntries={['/skills/ai-literacy']}>
        <SearchModal />
        <Routes>
          <Route path="/skills/:skillId" element={<SkillDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const dialog = await screen.findByRole('dialog');
    const modalSearch = within(dialog).getByLabelText(
      /Search modules, jobs, skills, trends, and glossary terms/i,
    );
    await user.type(modalSearch, 'Aerospace');
    await waitFor(() => {
      expect(within(dialog).getByText('Aerospace and defense')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText(/Covered Industries \(/i)).toBeInTheDocument();
    });
  }, 15_000);

  it('enforces Stage 7B-R mixed precision badges, scatter coordinate overlaps, IT zero-net treatment & skills 0-100 scales', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/industries']}>
        <Routes>
          <Route path="/industries" element={<IndustriesPage />} />
          <Route path="/industries/:industryId" element={<IndustryDetailPage />} />
          <Route path="/clusters/:clusterId" element={<ClusterDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        /How will different industries change by 2032/i,
      );
    });

    // Mixed precision badges present across directory cards & inspector instead of misleading 'Published'
    expect(screen.getAllByText('Mixed: Pub. & ~Est.').length).toBeGreaterThanOrEqual(2);
    // Competition-tied ranks (=4.) appear for 28% churn tie group
    expect(screen.getAllByText('=4.').length).toBeGreaterThanOrEqual(2);

    // Selecting an overlapping coordinate point exposes co-located industry switcher in Inspector
    const aerospaceCircle = screen.getByRole('button', { name: /Aerospace and defense:/i });
    await user.click(aerospaceCircle);
    expect(screen.getByText(/2 industries share exact coordinates \(28%, 39%\)/i)).toBeInTheDocument();

    cleanup();

    // IT Services dossier: neutral Net 0% (never +0%), rounding disclosure & diamond legend
    render(
      <MemoryRouter initialEntries={['/industries/information-and-technology-services']}>
        <Routes>
          <Route path="/industries/:industryId" element={<IndustryDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        'Information and technology services',
      );
    });

    expect(screen.getByText(/^Net 0%$/i)).toBeInTheDocument();
    expect(screen.queryByText(/Net \+0%/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Rounding note:/i)).toBeInTheDocument();
    expect(screen.getByText(/Global citation share \(%\)/i)).toBeInTheDocument();
    expect(screen.getByText('Mixed: Pub. & ~Est.')).toBeInTheDocument();
    expect(
      screen.getByText(/percentage-based indicators with metric-specific denominators/i),
    ).toBeInTheDocument();

    cleanup();

    // Investors dossier: VL-017 (<6 roles) must NOT falsely emit zero-width productivity notice
    render(
      <MemoryRouter initialEntries={['/industries/institutional-and-private-investors']}>
        <Routes>
          <Route path="/industries/:industryId" element={<IndustryDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        'Institutional and private investors',
      );
    });
    expect(screen.getByText(/Only 4 key roles met statistical reporting threshold/i)).toBeInTheDocument();
    expect(screen.queryByText(/zero width/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/no visible bar segment/i)).not.toBeInTheDocument();
  }, 15_000);
});
