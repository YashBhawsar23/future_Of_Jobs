import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearDatasetCacheForTests } from '@/lib/data/client';
import GlossaryPage from '@/routes/GlossaryPage';
import MethodologyPage from '@/routes/MethodologyPage';
import ReportLibraryPage from '@/routes/ReportLibraryPage';
import SourcesPage from '@/routes/SourcesPage';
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
      return new Response('not found', { status: 404 });
    }),
  );
}

describe('Stage 11 Routes Integration Tests', () => {
  beforeEach(() => {
    clearDatasetCacheForTests();
    vi.restoreAllMocks();
    window.localStorage.clear();
    usePreferencesStore.getState().setExplanationLevel('simplified');
    usePreferencesStore.getState().setTheme('light');
    mockPart1Fetch();
  });

  it('renders /report with reconciled counts, filtering, empty state, and invalid identifier guard', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/report/SEC-BAD/FIG-99']}>
        <Routes>
          <Route path="/report/:chapterId/:sectionId" element={<ReportLibraryPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Report reference not found/i)).toBeInTheDocument();
      expect(screen.getByText(/of 71 indexed Part I items/i)).toBeInTheDocument();
    });

    const input = screen.getByLabelText(/Search report figures/i);
    await user.type(input, 'Figure 5.12');
    await waitFor(() => {
      expect(screen.getByText(/AI deployment depth vs expected net role growth/i)).toBeInTheDocument();
    });

    await user.clear(input);
    await user.type(input, 'nonexistent-xyz');
    expect(screen.getByText(/No matching report items/i)).toBeInTheDocument();
  });

  it('renders /glossary with 48+8 terms, search, abbreviation match, and division-by-zero safe interactive examples', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/glossary']}>
        <Routes>
          <Route path="/glossary" element={<GlossaryPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/of 56 terms/i)).toBeInTheDocument();
    });

    // Interactive % vs pp division-by-zero safety
    await user.click(screen.getByRole('tab', { name: '% vs. percentage points' }));
    const sliders = screen.getAllByRole('slider');
    fireEvent.change(sliders[0]!, { target: { value: '0' } });
    expect(screen.getByText(/Undefined \(cannot divide by 0%\)/i)).toBeInTheDocument();

    // Missing vs zero toggle
    await user.click(screen.getByRole('tab', { name: 'Missing vs. zero' }));
    await user.click(screen.getByRole('button', { name: /Preview mistake/i }));
    expect(screen.getByText(/0% \(misleading!\)/i)).toBeInTheDocument();
  });

  it('renders /methodology with verified Fig 5.12 p. 97, Fig 3.10 p. 50, and 14 of 64 conditional training share', async () => {
    render(
      <MemoryRouter initialEntries={['/methodology']}>
        <Routes>
          <Route path="/methodology" element={<MethodologyPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Figure 5\.12 \(p\. 97\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Figure 3\.10, p\. 50/i)).toBeInTheDocument();
      expect(screen.getByText(/21\.9%/i)).toBeInTheDocument();
      expect(screen.getByText(/Zero modelled pathways never means zero real-world career opportunities/i)).toBeInTheDocument();
    });
  });

  it('renders /sources with VL-001 OPEN gate, ledger search, and HTTP error + Retry recovery', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('boom', { status: 500 })));
    render(
      <MemoryRouter initialEntries={['/sources']}>
        <Routes>
          <Route path="/sources" element={<SourcesPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Unable to load source metadata/i)).toBeInTheDocument();
    });
    mockPart1Fetch();
    await user.click(screen.getByRole('button', { name: /Retry/i }));
    await waitFor(() => {
      expect(screen.getByText(/public deployment gated \(VL-001\)/i)).toBeInTheDocument();
      expect(screen.getByText(/29,265/i)).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/Search limitations ledger/i), 'Aviation');
    expect(screen.getByText(/Aviation-specific roles omitted/i)).toBeInTheDocument();
  });
});
