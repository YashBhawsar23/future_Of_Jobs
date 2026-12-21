import type { Part1DatasetMap } from '@/lib/data/client';

export type ReportCoverageStatus =
  | 'interactive'
  | 'summary'
  | 'related_profile'
  | 'partial'
  | 'reference_only'
  | 'unavailable';

export const COVERAGE_STATUS_META: Record<
  ReportCoverageStatus,
  { label: string; shortLabel: string; description: string; toneClass: string }
> = {
  interactive: {
    label: 'Available as an interactive feature',
    shortLabel: 'Interactive',
    description:
      'Data from this item powers live charts, filters, or interactive exploration on the site.',
    toneClass: 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]',
  },
  summary: {
    label: 'Available as an explanation or summary',
    shortLabel: 'Summary',
    description:
      'Key takeaways and context are explained in plain language, though not rebuilt as a standalone interactive chart.',
    toneClass: 'border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-primary)]',
  },
  related_profile: {
    label: 'Available through a related profile',
    shortLabel: 'Profile data',
    description:
      'Covered through individual Economy, Region, Industry, or Industry Cluster profile pages.',
    toneClass: 'border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-secondary)]',
  },
  partial: {
    label: 'Partially represented',
    shortLabel: 'Partial',
    description:
      'Published benchmarks or named points are included, while unlabelled dots or continuous curves remain omitted.',
    toneClass: 'border-[var(--data-warning-graphic)] bg-[var(--data-estimated-soft)] text-[var(--data-estimated)]',
  },
  reference_only: {
    label: 'Listed for reference only',
    shortLabel: 'Reference',
    description:
      'Indexed with title and page reference so readers can locate it in the original report.',
    toneClass: 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]',
  },
  unavailable: {
    label: 'Not available in the current platform',
    shortLabel: 'Unavailable',
    description:
      'Not included in this edition of FutureWork 2032 (for example, restricted full text or third-party graphics).',
    toneClass: 'border-[var(--border-subtle)] bg-[var(--data-missing-bg)] text-[var(--data-missing)]',
  },
};

export interface EnrichedReportArtifact {
  id: string;
  label: string;
  title: string;
  kind: 'figure' | 'table' | 'box';
  sectionId: string;
  pages: number[];
  extractionStatus: Part1DatasetMap['report-structure']['artifacts'][number]['extractionStatus'];
  coverageStatus: ReportCoverageStatus;
  interactiveRoute: string | null;
  interactiveLabel: string | null;
  storyRoute: string | null;
  summary: string;
  limitationNote: string | null;
  relatedGlossaryIds: string[];
  methodologyAnchor: string;
}

const ARTIFACT_ROUTE_MAP: Readonly<
  Record<
    string,
    { route: string; label: string; storyRoute?: string; coverage?: ReportCoverageStatus; note?: string; glossary?: string[]; method?: string }
  >
> = {
  'FIG-1.1': { route: '/overview', label: 'Global Overview', coverage: 'interactive', glossary: ['labour-market'], method: 'employment-projections' },
  'FIG-1.2': { route: '/trends', label: 'Forces of Change', coverage: 'interactive', storyRoute: '/stories/why-new-jobs-are-emerging', method: 'survey-coverage' },
  'FIG-1.3': { route: '/trends', label: 'Forces of Change', coverage: 'interactive', method: 'survey-coverage' },
  'FIG-1.4': { route: '/trends', label: 'Forces of Change', coverage: 'interactive', method: 'survey-coverage' },
  'BOX-1.1': { route: '/trends', label: 'Forces of Change (NVIDIA Box 1.1)', coverage: 'partial', note: 'Isolated external partner study (VL-009).', method: 'partner-research' },
  'FIG-2.1': { route: '/overview', label: 'Global Overview', coverage: 'interactive', glossary: ['job-churn', 'net-employment-change'], method: 'employment-projections' },
  'FIG-2.2': { route: '/jobs', label: 'Jobs Explorer (158 roles)', coverage: 'interactive', storyRoute: '/stories/fastest-percent-vs-most-jobs', note: '19 corroborated whole-integer labels + 139 geometry-estimated bars (pp. 22–24, VL-005).', method: 'employment-projections' },
  'FIG-2.3': { route: '/jobs?metric=millions', label: 'Jobs Explorer (Millions)', coverage: 'interactive', storyRoute: '/stories/fastest-percent-vs-most-jobs', note: 'Top-15 growing & declining only (30/158 roles, p. 26); others omitted rather than zero.', method: 'employment-projections' },
  'FIG-2.6': { route: '/ai', label: 'AI & Automation Explorer', coverage: 'interactive', storyRoute: '/stories/will-ai-take-everyones-job', note: 'Bar geometry recovery carries ±0.7M tolerance vs. rounded labels (VL-005).', method: 'ai-methodology' },
  'FIG-3.2': { route: '/workforce', label: 'Workforce Strategies', coverage: 'partial', note: 'Published benchmarks extracted; continuous OLS bands remain omitted (VL-014).', method: 'training-methodology' },
  'FIG-3.3': { route: '/skills', label: 'Skills Explorer (34 skills)', coverage: 'interactive', method: 'skills-methodology' },
  'FIG-3.4': { route: '/skills', label: 'Skills Explorer (Heatmap)', coverage: 'interactive', note: '952 colour-estimated cells (±1–2 pp calibrated RGB ramp, VL-003).', method: 'skills-methodology' },
  'FIG-3.6': { route: '/skills', label: 'Skills Explorer', coverage: 'interactive', method: 'skills-methodology' },
  'FIG-3.8': { route: '/skills', label: 'Skills Explorer (Heatmap)', coverage: 'interactive', note: '952 colour-estimated cells (±1–2 pp calibrated RGB ramp, VL-003).', method: 'skills-methodology' },
  'FIG-3.10': { route: '/skills', label: 'Skills Explorer (Hard-to-hire)', coverage: 'interactive', note: 'Source PDF text (p. 50) and skills.json agree Figure 3.10 is “Hard-to-hire skills in 2027” (34 skills). Canonical report-structure.json erroneously indexes FIG-3.10 at p. 49 with Figure 3.11’s regional title (canonical JSONs unchanged; correction proposed).', method: 'skills-methodology' },
  'FIG-3.12': { route: '/skills', label: 'Skills Explorer (Heatmap)', coverage: 'interactive', note: '952 colour-estimated cells (±1–2 pp calibrated RGB ramp, VL-003).', method: 'skills-methodology' },
  'FIG-3.15': { route: '/workforce#training-100', label: '100-Worker Training Grid', coverage: 'interactive', storyRoute: '/stories/workforce-of-100-people', note: '36 / 31 / 19 / 14 per 100 covered workers; 14/64 ≈ 21.9% conditional share.', method: 'training-methodology' },
  'FIG-3.16': { route: '/workforce', label: 'Workforce Strategies', coverage: 'interactive', note: 'Rounded industry totals span 99%–101% (VL-013).', method: 'training-methodology' },
  'BOX-3.3': { route: '/skills', label: 'Skills Explorer (Coursera)', coverage: 'partial', note: 'Isolated external learner sample (VL-009, VL-016).', method: 'partner-research' },
  'BOX-3.4': { route: '/workforce', label: 'Workforce Strategies (Workhuman)', coverage: 'partial', note: 'Isolated recognition-message sample (VL-009, VL-014).', method: 'partner-research' },
  'BOX-3.5': { route: '/workforce', label: 'Workforce Strategies (Indeed)', coverage: 'partial', note: 'US job postings sample only; monthly polyline omitted (VL-009, VL-014).', method: 'partner-research' },
  'FIG-4.2': { route: '/transitions', label: 'Career Transitions', coverage: 'partial', note: '14 labelled points extracted; 280 points remain anonymous (VL-004).', method: 'mobility-methodology' },
  'FIG-4.4': { route: '/transitions', label: 'Career Transitions', coverage: 'partial', note: '12 labelled points extracted; 22 remain anonymous (VL-004).', method: 'mobility-methodology' },
  'FIG-4.5': { route: '/transitions', label: 'Career Transitions', coverage: 'partial', note: '27 labelled points extracted; 125 remain anonymous (VL-004).', method: 'mobility-methodology' },
  'FIG-4.7': { route: '/transitions', label: 'Career Transitions (27 roles)', coverage: 'interactive', storyRoute: '/stories/moving-from-declining-to-growing-jobs', note: 'US O*NET overlap model (pp. 72, 77); 5 AI/green skills excluded (VL-008).', method: 'mobility-methodology' },
  'FIG-4.9': { route: '/transitions', label: 'Career Transitions', coverage: 'interactive', note: '24 of 27 roles reported; 3 omitted values preserved as null.', method: 'mobility-methodology' },
  'FIG-4.10': { route: '/transitions#gap-drivers', label: 'Career Transitions (Gap Drivers)', coverage: 'interactive', method: 'mobility-methodology' },
  'BOX-4.1': { route: '/transitions', label: 'Career Transitions (LinkedIn)', coverage: 'partial', note: '4-country reallocation sample isolated from WEF survey (VL-009).', method: 'partner-research' },
  'FIG-5.1': { route: '/workforce', label: 'Workforce Strategies', coverage: 'interactive', note: 'Rounded totals span 98%–101% (VL-013).', method: 'training-methodology' },
  'FIG-5.2': { route: '/workforce#barriers', label: 'Workforce Barriers', coverage: 'interactive', note: '23% + 49% rounded sum (72%) vs. Part II printed 71% global benchmark (VL-021).', method: 'training-methodology' },
  'FIG-5.3': { route: '/workforce', label: 'Workforce Strategies', coverage: 'interactive', method: 'training-methodology' },
  'FIG-5.5': { route: '/workforce', label: 'Workforce Strategies', coverage: 'interactive', note: '6 missing driver–factor pairs preserved as null (VL-015).', method: 'training-methodology' },
  'FIG-5.7': { route: '/workforce', label: 'Workforce Strategies', coverage: 'partial', note: 'Regional dot overlays omitted (VL-014).', method: 'training-methodology' },
  'FIG-5.8': { route: '/workforce', label: 'Workforce Strategies', coverage: 'interactive', note: 'Missing 2023/2025 certification points preserved as null.', method: 'training-methodology' },
  'FIG-5.10': { route: '/ai', label: 'AI & Automation Explorer', coverage: 'interactive', storyRoute: '/stories/will-ai-take-everyones-job', note: 'Compared separately against ADP Box 5.3 employees (VL-009).', method: 'ai-methodology' },
  'FIG-5.11': { route: '/ai', label: 'AI & Automation Explorer', coverage: 'interactive', note: 'Expected 2032 role allocations (99% rounded sum, VL-013).', method: 'ai-methodology' },
  'FIG-5.12': { route: '/ai', label: 'AI & Automation Explorer (Fig 5.12)', coverage: 'partial', note: '33 named roles extracted on p. 97; 45 plot points remain anonymous (VL-004).', method: 'ai-methodology' },
  'FIG-5.13': { route: '/ai', label: 'AI & Automation Explorer', coverage: 'interactive', method: 'ai-methodology' },
  'FIG-5.14': { route: '/ai', label: 'AI & Automation Explorer', coverage: 'interactive', method: 'ai-methodology' },
  'FIG-5.15': { route: '/ai', label: 'AI & Automation Explorer', coverage: 'partial', note: 'Sparse industry risk labels only (VL-014).', method: 'ai-methodology' },
  'TABLE-5.1': { route: '/ai', label: 'AI Task Pillars (Table 5.1)', coverage: 'interactive', note: '3-pass LLM clustering; 47% machine-translated text (VL-007).', method: 'ai-methodology' },
  'TABLE-5.2': { route: '/ai', label: 'AI Spectrum (Table 5.2)', coverage: 'interactive', method: 'ai-methodology' },
  'TBL-5.1': { route: '/ai', label: 'AI Task Pillars (Table 5.1)', coverage: 'interactive', note: '3-pass LLM clustering; 47% machine-translated text (VL-007).', method: 'ai-methodology' },
  'TBL-5.2': { route: '/ai', label: 'AI Spectrum (Table 5.2)', coverage: 'interactive', method: 'ai-methodology' },
  'BOX-5.1': { route: '/workforce', label: 'Workforce Strategies (Workhuman)', coverage: 'partial', note: 'Isolated external partner study (VL-009).', method: 'partner-research' },
  'BOX-5.2': { route: '/workforce', label: 'Workforce Strategies (ADP)', coverage: 'partial', note: '39,049 surveyed workers across 37 countries (VL-009).', method: 'partner-research' },
  'BOX-5.3': { route: '/ai', label: 'AI Explorer (ADP Box 5.3)', coverage: 'partial', note: 'Isolated employee survey vs. WEF employer expectations (VL-009).', method: 'partner-research' },
  'BOX-5.4': { route: '/ai', label: 'AI Explorer (Handshake)', coverage: 'partial', note: 'US graduating college senior résumé sample only (VL-009).', method: 'partner-research' },
};

export interface SectionMeta {
  id: string;
  title: string;
  pageRangeLabel: string;
  plainDescription: string;
  explorerHref: string | null;
  explorerLabel: string | null;
  storyHref?: string;
  storyLabel?: string;
  topics: string[];
  coverageNote: string;
}

const SECTION_META: Readonly<Record<string, Omit<SectionMeta, 'id' | 'title' | 'pageRangeLabel'>>> = {
  'SEC-FM': {
    plainDescription: 'Report cover, copyright notice (VL-001), table of contents, and introductory preface.',
    explorerHref: '/sources#permissions',
    explorerLabel: 'Permissions & attribution',
    topics: ['Report metadata', 'Copyright'],
    coverageNote: 'Metadata & copyright restrictions documented; full text not redistributed.',
  },
  'SEC-KF': {
    plainDescription: 'Executive summary highlighting headline 2027–2032 trends across jobs, skills, transitions, and AI.',
    explorerHref: '/overview',
    explorerLabel: 'Global Employment Overview',
    storyHref: '/stories',
    storyLabel: 'Interactive Stories',
    topics: ['Overview', 'Headlines'],
    coverageNote: 'Headline figures integrated into Homepage, Discover, and Global Overview.',
  },
  'SEC-CH1': {
    plainDescription: '25 macrotrends across technology, climate, demographics, economics, and geopolitics.',
    explorerHref: '/trends',
    explorerLabel: 'Forces of Change',
    storyHref: '/stories/why-new-jobs-are-emerging',
    storyLabel: 'Why New Jobs Are Emerging',
    topics: ['Macrotrends', 'Technology', 'Climate'],
    coverageNote: 'All 25 trends extracted; NVIDIA Box 1.1 isolated as partner research.',
  },
  'SEC-CH2': {
    plainDescription: 'Global employment projections (217M created, 128M displaced, +89M net) and 158 occupations.',
    explorerHref: '/jobs',
    explorerLabel: 'Jobs Explorer (158 roles)',
    storyHref: '/stories/fastest-percent-vs-most-jobs',
    storyLabel: '% Growth vs. Jobs Added',
    topics: ['Employment', 'Occupations'],
    coverageNote: 'All 158 canonical roles and 30 Top-15 million-job volumes extracted.',
  },
  'SEC-CH3': {
    plainDescription: '34 tracked skills, 3 skill-by-industry heatmaps (2,856 cells), hard-to-hire rates, and 100-worker training grid.',
    explorerHref: '/skills',
    explorerLabel: 'Skills Explorer (34 skills)',
    storyHref: '/stories/workforce-of-100-people',
    storyLabel: 'Workforce of 100 People',
    topics: ['Skills', 'Training', 'Heatmaps'],
    coverageNote: 'Core tables & heatmaps extracted (colour-estimated ±1–2 pp); partial partner series noted.',
  },
  'SEC-CH4': {
    plainDescription: 'US O*NET-based occupational mobility model for 27 declining origin occupations and transferable skills.',
    explorerHref: '/transitions',
    explorerLabel: 'Career Transitions Explorer',
    storyHref: '/stories/moving-from-declining-to-growing-jobs',
    storyLabel: 'Moving Between Jobs',
    topics: ['Transitions', 'Mobility'],
    coverageNote: '27 declining roles extracted; unlabeled scatter points remain anonymous.',
  },
  'SEC-CH5': {
    plainDescription: 'Employer workforce strategies, human-capital constraints, AI deployment depth, risks, and task pillars.',
    explorerHref: '/ai',
    explorerLabel: 'AI & Automation Explorer',
    storyHref: '/stories/will-ai-take-everyones-job',
    storyLabel: 'Will AI Take Every Job?',
    topics: ['AI', 'Strategies', 'Policy'],
    coverageNote: 'Core charts extracted; 45 anonymous Fig 5.12 points excluded from role naming.',
  },
  'SEC-CONC': {
    plainDescription: 'Conclusion, 100 endnotes, survey criteria, weighting, Annex equations, and Part II user guide.',
    explorerHref: '/methodology',
    explorerLabel: 'Methodology Explorer',
    topics: ['Methodology', 'Endnotes', 'Annex'],
    coverageNote: 'Key methodological rules, exclusions, and Annex derivations explained.',
  },
  'SEC-PART2': {
    plainDescription: '55 Economy, 9 Region (HQ-weighted), 28 Industry, and 17 Industry Cluster two-page profiles.',
    explorerHref: '/economies',
    explorerLabel: 'Economy, Region & Industry Profiles',
    topics: ['Economies', 'Regions', 'Industries', 'Clusters'],
    coverageNote: 'All 109 profiles structured and loaded lazily on demand (not preloaded here).',
  },
  'SEC-BM': {
    plainDescription: 'Contributors, New Metrics partner collaborations, and acknowledgments.',
    explorerHref: '/sources#supplementary',
    explorerLabel: 'Supplementary Sources',
    topics: ['Partners', 'Acknowledgments'],
    coverageNote: 'All 8 partner research organizations summarized and population-isolated.',
  },
};

export function formatPageSpan(pages: number[]): string {
  if (!pages || pages.length === 0) return '—';
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  if (sorted.length === 1) return `p. ${sorted[0]}`;
  const first = sorted[0]!;
  const last = sorted[sorted.length - 1]!;
  if (sorted.length === last - first + 1) return `pp. ${first}–${last}`;
  return `pp. ${sorted.join(', ')}`;
}

export function buildReportLibraryCatalog(structure: Part1DatasetMap['report-structure']) {
  const sections: SectionMeta[] = structure.sections.map((s) => {
    const meta = SECTION_META[s.id];
    return {
      id: s.id,
      title: s.title,
      pageRangeLabel: formatPageSpan(s.pages),
      plainDescription: meta?.plainDescription ?? 'Report section indexed for reference.',
      explorerHref: meta?.explorerHref ?? null,
      explorerLabel: meta?.explorerLabel ?? null,
      storyHref: meta?.storyHref,
      storyLabel: meta?.storyLabel,
      topics: meta?.topics ?? ['Report'],
      coverageNote: meta?.coverageNote ?? 'Indexed for reference.',
    };
  });

  const artifacts: EnrichedReportArtifact[] = structure.artifacts.map((a) => {
    const mapped = ARTIFACT_ROUTE_MAP[a.id];
    const coverageStatus: ReportCoverageStatus = mapped?.coverage
      ? mapped.coverage
      : a.extractionStatus === 'partially_extracted'
        ? 'partial'
        : a.sectionId === 'SEC-PART2'
          ? 'related_profile'
          : 'summary';

    return {
      id: a.id,
      label: a.label,
      title: a.title,
      kind: a.kind,
      sectionId: a.sectionId,
      pages: a.pages,
      extractionStatus: a.extractionStatus,
      coverageStatus,
      interactiveRoute: mapped?.route ?? SECTION_META[a.sectionId]?.explorerHref ?? null,
      interactiveLabel: mapped?.label ?? SECTION_META[a.sectionId]?.explorerLabel ?? null,
      storyRoute: mapped?.storyRoute ?? null,
      summary: mapped
        ? `${a.title}. Explored interactively via ${mapped.label}.`
        : `${a.title}. Indexed from ${formatPageSpan(a.pages)} in the original report.`,
      limitationNote: mapped?.note ?? null,
      relatedGlossaryIds: mapped?.glossary ?? [],
      methodologyAnchor: mapped?.method ?? 'how-it-works',
    };
  });

  const byKind = {
    figure: artifacts.filter((a) => a.kind === 'figure').length,
    table: artifacts.filter((a) => a.kind === 'table').length,
    box: artifacts.filter((a) => a.kind === 'box').length,
  };

  // Mutually exclusive coverage counts across the 71 Part I artifacts
  const byCoverage = artifacts.reduce<Record<ReportCoverageStatus, number>>(
    (acc, item) => {
      acc[item.coverageStatus] += 1;
      return acc;
    },
    {
      interactive: 0,
      summary: 0,
      related_profile: 0,
      partial: 0,
      reference_only: 0,
      unavailable: 0,
    },
  );

  // FC-003: Four Chapter 2 macrotrend charts present in the source PDF and live inside
  // DS-MACRO / Forces of Change, but omitted as standalone rows in report-structure.json.
  const additionalChapter2References: EnrichedReportArtifact[] = [
    {
      id: 'FIG-2.7',
      label: 'Figure 2.7',
      title: 'Expected impact of demographic change and labour-supply trends on jobs, 2027–2032',
      kind: 'figure',
      sectionId: 'SEC-CH2',
      pages: [31],
      extractionStatus: 'automatically_validated',
      coverageStatus: 'interactive',
      interactiveRoute: '/trends?family=demographics',
      interactiveLabel: 'Forces of Change (4 demographic trends)',
      storyRoute: '/stories/why-new-jobs-are-emerging',
      summary:
        'All 4 demographic trends (creation, displacement, and net millions) are extracted in DS-MACRO and shown interactively on /trends and individual trend pages.',
      limitationNote:
        'Editorial reference (omitted as a standalone row in canonical report-structure.json; data preserved in macrotrends.json).',
      relatedGlossaryIds: ['job-churn', 'net-employment-change'],
      methodologyAnchor: 'employment-projections',
    },
    {
      id: 'FIG-2.8',
      label: 'Figure 2.8',
      title: 'Expected impact of geopolitics and geoeconomics trends on jobs, 2027–2032',
      kind: 'figure',
      sectionId: 'SEC-CH2',
      pages: [32],
      extractionStatus: 'automatically_validated',
      coverageStatus: 'interactive',
      interactiveRoute: '/trends?family=geopolitics',
      interactiveLabel: 'Forces of Change (6 geopolitical trends)',
      storyRoute: '/stories/why-new-jobs-are-emerging',
      summary:
        'All 6 geopolitics and geoeconomics trends (creation, displacement, and net millions) are extracted in DS-MACRO and shown interactively on /trends and individual trend pages.',
      limitationNote:
        'Editorial reference (omitted as a standalone row in canonical report-structure.json; data preserved in macrotrends.json).',
      relatedGlossaryIds: ['job-churn', 'net-employment-change'],
      methodologyAnchor: 'employment-projections',
    },
    {
      id: 'FIG-2.9',
      label: 'Figure 2.9',
      title: 'Expected impact of climate and energy trends on jobs, 2027–2032',
      kind: 'figure',
      sectionId: 'SEC-CH2',
      pages: [33],
      extractionStatus: 'automatically_validated',
      coverageStatus: 'interactive',
      interactiveRoute: '/trends?family=climate',
      interactiveLabel: 'Forces of Change (3 climate & energy trends)',
      storyRoute: '/stories/why-new-jobs-are-emerging',
      summary:
        'All 3 climate and energy trends (creation, displacement, and net millions) are extracted in DS-MACRO and shown interactively on /trends and individual trend pages.',
      limitationNote:
        'Editorial reference (omitted as a standalone row in canonical report-structure.json; data preserved in macrotrends.json).',
      relatedGlossaryIds: ['job-churn', 'net-employment-change'],
      methodologyAnchor: 'employment-projections',
    },
    {
      id: 'FIG-2.10',
      label: 'Figure 2.10',
      title: 'Expected impact of macroeconomic and market context trends on jobs, 2027–2032',
      kind: 'figure',
      sectionId: 'SEC-CH2',
      pages: [33],
      extractionStatus: 'automatically_validated',
      coverageStatus: 'interactive',
      interactiveRoute: '/trends?family=macroeconomics',
      interactiveLabel: 'Forces of Change (3 macroeconomic trends)',
      storyRoute: '/stories/why-new-jobs-are-emerging',
      summary:
        'All 3 macroeconomic and market context trends (creation, displacement, and net millions) are extracted in DS-MACRO and shown interactively on /trends and individual trend pages.',
      limitationNote:
        'Editorial reference (omitted as a standalone row in canonical report-structure.json; data preserved in macrotrends.json).',
      relatedGlossaryIds: ['job-churn', 'net-employment-change'],
      methodologyAnchor: 'employment-projections',
    },
  ];

  const embeddedBoxFiguresCount = artifacts.filter(
    (a) => a.kind === 'box' && /Fig B\d+\.\d+/.test(a.label),
  ).length;

  return {
    sections,
    artifacts,
    additionalChapter2References,
    byKind,
    byCoverage,
    inventoryBreakdown: {
      originalReportFigures: byKind.figure + embeddedBoxFiguresCount + additionalChapter2References.length,
      standaloneIndexedFigures: byKind.figure,
      embeddedBoxFigures: embeddedBoxFiguresCount,
      additionalMacrotrendFigures: additionalChapter2References.length,
      researchBoxes: byKind.box,
      indexedTables: byKind.table,
      indexedCatalogItems: artifacts.length,
    },
    part2ProfilesSummary: {
      total: 109,
      economies: 55,
      regions: 9,
      industries: 28,
      clusters: 17,
    },
    stage1ReconciliationNote:
      'The original report inventory counts 68 figures: 53 standalone indexed figures, 11 figures nested inside the 12 research boxes, and 4 additional Chapter 2 macrotrend charts (Figures 2.7–2.10, pp. 31–33). Those 4 charts are listed separately below because their underlying data is live in Forces of Change even though canonical report-structure.json indexes 71 Part I items (53 figures, 12 boxes, 6 tables).',
  };
}
