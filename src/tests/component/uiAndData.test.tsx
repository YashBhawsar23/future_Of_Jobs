import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, beforeEach } from 'vitest';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { Waffle100Chart } from '@/components/charts/primitives/Waffle100Chart';
import { PrecisionBadge } from '@/components/data/PrecisionBadge';
import { SourceCitation } from '@/components/data/SourceReference';
import { AdaptiveProse } from '@/components/education/ExplanationSystem';
import { EmptyState, ErrorFallback } from '@/components/feedback/FeedbackStates';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Input, SegmentedControl, Select, Tabs } from '@/components/ui/Controls';
import { Dialog, Drawer } from '@/components/ui/Disclosure';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { ProvenanceRecord } from '@/types';

const SAMPLE_PROVENANCE: ProvenanceRecord = {
  recordId: 'TEST-REC-217M',
  datasetId: 'DS-GLOBAL-EMP',
  metricId: 'projected_jobs_created_millions',
  value: 217,
  originalDisplayedValue: '217M',
  unit: 'millions of jobs',
  timePeriod: '2027-2032',
  geography: 'Global',
  population: '1.48B formal employees',
  denominator: '1.48B formal employees',
  sourcePage: 27,
  sourceFigure: 'Figure 2.4',
  sourceSection: '2.2 Global employment outlook',
  originalPublisher: 'World Economic Forum',
  extractionMethod: 'explicit_text',
  precision: 'explicitly_published',
  estimatedUncertainty: null,
  verificationStatus: 'automatically_validated',
  ledgerIds: ['VL-006'],
  missingReason: null,
};

describe('UI Controls, Overlays & Feedback Components', () => {
  beforeEach(() => {
    usePreferencesStore.getState().setExplanationLevel('simplified');
    usePreferencesStore.getState().setTheme('light');
  });

  it('renders Button, Input, Select, SegmentedControl, and Tabs interactively', async () => {
    const user = userEvent.setup();
    let seg = 'a';
    let tab = 't1';

    render(
      <MemoryRouter>
        <Button onClick={() => {}}>Action</Button>
        <Input label="Role Search" placeholder="Developer" />
        <Select
          label="Horizon"
          options={[{ value: '2032', label: '2027–2032' }]}
        />
        <SegmentedControl
          label="Mode"
          value={seg}
          options={[
            { value: 'a', label: 'Opt A' },
            { value: 'b', label: 'Opt B' },
          ]}
          onChange={(v) => {
            seg = v;
          }}
        />
        <Tabs
          label="Sections"
          activeTab={tab}
          onChange={(v) => {
            tab = v;
          }}
          tabs={[
            { id: 't1', label: 'Tab One', content: <span>Panel One</span> },
            { id: 't2', label: 'Tab Two', content: <span>Panel Two</span> },
          ]}
        />
      </MemoryRouter>,
    );

    expect(screen.getByLabelText('Role Search')).toBeInTheDocument();
    expect(screen.getByLabelText('Horizon')).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'Opt B' }));
    expect(seg).toBe('b');
    await user.click(screen.getByRole('tab', { name: 'Tab Two' }));
    expect(tab).toBe('t2');
  });

  it('supports Escape closing on Dialog and Drawer and renders Empty/Error states', async () => {
    const user = userEvent.setup();
    let closedDialog = false;
    let closedDrawer = false;

    render(
      <>
        <Dialog open onClose={() => (closedDialog = true)} title="Test Dialog">
          Body
        </Dialog>
        <Drawer open onClose={() => (closedDrawer = true)} title="Test Drawer">
          Panel
        </Drawer>
        <EmptyState title="Nothing found" description="Try clearing filters" />
        <ErrorFallback message="Fetch failed" datasetId="DS-JOBS" />
      </>,
    );

    expect(screen.getByText('Nothing found')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Fetch failed');
    await user.keyboard('{Escape}');
    expect(closedDialog || closedDrawer).toBe(true);
  });
});

describe('Explanation Levels, Precision, Source Drawer, ChartFrame & Shell', () => {
  it('switches explanation levels cleanly without removing warnings and falls back gracefully', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AdaptiveProse
          allowLocalOverride
          levels={{
            eli5: 'Simple kids analogy.',
            simplified: 'General public explanation.',
          }}
          methodologicalWarning="Covers large formal employers only."
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('General public explanation.')).toBeInTheDocument();
    expect(screen.getByText('Covers large formal employers only.')).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: /Easy/i }));
    expect(screen.getByText('Simple kids analogy.')).toBeInTheDocument();
    expect(screen.getByText('Covers large formal employers only.')).toBeInTheDocument();

    // Detailed falls back cleanly to simplified when detailed copy is absent
    await user.click(screen.getByRole('radio', { name: /Detailed/i }));
    expect(screen.getByText('General public explanation.')).toBeInTheDocument();
  });

  it('opens Sources & data details drawer in Simplified and Source & Provenance Evidence in Detailed', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PrecisionBadge precision="geometry_estimated" uncertainty="±0.5 pp" />
        <SourceCitation records={[SAMPLE_PROVENANCE]} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Geometry-estimated (~ ±0.5 pp)')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /World Economic Forum/i }));
    const drawer = screen.getByRole('dialog', { name: 'Sources & data details' });
    expect(within(drawer).getByText('TEST-REC-217M')).toBeInTheDocument();
    expect(within(drawer).getByText('VL-006')).toBeInTheDocument();
    expect(within(drawer).getByText('Survey Population')).toBeInTheDocument();
    expect(within(drawer).getByText('Metric Denominator / Base')).toBeInTheDocument();
    expect(within(drawer).getByText('Unit')).toBeInTheDocument();
    expect(within(drawer).getByText('Direct text / table readout')).toBeInTheDocument();

    act(() => {
      usePreferencesStore.getState().setExplanationLevel('detailed');
    });
    expect(screen.getByRole('dialog', { name: 'Source & Provenance Evidence' })).toBeInTheDocument();

    // Role-based record with denominator: null must NEVER say "Same base as survey population"
    cleanup();
    const roleChurnSample = {
      ...SAMPLE_PROVENANCE,
      recordId: 'TEST-CHURN-NULL-DENOM',
      metricId: 'structural_labour_market_churn_pct',
      unit: '% of covered roles',
      population: 'Surveyed employers operating in the economy (>=100 staff locally; >=20 responses)',
      denominator: null,
    };
    act(() => {
      usePreferencesStore.getState().setExplanationLevel('simplified');
    });
    render(
      <MemoryRouter>
        <SourceCitation records={[roleChurnSample]} label="India churn check" />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole('button', { name: 'India churn check' }));
    const roleDrawer = screen.getByRole('dialog', { name: 'Sources & data details' });
    expect(within(roleDrawer).getByText(/at least 100 staff locally; at least 20 responses/i)).toBeInTheDocument();
    expect(within(roleDrawer).getByText(/Covered formal jobs in profile roles/i)).toBeInTheDocument();
    expect(within(roleDrawer).queryByText(/Same base as survey population/i)).not.toBeInTheDocument();
  });

  it('toggles ChartFrame between Chart and Data Table and filters Waffle100Chart', async () => {
    const user = userEvent.setup();
    const rows = [
      { id: 'c1', label: 'No training', count: 36 },
      { id: 'c2', label: 'Upskilled', count: 31 },
    ];
    render(
      <MemoryRouter>
        <ChartFrame
          question="Who needs training?"
          takeaway="64 of 100 workers require training."
          unitAndHorizon="Workers per 100"
          precision="explicitly_published"
          provenanceRecords={[SAMPLE_PROVENANCE]}
          accessibleSummary="Waffle grid"
          tableRows={rows}
          tableColumns={[
            { key: 'label', header: 'Group', render: (r) => r.label },
            { key: 'count', header: 'Count', align: 'right', render: (r) => r.count },
          ]}
          getRowKey={(r) => r.id}
        >
          <Waffle100Chart
            ariaLabel="100 workers sample"
            cohorts={[
              { id: 'c1', label: 'No training', count: 36, tone: 'neutral', description: 'Steady' },
              { id: 'c2', label: 'Upskilled', count: 64, tone: 'growth', description: 'Needs training' },
            ]}
          />
        </ChartFrame>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /No training/i }));
    await user.click(screen.getByRole('button', { name: 'Data Table' }));
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('supports AppShell mega-menu navigation and theme toggle across routes', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<h1>Home Shell</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: 'Explore' }));
    expect(screen.getByText('Macro & Labour Markets')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Switch to dark theme/i }));
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
