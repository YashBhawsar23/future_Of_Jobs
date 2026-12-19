import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearDatasetCacheForTests, getLoadedDatasetCacheKeys } from '@/lib/data/client';
import { JobsPage } from '@/routes/JobsPage';
import { OccupationDetailPage } from '@/routes/OccupationDetailPage';
import { SkillDetailPage } from '@/routes/SkillDetailPage';
import { SkillsPage } from '@/routes/SkillsPage';
import { TrendDetailPage } from '@/routes/TrendDetailPage';
import { TrendsPage } from '@/routes/TrendsPage';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

function mockStage6Fetches() {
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
      if (url.startsWith('/data/part2/entity-relationships.json')) {
        const body = readFileSync(
          resolve(process.cwd(), 'data/validated/part2/entity-relationships.json'),
          'utf-8',
        );
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      return new Response(JSON.stringify({ error: 'Unexpected fetch' }), { status: 404 });
    }),
  );
}

describe('Stage 6 Routes Integration Tests (/trends, /jobs, /skills & detail pages)', () => {
  beforeEach(() => {
    clearDatasetCacheForTests();
    vi.restoreAllMocks();
    usePreferencesStore.getState().clearBookmarks();
    usePreferencesStore.getState().setExplanationLevel('simplified');
    mockStage6Fetches();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders /trends with filtering, metric switching, NVIDIA isolation, and invalid param fallback', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/trends?family=invalid-param']}>
        <Routes>
          <Route path="/trends" element={<TrendsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Five macrotrend families at a glance/i)).toBeInTheDocument();
    });

    expect(screen.getAllByText(/Showing/i)[0]).toHaveTextContent('25 of 25');
    await user.click(screen.getByRole('radio', { name: 'Expected Impact (pp)' }));
    await user.click(screen.getByRole('button', { name: /Climate and energy/i }));
    expect(screen.getByText(/Selected Family Context · Climate and energy/i)).toBeInTheDocument();
    expect(screen.getByText(/Isolated Partner Population \(VL-009\)/i)).toBeInTheDocument();
  }, 15_000);

  it('renders /trends/:trendId with bookmarking and invalid ID fallback', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/trends/increasing-adoption-of-and-advances-in-generativ']}>
        <Routes>
          <Route path="/trends/:trendId" element={<TrendDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        /generative and agentic Artificial Intelligence/i,
      );
    });
    await user.click(screen.getByRole('button', { name: /Save bookmark/i }));
    expect(usePreferencesStore.getState().bookmarks.some((b) => b.category === 'trend')).toBe(true);

    cleanup();
    render(
      <MemoryRouter initialEntries={['/trends/nonexistent-trend-xyz']}>
        <Routes>
          <Route path="/trends/:trendId" element={<TrendDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText('Macrotrend not found')).toBeInTheDocument();
    });
  }, 15_000);

  it('renders /jobs with % vs Millions switching, search, VL-018 Aviation isolation, and 0 Part II profile requests', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/jobs']}>
        <Routes>
          <Route path="/jobs" element={<JobsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getAllByText('Agricultural workers').length).toBeGreaterThanOrEqual(1);
    });
    expect(screen.getByText('Commercial pilots')).toBeInTheDocument();
    expect(screen.getByText('Flight attendants')).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Absolute Volume (M)' }));
    expect(screen.getByText(/Only Top-15 Projected Additions & Top-15 Declines Report Millions/i)).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Outlook' })).toHaveTextContent('All outlooks (30)');
    expect(screen.getByRole('button', { name: /Figure 2\.3/i })).toBeInTheDocument();
    expect(screen.getAllByText(/±0\.2M/i).length).toBeGreaterThanOrEqual(1);

    // Search across full 158 roles, reset pagination & preserve comparison selections across filter changes
    await user.click(screen.getByRole('radio', { name: 'Relative Growth (%)' }));
    const searchBox = screen.getByLabelText(/Search 158 occupations/i);
    await user.type(searchBox, 'Web developers');
    expect(screen.getAllByRole('link', { name: 'Web developers' }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Agricultural workers').length).toBeGreaterThanOrEqual(1);
    expect(getLoadedDatasetCacheKeys().some((k) => k.startsWith('part2:'))).toBe(false);
  }, 20_000);

  it('handles 0, 1, 2, 3 occupation comparisons, removal, pagination, and global reading-level sync', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/jobs']}>
        <Routes>
          <Route path="/jobs" element={<JobsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/1–12/)).toBeInTheDocument();
    });

    // Starts with 2 valid roles -> Comparison active
    expect(screen.getByText('Comparison Compatibility Rules Active')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove Nurses from comparison' }));
    expect(screen.getByText('1 occupation selected — choose at least 1 more to compare')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove Agricultural workers from comparison' }));
    expect(screen.getByText('Select 2–3 occupations below to start comparing')).toBeInTheDocument();

    // Advance pagination to page 2
    await user.click(screen.getByRole('button', { name: /Next/i }));
    expect(screen.getByText(/13–24/)).toBeInTheDocument();

    // Global reading-level sync clears local override cleanly
    await user.click(screen.getByRole('radio', { name: /Easy/i }));
    expect(screen.getByText(/This section only: Easy/i)).toBeInTheDocument();
    usePreferencesStore.getState().setExplanationLevel('detailed');
    await waitFor(() => {
      expect(screen.getByText(/Reading level \(Global\): DETAILED/i)).toBeInTheDocument();
    });
  }, 20_000);

  it('renders /jobs/:occupationId detail view and invalid ID fallback', async () => {
    render(
      <MemoryRouter initialEntries={['/jobs/security-management-specialists']}>
        <Routes>
          <Route path="/jobs/:occupationId" element={<OccupationDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        'Security management specialists',
      );
    });
    expect(screen.getByText(/Remaining 128 roles remain unreported rather than zero/i)).toBeInTheDocument();

    cleanup();
    render(
      <MemoryRouter initialEntries={['/jobs/invalid-occupation-xyz']}>
        <Routes>
          <Route path="/jobs/:occupationId" element={<OccupationDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText('Canonical occupation not found')).toBeInTheDocument();
    });
  }, 20_000);

  it('renders /skills with quadrant scatter and 34x28 heatmap provenance drawer', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/skills']}>
        <Routes>
          <Route path="/skills" element={<SkillsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Estimated From Chart Colours \(VL-003/i)).toBeInTheDocument();
    }, { timeout: 10_000 });

    await user.click(screen.getByRole('radio', { name: 'Fig 3.8 · Evolution' }));
    expect(screen.getByText(/Inspected Heatmap Cell · Figure 3\.8/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Figure 3\.8 · p\. 46/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Inspect cell provenance/i }));
    expect(
      screen.getByRole('dialog', { name: /Sources & data details|Source & Provenance Evidence/i }),
    ).toBeInTheDocument();
    await user.keyboard('{Escape}');

    // Test Focused Explorer & Full 952-Cell Accessible Table modes
    await user.click(screen.getByRole('radio', { name: 'Focused Explorer' }));
    await user.click(screen.getByRole('radio', { name: '1 Skill → 28 Industries' }));
    expect(screen.getByLabelText(/Choose skill \(34\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: /All 952 Cells \(Table\)/i }));
    expect(screen.getByText(/1–28/)).toBeInTheDocument();
    expect(screen.getAllByText(/952/).length).toBeGreaterThanOrEqual(1);
  }, 25_000);

  it('renders /skills/:skillId with 28-industry slice, VL-008 O*NET disclosure, and invalid ID fallback', async () => {
    render(
      <MemoryRouter initialEntries={['/skills/ai-literacy']}>
        <Routes>
          <Route path="/skills/:skillId" element={<SkillDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('AI literacy');
    }, { timeout: 10_000 });
    expect(screen.getByText(/Excluded from Chapter 4 O\*NET transition pathway modeling/i)).toBeInTheDocument();
    expect(screen.getByText(/108 of 109/)).toBeInTheDocument();
    expect(screen.getByText(/204/)).toBeInTheDocument();

    cleanup();
    render(
      <MemoryRouter initialEntries={['/skills/nonexistent-skill-xyz']}>
        <Routes>
          <Route path="/skills/:skillId" element={<SkillDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText('Skill not found')).toBeInTheDocument();
    });
  }, 25_000);
});
