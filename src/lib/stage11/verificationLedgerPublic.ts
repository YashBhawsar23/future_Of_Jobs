export type PublicLedgerCategory =
  | 'Source & permissions'
  | 'Survey coverage'
  | 'Statistical precision'
  | 'Geographic comparability'
  | 'Occupational modelling'
  | 'Missing data'
  | 'Partner research'
  | 'Interpretation restrictions';

export type PublicLedgerStatus =
  | 'release_blocker'
  | 'permanent_limitation'
  | 'platform_limitation'
  | 'mitigated'
  | 'resolved';

export interface PublicVerificationEntry {
  id: string;
  title: string;
  category: PublicLedgerCategory;
  status: PublicLedgerStatus;
  severityLabel: 'Critical' | 'High' | 'Medium' | 'Low';
  sourcePages: string;
  plainExplanation: string;
  practicalInterpretation: string;
  affectedFeatures: string;
  methodologyAnchor: string;
}

export const LEDGER_STATUS_META: Record<
  PublicLedgerStatus,
  { label: string; badgeClass: string }
> = {
  release_blocker: {
    label: 'Open release gate',
    badgeClass: 'border-[var(--data-decline)] bg-[var(--data-decline-soft)] text-[var(--data-decline)]',
  },
  permanent_limitation: {
    label: 'Permanent report limitation',
    badgeClass: 'border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-primary)]',
  },
  platform_limitation: {
    label: 'Documented platform limit',
    badgeClass: 'border-[var(--data-warning-graphic)] bg-[var(--data-estimated-soft)] text-[var(--data-estimated)]',
  },
  mitigated: {
    label: 'Mitigated (disclosed in UI)',
    badgeClass: 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]',
  },
  resolved: {
    label: 'Verified & resolved',
    badgeClass: 'border-[var(--data-growth)] bg-[var(--data-growth-soft)] text-[var(--data-growth)]',
  },
};

export const PUBLIC_VERIFICATION_LEDGER: PublicVerificationEntry[] = [
  {
    id: 'VL-001',
    title: 'Copyright & public deployment permissions',
    category: 'Source & permissions',
    status: 'release_blocker',
    severityLabel: 'Critical',
    sourcePages: 'pp. 2, 4',
    plainExplanation: 'The original report is copyrighted by the World Economic Forum. Attribution alone does not grant redistribution rights.',
    practicalInterpretation: 'FutureWork 2032 is an independent educational project. Public web deployment remains gated until reuse permissions are confirmed.',
    affectedFeatures: 'Entire platform (deployment gate)',
    methodologyAnchor: 'permissions',
  },
  {
    id: 'VL-002',
    title: 'Missing sector employee headcounts',
    category: 'Missing data',
    status: 'permanent_limitation',
    severityLabel: 'High',
    sourcePages: 'p. 110 vs. pp. 115–117, 249–304',
    plainExplanation: 'Annex notes mention per-sector employee estimates, but no sector headcount numbers are printed in the 28 Industry Profiles.',
    practicalInterpretation: 'Industry Explorer never fabricates million-job counts from percentage changes.',
    affectedFeatures: 'Industries, Clusters, Comparison Centre',
    methodologyAnchor: 'industry-methodology',
  },
  {
    id: 'VL-003',
    title: 'Skill-by-industry heatmap colour estimation',
    category: 'Statistical precision',
    status: 'mitigated',
    severityLabel: 'Medium',
    sourcePages: 'pp. 40, 46, 52',
    plainExplanation: 'Three 34 × 28 heatmaps (2,856 cells) communicate percentages solely through cell fill colours without printed numbers inside cells.',
    practicalInterpretation: 'Values recovered from RGB colour ramps carry an approximate ±1–2 pp tolerance and appear with “~” markers.',
    affectedFeatures: 'Skills Explorer heatmaps',
    methodologyAnchor: 'statistical-guide',
  },
  {
    id: 'VL-004',
    title: 'Unlabelled scatter plot observations',
    category: 'Missing data',
    status: 'mitigated',
    severityLabel: 'High',
    sourcePages: 'pp. 53, 55–56, 66–70, 97, 100',
    plainExplanation: 'Several scatter plots name only a subset of dots (for example, 33 of 78 points on Figure 5.12, p. 97).',
    practicalInterpretation: 'Unnamed points stay strictly anonymous. Absence from a chart never means zero AI exposure or zero risk.',
    affectedFeatures: 'AI Explorer, Career Transitions, Career Navigator',
    methodologyAnchor: 'ai-methodology',
  },
  {
    id: 'VL-005',
    title: 'Vector bar rounding vs. printed integer labels',
    category: 'Statistical precision',
    status: 'mitigated',
    severityLabel: 'Low',
    sourcePages: 'pp. 23–26, 30, 72–78, 119–339',
    plainExplanation: 'Measuring printed vector bar lengths recovers decimals while printed labels often round to whole numbers.',
    practicalInterpretation: 'Tolerances are ±0.2 pp on Fig 2.2 net residuals, ±0.5 pp on Part II bars, and up to ±0.7M on Fig 2.6 labels.',
    affectedFeatures: 'Jobs, AI, Profiles, Comparison Centre',
    methodologyAnchor: 'statistical-guide',
  },
  {
    id: 'VL-006',
    title: 'Large-employer survey scope & China multiplier',
    category: 'Survey coverage',
    status: 'permanent_limitation',
    severityLabel: 'Medium',
    sourcePages: 'pp. 11, 27, 107–110',
    plainExplanation: 'The survey samples 1,568 large formal employers (at least 500 staff globally). Absolute projections scale across ~1.48B formal roles (~48% of global employment).',
    practicalInterpretation: 'Small businesses, informal employment, and self-employed workers are not directly represented by this survey population.',
    affectedFeatures: 'Global Overview, Jobs, Stories, Career Navigator',
    methodologyAnchor: 'survey-coverage',
  },
  {
    id: 'VL-007',
    title: 'AI task clustering & machine translation',
    category: 'Interpretation restrictions',
    status: 'permanent_limitation',
    severityLabel: 'Low',
    sourcePages: 'p. 93 (Table 5.1), p. 113',
    plainExplanation: 'Open-ended AI task descriptions (47% machine-translated into English) were grouped via 3-pass LLM coding (92%/94% agreement).',
    practicalInterpretation: 'Treat emerging AI task pillars as broad thematic categories rather than exact task counts.',
    affectedFeatures: 'AI & Automation Explorer',
    methodologyAnchor: 'ai-methodology',
  },
  {
    id: 'VL-008',
    title: 'Five emerging skills excluded from O*NET mobility model',
    category: 'Occupational modelling',
    status: 'permanent_limitation',
    severityLabel: 'Medium',
    sourcePages: 'p. 106 (n. 80), p. 112',
    plainExplanation: 'Five emerging AI and sustainability skills lack standard US O*NET baseline scores, restricting Chapter 4 transition modelling to 29 skills across 119 roles.',
    practicalInterpretation: 'Zero modelled pathways never means zero real-world career opportunities.',
    affectedFeatures: 'Career Transitions, Skills, Career Navigator',
    methodologyAnchor: 'mobility-methodology',
  },
  {
    id: 'VL-009',
    title: 'External partner study heterogeneity',
    category: 'Partner research',
    status: 'permanent_limitation',
    severityLabel: 'Medium',
    sourcePages: 'Boxes 1.1, 3.2–3.6, 4.1, 5.1–5.4',
    plainExplanation: 'Eight partner organizations studied distinct populations (e.g., US job postings, US college résumés, 37-country workers, Coursera learners).',
    practicalInterpretation: 'Partner data is always isolated from WEF employer averages and never pooled on shared axes.',
    affectedFeatures: 'Trends, Skills, Transitions, Workforce, AI, Comparison Centre',
    methodologyAnchor: 'partner-research',
  },
  {
    id: 'VL-010',
    title: '55-economy and 28-industry publication threshold',
    category: 'Geographic comparability',
    status: 'permanent_limitation',
    severityLabel: 'Low',
    sourcePages: 'pp. 107–108',
    plainExplanation: 'Only economies and industries meeting at least 20 valid company responses appear in Part II profiles.',
    practicalInterpretation: 'Missing countries are shown as “Not profiled in this dataset” rather than imputed or treated as zero.',
    affectedFeatures: 'Economy Explorer, Career Navigator, Search',
    methodologyAnchor: 'geographic-methodology',
  },
  {
    id: 'VL-011',
    title: 'Verified occupation count (158 roles)',
    category: 'Statistical precision',
    status: 'resolved',
    severityLabel: 'Medium',
    sourcePages: 'p. 24 (Figure 2.2)',
    plainExplanation: 'Preliminary Stage 1 counting estimated 169 roles; deterministic extraction confirmed exactly 158 occupations (79 per column).',
    practicalInterpretation: 'All platform rankings and directories use the verified 158-occupation list.',
    affectedFeatures: 'Jobs Explorer, Career Navigator, Comparison Centre',
    methodologyAnchor: 'employment-projections',
  },
  {
    id: 'VL-012',
    title: 'Vector-outlined chart labels visually recovered',
    category: 'Statistical precision',
    status: 'resolved',
    severityLabel: 'Low',
    sourcePages: 'pp. 16, 40',
    plainExplanation: 'Certain single-word labels were stored as graphic outlines rather than text strings in the PDF.',
    practicalInterpretation: 'Affected labels were visually checked against rendered report pages.',
    affectedFeatures: 'Trends (Box 1.1), Skills (Fig 3.4)',
    methodologyAnchor: 'statistical-guide',
  },
  {
    id: 'VL-013',
    title: 'Stacked-bar rounding totals (98%–101%)',
    category: 'Statistical precision',
    status: 'mitigated',
    severityLabel: 'Low',
    sourcePages: 'pp. 43, 59, 80, 91–92',
    plainExplanation: 'Whole-integer rounding causes some stacked bar distributions to sum to 98%–101%.',
    practicalInterpretation: 'Printed sums are preserved honestly without artificial normalization.',
    affectedFeatures: 'Skills, Workforce, AI Explorers',
    methodologyAnchor: 'statistical-guide',
  },
  {
    id: 'VL-014',
    title: 'Partially extracted continuous curves & matrices',
    category: 'Missing data',
    status: 'platform_limitation',
    severityLabel: 'Medium',
    sourcePages: 'pp. 36, 39, 55–56, 60, 88, 100',
    plainExplanation: 'Seven complex visual artifacts preserve named benchmarks and endpoints while omitting unlabelled intermediate series or dense dot overlays.',
    practicalInterpretation: 'Marked “Partial” in the Report Library rather than claiming full point recovery.',
    affectedFeatures: 'Report Library, Workforce, AI',
    methodologyAnchor: 'statistical-guide',
  },
  {
    id: 'VL-015',
    title: 'Explicit unavailable cells preserved as null',
    category: 'Missing data',
    status: 'mitigated',
    severityLabel: 'Low',
    sourcePages: 'pp. 19–21, 79–88',
    plainExplanation: 'Three Part I provenance records hold unavailable values rather than numeric zeros.',
    practicalInterpretation: 'Displayed clearly as unavailable/not reported.',
    affectedFeatures: 'Macrotrends, Workforce Strategies',
    methodologyAnchor: 'statistical-guide',
  },
  {
    id: 'VL-016',
    title: 'Truncated axis bars in Box 3.3 (Coursera)',
    category: 'Statistical precision',
    status: 'resolved',
    severityLabel: 'Low',
    sourcePages: 'p. 42 (Figure B3.2)',
    plainExplanation: 'Top co-enrolment bars exceed the printed 10% visual ceiling; exact percentages appear in Box 3.3 prose.',
    practicalInterpretation: 'Explicit prose values are stored alongside clipping notes.',
    affectedFeatures: 'Skills Explorer (Box 3.3)',
    methodologyAnchor: 'partner-research',
  },
  {
    id: 'VL-017',
    title: 'Fewer than 6 key roles in 2 industry profiles',
    category: 'Missing data',
    status: 'resolved',
    severityLabel: 'Low',
    sourcePages: 'pp. 283, 303',
    plainExplanation: 'Institutional & private investors prints 4 key roles and Water & waste management prints 3 key roles due to reporting thresholds.',
    practicalInterpretation: 'Exact published counts are preserved without padding.',
    affectedFeatures: 'Industry Profiles',
    methodologyAnchor: 'industry-methodology',
  },
  {
    id: 'VL-018',
    title: 'Aviation-specific roles omitted from global benchmark',
    category: 'Missing data',
    status: 'resolved',
    severityLabel: 'Low',
    sourcePages: 'p. 255 (Aviation)',
    plainExplanation: 'Commercial pilots and Flight attendants lack global Figure 2.2 benchmark columns because they fall below global reporting thresholds.',
    practicalInterpretation: 'Kept isolated from Part I canonical 158-role rankings.',
    affectedFeatures: 'Aviation profile, Jobs Explorer',
    methodologyAnchor: 'industry-methodology',
  },
  {
    id: 'VL-019',
    title: 'HQ-weighted regions & Oceania classification',
    category: 'Geographic comparability',
    status: 'permanent_limitation',
    severityLabel: 'Medium',
    sourcePages: 'pp. 119–247',
    plainExplanation: 'Regions aggregate employers headquartered in each region, whereas economies include firms operating locally. Australia has no standalone WEF regional profile.',
    practicalInterpretation: 'Comparison Centre blocks mixing Economy and Region profiles on the same chart.',
    affectedFeatures: 'Economies, Regions, Comparison Centre',
    methodologyAnchor: 'geographic-methodology',
  },
  {
    id: 'VL-020',
    title: 'Zero-width productivity bar segments',
    category: 'Statistical precision',
    status: 'resolved',
    severityLabel: 'Low',
    sourcePages: 'pp. 138–339 (19 profiles)',
    plainExplanation: 'On 19 profiles, 0% buckets omit a drawn rectangle entirely in the PDF.',
    practicalInterpretation: 'Recovered via legend colour matching so distributions total 100.0 ± 0.1 pp.',
    affectedFeatures: 'Economy, Region & Industry Profiles',
    methodologyAnchor: 'statistical-guide',
  },
  {
    id: 'VL-021',
    title: '1 pp rounding gap on human-capital constraints',
    category: 'Statistical precision',
    status: 'permanent_limitation',
    severityLabel: 'Low',
    sourcePages: 'p. 82 vs. pp. 120–339',
    plainExplanation: 'Part II profiles cite a 71% global benchmark while Part I Fig 5.2 prints rounded parts 23% + 49% (= 72%).',
    practicalInterpretation: 'Both published figures are retained honestly without forced rounding edits.',
    affectedFeatures: 'Workforce Strategies, Profiles',
    methodologyAnchor: 'training-methodology',
  },
  {
    id: 'VL-022',
    title: 'Skill occurrences vs. unique Part II profiles',
    category: 'Interpretation restrictions',
    status: 'mitigated',
    severityLabel: 'Medium',
    sourcePages: 'pp. 119–339',
    plainExplanation: 'Each of 109 profiles prints two Top-5 skill lists (Core Today + Skills on the Rise), so raw occurrence sums can exceed 109.',
    practicalInterpretation: 'Platform UI reports exact unique profile counts (≤109) separately from combined list appearances.',
    affectedFeatures: 'Skill & Occupation Detail pages',
    methodologyAnchor: 'skills-methodology',
  },
  {
    id: 'VL-023',
    title: 'Survey population vs. metric denominator separation',
    category: 'Interpretation restrictions',
    status: 'mitigated',
    severityLabel: 'Medium',
    sourcePages: 'pp. 115–339',
    plainExplanation: 'Role-, skill-, and workforce-denominated indicators stored null in raw denominator fields even though survey population described employers.',
    practicalInterpretation: 'Evidence Drawers resolve each indicator’s exact unit denominator separately from the employer cohort.',
    affectedFeatures: 'Evidence Drawers, Profile Comparisons',
    methodologyAnchor: 'statistical-guide',
  },
];

export const VERIFIED_PROVENANCE_TOTALS = {
  part1Records: 2679,
  part1Precision: {
    explicitly_published: 1790,
    geometry_estimated: 842,
    derived: 25,
    independently_corroborated: 19,
    unavailable: 3,
  },
  part1Verification: {
    automatically_validated: 2645,
    visually_verified: 31,
    extracted: 3,
  },
  heatmapCells: 2856,
  part2Profiles: 109,
  part2Records: 23730,
  combinedDatapoints: 29265,
} as const;
