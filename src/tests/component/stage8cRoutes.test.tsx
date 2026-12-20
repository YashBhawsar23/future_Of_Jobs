import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearDatasetCacheForTests, getLoadedDatasetCacheKeys } from '@/lib/data/client';
import { WorkforcePage } from '@/routes/WorkforcePage';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

function mockStage8cFetches() {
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
      if (url === '/data/meta/metadata/geoExplorerIndex.json') {
        const body = readFileSync(resolve(process.cwd(), 'data/metadata/geoExplorerIndex.json'), 'utf-8');
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (url === '/data/meta/metadata/sectorExplorerIndex.json') {
        const body = readFileSync(resolve(process.cwd(), 'data/metadata/sectorExplorerIndex.json'), 'utf-8');
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
    }),
  );
}

describe('Stage 8C Workforce Training & Strategies Explorer (/workforce)', () => {
  beforeEach(() => {
    clearDatasetCacheForTests();
    vi.restoreAllMocks();
    usePreferencesStore.getState().setExplanationLevel('simplified');
    mockStage8cFetches();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('loads lazily with zero eager Part II profile preloads and supports interactive 100-worker, strategy, comparison & scenario flows', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/workforce']}>
        <Routes>
          <Route path="/workforce" element={<WorkforcePage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: /How can workers and organizations prepare for the future of work/i,
        }),
      ).toBeInTheDocument();
    });

    // Zero individual Part II profiles preloaded on mount
    expect(getLoadedDatasetCacheKeys().some((k) => k.startsWith('part2:economy:') || k.startsWith('part2:industry:'))).toBe(false);

    // 100-worker grouped control & denominator distinction
    expect(screen.getAllByText(/21\.9%/i).length).toBeGreaterThanOrEqual(2);
    await user.click(screen.getByRole('button', { name: /Unlikely to receive \(14\)/i }));
    expect(screen.getByText(/14 of every 100 covered workers/i)).toBeInTheDocument();

    // Data table toggle on Fig 3.15
    const trainingFrame = document.getElementById('FIG-3.15-100-WORKERS')!;
    await user.click(within(trainingFrame).getByRole('button', { name: /Data Table/i }));
    expect(within(trainingFrame).getByText(/Share of 64 needing training/i)).toBeInTheDocument();

    // Strategy filter + multi-select note
    const stratFrame = document.getElementById('FIG-5.3-STRATEGIES')!;
    await user.click(within(stratFrame).getByRole('tab', { name: 'Redeployment' }));
    expect(within(stratFrame).getByText(/Restructure jobs to perform different tasks/i)).toBeInTheDocument();
    expect(within(stratFrame).queryByText(/Reduce headcount through downsizing/i)).not.toBeInTheDocument();

    // Isolated ADP Box 5.2 rank comparison
    expect(screen.getByText(/Do workers and employers rank workplace priorities the same way/i)).toBeInTheDocument();

    // Training Delivery industry switcher (Fig 3.16 & Fig 3.18)
    await user.click(screen.getByRole('button', { name: /100-Worker Split \(Fig 3\.16\)/i }));
    expect(document.getElementById('FIG-3.16-INDUSTRY-100')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /ROI >1 yr \(Fig 3\.18\)/i }));
    expect(document.getElementById('FIG-3.18-ROI-VS-TRAIN')).toBeInTheDocument();

    // Lazy Part II Economy comparison fetches ONLY the selected economy
    const compareSection = document.getElementById('compare-profiles')!;
    await user.click(within(compareSection).getByRole('tab', { name: /Compare Economies \(55\)/i }));
    expect(within(compareSection).getByText(/No entity is preselected/i)).toBeInTheDocument();
    const econSearch = within(compareSection).getByLabelText(/Search 55 economies/i);
    await user.type(econSearch, 'Brazil');
    await user.click(within(compareSection).getByRole('button', { name: /Brazil/i }));
    await waitFor(() => {
      expect(within(compareSection).getByRole('link', { name: /Full profile/i })).toHaveAttribute('href', '/economies/brazil');
    });
    expect(getLoadedDatasetCacheKeys()).toContain('part2:economy:brazil');

    // Switch everyday workforce scenario tab
    const scenariosSection = document.getElementById('scenarios-myths')!;
    await user.click(within(scenariosSection).getByRole('tab', { name: /Healthcare/i }));
    expect(within(scenariosSection).getByRole('heading', { name: /^Nurses$/i })).toBeInTheDocument();

    // Toggle reading level to Detailed
    usePreferencesStore.getState().setExplanationLevel('detailed');
    await waitFor(() => {
      expect(screen.getAllByText(/VL-021/i).length).toBeGreaterThanOrEqual(1);
    });
  }, 30_000);
});
