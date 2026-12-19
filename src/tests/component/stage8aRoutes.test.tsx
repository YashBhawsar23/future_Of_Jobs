import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Navigate, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SearchModal } from '@/components/navigation/SearchModal';
import { clearDatasetCacheForTests, getLoadedDatasetCacheKeys } from '@/lib/data/client';
import { AiExplorerPage } from '@/routes/AiExplorerPage';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import { useUiStore } from '@/stores/useUiStore';

function mockStage8aFetches() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.startsWith('/data/part1/')) {
        const rel = url.replace('/data/part1/', '');
        const body = readFileSync(resolve(process.cwd(), 'data/validated/part1', rel), 'utf-8');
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

describe('Stage 8A AI & Automation Explorer Integration Tests (/ai)', () => {
  beforeEach(() => {
    clearDatasetCacheForTests();
    vi.restoreAllMocks();
    usePreferencesStore.getState().clearBookmarks();
    usePreferencesStore.getState().setExplanationLevel('simplified');
    useUiStore.getState().setSearchModalOpen(false);
    mockStage8aFetches();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders /ai with validated KPIs, zero full Part II JSON preloads, and interactive charts', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/ai']}>
        <Routes>
          <Route path="/ai" element={<AiExplorerPage />} />
          <Route path="/trends/:trendId" element={<div>Trend Target</div>} />
          <Route path="/jobs/:occupationId" element={<div>Job Target</div>} />
          <Route path="/skills/:skillId" element={<div>Skill Target</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        /Will AI replace your job — or change how you work\?/i,
      );
    });

    // Must NEVER preload the 109 full Part II profile JSONs
    expect(getLoadedDatasetCacheKeys().some((k) => k.startsWith('part2:economies') || k.startsWith('part2:industries'))).toBe(
      false,
    );

    // Core KPI cards with accurate precision & derived badges
    expect(screen.getByText('60%')).toBeInTheDocument();
    expect(screen.getByText('79%')).toBeInTheDocument();
    expect(screen.getByText('71% vs 51%')).toBeInTheDocument();
    expect(screen.getByText('82%')).toBeInTheDocument();
    expect(screen.queryByText('~82%')).not.toBeInTheDocument();

    // Isolated partner disclosures & corrected WEF/ADP role vs employee labels
    expect(screen.getByText(/Separate Survey Populations — Descriptive Comparison Only/i)).toBeInTheDocument();
    expect(screen.getByText(/Handshake Box 5\.4/i)).toBeInTheDocument();
    expect(screen.getAllByText(/NVIDIA Box 1\.1/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('WEF employer-reported roles').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('ADP surveyed employees').length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText('WEF Bosses')).not.toBeInTheDocument();
    expect(screen.queryByText('ADP Workers')).not.toBeInTheDocument();

    // Skills pp vs % unit switch
    expect(screen.getByRole('link', { name: 'AI literacy' })).toBeInTheDocument();
    expect(screen.getByText('+77 pp')).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: /Core Skill Importance \(% 2027\)/i }));
    expect(screen.getByText('WEF Fig 3.3 Core Skills (p. 37)')).toBeInTheDocument();

    // Interactive Table 5.2 deployment spectrum switch
    await user.click(screen.getByRole('tab', { name: /Level 4/i }));
    expect(
      screen.getAllByText(/end-to-end automation under regular human oversight/i).length,
    ).toBeGreaterThanOrEqual(1);

    // Fig 5.11 expected deployment cohort toggle
    await user.click(screen.getByRole('radio', { name: 'Declining' }));
    expect(screen.getByText(/Declining roles — 75% expected workplace AI deployment/i)).toBeInTheDocument();

    // Occupation filter + Fig 5.12 VL-004 check
    const occSearch = screen.getByLabelText(/Search roles or job families/i);
    await user.type(occSearch, 'Software testers');
    expect(screen.getByText(/Software testers/i)).toBeInTheDocument();
    await user.clear(occSearch);

    // Geographic cohort isolation toggle
    await user.click(screen.getByRole('radio', { name: '9 Regions (HQ-Weighted)' }));
    expect(screen.getByText(/Explore 9 HQ-weighted regions on AI transformation/i)).toBeInTheDocument();
  }, 25_000);

  it('supports interactive educational scenario switching, Data Table toggles, reading levels & /ai-automation redirect', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/ai-automation']}>
        <Routes>
          <Route path="/ai-automation" element={<Navigate to="/ai" replace />} />
          <Route path="/ai" element={<AiExplorerPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        /Will AI replace your job — or change how you work\?/i,
      );
    });

    // Explicitly labeled hypothetical educational example
    expect(
      screen.getByText(/Illustrative educational example — not an occupation-level forecast from the report\./i),
    ).toBeInTheDocument();

    // Switch role & mode in educational scenario + explore occupation link
    expect(screen.getByRole('link', { name: /Explore this occupation/i })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Customer Service Specialist/i }));
    await user.click(screen.getByRole('tab', { name: /Workflow augmentation/i }));
    expect(
      screen.getByText(/Resolve complex multi-billing disputes and coordinate cross-team service fixes/i),
    ).toBeInTheDocument();

    // ChartFrame Data Table toggle & Derived Calculation Evidence Drawer
    const dataTableBtns = screen.getAllByRole('button', { name: /Data Table/i });
    await user.click(dataTableBtns[0]!);
    expect(screen.getByRole('table')).toBeInTheDocument();

    const calcTraceBtns = screen.getAllByRole('button', { name: /Source & calculation trace/i });
    await user.click(calcTraceBtns[0]!);
    const calcDrawer = screen.getByRole('dialog', { name: 'Sources & data details' });
    expect(calcDrawer).toBeInTheDocument();
    expect(within(calcDrawer).getByText(/15% \+ 25% \+ 22% \+ 16% \+ 1% = 79%/i)).toBeInTheDocument();
    await user.keyboard('{Escape}');

    // Reading level ELI5 vs Detailed
    act(() => {
      usePreferencesStore.getState().setExplanationLevel('detailed');
    });
    await waitFor(() => {
      expect(screen.getAllByText(/1,568 surveyed large employers/i).length).toBeGreaterThanOrEqual(1);
    });
  }, 20_000);

  it('indexes /ai cleanly in SearchModal for AI queries', async () => {
    const user = userEvent.setup();
    act(() => {
      useUiStore.getState().setSearchModalOpen(true);
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <SearchModal />
      </MemoryRouter>,
    );

    const dialog = await screen.findByRole('dialog');
    const searchInput = within(dialog).getByLabelText(
      /Search modules, jobs, skills, trends, and glossary terms/i,
    );
    await user.type(searchInput, 'augmentation');
    await waitFor(() => {
      expect(within(dialog).getByText(/AI & Automation Explorer/i)).toBeInTheDocument();
    });
  }, 15_000);
});
