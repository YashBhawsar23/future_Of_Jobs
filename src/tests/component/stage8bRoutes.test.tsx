import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearDatasetCacheForTests, getLoadedDatasetCacheKeys } from '@/lib/data/client';
import { TransitionsPage } from '@/routes/TransitionsPage';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

function mockStage8bFetches() {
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
      return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
    }),
  );
}

describe('Stage 8B Career Transitions Explorer (/transitions)', () => {
  beforeEach(() => {
    clearDatasetCacheForTests();
    vi.restoreAllMocks();
    usePreferencesStore.getState().setExplanationLevel('simplified');
    mockStage8bFetches();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('loads Chapter 4 datasets lazily, starts in a neutral state, and lets visitors inspect roles & filters', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/transitions']}>
        <Routes>
          <Route path="/transitions" element={<TransitionsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: /How do workers move between changing jobs/i,
        }),
      ).toBeInTheDocument();
    });

    // Zero individual Part II profiles preloaded
    const cacheKeys = getLoadedDatasetCacheKeys();
    expect(cacheKeys.some((k) => k.startsWith('profile:'))).toBe(false);

    // Neutral initial state: no occupation preselected
    expect(
      screen.getByText(/no occupation is pre-assumed for you/i),
    ).toBeInTheDocument();

    // Preserves O*NET exclusion & anonymous scatter point notices
    expect(screen.getByText(/280 unlabeled points/i)).toBeInTheDocument();
    expect(screen.getByText(/5 fast-growing AI & green skills are left out/i)).toBeInTheDocument();
    expect(screen.getByText(/Manufacturing \(28\.8%\)/i)).toBeInTheDocument();

    // Filter to Limited pathways (6 roles) & inspect Cashiers dossier
    await user.click(screen.getByRole('tab', { name: /Limited pathways \(6\)/i }));
    const pathwayFrame = document.getElementById('FIG-4.7-PATHWAYS')!;
    await user.click(within(pathwayFrame).getByRole('button', { name: /Cashiers/i }));

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Open role profile/i })).toHaveAttribute(
        'href',
        '/jobs/cashiers',
      );
    });
    const dossier = document.getElementById('selected-role-dossier')!;
    expect(within(dossier).getByRole('button', { name: /Fig 4\.7 · p\. 72/i })).toBeInTheDocument();
    expect(within(dossier).getByRole('button', { name: /Fig 4\.9 · p\. 75/i })).toBeInTheDocument();
    expect(
      within(dossier).getByText(/0 modeled viable pathways does not mean zero real-world career opportunities/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Compare in Jobs/i })).toHaveAttribute(
      'href',
      expect.stringContaining('compare=cashiers,'),
    );

    // Search everyday alias "metalworker"
    const filterBox = screen.getByLabelText(/Filter 27 declining roles/i);
    await user.type(filterBox, 'metalworker');
    expect(
      within(pathwayFrame).getByRole('button', { name: /Sheet and structural metal workers/i }),
    ).toBeInTheDocument();

    // Switch Fig 4.10 gap-driver flow & confirm non-additive role-pair interpretation note
    await user.click(screen.getByRole('button', { name: /Growing → Growing/i }));
    expect(screen.getByText(/Pathways narrowed vs\. widened by skill/i)).toBeInTheDocument();
    expect(screen.getByText(/not additive/i)).toBeInTheDocument();
    expect(screen.getAllByText(/−Widens \/ \+Narrows/i).length).toBeGreaterThanOrEqual(2);

    // Confirm employer-expectation wording on hero KPI and supporting section
    expect(screen.getByText(/^Employer expectation$/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /Surveyed Employers’ Redeployment Plans \(Fig 5\.3, p\. 83\)/i,
      }),
    ).toBeInTheDocument();

    // Switch GA-015 illustrative walkthrough tab
    await user.click(screen.getByRole('tab', { name: /Handicraft workers/i }));
    expect(screen.getAllByText(/omitted from Figure 4\.9/i).length).toBeGreaterThanOrEqual(2);
  }, 25_000);
});
