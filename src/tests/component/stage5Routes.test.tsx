import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearDatasetCacheForTests, getLoadedDatasetCacheKeys } from '@/lib/data/client';
import { DiscoverPage } from '@/routes/DiscoverPage';
import { HomePage } from '@/routes/HomePage';
import { OverviewPage } from '@/routes/OverviewPage';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

function mockPart1Fetch() {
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
      return new Response(JSON.stringify({ error: 'Unexpected fetch' }), { status: 404 });
    }),
  );
}

describe('Stage 5 Routes Real-Data Integration Tests', () => {
  beforeEach(() => {
    clearDatasetCacheForTests();
    vi.restoreAllMocks();
    usePreferencesStore.getState().setExplanationLevel('simplified');
    usePreferencesStore.getState().setTheme('light');
    mockPart1Fetch();
  });

  it('renders 11-section Homepage with real WEF data, toggles metrics/waffle, and fetches zero Part II profiles', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/1,568 large employers/i)).toBeInTheDocument();
    });

    expect(screen.getAllByText('▲ +217M').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('▼ −128M').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('+89M')).toBeInTheDocument();

    // Switch Macrotrend family tab
    await user.click(screen.getByRole('tab', { name: 'Climate and energy' }));
    expect(screen.getByText('39%')).toBeInTheDocument();

    // Toggle Jobs % vs Millions
    await waitFor(() => {
      expect(screen.getByText('Security management specialists')).toBeInTheDocument();
    });
    await user.click(screen.getByRole('radio', { name: 'Most Jobs in Millions (Fig 2.3)' }));
    expect(screen.getByText('Top 5 Largest Additions (Millions)')).toBeInTheDocument();

    // Ensure 100-worker grid renders and filters cleanly
    await waitFor(() => {
      expect(screen.getByText('36/100')).toBeInTheDocument();
      expect(screen.getByText('14/100')).toBeInTheDocument();
    });

    // Verify ZERO Part II profiles loaded on Homepage
    expect(getLoadedDatasetCacheKeys().some((k) => k.startsWith('part2:'))).toBe(false);
  }, 15_000);

  it('renders Discover Hub, filters by keyword & availability, and switches guided tracks', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <DiscoverPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/What Happens to 100 Workers/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('tab', { name: /understand AI without hype/i }));
    expect(
      screen.getByText(/Generative AI creates almost as many roles as it displaces/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Available Now' }));
    expect(screen.getByText('Global Employment Outlook')).toBeInTheDocument();
    expect(screen.getByText('Jobs Explorer (158 Occupations)')).toBeInTheDocument();
    expect(screen.getByText('Countries & Regions (55 Economies, 9 Regions)')).toBeInTheDocument();
    expect(screen.getByText('Industries & Clusters (28 Sectors, 17 Clusters)')).toBeInTheDocument();
    expect(screen.getByText('AI & Automation Explorer')).toBeInTheDocument();
    expect(screen.getByText('Career Transitions Explorer')).toBeInTheDocument();
    expect(screen.getByText('Workforce Training & Strategies')).toBeInTheDocument();
    expect(screen.getByText('Interactive Stories (14 Visual Essays)')).toBeInTheDocument();

    const searchBox = screen.getByLabelText(/Filter Discover topics/i);
    await user.type(searchBox, 'nonexistent-topic-xyz');
    expect(screen.getByText('No matching discovery topics')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset discovery filters' }));
    expect(screen.getByText('Jobs Explorer (158 Occupations)')).toBeInTheDocument();

    // Stage 5E quick-search chip & zero internal Stage-spec jargon
    expect(screen.queryByText(/placeholder spec/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Countries' }));
    expect(screen.getByText(/How does my country compare with global expectations/i)).toBeInTheDocument();
  }, 15_000);

  it('renders Global Employment Overview with interactive simulator calculations and reset', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <OverviewPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('1,480M roles')).toBeInTheDocument();
    });

    expect(
      screen.getByText(/This is an illustrative mathematical scenario, not an employment forecast\./i),
    ).toBeInTheDocument();

    // Verify distinction between projected 2027 and observed 2024 macro benchmarks
    expect(screen.getByText('Observed (2024)')).toBeInTheDocument();
    expect(screen.getAllByText('Projected (2027)').length).toBeGreaterThanOrEqual(3);

    const createdSlider = screen.getByLabelText(/Illustrative Jobs Created/i);
    fireEvent.change(createdSlider, { target: { value: '250' } });
    expect(screen.getByText('Net Balance: +122M')).toBeInTheDocument();

    // Test preset button & accessible math summary table toggle
    await user.click(screen.getByRole('button', { name: 'High Additions Math (290 / 110)' }));
    expect(screen.getByText('Net Balance: +180M')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'View math summary table' }));
    expect(screen.getByText(/Illustrative Scenario Arithmetic/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show waterfall chart' }));

    await user.click(screen.getByRole('button', { name: /Reset to WEF 2027 Reference/i }));
    expect(screen.getAllByText('Net Balance: +89M').length).toBeGreaterThanOrEqual(2);
  }, 15_000);
});
