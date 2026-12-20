/**
 * Verified alias, synonym, geographic abbreviation, and educational question intent
 * registries for client-side global search (GA-R.4).
 * Every canonical ID is validated directly against the report datasets.
 */

export interface AliasRule {
  /** Human search phrases mapped to canonical entity IDs */
  terms: string[];
  /** Canonical occupation/skill/industry/region IDs considered exact or direct equivalents */
  exactIds?: string[];
  /** Canonical IDs representing broader related industries, skills, or adjacent occupations */
  relatedIds?: string[];
  /** Transparent note shown alongside related matches */
  relatedNote?: string;
}

export interface EducationalIntentEntry {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  questionPatterns: string[];
  keywords: string[];
  cautionNote?: string;
}

/**
 * Verified everyday occupational & skill terminology mapped to canonical
 * `DS-JOBS`, `DS-SKILLS`, `sectorExplorerIndex`, and `geoExplorerIndex` IDs.
 */
export const ENTITY_ALIAS_RULES: AliasRule[] = [
  {
    terms: ['farmer', 'farming', 'farm worker', 'farmhand', 'agriculture worker', 'rancher'],
    exactIds: ['occ-agricultural-workers', 'occ-gardeners-horticultural-and-nursery-workers'],
    relatedIds: ['occ-food-processing-workers', 'ind-agriculture-food-and-beverage'],
    relatedNote: 'Report groups farm work under Agricultural workers (#1 volume growth, +12.0M).',
  },
  {
    terms: ['software developer', 'software engineer', 'programmer', 'coder', 'coding', 'app developer'],
    exactIds: ['occ-software-and-applications-developers', 'occ-web-developers', 'occ-software-testers'],
    relatedIds: ['occ-ai-and-machine-learning-specialists', 'skill-programming', 'ind-information-and-technology-services'],
    relatedNote: 'Matches Software and applications developers plus related technology roles and skills.',
  },
  {
    terms: ['retail worker', 'shop worker', 'store worker', 'store clerk', 'sales clerk', 'checkout', 'retail cashier'],
    exactIds: ['occ-shop-salespersons', 'occ-cashiers'],
    relatedIds: ['ind-consumer-goods-retail-and-wholesale', 'occ-sales-account-and-relationship-managers'],
    relatedNote: 'Report tracks store work under Shop salespersons, Cashiers, and Consumer goods & retail.',
  },
  {
    terms: ['nurse', 'nursing', 'registered nurse', 'healthcare worker', 'nurse practitioner', 'medical assistant'],
    exactIds: ['occ-nurses'],
    relatedIds: ['ind-healthcare', 'ind-care-personal-and-social-services', 'skill-assisting-and-caring'],
    relatedNote: 'Report covers Registered nursing under Nurses (+8.4M net) and Healthcare sector.',
  },
  {
    terms: ['teacher', 'school teacher', 'educator', 'instructor', 'professor', 'tutor'],
    exactIds: [
      'occ-primary-school-and-early-childhood-teachers',
      'occ-secondary-education-teachers',
      'occ-special-education-teachers',
      'occ-vocational-education-teachers',
      'occ-university-and-higher-education-teachers',
    ],
    relatedIds: ['ind-education-training-and-employment-services', 'skill-mentoring-and-teaching'],
    relatedNote: 'Matches all 5 canonical WEF teaching categories and Mentoring & teaching skill.',
  },
  {
    terms: ['driver', 'truck driver', 'delivery driver', 'bus driver', 'courier', 'van driver', 'trucker'],
    exactIds: [
      'occ-heavy-truck-and-bus-drivers',
      'occ-light-truck-or-delivery-services-drivers',
      'occ-car-van-and-motorcycle-drivers',
    ],
    relatedIds: ['ind-supply-chain-logistics-and-transportation'],
    relatedNote: 'Matches heavy/light commercial, delivery, and passenger driving roles.',
  },
  {
    terms: ['factory worker', 'manufacturing worker', 'assembler', 'assembly line', 'plant operator'],
    exactIds: ['occ-assembly-and-factory-workers', 'occ-food-processing-workers'],
    relatedIds: ['ind-industrial-solutions-and-manufacturing', 'skill-operating-equipment-and-machinery'],
    relatedNote: 'Matches Assembly and factory workers and Industrial manufacturing.',
  },
  {
    terms: ['electrician', 'electrical worker', 'wireman', 'lineman'],
    exactIds: ['occ-electrical-engineers'],
    relatedIds: [
      'occ-construction-trades-workers',
      'ind-electricity',
      'clust-electric-power',
      'skill-constructing-and-installing',
    ],
    relatedNote:
      'Report does not publish a separate Electrician row; closest covered profiles are Construction trades workers, Electrical engineers, and Constructing & installing.',
  },
  {
    terms: ['construction worker', 'builder', 'tradesperson', 'skilled trades', 'carpenter', 'plumber', 'mason'],
    exactIds: ['occ-construction-trades-workers', 'occ-construction-laborers'],
    relatedIds: ['occ-mechanics', 'ind-engineering-construction-and-built-environment', 'skill-constructing-and-installing'],
    relatedNote: 'Covers Construction trades workers (+9.69M) and Construction laborers.',
  },
  {
    terms: ['customer support', 'customer service', 'call center', 'helpdesk', 'support specialist'],
    exactIds: ['occ-customer-service-workers'],
    relatedIds: ['skill-customer-service-and-service-orientation'],
    relatedNote: 'Matches Customer service workers (-2.6M projected net volume) and service orientation skill.',
  },
  {
    terms: ['accountant', 'bookkeeper', 'auditor', 'payroll clerk', 'tax preparer'],
    exactIds: ['occ-accountants-and-auditors', 'occ-accounting-bookkeeping-and-payroll-clerks'],
    relatedIds: ['skill-economic-and-financial-literacy', 'ind-banking-and-capital-markets'],
  },
  {
    terms: ['waiter', 'server', 'hospitality worker', 'restaurant worker', 'bartender', 'cook', 'hotel worker'],
    exactIds: ['occ-food-and-beverage-serving-workers', 'occ-hotel-and-restaurant-managers'],
    relatedIds: ['ind-travel-and-tourism'],
    relatedNote: 'Covers Food & beverage serving workers (+6.7M) and Travel & tourism.',
  },
  {
    terms: ['admin assistant', 'office assistant', 'secretary', 'receptionist', 'clerk'],
    exactIds: ['occ-administrative-assistants', 'occ-data-entry-clerks', 'occ-material-recording-and-stock-keeping-clerks'],
  },
  {
    terms: ['mechanic', 'technician', 'repair worker'],
    exactIds: ['occ-mechanics'],
    relatedIds: ['skill-operating-equipment-and-machinery', 'ind-automotive'],
  },
  {
    terms: ['africa', 'sub saharan africa'],
    exactIds: ['reg-sub-saharan-africa'],
    relatedIds: ['econ-nigeria', 'econ-niger', 'econ-kenya', 'econ-south-africa', 'econ-zimbabwe'],
  },
  {
    terms: ['latam', 'latin america', 'south america'],
    exactIds: ['reg-latin-america-and-the-caribbean'],
    relatedIds: ['econ-brazil', 'econ-mexico', 'econ-colombia', 'econ-argentina', 'econ-peru'],
  },
  {
    terms: ['mena', 'middle east'],
    exactIds: ['reg-middle-east-and-northern-africa'],
    relatedIds: ['econ-egypt', 'econ-bahrain', 'econ-morocco', 'econ-saudi-arabia', 'econ-united-arab-emirates'],
  },
];

/**
 * Natural-language educational intents mapped strictly to COMPLETED, live routes.
 * Never claims guaranteed occupation safety or points to unimplemented placeholder routes.
 */
export const EDUCATIONAL_INTENT_ENTRIES: EducationalIntentEntry[] = [
  {
    id: 'intent-will-ai-take-job',
    title: 'Will AI take my job? — Augmentation vs. displacement guide',
    subtitle: 'Interactive guide on task change vs. job loss, Generative AI flows (+18.7M vs −18.3M), and everyday role walkthroughs.',
    href: '/ai',
    questionPatterns: ['will ai take my job', 'ai replace workers', 'is ai taking jobs', 'ai job loss'],
    keywords: ['ai', 'take', 'job', 'replace', 'lose', 'fear', 'future', 'automation'],
    cautionNote: 'Explains aggregate survey patterns and qualitative task breakdowns; does not predict individual outcomes.',
  },
  {
    id: 'intent-growing-jobs',
    title: 'Which jobs are growing most through 2032?',
    subtitle: 'Compare fast percentage growers (+44% security/automation) alongside largest absolute hiring (Agricultural workers +12.0M, Construction +9.69M, Nurses +8.4M).',
    href: '/jobs?outlook=growing',
    questionPatterns: ['which jobs are growing', 'fastest growing jobs', 'most job openings', 'top jobs'],
    keywords: ['growing', 'growth', 'openings', 'best', 'demand', 'future', 'hiring'],
  },
  {
    id: 'intent-declining-jobs',
    title: 'Which jobs face the largest expected declines?',
    subtitle: 'Inspect projected contractions by percentage and volume (Cashiers −11.0M, Stock clerks −5.2M, Admin assistants −5.1M).',
    href: '/jobs?outlook=declining',
    questionPatterns: ['which jobs are disappearing', 'declining jobs', 'shrinking jobs', 'losing jobs'],
    keywords: ['disappearing', 'declining', 'shrinking', 'losing', 'at risk', 'cut'],
  },
  {
    id: 'intent-safest-jobs',
    title: 'Which jobs are safest or most resilient? (What the data actually shows)',
    subtitle: 'No occupation is guaranteed AI-proof; compare roles with high growth, human judgment, and lower automation overlap.',
    href: '/ai#ai-task-scenario',
    questionPatterns: ['which jobs are safest', 'safest jobs', 'ai proof jobs', 'safe career'],
    keywords: ['safest', 'safe', 'secure', 'protected', 'ai-proof', 'resilient'],
    cautionNote: 'The WEF report cannot guarantee job security; explore growth vs. task-change outlook carefully.',
  },
  {
    id: 'intent-prepare-future',
    title: 'How can workers prepare for the future of work?',
    subtitle: 'Explore the 100-worker training outlook, 9 employer strategies, public policies, and 10 everyday scenarios.',
    href: '/workforce',
    questionPatterns: [
      'how can i prepare',
      'how do i prepare',
      'prepare for the future',
      'how can workers prepare for the future',
      'how can workers adapt to changing jobs',
      'what should i do',
    ],
    keywords: ['prepare', 'ready', 'future', 'adapt', 'plan', 'students', 'workers', 'workforce'],
  },
  {
    id: 'intent-skills-learn',
    title: 'What skills should I learn for 2032?',
    subtitle: 'Explore all 34 WEF core & rising skills—combining human resilience, analytical thinking, caring, and AI literacy.',
    href: '/skills',
    questionPatterns: ['what skills should i learn', 'best skills to learn', 'top skills 2032', 'skills in demand'],
    keywords: ['skills', 'learn', 'training', 'study', 'important', 'human', 'technical'],
  },
  {
    id: 'intent-reskilling',
    title: 'What is reskilling vs. upskilling?',
    subtitle: 'Plain-language guide across upskilling (31/100), reskilling (19/100), redeployment, and training access (14/100 gap).',
    href: '/workforce#concepts',
    questionPatterns: ['what is reskilling', 'what is upskilling', 'meaning of reskilling', 'define reskilling', 'define upskilling', 'job churn'],
    keywords: ['reskilling', 'upskilling', 'retraining', 'training', 'churn', 'redeployment'],
  },
  {
    id: 'intent-automation',
    title: 'What is the difference between automation and augmentation?',
    subtitle: 'Explore how 79% of surveyed workplace roles involve AI tools, bots, or supervised workflows rather than total autonomy.',
    href: '/ai#ai-concepts',
    questionPatterns: ['what is automation', 'automation vs augmentation', 'difference between automation and augmentation'],
    keywords: ['automation', 'augmentation', 'tools', 'difference', 'human'],
  },
  {
    id: 'intent-ai-changing-work',
    title: 'How is AI changing different types of work?',
    subtitle: 'Compare 11 everyday roles across healthcare, farming, trades, manufacturing, driving, retail, hospitality, teaching, and office tech.',
    href: '/ai',
    questionPatterns: ['how is ai changing work', 'how ai changes jobs', 'ai impact on work'],
    keywords: ['ai', 'changing', 'work', 'impact', 'generative', 'agentic'],
  },
  {
    id: 'intent-career-change',
    title: 'How can I change careers using verified report evidence?',
    subtitle: 'Explore Chapter 4 transition tiers across 27 declining roles, transferable skills, and 4-country cross-industry hiring.',
    href: '/transitions',
    questionPatterns: [
      'how can i change careers',
      'career change',
      'switch careers',
      'change job',
      'can i move into another type of work',
      'move into another job',
      'do i need to start from zero',
    ],
    keywords: ['change', 'career', 'switch', 'transition', 'move', 'another', 'zero', 'start'],
    cautionNote: 'Shows structural skill overlap and role counts; does not predict individual hiring or salary outcomes.',
  },
  {
    id: 'intent-transferable-skills',
    title: 'What are transferable skills and which ones connect jobs?',
    subtitle: 'Compare 7 cross-cutting human skills, 25 gap-driver skills (Fig 4.10), and 7 everyday role walkthroughs.',
    href: '/transitions#gap-drivers',
    questionPatterns: [
      'what are transferable skills',
      'transferable skills',
      'bridging skills',
      'skills that carry over',
      'skills between jobs',
    ],
    keywords: ['transferable', 'bridging', 'carry', 'connect', 'overlap', 'skills'],
  },
  {
    id: 'intent-prepare-changing-occupations',
    title: 'How can workers prepare for changing occupations?',
    subtitle: 'See employer redeployment plans (50% transition staff), reskilling shares (19/100), and everyday skills-transfer guides.',
    href: '/transitions#walkthroughs',
    questionPatterns: [
      'how can workers prepare for changing occupations',
      'prepare for changing jobs',
      'changing occupations',
      'move safely into growing roles',
    ],
    keywords: ['prepare', 'changing', 'occupations', 'redeployment', 'retrain', 'workers'],
  },
  {
    id: 'intent-country-jobs',
    title: 'What workforce shifts are expected in my country?',
    subtitle: 'Inspect interactive country profiles across 55 surveyed economies—or see clearly which nations are unavailable.',
    href: '/economies',
    questionPatterns: ['what jobs are available in my country', 'my country', 'jobs by country', 'local country outlook'],
    keywords: ['country', 'nation', 'economy', 'region', 'local', 'available'],
  },
  {
    id: 'intent-employer-training',
    title: 'Will employers provide training — and how many workers need it?',
    subtitle: '64 of 100 covered workers are expected to need training; 50 expected to receive it; 14 unlikely (Fig 3.15).',
    href: '/workforce#training-100',
    questionPatterns: [
      'will employers provide training',
      'how many workers need training',
      'training access gap',
      'employer training',
    ],
    keywords: ['employers', 'provide', 'training', 'need', 'how many', 'access', 'gap'],
    cautionNote: 'Shows surveyed employer expectations, not guaranteed training delivery for every worker.',
  },
  {
    id: 'intent-skills-gap-employers',
    title: 'Why are companies struggling to find skilled workers — and what are they doing?',
    subtitle: 'Inspect human-capital constraints (Fig 5.2), 9 deployment strategies (Fig 5.3), and ADP worker-vs-employer priorities.',
    href: '/workforce#barriers',
    questionPatterns: [
      'why are companies struggling to find skilled workers',
      'what are employers doing about skills gaps',
      'talent shortage',
      'hiring barriers',
      'skills gaps',
    ],
    keywords: ['companies', 'struggling', 'skilled', 'workers', 'skills gaps', 'barriers', 'shortage', 'employers'],
  },
  {
    id: 'intent-explore-my-job',
    title: 'How is my job changing — explore evidence in Career Navigator',
    subtitle: 'Search 158 canonical occupations for employment outlook, evidence availability, skills context, and modeled pathways.',
    href: '/career-navigator',
    questionPatterns: [
      'how is my job changing',
      'can i explore a different career',
      'explore my occupation',
      'career navigator',
    ],
    keywords: ['explore', 'my job', 'changing', 'career', 'navigator', 'different career', 'occupation'],
    cautionNote: 'Educational research exploration only—not a personal career assessment or job-loss prediction.',
  },
  {
    id: 'intent-compare-entities',
    title: 'Compare jobs, skills, countries, or industries side by side',
    subtitle: 'Use the Comparison Centre for up to 4 compatible items across occupations, skills, economies, regions, industries, and clusters.',
    href: '/compare',
    questionPatterns: [
      'compare employment trends in different countries',
      'how can i compare industries',
      'compare nursing and construction jobs',
      'compare jobs side by side',
    ],
    keywords: ['compare', 'comparison', 'side by side', 'countries', 'industries', 'jobs', 'skills'],
  },
  {
    id: 'intent-methodology-how',
    title: 'How did researchers collect the data & how many employers participated?',
    subtitle: '1,568 large formal employers (≥500 staff) answered 36 questions in 15 languages (May–Sep 2026), scaled over ~1.48B formal roles.',
    href: '/methodology#how-it-works',
    questionPatterns: [
      'how did the researchers collect the data',
      'how many employers participated',
      'how was this report made',
      'how are regions calculated',
      'why are some countries missing',
    ],
    keywords: ['methodology', 'survey', 'employers', 'collect', 'data', 'regions', 'missing', 'countries'],
  },
  {
    id: 'intent-provenance-estimates',
    title: 'Why do some numbers have an estimate label & where do figures come from?',
    subtitle: 'Inspect Published, Cross-checked, Chart estimate (~), Colour estimate (~), Calculated, and Unavailable categories in the Sources Centre.',
    href: '/sources#provenance-guide',
    questionPatterns: [
      'why do some numbers have an estimate label',
      'where did these figures come from',
      'what does missing data mean',
      'why do percentages add up to more than 100',
    ],
    keywords: ['estimate', 'provenance', 'sources', 'missing', '100', 'multiple response', 'figures'],
  },
  {
    id: 'intent-pct-vs-pp',
    title: 'Percentage vs. percentage point — and job creation vs. net growth',
    subtitle: 'Try interactive plain-language examples explaining % vs pp, gross vs net churn, missing vs zero, and rounded estimates.',
    href: '/glossary#stat-examples',
    questionPatterns: [
      'what is the difference between a percentage and a percentage point',
      'what is the difference between job creation and net job growth',
      'what does job churn mean',
      'can the report predict my salary',
    ],
    keywords: ['percentage', 'percentage point', 'pp', 'job churn', 'net growth', 'salary', 'glossary'],
  },
];

/** Compute reverse lookup maps for fast index enrichment when SearchModal mounts */
export function getEntityAliasExtensions(entryId: string): {
  exactAliases: string[];
  relatedTerms: string[];
  relatedNote?: string;
} {
  const exactAliases: string[] = [];
  const relatedTerms: string[] = [];
  let relatedNote: string | undefined;

  for (const rule of ENTITY_ALIAS_RULES) {
    if (rule.exactIds?.includes(entryId)) {
      exactAliases.push(...rule.terms);
      if (!relatedNote && rule.relatedNote) relatedNote = rule.relatedNote;
    }
    if (rule.relatedIds?.includes(entryId)) {
      relatedTerms.push(...rule.terms);
      if (!relatedNote && rule.relatedNote) relatedNote = rule.relatedNote;
    }
  }
  return { exactAliases, relatedTerms, relatedNote };
}
