import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearDatasetCacheForTests } from '@/lib/data/client';
import GlossaryPage from '@/routes/GlossaryPage';
import { SiteHeader } from '@/components/navigation/SiteHeader';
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
      expect(screen.getByText(/Exact report reference/i)).toBeInTheDocument();
      expect(screen.queryByText(/Hard-to-hire skills by industry/i)).not.toBeInTheDocument();
    });

    await user.clear(input);
    await user.type(input, 'Figure 99.99');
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
      expect(screen.getByRole('link', { name: /Learn how to read statistics/i })).toHaveAttribute(
        'href',
        '#stat-examples',
      );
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

  it('Stage 11-FC: verifies statistical calculator edge cases (FC-005), Easy provenance copy (FC-006), and short glossary placeholder (FC-007)', async () => {
    const user = userEvent.setup();
    usePreferencesStore.getState().setExplanationLevel('eli5');
    const g = render(
      <MemoryRouter initialEntries={['/glossary']}>
        <Routes>
          <Route path="/glossary" element={<GlossaryPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      const searchBox = screen.getByLabelText(/Search glossary terms/i);
      expect(searchBox).toHaveAttribute('placeholder', 'Search report terms...');
    });

    // FC-005: % vs pp edge cases
    await user.click(screen.getByRole('tab', { name: '% vs. percentage points' }));
    let sliders = screen.getAllByRole('slider');
    // Default 20% -> 30%
    expect(screen.getByText('+10 pp')).toBeInTheDocument();
    expect(screen.getByText('+50%')).toBeInTheDocument();
    // 30% -> 20% (typographic minus)
    fireEvent.change(sliders[0]!, { target: { value: '30' } });
    fireEvent.change(sliders[1]!, { target: { value: '20' } });
    expect(screen.getByText('−10 pp')).toBeInTheDocument();
    expect(screen.getByText('−33.3%')).toBeInTheDocument();
    // 20% -> 20% (zero change)
    fireEvent.change(sliders[0]!, { target: { value: '20' } });
    expect(screen.getByText('0 pp')).toBeInTheDocument();
    expect(screen.getByText('0%')).toBeInTheDocument();
    // 0% -> 20% (division by zero)
    fireEvent.change(sliders[0]!, { target: { value: '0' } });
    expect(screen.getByText('+20 pp')).toBeInTheDocument();
    expect(screen.getByText(/Undefined \(cannot divide by 0%\)/i)).toBeInTheDocument();
    // 0% -> 0%
    fireEvent.change(sliders[1]!, { target: { value: '0' } });
    expect(screen.getByText('0 pp')).toBeInTheDocument();
    expect(screen.getByText(/Undefined \(cannot divide by 0%\)/i)).toBeInTheDocument();

    // Gross vs net negative & zero
    await user.click(screen.getByRole('tab', { name: 'Gross vs. net' }));
    sliders = screen.getAllByRole('slider');
    fireEvent.change(sliders[0]!, { target: { value: '10' } });
    fireEvent.change(sliders[1]!, { target: { value: '25' } });
    expect(screen.getByText('−15')).toBeInTheDocument();
    fireEvent.change(sliders[0]!, { target: { value: '25' } });
    expect(screen.getByText('0')).toBeInTheDocument();

    // Over 100% multi-response max 300%
    await user.click(screen.getByRole('tab', { name: 'Over 100% totals' }));
    sliders = screen.getAllByRole('slider');
    fireEvent.change(sliders[0]!, { target: { value: '100' } });
    fireEvent.change(sliders[1]!, { target: { value: '100' } });
    fireEvent.change(sliders[2]!, { target: { value: '100' } });
    expect(screen.getByText(/Sum of shares: 300%/i)).toBeInTheDocument();
    g.unmount();

    // FC-006: Easy-mode provenance summary wording on /sources
    render(
      <MemoryRouter initialEntries={['/sources']}>
        <Routes>
          <Route path="/sources" element={<SourcesPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(
        screen.getByText(/Records showing where information came from and how it was checked/i),
      ).toBeInTheDocument();
      expect(screen.getByText(/individual values/i)).toBeInTheDocument();
      expect(screen.getByText(/checked against another source or chart/i)).toBeInTheDocument();
      expect(screen.queryByText(/Heatmaps:/i)).not.toBeInTheDocument();
    });
  });

  it('Stage 11-R: renders Easy-mode glossary & sources wording and accessible mobile header labels', async () => {
    usePreferencesStore.getState().setExplanationLevel('eli5');
    const { unmount } = render(
      <MemoryRouter initialEntries={['/glossary']}>
        <Routes>
          <Route path="/glossary" element={<GlossaryPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getAllByText(/48 terms from the original report/i).length).toBeGreaterThanOrEqual(2);
      expect(screen.getByText(/Number of jobs vs\. percentage growth/i)).toBeInTheDocument();
      expect(screen.getByText(/Value estimated from a chart/i)).toBeInTheDocument();
    });
    unmount();

    const sources = render(
      <MemoryRouter initialEntries={['/sources']}>
        <Routes>
          <Route path="/sources" element={<SourcesPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText(/Data checks & known limits/i)).toBeInTheDocument();
      expect(screen.getAllByText(/Permission still required/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText(/Limitation explained on the website/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText(/Checked and corrected/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.queryByText('VL-001')).not.toBeInTheDocument();
    });
    sources.unmount();

    render(
      <MemoryRouter initialEntries={['/']}>
        <SiteHeader />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole('radio', { name: 'Easy — Explain simply' }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('radio', { name: 'Standard — Everyday explanation' }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('radio', { name: 'Detailed — Research and methodology' }).length).toBeGreaterThanOrEqual(1);
  });
});
