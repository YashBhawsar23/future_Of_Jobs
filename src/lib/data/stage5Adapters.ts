import type { Part1DatasetMap } from '@/lib/data/client';
import type { ProvenanceRecord } from '@/types';

export interface DerivedEmploymentBreakdown {
  createdMillions: number;
  displacedMillions: number;
  netMillions: number;
  totalChurnMillions: number;
  formalBaseMillions: number;
  stableMillions: number;
  churnShareOfBasePct: number;
  netShareOfBasePct: number;
}

/**
 * Computes transparent derived arithmetic from baseline employment values.
 * Marks all calculated outputs explicitly as derived rather than direct survey figures.
 */
export function computeEmploymentScenario(params: {
  createdMillions: number;
  displacedMillions: number;
  formalBaseMillions?: number;
}): DerivedEmploymentBreakdown {
  const formalBase = params.formalBaseMillions ?? 1480;
  const netMillions = Number((params.createdMillions - params.displacedMillions).toFixed(1));
  const totalChurnMillions = Number((params.createdMillions + params.displacedMillions).toFixed(1));
  const stableMillions = Number(Math.max(0, formalBase - params.displacedMillions).toFixed(1));
  const churnShareOfBasePct = Number(((totalChurnMillions / formalBase) * 100).toFixed(1));
  const netShareOfBasePct = Number(((netMillions / formalBase) * 100).toFixed(1));

  return {
    createdMillions: params.createdMillions,
    displacedMillions: params.displacedMillions,
    netMillions,
    totalChurnMillions,
    formalBaseMillions: formalBase,
    stableMillions,
    churnShareOfBasePct,
    netShareOfBasePct,
  };
}

export interface OccupationComparisonRow {
  id: string;
  name: string;
  createdPct: number;
  displacedPct: number;
  netPct: number;
  absCreationMillions: number | null;
  absDisplacementMillions: number | null;
  absNetMillions: number | null;
  provenance: ProvenanceRecord;
  absProvenance?: ProvenanceRecord;
}

export function selectOccupationHighlights(jobs: Part1DatasetMap['occupations']) {
  const toRow = (o: Part1DatasetMap['occupations']['occupations'][number]): OccupationComparisonRow => ({
    id: o.id,
    name: o.name,
    createdPct: Number(o.jobCreationPct.value ?? 0),
    displacedPct: Number(o.jobDisplacementPct.value ?? 0),
    netPct: Number(o.netGrowthPct.value ?? 0),
    absCreationMillions:
      typeof o.absCreationMillions?.value === 'number' ? o.absCreationMillions.value : null,
    absDisplacementMillions:
      typeof o.absDisplacementMillions?.value === 'number' ? o.absDisplacementMillions.value : null,
    absNetMillions: typeof o.absNetMillions?.value === 'number' ? o.absNetMillions.value : null,
    provenance: o.netGrowthPct,
    absProvenance: o.absNetMillions ?? o.netGrowthPct,
  });

  const all = jobs.occupations;
  const fastestGrowingPct = [...all]
    .filter((o) => o.outlookGroup === 'growing')
    .sort((a, b) => Number(b.netGrowthPct.value ?? 0) - Number(a.netGrowthPct.value ?? 0))
    .slice(0, 5)
    .map(toRow);

  const fastestDecliningPct = [...all]
    .filter((o) => o.outlookGroup === 'declining')
    .sort((a, b) => Number(a.netGrowthPct.value ?? 0) - Number(b.netGrowthPct.value ?? 0))
    .slice(0, 5)
    .map(toRow);

  const largestCreatedMillions = [...all]
    .filter((o) => typeof o.absCreationMillions?.value === 'number' && Number(o.absNetMillions?.value ?? 0) > 0)
    .sort((a, b) => Number(b.absNetMillions?.value ?? 0) - Number(a.absNetMillions?.value ?? 0))
    .slice(0, 5)
    .map(toRow);

  const largestDisplacedMillions = [...all]
    .filter((o) => typeof o.absDisplacementMillions?.value === 'number' && Number(o.absNetMillions?.value ?? 0) < 0)
    .sort((a, b) => Number(a.absNetMillions?.value ?? 0) - Number(b.absNetMillions?.value ?? 0))
    .slice(0, 5)
    .map(toRow);

  return {
    fastestGrowingPct,
    fastestDecliningPct,
    largestCreatedMillions,
    largestDisplacedMillions,
  };
}

export interface DiscoverCategoryItem {
  id: string;
  title: string;
  question: string;
  summary: string;
  whyItMatters: string;
  route: string;
  status: 'available' | 'upcoming';
  plannedStage: string;
  tags: string[];
}

export const DISCOVER_CATEGORIES: DiscoverCategoryItem[] = [
  {
    id: 'cat-overview',
    title: 'Global Employment Outlook',
    question: 'Are total jobs growing or shrinking through 2032?',
    summary:
      'Examine 217M expected creations, 128M displacements, +89M net expansion, and macro ILO context.',
    whyItMatters:
      'Helps separate headline layoff fears from simultaneous job creation and workforce churn.',
    route: '/overview',
    status: 'available',
    plannedStage: 'Stage 5',
    tags: ['jobs', 'churn', 'global', '217m', 'economy', 'future'],
  },
  {
    id: 'cat-trends',
    title: 'Forces of Change (25 Macrotrends)',
    question: 'Why is work changing across technology, climate, and demographics?',
    summary:
      'Explore 5 macrotrend families and how converging forces create or displace millions of roles.',
    whyItMatters:
      'AI is only one driver—cost pressures, aging populations, and green energy shift hiring too.',
    route: '/trends',
    status: 'available',
    plannedStage: 'Stage 6',
    tags: ['macrotrends', 'ai', 'climate', 'demographics', 'geopolitics'],
  },
  {
    id: 'cat-jobs',
    title: 'Jobs Explorer (158 Occupations)',
    question: 'Which jobs are growing or declining—and by how many people?',
    summary:
      'Compare fast percentage growth rates against large frontline absolute job openings and contractions.',
    whyItMatters:
      'Prevents mistaking niche fast percentages for massive total hiring volume.',
    route: '/jobs',
    status: 'available',
    plannedStage: 'Stage 6',
    tags: ['jobs', 'careers', 'occupations', 'growing', 'declining'],
  },
  {
    id: 'cat-skills',
    title: 'Skills Explorer (34 Skills & Heatmaps)',
    question: 'What technical and human skills matter most by 2032?',
    summary:
      'Discover 40% core skill disruption, rising AI literacy, resilient human strengths, and industry gaps.',
    whyItMatters:
      'Most workers adapt by updating skills inside their career rather than starting over.',
    route: '/skills',
    status: 'available',
    plannedStage: 'Stage 6',
    tags: ['skills', 'reskilling', 'upskilling', 'human', 'ai literacy'],
  },
  {
    id: 'cat-economies',
    title: 'Countries & Regions (55 Economies, 9 Regions)',
    question: 'How does my country compare with global expectations?',
    summary:
      'Inspect covered formal employer surveys per country and world map while keeping uncovered nations clearly separate.',
    whyItMatters:
      'National labour trends diverge sharply by technology readiness, demographics, and sector mix.',
    route: '/economies',
    status: 'available',
    plannedStage: 'Stage 7A',
    tags: ['countries', 'economies', 'regions', 'geography', 'map', 'africa', 'latam', 'asia', 'europe'],
  },
  {
    id: 'cat-industries',
    title: 'Industries & Clusters (28 Sectors, 17 Clusters)',
    question: 'Which industries are transforming fastest?',
    summary:
      'Compare all 28 WEF industries and 17 Table A1 industry clusters across job turnover, skill shifts, and AI strategies.',
    whyItMatters:
      'Skill demand, AI adoption, and training commitments vary widely by industry sector.',
    route: '/industries',
    status: 'available',
    plannedStage: 'Stage 7B',
    tags: ['industries', 'sectors', 'clusters', 'it', 'finance', 'healthcare'],
  },
  {
    id: 'cat-ai',
    title: 'AI & Automation Explorer',
    question: 'Will artificial intelligence replace jobs or reshape daily tasks?',
    summary:
      'Explore human-in-the-loop augmentation vs autonomy models, emerging AI tasks, and governance risks.',
    whyItMatters:
      'Shows how task restructuring across 79% of roles differs from total job elimination.',
    route: '/ai',
    status: 'available',
    plannedStage: 'Stage 8A',
    tags: ['ai', 'automation', 'augmentation', 'generative ai', 'agents'],
  },
  {
    id: 'cat-transitions',
    title: 'Career Transitions Explorer',
    question: 'How can workers move between changing jobs?',
    summary:
      'Explore 27 declining-role pathway maps, transferable skills, 2027→2032 shifts, and 4-country industry hiring.',
    whyItMatters:
      'Shows realistic skill overlap and plain-language walkthroughs without invented career promises.',
    route: '/transitions',
    status: 'available',
    plannedStage: 'Stage 8B',
    tags: ['career change', 'transitions', 'reskilling', 'transferable skills', 'pathways'],
  },
  {
    id: 'cat-workforce',
    title: 'Workforce Training & Strategies',
    question: 'How are employers adapting hiring, training, and policy?',
    summary:
      'Interactive 100-worker training grid, 9 employer strategies, barriers, ADP worker-vs-employer priorities, policies, and 10 everyday scenarios.',
    whyItMatters:
      'Connects company-level investments, public policy preferences, and real training access gaps across 28 sectors.',
    route: '/workforce',
    status: 'available',
    plannedStage: 'Stage 8C',
    tags: ['workforce', 'strategies', 'training', 'reskilling', 'upskilling', 'policy', 'employers', 'hiring'],
  },
  {
    id: 'cat-stories',
    title: 'Interactive Stories (14 Visual Essays)',
    question: 'Can I learn the report through plain-language visual stories?',
    summary:
      'Interactive guides unpacking the 100-worker grid, AI myths, farming/trades/care hiring, global contrasts, and human skills.',
    whyItMatters:
      'Built specifically for newcomers, learners, and educators without statistics jargon.',
    route: '/stories',
    status: 'available',
    plannedStage: 'Stage 9',
    tags: ['stories', 'easy', 'plain language', 'visual', 'work'],
  },
  {
    id: 'cat-navigator',
    title: 'Career Navigator & Comparison Centre',
    question: 'How can I explore an occupation or compare research side by side?',
    summary:
      'Evidence-based exploration across 158 occupations, 34 skills, and 109 profiles—plus strict compatible comparisons up to 4 items.',
    whyItMatters:
      'Connects report findings directly without fake suitability scores or mismatched axes.',
    route: '/career-navigator',
    status: 'available',
    plannedStage: 'Stage 10',
    tags: ['career', 'compare', 'navigator', 'occupations', 'skills'],
  },
  {
    id: 'cat-sources',
    title: 'Methodology, Sources & Verification Ledger',
    question: 'Where do these numbers come from and what are their limits?',
    summary:
      'Inspect employer survey criteria (>=100 or >=500 staff thresholds), data scaling, extraction methods, and documented limits.',
    whyItMatters:
      'Transparency ensures readers distinguish employer expectations from guaranteed outcomes.',
    route: '/sources',
    status: 'available',
    plannedStage: 'Stage 11',
    tags: ['methodology', 'sources', 'provenance', 'limitations', 'research'],
  },
];

export interface GuidedTrack {
  id: string;
  personaPrompt: string;
  explanation: string;
  recommendedRoutes: { label: string; to: string; available: boolean }[];
}

export const GUIDED_TRACKS: GuidedTrack[] = [
  {
    id: 'track-overview',
    personaPrompt: 'I just want to understand the big picture first',
    explanation:
      'See how 217M new jobs and 128M declining roles happen side by side across farms, factories, hospitals, offices, and shops by 2032.',
    recommendedRoutes: [
      { label: 'Explore Global Overview', to: '/overview', available: true },
      { label: 'Explore Jobs Explorer (158 Roles)', to: '/jobs', available: true },
    ],
  },
  {
    id: 'track-student',
    personaPrompt: 'I am a student or early-career learner',
    explanation:
      'Start by seeing how fast percentage growth differs from total job openings, plus why employers pair AI literacy with human resilience.',
    recommendedRoutes: [
      { label: 'Explore Global Overview', to: '/overview', available: true },
      { label: 'Explore Jobs Explorer (158 Roles)', to: '/jobs', available: true },
    ],
  },
  {
    id: 'track-switcher',
    personaPrompt: 'I am exploring a career transition',
    explanation:
      'Understand why 19 in 100 workers may reskill into new roles—and how bridging skills connect declining roles to growing paths.',
    recommendedRoutes: [
      { label: 'See Churn & Training Reality', to: '/overview#churn', available: true },
      { label: 'Explore Career Transitions', to: '/transitions', available: true },
      { label: 'Workforce Training & Strategies', to: '/workforce', available: true },
    ],
  },
  {
    id: 'track-ai',
    personaPrompt: 'I want to understand AI without hype',
    explanation:
      'See why Generative AI creates almost as many roles as it displaces (18.65M vs 18.27M) and how augmentation dominates full autonomy.',
    recommendedRoutes: [
      { label: 'Explore AI & Automation Explorer', to: '/ai', available: true },
      { label: 'Homepage AI Preview', to: '/#ai-preview', available: true },
    ],
  },
  {
    id: 'track-country',
    personaPrompt: 'I want to inspect my country or sector',
    explanation:
      'Learn how 55 economies and 9 regions fit into the global picture—and why uncovered jurisdictions never equal zero growth.',
    recommendedRoutes: [
      { label: 'Explore 55 Economies & Map', to: '/economies', available: true },
      { label: 'Explore 9 Global Regions', to: '/regions', available: true },
    ],
  },
];

export function filterDiscoverCategories(
  items: DiscoverCategoryItem[],
  query: string,
  filterStatus: 'all' | 'available' | 'upcoming',
): DiscoverCategoryItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (filterStatus !== 'all' && item.status !== filterStatus) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.question.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.tags.some((t) => t.toLowerCase().includes(q))
    );
  });
}
