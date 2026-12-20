import type { StoryCatalogEntry, StoryCategory } from '@/lib/stories/storyTypes';

export const STORY_CATEGORIES: StoryCategory[] = [
  'The changing world of work',
  'Jobs and occupations',
  'Skills and learning',
  'Technology and AI',
  'Industries and economies',
  'Workers and employers',
  'Preparing for change',
];

/**
 * Lightweight metadata-only catalog preserving all 14 approved story IDs (ST-01–ST-14).
 * Imported safely by SearchModal and navigation without pulling full narrative prose.
 */
export const STORY_CATALOG: StoryCatalogEntry[] = [
  {
    storyId: 'ST-01',
    slug: 'what-will-happen-to-jobs-2032',
    title: 'What Will Happen to Jobs by 2032?',
    question: 'How much could global employment actually change by 2032?',
    shortDescription:
      'Step through 217M expected creations, 128M displacements, +89M net growth, and why gross job churn feels much bigger than the headline total.',
    categories: ['The changing world of work', 'Jobs and occupations'],
    order: 1,
    estimatedMinutes: 4,
    featured: true,
    previewMotif: 'horizon',
    visualKind: 'employment_waterfall',
    requiredDatasets: ['global-employment'],
    targetCta: '/overview',
    targetCtaLabel: 'Open Global Employment Overview',
    caveats: ['VL-006'],
    relatedStoryIds: ['ST-04', 'ST-05', 'ST-11'],
    keywords: ['jobs 2032', '217m', '128m', '89m', 'churn', 'global employment', 'world of work changing'],
  },
  {
    storyId: 'ST-02',
    slug: 'will-ai-take-everyones-job',
    title: "Will AI Take Everyone's Job?",
    question: 'How might AI change the tasks people do—rather than erase whole jobs?',
    shortDescription:
      'Compare near-balanced Generative AI job expectations, augmentation vs autonomy models, and separate employee vs employer views.',
    categories: ['Technology and AI', 'The changing world of work'],
    order: 2,
    estimatedMinutes: 5,
    previewMotif: 'network',
    visualKind: 'ai_task_balance',
    requiredDatasets: ['ai-transformation', 'macrotrends', 'external-research'],
    targetCta: '/ai',
    targetCtaLabel: 'Open AI & Automation Explorer',
    caveats: ['VL-004', 'VL-007', 'VL-009', 'VL-013'],
    relatedStoryIds: ['ST-07', 'ST-08', 'ST-01'],
    keywords: ['ai take my job', 'artificial intelligence', 'automation', 'augmentation', 'genai'],
  },
  {
    storyId: 'ST-03',
    slug: 'why-some-jobs-are-disappearing',
    title: 'Why Are Some Jobs Under Pressure?',
    question: 'Why are certain clerical, retail, and routine roles projected to shrink?',
    shortDescription:
      'See where declines cluster by volume and percentage—and why a shrinking occupation does not mean every worker loses their job.',
    categories: ['Jobs and occupations', 'The changing world of work'],
    order: 3,
    estimatedMinutes: 4,
    previewMotif: 'decline',
    visualKind: 'declining_jobs_dual',
    requiredDatasets: ['occupations'],
    targetCta: '/jobs?outlook=declining',
    targetCtaLabel: 'Explore Declining Occupations',
    caveats: ['VL-005', 'VL-006'],
    relatedStoryIds: ['ST-09', 'ST-12', 'ST-14'],
    keywords: ['declining jobs', 'disappearing jobs', 'cashiers', 'clerks', 'under pressure'],
  },
  {
    storyId: 'ST-04',
    slug: 'why-new-jobs-are-emerging',
    title: 'What Is Driving New Jobs?',
    question: 'Why are jobs changing—beyond artificial intelligence alone?',
    shortDescription:
      'Explore all 5 macrotrend families: technology, demographics, climate and energy, economic shifts, and geopolitics.',
    categories: ['The changing world of work', 'Jobs and occupations'],
    order: 4,
    estimatedMinutes: 4,
    previewMotif: 'growth',
    visualKind: 'macro_families_bars',
    requiredDatasets: ['macrotrends'],
    targetCta: '/trends',
    targetCtaLabel: 'Explore 25 Macrotrends',
    caveats: ['VL-006', 'VL-007'],
    relatedStoryIds: ['ST-01', 'ST-13', 'ST-14'],
    keywords: ['why are jobs changing', 'macrotrends', 'climate', 'demographics', 'new jobs'],
  },
  {
    storyId: 'ST-05',
    slug: 'workforce-of-100-people',
    title: 'What Happens to a Workforce of 100 People?',
    question: 'Out of 100 covered workers, how many are expected to need training?',
    shortDescription:
      'Reveal 36 unchanged, 31 upskilled, 19 reskilled & redeployed, and 14 unlikely to receive required training—without mixing denominators.',
    categories: ['Skills and learning', 'Preparing for change'],
    order: 5,
    estimatedMinutes: 4,
    previewMotif: 'grid100',
    visualKind: 'training_100_step',
    requiredDatasets: ['training-and-roi'],
    targetCta: '/workforce#training-100',
    targetCtaLabel: 'Open 100-Worker Training Explorer',
    caveats: ['VL-006'],
    relatedStoryIds: ['ST-06', 'ST-11', 'ST-09'],
    keywords: ['100 workers', 'training', 'upskilling', 'reskilling', 'access gap', 'why do workers need training'],
  },
  {
    storyId: 'ST-06',
    slug: 'why-employers-struggle-to-find-skills',
    title: 'Why Are Employers Struggling to Find Skilled Workers?',
    question: 'Where do skills gaps, hiring friction, and training payback lags come from?',
    shortDescription:
      'Connect 40% core skill disruption, hard-to-hire skills, and 6+ month training payback windows with US job-posting context.',
    categories: ['Skills and learning', 'Workers and employers'],
    order: 6,
    estimatedMinutes: 4,
    previewMotif: 'network',
    visualKind: 'skills_bar_switch',
    requiredDatasets: ['skills', 'training-and-roi', 'workforce-strategies', 'external-research'],
    targetCta: '/skills',
    targetCtaLabel: 'Open Skills Explorer',
    caveats: ['VL-006', 'VL-009', 'VL-021'],
    relatedStoryIds: ['ST-05', 'ST-08', 'ST-11'],
    keywords: ['skills gap', 'shortage', 'hard to hire', 'roi', 'hiring barriers'],
  },
  {
    storyId: 'ST-07',
    slug: 'how-ai-changes-everyday-work-tech-and-frontline',
    title: 'How Is AI Changing Both Tech and Frontline Work?',
    question: 'How does changing workplace technology look inside care, building, farm, and software jobs?',
    shortDescription:
      'Compare how everyday documentation, safety, and scheduling shift across both physical frontline sectors and digital work.',
    categories: ['Technology and AI', 'Industries and economies'],
    order: 7,
    estimatedMinutes: 5,
    previewMotif: 'network',
    visualKind: 'frontline_vs_tech_sectors',
    requiredDatasets: ['occupations', 'sectorExplorerIndex'],
    targetCta: '/ai#ai-task-scenario',
    targetCtaLabel: 'Try Everyday Task Scenarios',
    caveats: ['VL-002', 'VL-003', 'VL-007'],
    relatedStoryIds: ['ST-02', 'ST-13', 'ST-14'],
    keywords: ['frontline', 'healthcare', 'construction', 'software', 'everyday work'],
  },
  {
    storyId: 'ST-08',
    slug: 'why-human-skills-remain-important',
    title: 'The Skills That Matter Beyond Code',
    question: 'Which human, cognitive, and practical skills stay essential alongside technology?',
    shortDescription:
      'Explore core 2027 skills, rising demand through 2032, and why analytical thinking, resilience, and empathy anchor future work.',
    categories: ['Skills and learning', 'Preparing for change'],
    order: 8,
    estimatedMinutes: 4,
    previewMotif: 'growth',
    visualKind: 'skills_bar_switch',
    requiredDatasets: ['skills', 'training-and-roi', 'workforce-strategies', 'external-research'],
    targetCta: '/skills/analytical-and-systems-thinking',
    targetCtaLabel: 'Explore Analytical & Systems Thinking',
    caveats: ['VL-009'],
    relatedStoryIds: ['ST-06', 'ST-02', 'ST-09'],
    keywords: ['what skills should workers learn', 'human skills', 'resilience', 'analytical thinking', 'empathy'],
  },
  {
    storyId: 'ST-09',
    slug: 'moving-from-declining-to-growing-jobs',
    title: 'Changing Careers Without Starting From Zero',
    question: 'How can existing skills help workers move toward growing occupations?',
    shortDescription:
      'Unpack 27 declining-role pathway maps, transferable skills, 2027→2032 shifts, and what zero modeled pathways does and does not mean.',
    categories: ['Preparing for change', 'Jobs and occupations', 'Skills and learning'],
    order: 9,
    estimatedMinutes: 5,
    previewMotif: 'growth',
    visualKind: 'transitions_tiers_shift',
    requiredDatasets: ['job-transitions', 'occupations', 'external-research'],
    targetCta: '/transitions',
    targetCtaLabel: 'Open Career Transitions Explorer',
    caveats: ['VL-004', 'VL-008', 'VL-009'],
    relatedStoryIds: ['ST-03', 'ST-05', 'ST-08'],
    keywords: ['can people change careers', 'what is reskilling', 'transferable skills', 'career change', 'transitions'],
  },
  {
    storyId: 'ST-10',
    slug: 'workforce-shifts-across-regions-2032',
    title: 'The Future of Work Around the World',
    question: 'Why do employment and AI expectations look so different across economies?',
    shortDescription:
      'Contrast surveyed employer expectations across Nigeria, Niger, India, Brazil, and Germany—without pretending unprofiled countries equal zero.',
    categories: ['Industries and economies', 'The changing world of work'],
    order: 10,
    estimatedMinutes: 5,
    previewMotif: 'globe',
    visualKind: 'global_regions_contrast',
    requiredDatasets: ['geoExplorerIndex'],
    targetCta: '/economies',
    targetCtaLabel: 'Open Economy Explorer (55)',
    caveats: ['VL-006', 'VL-010', 'VL-019'],
    relatedStoryIds: ['ST-01', 'ST-13', 'ST-14'],
    keywords: ['how are jobs changing around the world', 'workforce shifts across economies', 'four continents', 'countries', 'regions', 'nigeria', 'niger', 'brazil', 'germany', 'india'],
  },
  {
    storyId: 'ST-11',
    slug: 'job-creation-does-not-equal-security',
    title: 'What Workers Want and What Employers Plan',
    question: 'Do workers and employers prioritize the same things when jobs churn?',
    shortDescription:
      'Compare isolated ADP employee rankings (#1 wages) against WEF employer plans (#4 wages, #5 diverse pools) alongside gross churn vs net growth.',
    categories: ['Workers and employers', 'Preparing for change'],
    order: 11,
    estimatedMinutes: 4,
    previewMotif: 'grid100',
    visualKind: 'adp_worker_vs_employer',
    requiredDatasets: ['external-research', 'workforce-strategies'],
    targetCta: '/workforce#training-100',
    targetCtaLabel: 'Explore Workforce Strategies',
    caveats: ['VL-006', 'VL-009'],
    relatedStoryIds: ['ST-01', 'ST-05', 'ST-06'],
    keywords: ['what do employers want', 'workers vs employers', 'wages', 'adp', 'job security', 'churn'],
  },
  {
    storyId: 'ST-12',
    slug: 'fastest-percent-vs-most-jobs',
    title: 'Why Fastest Percentage Growth ≠ Most New Jobs',
    question: 'Why can a +8% job create far more openings than a +44% specialist role?',
    shortDescription:
      'Test your intuition first, then switch between percentage growth and total volume to see why base workforce size changes the whole picture.',
    categories: ['Jobs and occupations', 'The changing world of work'],
    order: 12,
    estimatedMinutes: 3,
    previewMotif: 'growth',
    visualKind: 'growing_jobs_dual',
    requiredDatasets: ['occupations'],
    targetCta: '/jobs',
    targetCtaLabel: 'Compare All 158 Occupations',
    caveats: ['VL-005'],
    relatedStoryIds: ['ST-13', 'ST-03', 'ST-04'],
    keywords: ['which jobs are growing', 'percent vs millions', 'fastest growing', 'data literacy'],
  },
  {
    storyId: 'ST-13',
    slug: 'frontline-agriculture-care-trades-2032',
    title: 'Inside the Largest Net Job Additions: Farming, Trades & Care',
    question: 'Which everyday occupations are projected to add the most net jobs worldwide?',
    shortDescription:
      'Look past tech headlines to see Agricultural workers (+12.0M), Construction trades (+9.69M), and Nurses (+8.4M) leading projected net employment additions.',
    categories: ['Jobs and occupations', 'Industries and economies'],
    order: 13,
    estimatedMinutes: 4,
    previewMotif: 'growth',
    visualKind: 'frontline_vs_tech_sectors',
    requiredDatasets: ['occupations', 'sectorExplorerIndex'],
    targetCta: '/jobs?metric=millions',
    targetCtaLabel: 'View Top Jobs by Volume (M)',
    caveats: ['VL-002', 'VL-005'],
    relatedStoryIds: ['ST-12', 'ST-07', 'ST-14'],
    keywords: ['agriculture', 'farming', 'construction', 'nursing', 'healthcare', 'skilled trades'],
  },
  {
    storyId: 'ST-14',
    slug: 'retail-manufacturing-green-transition',
    title: 'How Retail, Factories & Clean Energy Adapt Together',
    question: 'How do non-office sectors navigate automation, retail shifts, and climate transition?',
    shortDescription:
      'Compare sector churn and training expectations across care, retail, manufacturing, construction, agriculture, education, and transport.',
    categories: ['Industries and economies', 'Preparing for change'],
    order: 14,
    estimatedMinutes: 4,
    previewMotif: 'globe',
    visualKind: 'frontline_vs_tech_sectors',
    requiredDatasets: ['occupations', 'sectorExplorerIndex'],
    targetCta: '/industries',
    targetCtaLabel: 'Explore All 28 Industries',
    caveats: ['VL-002', 'VL-006', 'VL-013'],
    relatedStoryIds: ['ST-03', 'ST-04', 'ST-10'],
    keywords: ['retail', 'manufacturing', 'factory', 'clean energy', 'climate', 'industries'],
  },
];

export const GUIDED_READING_PATH: string[] = [
  'ST-01',
  'ST-04',
  'ST-12',
  'ST-02',
  'ST-05',
  'ST-09',
  'ST-11',
];

export function findStoryBySlug(slug: string | undefined): StoryCatalogEntry | undefined {
  if (!slug) return undefined;
  return STORY_CATALOG.find((s) => s.slug === slug);
}

export function findStoryById(storyId: string): StoryCatalogEntry | undefined {
  return STORY_CATALOG.find((s) => s.storyId === storyId);
}

export function filterStoryCatalog(
  entries: StoryCatalogEntry[],
  category: 'All' | StoryCategory,
  query: string,
): StoryCatalogEntry[] {
  const q = query.trim().toLowerCase();
  return entries
    .filter((entry) => {
      if (category !== 'All' && !entry.categories.includes(category)) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.question.toLowerCase().includes(q) ||
        entry.shortDescription.toLowerCase().includes(q) ||
        entry.categories.some((c) => c.toLowerCase().includes(q)) ||
        entry.keywords.some((k) => k.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => a.order - b.order);
}

export function getAdjacentStories(storyId: string): {
  prev: StoryCatalogEntry | null;
  next: StoryCatalogEntry | null;
} {
  const sorted = [...STORY_CATALOG].sort((a, b) => a.order - b.order);
  const idx = sorted.findIndex((s) => s.storyId === storyId);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? sorted[idx - 1]! : null,
    next: idx < sorted.length - 1 ? sorted[idx + 1]! : null,
  };
}

/** Deterministic reading-time estimate from word count (~200 wpm, rounded up, min 2 min). */
export function estimateReadingMinutes(wordCount: number): number {
  return Math.max(2, Math.ceil(wordCount / 200));
}
