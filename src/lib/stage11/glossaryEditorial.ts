export type GlossaryOrigin = 'canonical' | 'editorial';

export type GlossaryTopic =
  | 'All'
  | 'Employment & labour markets'
  | 'Skills & training'
  | 'AI & technology'
  | 'Economics & industries'
  | 'Research & statistics'
  | 'Career transitions'
  | 'Data interpretation';

export interface UnifiedGlossaryEntry {
  id: string;
  term: string;
  easyTerm?: string;
  abbreviation?: string;
  aliases?: string[];
  origin: GlossaryOrigin;
  topic: Exclude<GlossaryTopic, 'All'>;
  originalCategory: string;
  easy: string;
  standard: string;
  detailed: string;
  example?: string;
  whyItMatters?: string;
  commonMisunderstanding?: string;
  sourcePages: number[];
  relatedIds: string[];
  relatedHref?: string;
  relatedLabel?: string;
}

export const GLOSSARY_TOPIC_EASY_LABELS: Record<GlossaryTopic, string> = {
  All: 'All topics',
  'Employment & labour markets': 'Jobs & work',
  'Skills & training': 'Skills & training',
  'AI & technology': 'AI & technology',
  'Economics & industries': 'Economies & industries',
  'Research & statistics': 'Understanding statistics',
  'Career transitions': 'Changing jobs',
  'Data interpretation': 'Reading numbers',
};

export const GLOSSARY_TOPICS: GlossaryTopic[] = [
  'All',
  'Employment & labour markets',
  'Skills & training',
  'AI & technology',
  'Economics & industries',
  'Research & statistics',
  'Career transitions',
  'Data interpretation',
];

export function mapCanonicalCategoryToTopic(category: string): Exclude<GlossaryTopic, 'All'> {
  const c = category.toLowerCase();
  if (c.includes('ai') || c.includes('tech')) return 'AI & technology';
  if (c.includes('skill') || c.includes('training') || c.includes('education')) return 'Skills & training';
  if (c.includes('transition')) return 'Career transitions';
  if (c.includes('transparency') || c.includes('integrity') || c.includes('statistics')) return 'Data interpretation';
  if (c.includes('methodology') || c.includes('research')) return 'Research & statistics';
  if (c.includes('macro') || c.includes('geo') || c.includes('policy')) return 'Economics & industries';
  return 'Employment & labour markets';
}

/**
 * Clearly separated editorial statistical-literacy terms that help ordinary readers
 * interpret FutureWork 2032 without falsely attributing wording to the WEF PDF glossary.
 */
export const EDITORIAL_GLOSSARY_TERMS: UnifiedGlossaryEntry[] = [
  {
    id: 'percentage-points',
    term: 'Percentage point',
    abbreviation: 'pp',
    aliases: ['percentage points', 'pp vs percent'],
    origin: 'editorial',
    topic: 'Data interpretation',
    originalCategory: 'Editorial Statistical Literacy',
    easy: 'The simple subtraction between two percentages. Going from 20% to 30% is a 10 percentage-point increase.',
    standard: 'An absolute arithmetic difference between two percentages (for example, 30% minus 20% = 10 pp), distinct from a relative percentage increase (+50%).',
    detailed: 'Used whenever subtracting two rates or shares with compatible denominators (such as skill net expected increase = % increasing minus % decreasing, or economy churn minus global benchmark). Never mix pp and standalone % shares on identical visual scales.',
    example: 'Illustrative example: rising from 20% to 30% is +10 pp, whereas the relative increase is +50%.',
    whyItMatters: 'Prevents misreading a 10 pp jump as a 10% relative change.',
    commonMisunderstanding: 'Assuming “10%” and “10 percentage points” mean the same thing.',
    sourcePages: [],
    relatedIds: ['labour-market'],
    relatedHref: '/glossary#stat-examples',
    relatedLabel: 'Try the % vs. pp example',
  },
  {
    id: 'absolute-vs-relative-growth',
    term: 'Absolute vs. relative growth',
    easyTerm: 'Number of jobs vs. percentage growth',
    aliases: ['percent vs millions', 'rate vs volume'],
    origin: 'editorial',
    topic: 'Data interpretation',
    originalCategory: 'Editorial Statistical Literacy',
    easy: 'Percent growth shows speed on a small or big base; millions show how many actual jobs are added or lost.',
    standard: 'Relative growth (%) measures change proportional to an occupation’s starting size; absolute change (millions) measures net headcount added or removed.',
    detailed: 'Small specialist occupations can register high percentage growth while adding relatively few roles; large frontline occupations (such as agricultural workers or nurses) add millions even with lower percentage growth.',
    example: 'A 100-person group growing 40% adds 40 people; a 10,000-person group growing 5% adds 500 people.',
    commonMisunderstanding: 'Assuming the fastest-growing occupation in % terms creates the most total jobs.',
    sourcePages: [24, 26],
    relatedIds: ['percentage-points'],
    relatedHref: '/stories/fastest-percent-vs-most-jobs',
    relatedLabel: 'Read: % Growth vs. Most Jobs',
  },
  {
    id: 'missing-value-vs-zero',
    term: 'Missing value (unavailable)',
    aliases: ['null', 'not reported', 'not covered', 'unavailable'],
    origin: 'editorial',
    topic: 'Data interpretation',
    originalCategory: 'Editorial Statistical Literacy',
    easy: 'Information the report did not publish. Missing never means zero.',
    standard: 'A field absent from the source report (for example, an occupation outside Figure 2.3 Top-15 millions, or an economy with fewer than 20 responses).',
    detailed: 'Represented as null in validated datasets with explicit missingReason metadata and rendered as hatched/dashed unavailable states in charts and tables. Never coerced to 0 or filled with regional averages.',
    commonMisunderstanding: 'Assuming a blank country on the map or blank Top-15 cell means zero jobs or zero AI change.',
    sourcePages: [107, 108],
    relatedIds: ['geometry-estimated-value'],
    relatedHref: '/sources#VL-010',
    relatedLabel: 'See coverage limits (VL-010)',
  },
  {
    id: 'geometry-estimated-value',
    term: 'Geometry-estimated value',
    easyTerm: 'Value estimated from a chart',
    abbreviation: '~Est.',
    aliases: ['chart estimate', 'vector geometry', 'approximate'],
    origin: 'editorial',
    topic: 'Research & statistics',
    originalCategory: 'Editorial Data Transparency',
    easy: 'A number measured carefully from the length of a printed chart bar because the exact decimal was not typed out.',
    standard: 'A numeric value recovered deterministically from PDF vector bar lengths or marker coordinates where printed labels were rounded or omitted.',
    detailed: 'Tagged precision: "geometry_estimated" in FutureWork 2032 provenance records and prefixed with "~". Documented tolerances are ±0.2 pp on Figure 2.2 net residuals, ±0.5 pp on Part II profile bars, and up to ±0.7M against rounded Figure 2.6 labels.',
    whyItMatters: 'Lets readers inspect visual data transparently while knowing which digits are printed versus measured.',
    sourcePages: [24, 26, 97],
    relatedIds: ['derived-value', 'missing-value-vs-zero'],
    relatedHref: '/sources#provenance-guide',
    relatedLabel: 'Open Provenance Guide',
  },
  {
    id: 'derived-value',
    term: 'Derived value (calculated)',
    easyTerm: 'Calculated value',
    aliases: ['calculated value', 'derived metric'],
    origin: 'editorial',
    topic: 'Research & statistics',
    originalCategory: 'Editorial Data Transparency',
    easy: 'A number calculated from other published numbers—like subtracting one value from another.',
    standard: 'An arithmetic calculation combining two or more source figures (for example, net balance = created − displaced, or conditional unmet training share 14 / 64 ≈ 21.9%).',
    detailed: 'Tagged precision: "derived". Displayed with calculation traces inside Evidence Drawers so readers can inspect the inputs, formula, and rounding treatment. Derived differences involving estimated inputs are marked approximate.',
    sourcePages: [58],
    relatedIds: ['geometry-estimated-value', 'percentage-points'],
    relatedHref: '/sources#provenance-guide',
    relatedLabel: 'Open Provenance Guide',
  },
  {
    id: 'multiple-response-question',
    term: 'Multiple-response question',
    aliases: ['select all that apply', 'totals over 100'],
    origin: 'editorial',
    topic: 'Research & statistics',
    originalCategory: 'Editorial Survey Literacy',
    easy: 'A survey question where each company can pick more than one answer—so percentages often add up to more than 100%.',
    standard: 'A non-mutually-exclusive survey item where respondents select multiple strategies, drivers, or skills simultaneously.',
    detailed: 'Because each percentage uses all responding employers as its denominator independently, summing percentages across choices exceeds 100%. Values must never be normalized to force a 100% total.',
    example: 'Illustrative example: if 80% cite training and 60% cite hiring, both answers overlap across employers.',
    sourcePages: [84, 93],
    relatedIds: ['percentage-points'],
    relatedHref: '/glossary#stat-examples',
    relatedLabel: 'Try the multiple-response example',
  },
  {
    id: 'survey-respondent-vs-covered-workforce',
    term: 'Survey respondents vs. covered workforce',
    easyTerm: 'Surveyed employers vs. covered workforce',
    aliases: ['employer sample', '1568 employers', '1.48 billion'],
    origin: 'editorial',
    topic: 'Research & statistics',
    originalCategory: 'Editorial Survey Literacy',
    easy: '1,568 large companies answered the survey directly. The 1.48 billion figure is the larger formal workforce used to scale projections.',
    standard: 'Distinguishes the direct survey sample (1,568 large employers representing >24M workers) from the scaled global formal employment baseline (~1.48B workers, ~48% of global employment).',
    detailed: 'Equating 1.48B directly with survey respondents misrepresents the study. Scaling applies ILOSTAT formal baselines and a global-structure China multiplier (Annex p. 110).',
    sourcePages: [11, 22, 110],
    relatedIds: ['missing-value-vs-zero'],
    relatedHref: '/methodology#survey-coverage',
    relatedLabel: 'Read Survey Coverage',
  },
  {
    id: 'industry-cluster',
    term: 'Industry cluster',
    aliases: ['table a1 cluster', 'sector group'],
    origin: 'editorial',
    topic: 'Economics & industries',
    originalCategory: 'Editorial Report Guide',
    easy: 'A broader group that combines related industries together (17 groups covering 28 individual industries).',
    standard: 'One of 17 aggregated sector groupings defined in Annex Table A1 of the report, combining conceptually related industries from the 28-industry taxonomy.',
    detailed: 'Individual industry profiles and broader cluster profiles are both published in Part II (pp. 248–339). Avoid comparing clusters directly with single-country profiles as though their populations match.',
    sourcePages: [108, 305],
    relatedIds: [],
    relatedHref: '/clusters',
    relatedLabel: 'Explore 17 Industry Clusters',
  },
];
