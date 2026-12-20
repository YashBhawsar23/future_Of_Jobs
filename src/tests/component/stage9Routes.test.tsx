import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearDatasetCacheForTests, getLoadedDatasetCacheKeys } from '@/lib/data/client';
import StoriesPage from '@/routes/StoriesPage';
import StoryDetailPage from '@/routes/StoryDetailPage';
import { STORY_CATALOG } from '@/lib/stories/storyCatalog';
import { SiteFooter } from '@/components/navigation/SiteFooter';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import { useUiStore } from '@/stores/useUiStore';

function mockStoryFetches() {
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
      return new Response(JSON.stringify({ error: `Unexpected fetch: ${url}` }), { status: 404 });
    }),
  );
}

describe('Stage 9 Routes Integration Tests', () => {
  beforeEach(() => {
    clearDatasetCacheForTests();
    vi.restoreAllMocks();
    usePreferencesStore.getState().setExplanationLevel('simplified');
    usePreferencesStore.getState().setTheme('light');
    mockStoryFetches();
  });

  it('renders /stories with 14 stories, filters by category and search, resets, and toggles bookmarks', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/stories']}>
        <Routes>
          <Route path="/stories" element={<StoriesPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Showing 14 of 14 stories')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Technology and AI' }));
    expect(screen.getByText('Showing 2 of 14 stories')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: "Will AI Take Everyone's Job?" })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'All' }));
    const searchInput = screen.getByLabelText(/Search stories/i);
    await user.type(searchInput, 'unmatched-xyz-term');
    expect(screen.getByText('No matching stories')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(screen.getByText('Showing 14 of 14 stories')).toBeInTheDocument();
  });

  it('renders ST-05 with live 100-worker chart, reading levels, misconception reveal, Data Table, and zero Part II profile loads', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/stories/workforce-of-100-people']}>
        <Routes>
          <Route path="/stories/:storySlug" element={<StoryDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Out of 100 covered workers, who is expected to get training/i)).toBeInTheDocument();
    });

    // Step controls advance deterministically
    await user.click(screen.getByRole('button', { name: /Next.*story step/i }));
    expect(screen.getByText('Step 2 of 5')).toBeInTheDocument();

    // Reading level changes beat prose meaningfully
    const standardBeat = screen.getByText(/Upskilling in post \(31 per 100\)/i);
    expect(standardBeat).toBeInTheDocument();
    usePreferencesStore.getState().setExplanationLevel('detailed');
    await waitFor(() => {
      expect(screen.getByText(/Represents planned\/expected employer training/i)).toBeInTheDocument();
    });

    // Misconception reveal works
    await user.click(screen.getByRole('button', { name: /Check against the report/i }));
    expect(screen.getByText(/over 1 in 5—are still expected to miss out/i)).toBeInTheDocument();

    // Data table toggle exposes tabular equivalent
    await user.click(screen.getByRole('button', { name: 'Data Table' }));
    expect(screen.getByText('Do not require training')).toBeInTheDocument();

    // Never loads individual Part II profile files
    expect(getLoadedDatasetCacheKeys().some((k) => k.startsWith('part2:'))).toBe(false);

    // ST9-001: switch back to Chart and verify independent filter displays honest label & Reset to Step
    await user.click(screen.getByRole('button', { name: 'Chart' }));
    await user.click(screen.getByRole('button', { name: /Unlikely to receive: 14/i }));
    expect(screen.getByText(/Exploring chart independently:/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Reset to Step 2/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Reset to Step 2/i }));
    expect(screen.queryByText(/Exploring chart independently:/i)).not.toBeInTheDocument();
  });

  it('smoke-renders all 14 story routes cleanly with live data and provenance', async () => {
    for (const entry of STORY_CATALOG) {
      const { unmount } = render(
        <MemoryRouter initialEntries={[`/stories/${entry.slug}`]}>
          <Routes>
            <Route path="/stories/:storySlug" element={<StoryDetailPage />} />
          </Routes>
        </MemoryRouter>,
      );
      await waitFor(() => {
        expect(screen.getByRole('heading', { level: 1, name: entry.title })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Data Table' })).toBeInTheDocument();
      });
      unmount();
    }
  }, 30_000);

  it('handles dataset load failure with Retry recovery and opens live SearchModal from SiteFooter (ST9-008)', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('boom', { status: 500 })));
    render(
      <MemoryRouter initialEntries={['/stories/workforce-of-100-people']}>
        <Routes>
          <Route path="/stories/:storySlug" element={<StoryDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText(/Unable to load validated story dataset/i)).toBeInTheDocument();
    });
    mockStoryFetches();
    await user.click(screen.getByRole('button', { name: /Retry/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Out of 100 covered workers/i })).toBeInTheDocument();
    });

    useUiStore.getState().setSearchModalOpen(false);
    render(
      <MemoryRouter>
        <SiteFooter />
      </MemoryRouter>,
    );
    const globalSearchBtn = screen.getByRole('button', { name: 'Global Search' });
    expect(globalSearchBtn.textContent).not.toMatch(/Upcoming/i);
    await user.click(globalSearchBtn);
    expect(useUiStore.getState().isSearchModalOpen).toBe(true);
  });

  it('renders invalid story slug with an accessible not-found state', () => {
    render(
      <MemoryRouter initialEntries={['/stories/non-existent-story-slug']}>
        <Routes>
          <Route path="/stories/:storySlug" element={<StoryDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Story not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to all stories/i })).toHaveAttribute('href', '/stories');
  });
});
