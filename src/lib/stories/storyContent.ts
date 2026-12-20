import type { StoryContentDefinition } from '@/lib/stories/storyTypes';

/**
 * Full narrative content for all 14 approved Stage 9 stories (ST-01–ST-14).
 * Strictly lazy-loaded by StoryDetailPage so SearchModal and initial entry remain tiny.
 *
 * Editorial rules:
 * - Every beat carries distinct Easy (eli5), Standard (simplified), and Detailed prose.
 * - No personal/technology bias; everyday illustrative scenarios span diverse sectors.
 * - Qualifications, survey populations, and non-forecast caveats are preserved at every level.
 */
export const STORY_CONTENT_BY_ID: Record<string, StoryContentDefinition> = {
  'ST-01': {
    storyId: 'ST-01',
    sourceContextLabel: 'Introduction & Chapter 2.2 · Figure 2.4 (pp. 10–11, 26–27)',
    openingHook: {
      eli5: 'Between 2027 and 2032, big employers expect both new jobs to open and some old jobs to shrink at the very same time.',
      simplified:
        'Headline forecasts often sound like a single number—all growth or all loss. The 2027 report describes a much busier picture: 217 million formal jobs expected to be created and 128 million displaced over five years.',
      detailed:
        'Across a formal employment baseline scaled to 1.48 billion covered jobs (~48% of the 3.01 billion global ILO benchmark using the report’s China global-structure multiplier, from direct responses of 1,568 large employers), projections indicate 217M roles created (15% rounded; 14.66% unrounded), 128M displaced (9% rounded; 8.65% unrounded), and +89M net expansion (6% rounded; 6.01% unrounded).',
    },
    whyItMatters: {
      eli5: 'A net gain of 89 million does not mean every worker stays in the same chair. Many people may need to shift tasks or jobs.',
      simplified:
        'Focusing only on +89M net growth hides 345M total jobs shifting (23% gross churn). Planning for job transitions matters even when overall hiring looks positive.',
      detailed:
        'Net employment growth (+6.0%) masks structural churn (23.3% gross reallocation = 345M ÷ 1,480M). Note also that these figures represent scaled expectations from 1,568 surveyed large organizations (at least 500 staff globally) rather than guaranteed outcomes, and do not directly represent standalone small-business or informal-sector cohorts.',
    },
    beats: [
      {
        id: 'st01-b1',
        stepIndex: 0,
        kicker: 'Starting point',
        heading: 'The formal jobs baseline (1.48 billion)',
        body: {
          eli5: 'Researchers surveyed 1,568 big employers—not 1.48 billion people directly. Their answers are scaled up to represent about 1.48 billion formal jobs worldwide, roughly half of all jobs.',
          simplified:
            'WEF directly surveyed 1,568 large employers (≥500 staff) and scaled their responses to a baseline estimate of 1.48 billion formal jobs worldwide (~48% of global employment). Small businesses and informal work are not directly represented as standalone survey groups.',
          detailed:
            'Direct survey sample: 1,568 large organizations (Annex p. 108). Scaled employment baseline: 1,480M formal positions (~48% of ~3,010M global employment per ILOSTAT). Because China lacks granular ILOSTAT occupation detail, WEF applies a global-structure multiplier (Annex p. 110; see VL-006).',
        },
        highlightNote: 'Step 1 explains how 1,568 surveyed employers are scaled to a 1.48B formal baseline.',
      },
      {
        id: 'st01-b2',
        stepIndex: 1,
        kicker: 'Expected new roles',
        heading: '217 million jobs expected to be created',
        body: {
          eli5: 'Big employers expect to add about 217 million new positions—equal to roughly 15 out of every 100 covered jobs.',
          simplified:
            'Surveyed employers expect 217M newly created formal roles between 2027 and 2032—about 15% of the covered workforce base.',
          detailed:
            'Published directly in Figure 2.4 (p. 26): 217 million roles created (displayed as 15%; unrounded ratio 217 ÷ 1,480 = 14.66%). Creation spans technology, care, farming, trades, and service occupations.',
        },
        highlightNote: 'Expected creation counts new roles added, not guaranteed hires.',
      },
      {
        id: 'st01-b3',
        stepIndex: 2,
        kicker: 'Expected reductions',
        heading: '128 million jobs expected to be displaced',
        body: {
          eli5: 'At the same time, around 128 million positions could shrink or go away—about 9 out of every 100 covered jobs.',
          simplified:
            'Expected displacement totals 128M formal roles (9% of the base). Displacement can happen through unfilled vacancies and natural turnover, not only layoffs.',
          detailed:
            'Published directly in Figure 2.4 (p. 26): 128 million roles displaced (displayed as 9%; unrounded 128 ÷ 1,480 = 8.65%). Employer projections do not distinguish voluntary attrition from involuntary redundancies.',
        },
        highlightNote: 'Displacement and creation happen simultaneously across different jobs and places.',
      },
      {
        id: 'st01-b4',
        stepIndex: 3,
        kicker: 'Net balance vs total movement',
        heading: '+89 million net growth—but 345 million in motion',
        body: {
          eli5: 'When you subtract 128 million from 217 million, you get +89 million more jobs. Yet 345 million jobs are either opening or closing.',
          simplified:
            'Net change equals +89M (+6% of base). Gross structural churn—adding creations and displacements together—reaches 345M roles, or 23% of the base.',
          detailed:
            'Published net = +89M (6% rounded; 6.01% unrounded). Gross churn = 217M + 128M = 345M (published 23%; unrounded 23.3%). Even a single net gain hides substantial geographic, skill, and occupation reallocation.',
        },
        highlightNote: 'Compare +89M net balance with 345M total roles turning over.',
      },
      {
        id: 'st01-b5',
        stepIndex: 4,
        kicker: 'Keep perspective',
        heading: 'Expectations are not destiny',
        body: {
          eli5: 'These numbers come from what big companies expect today. Real life depends on laws, schools, training, and how fast economies grow.',
          simplified:
            'Employer forecasts reflect current expectations at large firms. Policy choices, economic shocks, and training investments can shift actual outcomes substantially.',
          detailed:
            'Survey cohort: 1,568 large organizations (at least 500 staff) across 55 economies and 28 industries. Informal workers, micro-enterprises, and unprofiled economies cannot be assumed to experience identical churn rates (VL-006).',
        },
        highlightNote: 'Always read 2027–2032 numbers as surveyed expectations—never certainties.',
      },
    ],
    misconception: {
      claim: '“If global jobs grow by 89 million, most workers won’t notice much change.”',
      realityShort: 'Net totals hide 345 million expected role creations and displacements.',
      explanation: {
        eli5: 'Imagine a town where 10 new clinic jobs open and 6 shop jobs close. The town has 4 more jobs, yet 16 positions changed.',
        simplified:
          'Net growth (+89M) offsets losses in one occupation or country against gains in another. An individual worker rarely feels a global average directly.',
        detailed:
          'Because structural churn equals 217M + 128M = 345M (23% of the 1.48B formal base), displacement pressure can be severe in routine clerical roles while growth concentrates elsewhere in care, trades, farming, and digital specialties.',
      },
    },
    scenario: {
      label: 'Illustrative example — not a forecast',
      sectorContext: 'Regional town workforce',
      description: {
        eli5: 'Picture a mid-sized town where a hospital hires extra nurses and builders renovate homes, while a bank branch needs fewer counter clerks. Total town jobs rise, even though some workers must retrain.',
        simplified:
          'Consider a regional economy where expanding healthcare clinics and housing upgrades add jobs while paper-based retail and bank-branch roles shrink. Overall employment grows, yet workers leaving shrinking roles still need clear transition routes.',
        detailed:
          'Educational illustration only (not a WEF local projection): illustrates the conceptual difference between aggregate net balance (creation − displacement) and frictional reallocation (creation + displacement) across non-overlapping occupations.',
      },
      limitationNote: 'No city-level or personal job-loss probability is predicted by the WEF report.',
    },
    supportedTakeaways: [
      'Surveyed employers project 217M created, 128M displaced, and +89M net formal jobs (2027–2032).',
      'Gross structural churn totals 345M roles (~23% of the 1.48B covered formal base).',
      'Net employment growth does not prevent disruption for workers in declining roles or regions.',
    ],
    prohibitedConclusions: [
      'Do not treat +89M net growth as a guaranteed global outcome.',
      'Do not apply these shares equally to small family businesses or informal workers.',
      'Do not confuse 23% gross churn with 23% of workers becoming unemployed.',
    ],
    limitationsNote: {
      eli5: 'Researchers surveyed 1,568 big companies, then scaled those answers to roughly half of the world’s formal jobs. Smaller firms and informal work may look different.',
      simplified:
        'Based on 1,568 surveyed large employers (≥500 staff globally) scaled to ~1.48B formal jobs (~48% of global employment). Small businesses, self-employed workers, and informal sectors are not directly represented as standalone survey cohorts.',
      detailed:
        'See VL-006 (survey scope & sampling thresholds: ≥500 staff globally; ≥100 local staff / ≥20 responses for country profiles with documented exceptions), Figure 2.4 (p. 26), and Annex p. 110 (ILOSTAT benchmark with China global-structure multiplier). Rounding produces 15% − 9% = 6% (unrounded: 14.66% − 8.65% = 6.01%).',
    },
    relatedExplorers: [
      {
        label: 'Global Employment Overview',
        to: '/overview',
        description: 'Explore the 1.48B formal base and interactive arithmetic sandbox.',
      },
      {
        label: 'Jobs Explorer (158 roles)',
        to: '/jobs',
        description: 'See which specific occupations make up creation and displacement.',
      },
    ],
  },

  'ST-02': {
    storyId: 'ST-02',
    sourceContextLabel: 'Chapters 1.1, 2.3 & 5.3 · Figures 2.6, 5.10–5.11 & ADP Box 5.3 (pp. 12, 29, 91–94)',
    openingHook: {
      eli5: 'People often hear that AI will take every job. The report shows a much more mixed story: AI creates some jobs, removes some tasks, and helps with others.',
      simplified:
        'Instead of predicting mass disappearance of jobs, the report points to nearly balanced Generative AI job creation vs displacement, widespread task-level help, and sharp disagreement over what happens next.',
      detailed:
        'While 60% of surveyed employers cite generative and agentic AI as a key macrotrend, Figure 2.6 attributes 18.65M creations against 18.27M displacements (+0.4M net, geometry-estimated). Figure 5.11 reports 79% of covered roles facing active AI deployment, split between augmentation (40%) and end-to-end automation (38%).',
    },
    whyItMatters: {
      eli5: 'Knowing the difference between helping with a task and replacing a whole job helps people prepare calmly.',
      simplified:
        'Workers and employers focus on different angles: employers expect broad productivity gains, while separate employee surveys show more mixed views on day-to-day job security.',
      detailed:
        'Keeping WEF employer expectations (1,568 large organizations) strictly separate from ADP employee sentiment (n = 39,049 across 37 economies, VL-009) prevents false direct comparisons while exposing real expectation gaps.',
    },
    beats: [
      {
        id: 'st02-b1',
        stepIndex: 0,
        kicker: 'Headline trend',
        heading: 'Generative AI is nearly balanced in jobs—so far',
        body: {
          eli5: 'Employers expect new AI tools that write or create things to add about 18.65 million jobs and shrink about 18.27 million jobs—almost a tie overall.',
          simplified:
            'Generative and agentic AI is cited by 60% of surveyed employers, yet attributed creations (18.65M) and displacements (18.27M) nearly cancel out globally.',
          detailed:
            'Figure 2.6 (p. 29, vector-geometry-estimated bars): +18.65M created vs −18.27M displaced (published net +0.4M). Remember: near-zero global net does not prevent large shifts inside specific clerical or technical roles.',
        },
        highlightNote: 'Toggle between GenAI job balance and deployment depth below.',
      },
      {
        id: 'st02-b2',
        stepIndex: 1,
        kicker: 'How AI is actually used',
        heading: 'Task help vs full workflow automation',
        body: {
          eli5: 'Most plans involve AI helping a person do parts of their job, or running steps while a human checks the work.',
          simplified:
            'Out of covered roles with a 2032 plan, 40% emphasize task or workflow augmentation and 22% emphasize automation with regular human oversight—far more than limited-oversight automation (16%).',
          detailed:
            'Figure 5.11 (p. 92, PDF sums to 99% due to rounding, VL-013): 16% too early to say, 4% no/limited deployment, 15% task-level augmentation, 25% workflow-level augmentation, 22% end-to-end automation with regular human oversight, 16% limited intervention, 1% other.',
        },
        highlightNote: 'Published segment percentages sum to 99% in the source PDF—never forced to 100%.',
      },
      {
        id: 'st02-b3',
        stepIndex: 2,
        kicker: 'Productivity expectations',
        heading: 'Employers expect output gains across most roles',
        body: {
          eli5: 'About 7 out of 10 covered jobs are expected to get a productivity boost from AI over the next five years.',
          simplified:
            'Surveyed employers expect productivity increases in 71% of covered roles (30% up by more than 10%), while 12% stay flat, 7% decrease, and 10% are not measured.',
          detailed:
            'Figure 5.10 (p. 91; ">5% decrease" segment geometry-estimated at 3%): 3% dec >5%, 4% dec 1–5%, 12% within ±1%, 18% inc 1–5%, 23% inc 5–10%, 30% inc >10%, 10% not measured (sum = 100%).',
        },
        highlightNote: 'Productivity expectations measure employer outlook, not proven realized output.',
      },
      {
        id: 'st02-b4',
        stepIndex: 3,
        kicker: 'Two separate lenses',
        heading: 'Employer views vs separate worker survey',
        body: {
          eli5: 'In a different survey of 39,049 everyday workers (ADP), about half said AI helps them get more done—less upbeat than bosses.',
          simplified:
            'An independent ADP employee survey (Box 5.3) reports 51% of workers expecting AI productivity gains—useful context, though it uses a different sample and question than WEF.',
          detailed:
            'External partner isolation rule (VL-009): ADP Global Workforce Survey (n = 39,049 employees, 37 economies) is NOT directly comparable percentage-point-by-percentage-point with WEF’s weighted role shares (1,568 large employers).',
        },
        highlightNote: 'Partner studies are always shown separately from core WEF role metrics.',
      },
      {
        id: 'st02-b5',
        stepIndex: 4,
        kicker: 'Bottom line',
        heading: 'Uncertainty remains part of the story',
        body: {
          eli5: 'For roughly 1 in 6 jobs, even big companies say it is simply too early to tell how AI will change work by 2032.',
          simplified:
            'With 16% of roles marked “too early to say” and 10% having unmeasured productivity impact, AI forecasts carry wide genuine uncertainty.',
          detailed:
            'Combined with machine-translated coding caveats for open-ended tasks (VL-007) and non-observed adoption curves, AI’s 2032 workplace footprint depends on governance, training, oversight, and task redesign.',
        },
        highlightNote: '16% “too early to say” is an honest finding, not a gap to erase.',
      },
    ],
    misconception: {
      claim: '“AI replaces entire jobs all at once.”',
      realityShort: 'Most deployments reshape selected tasks or keep humans in the loop.',
      explanation: {
        eli5: 'Even inside offices, AI usually drafts notes or sorts forms while people decide, check mistakes, and talk to customers.',
        simplified:
          'Figure 5.11 shows augmentation (40%) plus human-overseen automation (22%) together account for 62% of covered roles—far larger than limited-intervention automation (16%).',
        detailed:
          'Task-level redeployment does not eliminate restructuring risk—especially for entry-level or routine roles—but it contradicts claims of universal job eradication.',
      },
    },
    scenario: {
      label: 'Illustrative example — not a forecast',
      sectorContext: 'Municipal clinic & local bakery',
      description: {
        eli5: 'A clinic receptionist uses software that transcribes appointment requests so they spend less time typing and more time welcoming nervous patients. Meanwhile, a baker still kneads, checks ovens, and greets regulars by hand.',
        simplified:
          'A community health desk may rely on automated transcription to draft intake forms while nurses review symptoms directly. In physically grounded jobs like baking or plumbing, digital tools touch scheduling and billing first rather than hands-on craft.',
        detailed:
          'Illustrative cross-sector comparison (not a WEF time-motion measurement): distinguishes digital documentation tasks from physical, relational, and safety-critical duties.',
      },
      limitationNote: 'Does not assign a job-loss percentage to any individual worker or workplace.',
    },
    supportedTakeaways: [
      'Generative AI is cited by 60% of surveyed employers, with near-balanced attributed job totals (+18.65M vs −18.27M).',
      'Augmentation (40%) and human-overseen automation (22%) outweigh limited-intervention automation (16%).',
      'Separate worker surveys (ADP) must be interpreted independently from WEF employer role shares.',
    ],
    prohibitedConclusions: [
      'Do not claim AI will take everyone’s job—or that zero jobs will be lost.',
      'Do not merge ADP employee percentages with WEF weighted role shares into one delta.',
      'Do not treat Figure 5.11’s 99% rounded sum as missing data that should be forced to 100%.',
    ],
    limitationsNote: {
      eli5: 'These numbers reflect what companies expect right now, and even they are unsure about 1 in 6 jobs.',
      simplified:
        'Combines WEF employer expectations (with geometry-estimated Fig 2.6 bars) and an isolated external partner survey (ADP).',
      detailed:
        'VL-004 (unattributed churn / missing coverage), VL-007 (AI task coding limits), VL-009 (ADP partner isolation), VL-013 (99% PDF rounding sum).',
    },
    relatedExplorers: [
      {
        label: 'AI & Automation Explorer',
        to: '/ai',
        description: 'Inspect all 14 emerging AI task categories and deployment depth models.',
      },
      {
        label: 'Macrotrends Explorer',
        to: '/trends',
        description: 'Compare AI alongside climate, demographics, and economic forces.',
      },
    ],
  },

  'ST-03': {
    storyId: 'ST-03',
    sourceContextLabel: 'Chapter 2.1 · Figures 2.2 & 2.3 (pp. 23–25)',
    openingHook: {
      eli5: 'Some jobs—like store cashiers and office typing clerks—are expected to need fewer workers over the next five years.',
      simplified:
        'Expected declines cluster in routine record-keeping, checkout, and repetitive customer-support tasks. Still, shrinking overall numbers do not mean every person in those roles loses work.',
      detailed:
        'Among 158 canonical Part I occupations, Figure 2.3 highlights Cashiers (−11.0M, −15.54%), Material-recording and stock-keeping clerks (−5.2M, −24.63%), Administrative assistants (−5.1M, −21.64%), Customer service workers (−2.6M, −15.81%), and Accounting/bookkeeping clerks (−2.0M, −20.9%).',
    },
    whyItMatters: {
      eli5: 'Understanding why a job shrinks helps communities plan retraining and fair support ahead of time.',
      simplified:
        'Knowing both percentage drop and total people affected distinguishes small niche declines from massive frontline roles like retail checkouts.',
      detailed:
        'Percentage contraction rates (Fig 2.2) measure relative decline within each role, while absolute headcount estimates (Fig 2.3) capture total formal volume exposed to self-service, workflow automation, and digitization.',
    },
    beats: [
      {
        id: 'st03-b1',
        stepIndex: 0,
        kicker: 'Where declines concentrate',
        heading: 'Routine clerical and checkout work leads volume losses',
        body: {
          eli5: 'Jobs that mostly repeat the same counting, typing, or checkout steps face the biggest total drops.',
          simplified:
            'Cashiers (−11.0M), stock-keeping clerks (−5.2M), and administrative assistants (−5.1M) account for the largest projected absolute declines in Figure 2.3.',
          detailed:
            'Published Figure 2.3 net volume estimates (mixed precision where bar components use vector geometry; see VL-005). Volume declines reflect large base employment multiplied by negative employer outlook.',
        },
        highlightNote: 'Toggle between Total Jobs Lost (M) and Decline Rate (%) below.',
      },
      {
        id: 'st03-b2',
        stepIndex: 1,
        kicker: 'Percentage vs headcount',
        heading: 'A sharp percentage drop can affect fewer people',
        body: {
          eli5: 'A small office role shrinking by a big slice may still lose fewer jobs than a huge retail job shrinking by a smaller slice.',
          simplified:
            'Compare Material-recording clerks (−24.63%, −5.2M) with Cashiers (−15.54%, −11.0M): a smaller percentage fall removes more than twice as many total positions.',
          detailed:
            'Ranking exclusively by percentage drop overstates niche roles while masking mass-employment retail and clerical sectors. Always inspect both views together (see ST-12 for growth comparisons).',
        },
        highlightNote: 'Base workforce size separates percentage speed from total people impacted.',
      },
      {
        id: 'st03-b3',
        stepIndex: 2,
        kicker: 'Why shrinkage happens',
        heading: 'Not only AI: self-service, digital forms & cost pressure',
        body: {
          eli5: 'Self-checkout kiosks, online banking, and phone apps have been reshaping errands for years—AI speeds some of that up.',
          simplified:
            'Declines reflect converging forces: software automation, online customer portals, tighter budgets, and supply-chain tools—not artificial intelligence alone.',
          detailed:
            'Macrotrend attribution (Chapter 2.3) links clerical and retail contraction to both digital automation and macroeconomic cost-reduction pressures alongside demographic shifts.',
        },
        highlightNote: 'Multiple forces overlap whenever an occupation contracts.',
      },
      {
        id: 'st03-b4',
        stepIndex: 3,
        kicker: 'People vs job titles',
        heading: 'Shrinking role ≠ zero hiring',
        body: {
          eli5: 'Even if a store needs fewer cashiers overall, some stores still hire when workers move on or retire.',
          simplified:
            'A projected −15% decline leaves ~85% of covered positions intact in 2032, plus replacement hiring when existing workers change roles or retire.',
          detailed:
            'WEF tracks net 2027→2032 role projections, not individual dismissal notices. Retirements, internal redeployments, and adjacent skill transitions (Chapter 4, ST-09) all cushion turnover.',
        },
        highlightNote: '85% remaining is still a very large active workforce.',
      },
    ],
    misconception: {
      claim: '“If a job is labeled declining, everyone in that field will lose their livelihood by 2032.”',
      realityShort: 'Most positions remain active—and many transitions occur via turnover or task shifts.',
      explanation: {
        eli5: 'Even cashiers—the largest shrinking group—still keep more than 8 out of 10 jobs in the report’s math.',
        simplified:
          'Net −15.5% does not mean −100%. Employers still need people for complex customer help, floor management, and exception handling.',
        detailed:
          'Published net contraction reflects aggregate formal-employer expectations across 55 economies. Local demand, ageing populations, and service standards create wide regional variation.',
      },
    },
    scenario: {
      label: 'Illustrative example — not a forecast',
      sectorContext: 'Neighborhood supermarket',
      description: {
        eli5: 'A grocery store adds self-checkout lanes. Instead of running four cash registers all day, two workers now help shoppers with tricky scans, manage pickup orders, and restock shelves.',
        simplified:
          'As self-service kiosks handle routine scans, grocery stores shift fewer hours toward fixed registers and more toward order fulfillment, customer assistance, and inventory quality checks.',
        detailed:
          'Educational example (not an employer-specific staffing plan): illustrates how declining formal headcount coexists with task redesign inside everyday retail.',
      },
      limitationNote: 'Local store staffing depends on community needs, regulations, and wages.',
    },
    supportedTakeaways: [
      'Cashiers (−11.0M), stock clerks (−5.2M), and admin assistants (−5.1M) show the largest volume declines.',
      'Percentage drop rates and absolute job volumes tell very different stories.',
      'A declining role still retains the majority of its workforce through 2032.',
    ],
    prohibitedConclusions: [
      'Do not read declining projections as guaranteed layoffs for every worker in the role.',
      'Do not attribute every shrinking clerical or retail job solely to generative AI.',
      'Do not ignore local variation across countries and store formats.',
    ],
    limitationsNote: {
      eli5: 'Some bar lengths in the report were measured carefully rather than printed as exact numbers.',
      simplified:
        'Absolute volume bars combine published net labels with geometry-estimated creation/displacement splits (VL-005).',
      detailed:
        'Covers formal large-employer projections (VL-006). Informal retail vendors and micro-enterprises follow different economic dynamics.',
    },
    relatedExplorers: [
      {
        label: 'Declining Occupations',
        to: '/jobs?outlook=declining',
        description: 'Filter and sort all projected declining roles by % and millions.',
      },
      {
        label: 'Career Transitions Explorer',
        to: '/transitions',
        description: 'See modeled pathway tiers for 27 declining origin occupations.',
      },
    ],
  },

  'ST-04': {
    storyId: 'ST-04',
    sourceContextLabel: 'Chapters 1.1 & 2.3 · Figure 2.5 (pp. 12–13, 28)',
    openingHook: {
      eli5: 'AI gets most of the news, yet aging populations, clean energy, rising costs, and global trade also push companies to hire or reorganize.',
      simplified:
        'The report tracks 25 macrotrends grouped into five big families. Technology leads headline job churn, while demographics and climate deliver some of the cleanest net job gains.',
      detailed:
        'Figure 2.5 (p. 28) attributes formal job shifts across five families: Technology (75M created / 52M displaced / +23M net), Demographics (33M / 11M / +22M), Geopolitics (21M / 5M / +16M), Macroeconomic context (10M / 11M / −1M), and Climate & energy (11M / ~1M / +10M). Note that 116M gross churn cannot be attributed to single trends (VL-007).',
    },
    whyItMatters: {
      eli5: 'Watching only AI would miss why nurses, solar installers, and farm workers are in strong demand.',
      simplified:
        'Understanding all five forces explains why hiring grows in healthcare, construction, and energy even when technology dominates office headlines.',
      detailed:
        'Evaluating net balance alongside gross churn reveals that technology drives high disruption (127M gross), whereas demographics (+22M net on 44M gross) and climate (+10M net on ~12M gross) skew heavily positive.',
    },
    beats: [
      {
        id: 'st04-b1',
        stepIndex: 0,
        kicker: 'Five forces together',
        heading: 'Technology is the biggest wave—not the only one',
        body: {
          eli5: 'Nearly 9 out of 10 big companies pick at least one technology trend. Still, half also pick money pressures or changing age groups.',
          simplified:
            '89% of surveyed employers cite technology trends, 54% cite demographics, 50% cite macroeconomic conditions, and 39% cite climate and energy shifts.',
          detailed:
            'Chapter 1.1 (p. 12): aggregate family citation share for Geopolitics is not printed in prose (left blank/unavailable rather than estimated). Multi-select shares overlap.',
        },
        highlightNote: 'Switch between Net Jobs (+M) and Total Churn (M) below.',
      },
      {
        id: 'st04-b2',
        stepIndex: 1,
        kicker: 'High churn vs net gain',
        heading: 'Technology adds 75M—and removes 52M',
        body: {
          eli5: 'Technology creates a lot of new jobs, but it also shrinks a lot of older ones. Overall it adds about +23 million more jobs.',
          simplified:
            'Technological transformation generates 75M creations and 52M displacements (+23M net). Its gross churn (127M) dwarfs every other family.',
          detailed:
            'Figure 2.5 (p. 28): Technology accounts for ~37% of total formal gross churn, creating +23M net despite massive simultaneous role displacement.',
        },
        highlightNote: 'Compare Tech (+23M net) with Demographics (+22M net).',
      },
      {
        id: 'st04-b3',
        stepIndex: 2,
        kicker: 'Quiet engines of growth',
        heading: 'Demographics and climate skew overwhelmingly positive',
        body: {
          eli5: 'As people live longer and countries build cleaner power grids, companies hire nurses, builders, and technicians with far fewer job losses.',
          simplified:
            'Demographics (+22M net: 33M created vs 11M displaced) and Climate & energy (+10M net: 11M created vs ~1M displaced) drive steadier net expansion.',
          detailed:
            'Figure 2.5 exact values: Climate & energy = 11M created, 0.994M displaced (~1M), +10M net. Macroeconomics is the lone negative family (−1M net: 10M created, 11M displaced).',
        },
        highlightNote: 'Clean energy shows the highest creation-to-displacement ratio among all 5 families.',
      },
      {
        id: 'st04-b4',
        stepIndex: 3,
        kicker: 'What remains unattributed',
        heading: 'Some change cannot be pinned on one single force',
        body: {
          eli5: 'Real companies deal with costs, tech, weather, and hiring all at once—so the report leaves part of the change unsplit.',
          simplified:
            '116M of total gross churn (19M net) could not be linked to a single trend because fewer than 3 respondents reported the same pairing.',
          detailed:
            'Methodological honesty rule (VL-007): forcing the five families to sum to 345M would fabricate causal attributions unsupported by the underlying survey responses.',
        },
        highlightNote: 'Always leave overlapping or unattributed totals explicitly noted.',
      },
    ],
    misconception: {
      claim: '“Artificial intelligence is basically the only reason jobs are changing.”',
      realityShort: 'Demographics (+22M net) nearly matches Technology (+23M net).',
      explanation: {
        eli5: 'An aging population needs more nurses and care helpers even without any new computers.',
        simplified:
          'Combined, Demographics, Geopolitics, and Climate & energy add +48M net attributed jobs—more than double Technology’s +23M net balance.',
        detailed:
          'Figure 2.5 demonstrates why single-factor workforce forecasts fail: aging societies, trade realignment, cost inflation, and decarbonization reshape distinct sectors concurrently.',
      },
    },
    scenario: {
      label: 'Illustrative example — not a forecast',
      sectorContext: 'Regional power utility & community clinic',
      description: {
        eli5: 'A town replaces an old fuel line with solar panels and heat pumps while its clinic opens a senior-care wing. Both projects hire electricians, plumbers, and caregivers—driven by climate and aging, not just apps.',
        simplified:
          'When energy upgrades and aging demographics arrive together, demand rises for electrical trades, HVAC installers, and healthcare staff alongside digital monitoring tools.',
        detailed:
          'Conceptual illustration (not a regional WEF dataset): shows how non-technological macrotrend families generate net hiring in physical and care-oriented roles.',
      },
      limitationNote: 'Macrotrend family attribution cannot sum cleanly across overlapping trends.',
    },
    supportedTakeaways: [
      'Technology drives the largest churn (75M created, 52M displaced, +23M net).',
      'Demographics (+22M net) nearly equals Technology (+23M net) with far lower displacement.',
      'Climate & energy adds +10M net jobs against ~1M displaced.',
    ],
    prohibitedConclusions: [
      'Do not treat the five macrotrend families as mutually exclusive causes.',
      'Do not claim the 5 family totals add up to 100% of the 345M global churn.',
      'Do not invent a headline citation percentage for Geopolitics (omitted in prose).',
    ],
    limitationsNote: {
      eli5: 'The report does not print one combined percentage for geopolitics, and leaves mixed causes unsplit.',
      simplified:
        '116M gross churn (19M net) stays unattributed due to sparse respondent pairs (<3). Aggregate geopolitics citation share is omitted in source prose.',
      detailed:
        'See VL-006 (survey scope) and VL-007 (single-trend attribution limits and missing aggregate geopolitics share).',
    },
    relatedExplorers: [
      {
        label: 'Forces of Change (25 Macrotrends)',
        to: '/trends',
        description: 'Inspect every individual macrotrend and co-occurrence pairing.',
      },
      {
        label: 'Industries Explorer',
        to: '/industries',
        description: 'See which trends hit care, energy, farming, and manufacturing hardest.',
      },
    ],
  },

  'ST-05': {
    storyId: 'ST-05',
    sourceContextLabel: 'Chapter 3.6 · Figure 3.15 (p. 58)',
    openingHook: {
      eli5: 'Imagine 100 workers standing in a room. By 2032, most of them will need new skills—and some may not get the training employers think they need.',
      simplified:
        'Figure 3.15 translates employer training plans into an intuitive 100-worker snapshot: 36 unchanged, 31 upskilled in post, 19 reskilled and redeployed, and 14 unlikely to receive required training.',
      detailed:
        'Out of every 100 covered workers across surveyed large employers (≥500 staff), 64 are expected to require formal training between 2027 and 2032. Of those 64, employers expect to reach 50 (31+19) and expect 14 to remain unreached—a derived conditional share of 21.9% (14 ÷ 64).',
    },
    whyItMatters: {
      eli5: 'That gap of 14 workers shows why training access matters just as much as knowing which skills are popular.',
      simplified:
        'Two different denominators tell the story clearly: 14% of ALL 100 covered workers vs 21.9% of the 64 workers who actually NEED training.',
      detailed:
        'Separating unconditional workforce share (14 per 100) from conditional unmet need (14 ÷ 64 = 21.9%) prevents misreporting employer training shortfalls.',
    },
    beats: [
      {
        id: 'st05-b1',
        stepIndex: 0,
        kicker: 'Group 1 of 4',
        heading: '36 workers: no formal training expected',
        body: {
          eli5: '36 out of 100 workers are expected to keep doing their current job without needing formal retraining.',
          simplified:
            'Surveyed employers expect 36% of covered staff to continue through 2032 without formal upskilling or reskilling requirements.',
          detailed:
            'Published directly in Figure 3.15 (p. 58). Reflects employer forecasts for formal roles—not individual worker skill audits or informal adaptation.',
        },
        highlightNote: 'Click any group below—or step through—to highlight those workers in the 100-dot grid.',
      },
      {
        id: 'st05-b2',
        stepIndex: 1,
        kicker: 'Group 2 of 4',
        heading: '31 workers: upskilled in their current role',
        body: {
          eli5: '31 workers learn updated tools and methods so they can stay in the same job.',
          simplified:
            'Upskilling in post (31 per 100) is the largest training pathway—refreshing duties rather than switching job titles.',
          detailed:
            'Published in Figure 3.15 (p. 58). Represents planned/expected employer training, not guaranteed course completion or wage progression.',
        },
        highlightNote: 'Upskilling deepens skills inside an existing occupation.',
      },
      {
        id: 'st05-b3',
        stepIndex: 2,
        kicker: 'Group 3 of 4',
        heading: '19 workers: reskilled and moved to a new role',
        body: {
          eli5: '19 workers learn brand-new skills so they can move into a different job inside the same company.',
          simplified:
            'Internal reskilling and redeployment covers 19 out of 100 workers—helping organizations move talent from shrinking tasks to growing teams.',
          detailed:
            'Published in Figure 3.15 (p. 58). Measures expected internal redeployment inside large employers; distinct from external job changes.',
        },
        highlightNote: 'Together, 31 + 19 = 50 workers expected to receive training.',
      },
      {
        id: 'st05-b4',
        stepIndex: 3,
        kicker: 'Group 4 of 4',
        heading: '14 workers: needing training, unlikely to get it',
        body: {
          eli5: '14 workers are expected to need new skills, yet employers say they are unlikely to receive that training.',
          simplified:
            'That is 14% of all 100 workers—or 21.9% of the 64 workers who actually need training. This gap highlights who could be left behind without public or outside support.',
          detailed:
            'Published count = 14 per 100 covered workers. Derived conditional gap = 14 ÷ (31 + 19 + 14) = 21.9% (labeled separately as derived, never published verbatim as 21.9%).',
        },
        highlightNote: '14 of 100 overall = 21.9% of the 64 workers needing training.',
      },
      {
        id: 'st05-b5',
        stepIndex: 4,
        kicker: 'Keep perspective',
        heading: 'What a 100-worker chart leaves out',
        body: {
          eli5: 'This picture only represents workers covered by large companies. Training access may differ for freelancers, small businesses, part-time workers, and people between jobs, and this chart does not measure outcomes for those groups.',
          simplified:
            'Employer expectations reflect formal workforce shares scaled from large organizations (≥500 staff globally). Outcomes for freelancers, SMEs, and job seekers between roles are not directly measured here.',
          detailed:
            'Sector breakdowns in Figure 3.16 (p. 59) also vary by PDF rounding (99%–101%, VL-013) and show differing access expectations across industries. Direct survey coverage does not establish separate training rates for micro-enterprises or non-employer workers.',
        },
        highlightNote: 'Expectations ≠ guaranteed training seats.',
      },
    ],
    misconception: {
      claim: '“If employers plan to train half of workers, the training problem is basically solved.”',
      realityShort: '14 out of 64 workers needing training—over 1 in 5—are still expected to miss out.',
      explanation: {
        eli5: 'If 64 people need swimming lessons and only 50 get a teacher, 14 people are left at the edge of the pool.',
        simplified:
          'Even at large firms with budgets, employers project leaving 21.9% of training-needed workers unreached by 2032.',
        detailed:
          'Note that this unmet share (14/64) excludes external unemployed workers and informal workers who have no employer sponsor at all.',
      },
    },
    scenario: {
      label: 'Illustrative example — not a forecast',
      sectorContext: 'Regional logistics & warehouse hub (100 staff)',
      description: {
        eli5: 'Out of 100 warehouse staff, 36 keep doing familiar packing duties, 31 learn a new barcode scanner system, 19 retrain to coordinate delivery routes, and 14 need digital skills but have no scheduled class yet.',
        simplified:
          'Think of a 100-person distribution hub adopting new tracking software: roughly a third keep familiar workflows, half get role updates or cross-training, and a noticeable minority risk missing formal instruction unless local colleges or union programs step in.',
        detailed:
          'Illustrative metaphor applying Figure 3.15’s global proportions to a single facility for comprehension only; actual site shares vary sharply by company and sector (see Fig 3.16).',
      },
      limitationNote: 'Global averages do not predict any single employer’s training plan.',
    },
    supportedTakeaways: [
      'Per 100 covered workers: 36 unchanged, 31 upskilled, 19 reskilled & redeployed, 14 unlikely to receive required training.',
      '64 of 100 workers are expected to need formal training through 2032.',
      'Among those 64 workers, 14 (derived 21.9%) are expected to go unreached.',
    ],
    prohibitedConclusions: [
      'Do not say “21.9% of all workers won’t be trained”—that denominator is 64, not 100.',
      'Do not treat planned employer training as completed learning or guaranteed job security.',
      'Do not assume small businesses offer identical training coverage as large firms.',
    ],
    limitationsNote: {
      eli5: 'These numbers come from what big companies expect for their workers—this chart does not measure outcomes for freelancers or people currently looking for work.',
      simplified:
        'Scaled expectations from surveyed large employers (≥500 employees). Conditional unmet rate (21.9%) is calculated from published integer counts (14 ÷ 64).',
      detailed:
        'Figure 3.15 (p. 58); see VL-006 (large-employer survey scope). Explore sector variation in Figure 3.16 on /workforce.',
    },
    relatedExplorers: [
      {
        label: '100-Worker Training Explorer',
        to: '/workforce#training-100',
        description: 'Compare Figure 3.15 globally and Figure 3.16 across industries.',
      },
      {
        label: 'Skills Explorer',
        to: '/skills',
        description: 'See which specific skills are driving retraining demand.',
      },
    ],
  },

  'ST-06': {
    storyId: 'ST-06',
    sourceContextLabel: 'Chapters 3.1, 3.6 & Box 3.5 · Figure 3.17 (pp. 44–60)',
    openingHook: {
      eli5: 'Companies say 4 out of 10 core job skills are changing—yet training takes time to pay off, and hiring skilled people already feels hard.',
      simplified:
        'Skills scarcity comes from three pressures colliding: rapid 40% core skill disruption, multi-month training payback windows (54% take 6+ months), and uneven hiring pipelines across sectors.',
      detailed:
        'Employers estimate 40% of existing core workplace skills will be disrupted by 2032 (average share remaining unchanged = 60%). Figure 3.17 shows 34% expecting training ROI within 6–12 months and 20% over 1 year (54% combined ≥6 months; 13% difficult to assess). US Indeed job postings (Box 3.5, isolated partner sample) show training mentions peaking at 8.4% in 2024.',
    },
    whyItMatters: {
      eli5: 'When training takes months to pay back, some bosses hesitate to start—even when they really need skilled staff.',
      simplified:
        'Short-term budgeting explains part of the skills gap: waiting 6 to 12+ months for payoff discourages investment unless firms pair training with clear pathways.',
      detailed:
        'Keeping core WEF metrics distinct from isolated US-only Indeed job-posting shares (VL-009) clarifies where global survey evidence ends and single-country labour-market snapshots begin.',
    },
    beats: [
      {
        id: 'st06-b1',
        stepIndex: 0,
        kicker: 'Changing core skills',
        heading: 'Fast-rising skills lead both tech and people domains',
        body: {
          eli5: 'AI basics, adapting to change, problem-solving, and cybersecurity are all climbing up employers’ wish lists.',
          simplified:
            'AI literacy (82% increasing use), AI/automation/data (80%), cybersecurity (68%), tech literacy excluding AI (64%), and resilience (63%) top rising skill demand.',
          detailed:
            'Derived from DS-SKILLS (Chapter 3.1): compares share selecting a skill as core in 2027 against share expecting increasing use through 2032.',
        },
        highlightNote: 'Toggle Core Today (2027) vs Rising Demand (2027–2032) below.',
      },
      {
        id: 'st06-b2',
        stepIndex: 1,
        kicker: 'Why training stalls',
        heading: '54% expect training payback to take 6 months or longer',
        body: {
          eli5: 'Teaching new skills rarely pays off next week. Most companies wait half a year—or more than a full year—to see the benefit.',
          simplified:
            'In Figure 3.17, 34% of surveyed employers expect training ROI in 6–12 months and 20% expect over 1 year. Another 13% find ROI difficult to assess.',
          detailed:
            'Sum: 3% (within 1 mo) + 11% (1–3 mo) + 19% (3–6 mo) + 34% (6–12 mo) + 20% (>1 yr) + 13% (difficult to assess) = 100%.',
        },
        highlightNote: 'Switch to the Training Payback (ROI) view in the interactive chart.',
      },
      {
        id: 'st06-b3',
        stepIndex: 2,
        kicker: 'External context (US only)',
        heading: 'Job ads that offer training vary widely by occupation',
        body: {
          eli5: 'In US job ads studied by Indeed, 31% of security ads mention training—while only 1% of tech ads do.',
          simplified:
            'Separate Indeed data (Box 3.5, US postings only) reports training mentions rising from 3.2% (2018) to 8.4% (2024 peak) and 8.0% (mid-2026)—with large gaps between low-AI-exposure (10.1%) and high-AI-exposure (3.9%) postings.',
          detailed:
            'External partner isolation (VL-009): US-only Indeed job postings measure explicit training language inside ads, not total employer spending or global informal training.',
        },
        highlightNote: 'Switch to US Job-Posting Context to view Indeed Box 3.5 isolated.',
      },
      {
        id: 'st06-b4',
        stepIndex: 3,
        kicker: 'Closing the loop',
        heading: 'Hiring alone cannot outrun a shared shortage',
        body: {
          eli5: 'If every business tries to hire already-trained workers instead of teaching them, everyone fights over the same small group.',
          simplified:
            'When 40% of core skills shift while training lags, combining internal upskilling, vocational programs, and clearer skills-based hiring matters more than poaching.',
          detailed:
            'Historical skill disruption comparisons carry definition caveats (VL-021: 2023/2025/2027 edition wording shifts)—compare direction cautiously.',
        },
        highlightNote: 'Compare edition definitions before treating historical disruption lines as exact.',
      },
    ],
    misconception: {
      claim: '“Employers struggle to hire solely because schools don’t teach enough coding.”',
      realityShort: 'Long ROI timelines, shifting non-tech skills, and scarce ad-level training all contribute.',
      explanation: {
        eli5: 'A company may need reliability, teamwork, safety habits, and months of on-the-job practice—not just a computer class.',
        simplified:
          'Figure 3.17 shows payback takes 6+ months for 54% of firms, and US postings in lower-AI-exposure jobs mention training far more often than tech ads.',
        detailed:
          'Multiple structural bottlenecks interact: training ROI horizons, internal assessment gaps, regional labour supply, and employer willingness to train novices.',
      },
    },
    scenario: {
      label: 'Illustrative example — not a forecast',
      sectorContext: 'Local electrical & solar contracting crew',
      description: {
        eli5: 'A small solar crew wants two new installers right away. Fully licensed workers are hard to find, and teaching a newcomer safely takes six to twelve months of paid practice.',
        simplified:
          'A contractor expanding into battery storage faces a classic timing mismatch: ready-made talent is scarce, while training an apprentice through safety codes and field work takes half a year or more to break even.',
        detailed:
          'Illustrative example (not an employer-level ROI calculation): shows how payback lag operates identically across skilled trades as well as digital services.',
      },
      limitationNote: 'ROI payback shares represent employer judgment, not audited financial returns.',
    },
    supportedTakeaways: [
      '40% of core workplace skills are projected to be disrupted on average by 2032.',
      '54% of employers expect training ROI to take 6 months or longer (34% 6–12 mo; 20% >1 yr).',
      'US Indeed postings (isolated sample) show far more training mentions in security (31%) than tech roles (1%).',
    ],
    prohibitedConclusions: [
      'Do not generalize US-only Indeed job-posting percentages to the global workforce.',
      'Do not treat 6–12 month ROI expectations as guaranteed financial returns.',
      'Do not ignore definition shifts between earlier report editions (VL-021).',
    ],
    limitationsNote: {
      eli5: 'Indeed’s job-ad chart only counts US ads, not the whole world.',
      simplified:
        'Blends global WEF employer expectations with isolated US Indeed job-posting data (Box 3.5).',
      detailed:
        'VL-006 (survey scope), VL-009 (Indeed US-only sample isolation), VL-021 (historical edition metric comparison note).',
    },
    relatedExplorers: [
      {
        label: 'Skills Explorer (34 Skills)',
        to: '/skills',
        description: 'Explore core 2027 vs rising 2032 shares and regional heatmaps.',
      },
      {
        label: 'Workforce Training & ROI',
        to: '/workforce',
        description: 'See ROI payback alongside industry training shares.',
      },
    ],
  },

  'ST-07': {
    storyId: 'ST-07',
    sourceContextLabel: 'Chapters 2, 5.3 & Part II Profiles (pp. 24–25, 89–95)',
    openingHook: {
      eli5: 'AI doesn’t only show up in software offices. It can also help with charts in hospitals, schedules on building sites, and weather alerts on farms.',
      simplified:
        'Work transforms differently in physical frontline jobs versus digital ones—yet both face meaningful skill disruption and paperwork shifts.',
      detailed:
        'Comparing Part II sector summaries (`sectorExplorerIndex.json`): Healthcare (26% churn, 40% skill disruption, 49% upskilling), Care/personal/social services (34%, 39%, 46%), Construction & built environment (21%, 38%, 46%), and Agriculture/food (19%, 40%, 49%) sit alongside IT Services (23% churn, 43% disruption, 52% upskilling).',
    },
    whyItMatters: {
      eli5: 'Almost everyone wonders whether their own kind of work is affected—not just people sitting at desks.',
      simplified:
        'Seeing physical and digital sectors side by side shows that no sector stands completely still, even when hands-on duties remain irreplaceable.',
      detailed:
        'Sector indices aggregate surveyed employer expectations across constituent firms (≥20 responses per industry; multi-sector firms may respond across up to 3 sectors; VL-002 forbids inventing missing headcounts).',
    },
    beats: [
      {
        id: 'st07-b1',
        stepIndex: 0,
        kicker: 'Digital vs hands-on',
        heading: 'Skill disruption hits almost every sector near 38%–43%',
        body: {
          eli5: 'Whether you fix machines, teach kids, care for patients, or write code, roughly 4 out of 10 job skills are expected to change.',
          simplified:
            'Core skill disruption stays remarkably tight across frontline and digital sectors: Construction (38%), Care (39%), Healthcare & Agriculture (40%), Retail (42%), and IT Services (43%).',
          detailed:
            'From validated `sectorExplorerIndex.json`: skill disruption equals 100% − % of existing core skills remaining unchanged (distinct denominator from employer count).',
        },
        highlightNote: 'Switch between Labour Churn (%), Skill Disruption (%), and Upskilling (%) below.',
      },
      {
        id: 'st07-b2',
        stepIndex: 1,
        kicker: 'Where churn feels biggest',
        heading: 'Care and healthcare churn exceeds IT services',
        body: {
          eli5: 'Care services and hospitals expect even more job turnover and growth than software companies.',
          simplified:
            'Care, personal & social services reports 34% labour churn and Healthcare 26%, compared with 23% in Information & Technology Services.',
          detailed:
            'High churn in care combines strong hiring demand (aging demographics) with role reshaping—it does NOT mean care jobs are being replaced by robots.',
        },
        highlightNote: 'High churn can come from expansion as well as contraction.',
      },
      {
        id: 'st07-b3',
        stepIndex: 2,
        kicker: 'Paperwork vs presence',
        heading: 'Technology touches paperwork before human presence',
        body: {
          eli5: 'In a hospital or workshop, tools help draft notes and plan shifts—while comforting a patient or wiring a room still needs a person.',
          simplified:
            'Task-level augmentation focuses on documentation, scheduling, and diagnostics support, keeping physical craft and human judgment central.',
          detailed:
            'Remember VL-007: emerging AI task categories are derived from open-ended employer text (47% machine-translated) and indicate qualitative direction rather than task-hour percentages.',
        },
        highlightNote: 'No sector-level headcounts are invented where the report omits them (VL-002).',
      },
      {
        id: 'st07-b4',
        stepIndex: 3,
        kicker: 'Training plans align closely',
        heading: 'Nearly half of covered staff across sectors need training',
        body: {
          eli5: 'From farms to factories to software teams, bosses expect to retrain roughly half of their staff.',
          simplified:
            'Planned upskilling/reskilling ranges from 46% (Care, Construction) to 52% (Education, Manufacturing, IT, Transport)—showing universal adaptation pressure.',
          detailed:
            'Sector upskilling shares come from individual Part II industry profiles (denominator: covered formal workforce represented by surveyed employers in that sector).',
        },
        highlightNote: 'All 9 featured sectors report 46%–52% planned workforce training.',
      },
    ],
    misconception: {
      claim: '“Only desk and software workers need to pay attention to changing workplace technology.”',
      realityShort: 'Farming (40%), healthcare (40%), and retail (42%) face nearly identical core skill disruption as IT (43%).',
      explanation: {
        eli5: 'Even outdoor and hands-on jobs use digital schedules, safety checklists, and smart sensors.',
        simplified:
          'While hands-on tasks remain deeply human, surrounding tools—inventory, billing, triage, and maintenance diagnostics—are evolving everywhere.',
        detailed:
          'Sector-level skill disruption measures share of existing core skills shifting, not likelihood of full automation.',
      },
    },
    scenario: {
      label: 'Illustrative example — not a forecast',
      sectorContext: 'Home-care nurse & software support lead',
      description: {
        eli5: 'A home-care nurse uses a phone app that turns quick voice notes into visit records so they can spend more minutes checking on patients. A software lead uses an AI helper to summarize bug logs while deciding which fixes matter most.',
        simplified:
          'Both roles offload routine drafting to digital tools while preserving accountability—physical patient care and clinical judgment for the nurse, prioritization and reliability oversight for the tech lead.',
        detailed:
          'Parallel cross-sector illustration only; reflects qualitative task augmentation patterns discussed in Chapter 5.3 rather than measured hour savings.',
      },
      limitationNote: 'Does not claim identical automation risk across healthcare and IT.',
    },
    supportedTakeaways: [
      'Core skill disruption spans a narrow band across frontline and tech sectors (38%–43%).',
      'Care services (34%) and Healthcare (26%) show higher formal churn than IT Services (23%).',
      'All 9 featured sectors plan to train roughly half (46%–52%) of covered staff.',
    ],
    prohibitedConclusions: [
      'Do not interpret high churn in care or healthcare as robots replacing caregivers.',
      'Do not invent sector-level headcount totals not published in the report (VL-002).',
      'Do not assume every firm within a sector uses AI tools equally.',
    ],
    limitationsNote: {
      eli5: 'Industry scores come from big employers and leave out very small local shops.',
      simplified:
        'Aggregated Part II industry profiles; multi-sector companies can respond in up to 3 sectors.',
      detailed:
        'See VL-002 (no invented sector headcounts), VL-003 (profile granularity limits), and VL-007 (open-ended task coding limits).',
    },
    relatedExplorers: [
      {
        label: 'Everyday AI Task Scenarios',
        to: '/ai#ai-task-scenario',
        description: 'Explore task augmentation examples across diverse occupations.',
      },
      {
        label: 'Industries Explorer (28)',
        to: '/industries',
        description: 'Compare every profiled industry side by side.',
      },
    ],
  },

  'ST-08': {
    storyId: 'ST-08',
    sourceContextLabel: 'Chapter 3.1 & Coursera Box 3.3 (pp. 44–51)',
    openingHook: {
      eli5: 'People often think only computer coding matters now. Yet teamwork, clear thinking, staying calm through change, and empathy sit right near the top of employers’ lists.',
      simplified:
        'Alongside AI literacy, employers heavily prioritize resilience, analytical thinking, and creativity—and external Coursera learner data shows many people pairing tech and human skills together.',
      detailed:
        'In DS-SKILLS, Agility, flexibility & resilience (46% core 2027 / 63% rising), Analytical & systems thinking (45% / 59%), and Creative thinking (42% / 62%) sit immediately behind AI literacy (53% / 82%) and AI, automation & data (52% / 80%). Isolated Coursera Box 3.3 data records 22.8% co-enrolment in combined tech + human skill pairs.',
    },
    whyItMatters: {
      eli5: 'Good human skills travel with you from one job to another—even when software changes.',
      simplified:
        'Workers outside technology do not need to become programmers to stay adaptable; judgment, communication, and learning agility reinforce nearly every role.',
      detailed:
        'Keeping core employer ratings (DS-SKILLS) distinct from online learner enrolments (Coursera Box 3.3, VL-009) avoids confusing employer demand with self-directed course choices.',
    },
    beats: [
      {
        id: 'st08-b1',
        stepIndex: 0,
        kicker: 'Core skills today (2027)',
        heading: 'Human judgment anchors the top five right beside AI',
        body: {
          eli5: 'Being able to bounce back, think clearly, and come up with fresh ideas are rated nearly as essential as knowing how to use AI.',
          simplified:
            'Resilience (46%), analytical thinking (45%), and creative thinking (42%) join AI literacy (53%) and AI/automation/data (52%) at the top of 2027 core skills.',
          detailed:
            'Percentages represent the share of surveyed employers classifying each skill as core for their covered workforce in 2027 (`coreShare2027Pct`, DS-SKILLS).',
        },
        highlightNote: 'Toggle Core Today (2027) vs Rising Demand (2027–2032) below.',
      },
      {
        id: 'st08-b2',
        stepIndex: 1,
        kicker: 'Growing demand (2032)',
        heading: 'Digital fluency rises fastest—without replacing people skills',
        body: {
          eli5: 'Digital skills jump quickly because they are newer, while calm thinking and creativity keep growing right alongside them.',
          simplified:
            'AI literacy (82%) and cybersecurity (68%) show high rising-use shares, yet agility/resilience (63%), creative thinking (62%), and analytical thinking (59%) grow strongly too.',
          detailed:
            'High rising-use shares indicate direction of change, not that human skills are obsolete. Many roles combine moderate digital fluency with deep interpersonal trust.',
        },
        highlightNote: 'Compare both Core (2027) and Rising (2032) together for balanced context.',
      },
      {
        id: 'st08-b3',
        stepIndex: 2,
        kicker: 'External learning signal',
        heading: 'Learners combine tech and human skills in Coursera',
        body: {
          eli5: 'Almost 1 in 4 learners pairing courses on Coursera chose a mix of tech skills and human skills together.',
          simplified:
            'In Coursera’s separate Box 3.3 study, 22.8% of top learner skill-pairs combined technology with human skills—showing demand for hybrid capability.',
          detailed:
            'External partner data (Coursera Box 3.3, VL-009): reflects online self-selected learner behaviour rather than mandatory employer training budgets.',
        },
        highlightNote: 'Partner metric is isolated from core WEF employer shares.',
      },
      {
        id: 'st08-b4',
        stepIndex: 3,
        kicker: 'Practical takeaway',
        heading: 'Different jobs blend skills in different ratios',
        body: {
          eli5: 'A teacher, nurse, chef, and engineer all need problem-solving and empathy—just with different tools in their hands.',
          simplified:
            'Effective preparation mixes domain craft, human judgment, and practical tool literacy suited to your actual line of work.',
          detailed:
            'Explore Chapter 4 skill bundles (ST-09) to see how growing occupations more frequently layer multiple skill categories together.',
        },
        highlightNote: 'Human skills strengthen adaptability across unrelated occupations.',
      },
    ],
    misconception: {
      claim: '“Soft skills won’t matter once AI tools get smarter.”',
      realityShort: 'Resilience (46%), analytical thinking (45%), and creativity (42%) rank among the top 5 core skills.',
      explanation: {
        eli5: 'When tools speed up simple answers, people still need to check what is true, make tough calls, and care for others.',
        simplified:
          'Surveyed employers rank human and cognitive capabilities right beside AI skills—and nearly a quarter of top Coursera pairings combine both.',
        detailed:
          'See DS-SKILLS core ratings alongside Chapter 4 skill-bundle evidence showing hybrid skills appear more commonly in expanding occupations.',
      },
    },
    scenario: {
      label: 'Illustrative example — not a forecast',
      sectorContext: 'Elementary classroom & community repair shop',
      description: {
        eli5: 'A teacher uses a worksheet tool to save prep time, then spends more energy spotting which child feels stuck and encouraging teamwork. A mechanic runs a diagnostic scan, then explains options clearly and honestly to a worried driver.',
        simplified:
          'Across both teaching and automotive repair, technology narrows repetitive lookup work while clear communication, trust, and calm problem-solving determine quality.',
        detailed:
          'Conceptual illustration (not a psychometric scoring model): shows everyday interplay between human-centric skills and tool literacy.',
      },
      limitationNote: 'Skill rankings reflect employer averages, not universal checklists for every role.',
    },
    supportedTakeaways: [
      'Resilience (46%), analytical thinking (45%), and creative thinking (42%) rank inside the top 5 core 2027 skills.',
      'AI literacy (82% rising) and cybersecurity (68% rising) grow alongside steady demand for human skills.',
      'External Coursera Box 3.3 data shows 22.8% of top learner pairs blending tech + human skills.',
    ],
    prohibitedConclusions: [
      'Do not assume every worker must learn software programming to stay employable.',
      'Do not combine Coursera online learner shares with WEF employer percentages.',
      'Do not dismiss AI literacy as unnecessary outside IT—basic familiarity helps across fields.',
    ],
    limitationsNote: {
      eli5: 'Coursera tracks people who sign up for online courses, which is not the same as all workers worldwide.',
      simplified:
        'Core and rising shares come from WEF large-employer surveys; Coursera Box 3.3 is an isolated online-learner partner sample.',
      detailed:
        'VL-009 (partner isolation). Historical skill comparisons across editions remain indicative rather than strictly longitudinal.',
    },
    relatedExplorers: [
      {
        label: 'Analytical & Systems Thinking',
        to: '/skills/analytical-and-systems-thinking',
        description: 'Inspect demand across industries and economies.',
      },
      {
        label: 'Skills Explorer (34 Skills)',
        to: '/skills',
        description: 'Compare all 34 canonical skills and heatmap matrices.',
      },
    ],
  },

  'ST-09': {
    storyId: 'ST-09',
    sourceContextLabel: 'Chapter 4 · Figures 4.5–4.8 (pp. 64–78)',
    openingHook: {
      eli5: 'Changing jobs rarely means throwing away everything you already know. Most workers carry useful skills with them into the next role.',
      simplified:
        'Chapter 4 maps 27 declining occupations to closer growing roles using O*NET skill similarity—showing clear, stretch, and limited pathways, plus how viable counts shift between 2027 and 2032.',
      detailed:
        'Modeled across 119 overlapping occupations (US O*NET skill taxonomy matched to WEF outlook, VL-008): the 27 declining origins split into Clear, Stretch, and Limited pathway tiers. Viable counts change markedly from 2027 to 2032 as destinations evolve (e.g., Material-recording clerks: 8 → 11; Web developers: 8 → 3).',
    },
    whyItMatters: {
      eli5: 'Knowing which nearby jobs match your skills makes a career change feel smaller and more doable.',
      simplified:
        'Pathway mapping helps workers and policymakers spot practical stepping stones—and highlights where extra training support is needed most.',
      detailed:
        'Crucial statistical guard: zero modeled viable pathways in Figure 4.7 means zero destinations met the model’s strict US O*NET overlap & growth thresholds—NOT zero real-world career opportunities.',
    },
    beats: [
      {
        id: 'st09-b1',
        stepIndex: 0,
        kicker: 'Model scope',
        heading: '27 declining roles studied through skill overlap',
        body: {
          eli5: 'Researchers compared 27 shrinking jobs against other jobs that use similar daily skills—to see realistic next steps.',
          simplified:
            'Chapter 4 covers 27 declining origin occupations mapped within 119 WEF–O*NET matched roles. Many occupations sit outside this modeled slice.',
          detailed:
            'Not all 158 canonical WEF occupations have transition maps: only 119 align cleanly to US O*NET task/skill baselines (VL-008).',
        },
        highlightNote: 'Filter the 27 declining origin roles by Clear, Stretch, or Limited tier below.',
      },
      {
        id: 'st09-b2',
        stepIndex: 1,
        kicker: 'Three pathway tiers',
        heading: 'Clear, Stretch, and Limited pathways',
        body: {
          eli5: 'Some shrinking jobs have lots of nearby growing cousins. Others have only a few—meaning workers may need extra classes or support.',
          simplified:
            'Origin roles divide into Clear, Stretch, and Limited pathway tiers depending on how many close, growing destination roles share overlapping skill profiles.',
          detailed:
            'Figure 4.7 compares 2027 viable destination counts against 2032 counts; note that tier labels reflect modeled overlap density, not individual hiring odds.',
        },
        highlightNote: 'Compare each role’s 2027 viable count vs 2032 viable count.',
      },
      {
        id: 'st09-b3',
        stepIndex: 2,
        kicker: 'Time shifts',
        heading: 'Targets move between 2027 and 2032',
        body: {
          eli5: 'A nearby job that is growing today might slow down later—while a different nearby job opens up.',
          simplified:
            'Some roles gain viable destinations (e.g., Material-recording & stock clerks: 8 → 11), while others narrow as adjacent roles shrink (e.g., Web developers: 8 → 3).',
          detailed:
            'Dynamic destination viability illustrates why transition planning must track 2032 skill convergence (Fig 4.8) rather than static snapshots.',
        },
        highlightNote: 'Switch tiers to inspect which roles widen vs narrow.',
      },
      {
        id: 'st09-b4',
        stepIndex: 3,
        kicker: 'Crucial caution',
        heading: 'Zero modeled pathways ≠ zero real-world opportunities',
        body: {
          eli5: 'If the chart shows 0 matches, it only means the computer list didn’t find a strict twin—people still move into many local jobs every day.',
          simplified:
            'Zero modeled viable pathways reflect strict O*NET skill-distance and growth cutoffs on a 119-role dataset. Local demand, apprenticeships, and personal networks open real moves outside this chart.',
          detailed:
            'Figure 4.7 uses US-derived O*NET occupation definitions (VL-008) and omits wages, licensing rules, commuting constraints, and informal ladders.',
        },
        highlightNote: 'Always treat 0 modeled pathways as a data-model limit—never a dead end.',
      },
    ],
    misconception: {
      claim: '“If my job shows zero viable pathways, I have no realistic future options.”',
      realityShort: 'Zero modeled matches reflects strict US O*NET cutoffs—not real-world opportunity.',
      explanation: {
        eli5: 'A map that only draws highways still leaves out town roads, shortcuts, and new bridges.',
        simplified:
          'Chapter 4’s model excludes 39 WEF occupations, local hiring needs, vocational retraining, and moves across completely different fields.',
        detailed:
          'Real transitions depend on regional labour demand, certification costs, income cushions, and training access—none of which appear in Figure 4.7’s distance score.',
      },
    },
    scenario: {
      label: 'Illustrative example — not a forecast',
      sectorContext: 'Stockroom clerk moving within logistics',
      description: {
        eli5: 'A worker who keeps track of boxes in a warehouse already knows inventory counting, deadlines, and teamwork. Adding basic spreadsheet or scheduling skills can help them step into dispatching or purchasing.',
        simplified:
          'Stock-keeping clerks build practical operational skills—tracking, accuracy, supplier timing—that transfer naturally into growing coordination, supply, or logistics support positions with targeted upskilling.',
        detailed:
          'Illustrative walkthrough grounded in Chapter 4’s role-adjacency concept; does not promise employer sponsorship, local vacancies, or specific wage changes.',
      },
      limitationNote: 'Individual transitions depend on local markets, licenses, and living costs.',
    },
    supportedTakeaways: [
      'Chapter 4 maps 27 declining origin occupations across Clear, Stretch, and Limited tiers.',
      'Viable destinations shift meaningfully between 2027 and 2032 (e.g., stock clerks 8 → 11; web devs 8 → 3).',
      'Zero modeled viable pathways never means zero real-world career options.',
    ],
    prohibitedConclusions: [
      'Do not interpret US O*NET skill distances as identical across every country.',
      'Do not tell any reader that a Limited tier role has no real-world future.',
      'Do not infer personal wage, layoff, or hiring probabilities from Figure 4.7.',
    ],
    limitationsNote: {
      eli5: 'The transition map is based on US job descriptions and ignores pay, childcare, and moving costs.',
      simplified:
        'Covers 119 O*NET-matched roles only; excludes wages, licensing barriers, geography, and informal experience.',
      detailed:
        'See VL-004 (coverage gaps), VL-008 (US O*NET structural mapping caveat), and VL-009 (partner research separation).',
    },
    relatedExplorers: [
      {
        label: 'Career Transitions Explorer',
        to: '/transitions',
        description: 'Inspect all 27 declining roles, skill bundles, and gap drivers.',
      },
      {
        label: 'Jobs Explorer',
        to: '/jobs',
        description: 'Look up net growth and volume for any of the 158 roles.',
      },
    ],
  },

  'ST-10': {
    storyId: 'ST-10',
    sourceContextLabel: 'Part II Economy & Region Profiles (pp. 114–245)',
    openingHook: {
      eli5: 'The future of work does not look the same in every country. Some economies expect huge job shifts; others expect steadier change.',
      simplified:
        'Comparing five diverse economies from Part II—Nigeria, Niger, India, Brazil, and Germany—reveals wide contrasts in expected job churn, AI trend attention, and skill disruption.',
      detailed:
        'Validated `geoExplorerIndex.json` snapshot: Nigeria (38% churn, 44.4% AI citations, 37% skill disruption), Niger (38%, 46.4%, 37%), India (28%, 81.9%, 39%), Brazil (22%, 67.8%, 40%), and Germany (20%, 64.9%, 42%). Note VL-010 (non-profiled nations ≠ zero) and VL-019 (sample-size caution).',
    },
    whyItMatters: {
      eli5: 'Reading only news from one rich country can give a misleading idea of how the rest of the world works.',
      simplified:
        'Age structure, informal work share, internet infrastructure, and industrial mix shape each country’s path differently.',
      detailed:
        'Economy profiles pool surveyed employers operating locally (minimum threshold applies; small samples warrant caution). Remember: metric denominators differ between churn (covered roles), AI citations (employers), and skill disruption (core skills).',
    },
    beats: [
      {
        id: 'st10-b1',
        stepIndex: 0,
        kicker: 'Five economies in view',
        heading: 'Churn is nearly twice as high in Nigeria and Niger as Germany',
        body: {
          eli5: 'Across five economies on four continents, big employers in Nigeria and Niger expect almost twice as much job movement as those in Germany.',
          simplified:
            'Expected labour-market churn reaches 38% in both Nigeria and Niger, compared with 28% in India, 22% in Brazil, and 20% in Germany.',
          detailed:
            'Note carefully: high churn reflects combined formal expansion and turnover expectations among surveyed employers—not necessarily unemployment or country-wide informal job volatility.',
        },
        highlightNote: 'Switch between Labour Churn (%), AI Trend Citations (%), and Skill Disruption (%).',
      },
      {
        id: 'st10-b2',
        stepIndex: 1,
        kicker: 'AI attention differs sharply',
        heading: 'AI trend focus leads in India (81.9%)—less so in West Africa',
        body: {
          eli5: 'Over 8 out of 10 big employers in India point to AI as a top force, compared with fewer than half in Nigeria and Niger.',
          simplified:
            'AI macrotrend citation reaches 81.9% in India, 67.8% in Brazil, and 64.9% in Germany, versus 46.4% in Niger and 44.4% in Nigeria.',
          detailed:
            'Denominator distinction: AI citation share measures % of surveyed employers selecting the trend, distinct from role-weighted churn or core-skill disruption.',
        },
        highlightNote: 'Low AI citation never means zero technology adoption.',
      },
      {
        id: 'st10-b3',
        stepIndex: 2,
        kicker: 'Unexpected twist',
        heading: 'Skill disruption stays close across very different countries',
        body: {
          eli5: 'Even where the pace of job change looks very different, roughly 4 out of 10 key work skills are changing across all five economies.',
          simplified:
            'Skill disruption ranges narrowly from 37% (Niger, Nigeria) to 39% (India), 40% (Brazil), and 42% (Germany).',
          detailed:
            'Consistent cross-country disruption underscores that evolving tools and market expectations reshape core workplace tasks globally—not solely in high-churn economies.',
        },
        highlightNote: 'Compare Germany’s 42% disruption with its lower 20% churn.',
      },
      {
        id: 'st10-b4',
        stepIndex: 3,
        kicker: 'Missing countries caveat',
        heading: 'Unprofiled economies are unknown—never zero',
        body: {
          eli5: 'Only 55 countries have their own profile in the report. A country left off the map isn’t “unchanged”—it just wasn’t surveyed enough.',
          simplified:
            'The report covers 55 economies and 9 regions. Countries without profiles reflect sample-threshold gaps (VL-010), not zero workforce change.',
          detailed:
            'Economy profiles capture large formal employers operating inside each country (≥20 responses in general; see VL-019 exceptions). Always check sample context before ranking countries.',
        },
        highlightNote: 'Never treat missing geography as zero.',
      },
    ],
    misconception: {
      claim: '“Every country is facing the exact same AI-driven job wave.”',
      realityShort: 'Churn ranges from 20% to 38% and AI citations from 44% to 82% across just five economies.',
      explanation: {
        eli5: 'Countries with lots of young workers and growing cities face very different job needs than older industrial nations.',
        simplified:
          'Local demographics, infrastructure, trade ties, and employer size skew workforce change heavily across regions.',
        detailed:
          'Always verify each indicator’s denominator and economy sample before drawing cross-country conclusions.',
      },
    },
    scenario: {
      label: 'Illustrative example — not a forecast',
      sectorContext: 'Contrasting regional priorities',
      description: {
        eli5: 'In one country, cities build new roads, clinics, and mobile banking for millions of young workers. In another, factories update machines while older workers retire. Both face big change—just for different reasons.',
        simplified:
          'Rapidly expanding formal labour markets prioritize absorbing new entrants into growing services and infrastructure, while aging economies prioritize productivity, automation, and mid-career reskilling.',
        detailed:
          'Educational framing explaining structural drivers behind divergent Part II profile metrics; not a prediction for any individual country’s policy choices.',
      },
      limitationNote: 'Part II profiles represent surveyed large formal employers inside each economy.',
    },
    supportedTakeaways: [
      'Among five contrasted economies, churn spans 20% (Germany) to 38% (Nigeria & Niger).',
      'AI macrotrend citations span 44.4% (Nigeria) to 81.9% (India).',
      'Core skill disruption stays relatively tight across all five (37%–42%).',
    ],
    prohibitedConclusions: [
      'Do not treat unprofiled countries as having zero workforce change (VL-010).',
      'Do not compare percentages across different denominators as if identical.',
      'Do not ignore informal employment, which dominates many economies outside this sample.',
    ],
    limitationsNote: {
      eli5: 'Only 55 economies had enough big-company answers to get a report profile.',
      simplified:
        'Part II profiles are built from large formal employers meeting country sampling thresholds (not standalone informal or micro-enterprise cohorts); unprofiled countries reflect missing coverage.',
      detailed:
        'VL-006 (formal large-employer scope), VL-010 (missing economies ≠ 0), VL-019 (sample thresholds & profile exceptions).',
    },
    relatedExplorers: [
      {
        label: 'Economy Explorer (55)',
        to: '/economies',
        description: 'Explore all 55 economies on the interactive world map.',
      },
      {
        label: 'Region Explorer (9)',
        to: '/regions',
        description: 'Compare regional aggregates against global benchmarks.',
      },
    ],
  },

  'ST-11': {
    storyId: 'ST-11',
    sourceContextLabel: 'Chapters 2.2, 5.1–5.2 & ADP Box 5.2 (pp. 26, 82–88)',
    openingHook: {
      eli5: 'When workers and bosses are asked what makes a workplace better, they don’t put the exact same things at #1.',
      simplified:
        'Global job creation (+89M net) coexists with 23% churn and real priority gaps: in ADP’s isolated ranking study, employees rank higher wages #1, while employers place wages #4.',
      detailed:
        'ADP Box 5.2 compares discrete priority ranks (1 = top priority through 15) between employees and employers—kept strictly isolated from WEF strategy shares (VL-009). Meanwhile, WEF workforce strategies (multi-select) show restructuring jobs (58%) alongside expanding permanent hires and targeted contraction tools.',
    },
    whyItMatters: {
      eli5: 'Fair pay, predictable hours, and good health matter just as much as whether a job title exists.',
      simplified:
        'Seeing worker and employer priorities side by side explains why companies may struggle to retain staff even when total jobs are growing.',
      detailed:
        'Comparing ordinal ranks (ADP Box 5.2) avoids distorting discrete rank positions into fake percentages or combining separate populations.',
    },
    beats: [
      {
        id: 'st11-b1',
        stepIndex: 0,
        kicker: 'Wages lead worker priorities',
        heading: 'Workers rank pay #1; employers rank pay #4',
        body: {
          eli5: 'When asked what helps most at work, employees put higher wages right at the very top. Bosses put it fourth.',
          simplified:
            'In ADP’s isolated Box 5.2 ranking (1 = highest priority), Offering higher wages ranks #1 for employees vs #4 for employers—a 3-rank gap.',
          detailed:
            'Ordinal rank pair from `PARTNER-ADP` Box 5.2: discrete axis ticks 1..15 (never treat rank gaps as percentage-point differences).',
        },
        highlightNote: 'Toggle between ADP Worker vs Employer Ranks and WEF Employer Strategies.',
      },
      {
        id: 'st11-b2',
        stepIndex: 1,
        kicker: 'Where both sides agree',
        heading: 'Health and wellbeing sit near the top for both',
        body: {
          eli5: 'Both workers and bosses agree that health and wellbeing matter a lot—ranking it #2 and #3.',
          simplified:
            'Supporting employee health and well-being is closely aligned (#2 employee rank vs #3 employer rank), unlike working hours (#3 vs #7).',
          detailed:
            'Working-hours flexibility shows one of the widest divergence gaps in Box 5.2 (#3 employee vs #7 employer), underscoring everyday scheduling tension.',
        },
        highlightNote: 'Shorter connectors show closer agreement; longer connectors show priority gaps.',
      },
      {
        id: 'st11-b3',
        stepIndex: 2,
        kicker: 'Employer plans in WEF',
        heading: 'Employers use restructuring, hiring, and attrition together',
        body: {
          eli5: 'Companies rarely pick just one plan. Many reorganize jobs, hire in growing teams, and leave some empty desks unfilled.',
          simplified:
            'In WEF’s separate multi-select survey, organizations mix redeployment, selective permanent hiring, and gradual attrition or outsourcing rather than one single approach.',
          detailed:
            'Multi-select strategy shares (`workforceStrategies`, DS-STRATEGIES) exceed 100% because employers pursue multiple approaches concurrently across different business units.',
        },
        highlightNote: 'Switch to WEF Workforce Strategies to view multi-select employer plans.',
      },
      {
        id: 'st11-b4',
        stepIndex: 3,
        kicker: 'Churn vs security',
        heading: 'Why net job growth still feels uncertain',
        body: {
          eli5: 'Even if lots of jobs exist across the economy, moving between jobs can feel scary without savings, fair hours, and clear training.',
          simplified:
            '23% gross churn alongside 14/100 workers unlikely to receive required training explains why headline +6% net growth does not automatically feel like personal security.',
          detailed:
            'Source separation rule: ADP Box 5.2 reflects ordinal rankings inside a separate partner study; WEF totals describe formal large-employer expectations.',
        },
        highlightNote: 'Always separate worker-survey rankings from WEF multi-select strategy shares.',
      },
    ],
    misconception: {
      claim: '“If total jobs are growing, workers automatically feel secure and satisfied.”',
      realityShort: 'Pay gaps (#1 vs #4), hours gaps (#3 vs #7), and 23% gross churn drive everyday insecurity.',
      explanation: {
        eli5: 'Having plenty of jobs in a city doesn’t help much if the hours clash with childcare or pay doesn’t cover rent.',
        simplified:
          'Job quality—pay, predictable scheduling, health, and training access—matters independently from headline employment totals.',
        detailed:
          'ADP Box 5.2 highlights ordinal priority differences without implying all employers neglect wages or wellbeing.',
      },
    },
    scenario: {
      label: 'Illustrative example — not a forecast',
      sectorContext: 'Mid-sized hospital & regional hotel chain',
      description: {
        eli5: 'A hotel invests in new online training videos, yet workers leave because shifts change at the last minute and pay trails rising rent. Good intentions miss what staff need most.',
        simplified:
          'Organizations sometimes expand career portals while staff prioritize steadier schedules, predictable overtime rules, and competitive base pay—illustrating why listening bridges priority gaps.',
        detailed:
          'Illustrative workplace scenario grounded in Box 5.2 ranking divergences; not a claim about any named employer or sector.',
      },
      limitationNote: 'ADP ordinal ranks are separate from WEF survey percentages and should not be blended.',
    },
    supportedTakeaways: [
      'In ADP Box 5.2, employees rank higher wages #1 vs employers #4, and working hours #3 vs #7.',
      'Health and well-being show close alignment (#2 employee vs #3 employer).',
      'WEF multi-select employer strategies combine restructuring, selective hiring, and attrition.',
    ],
    prohibitedConclusions: [
      'Do not turn ADP rank positions (#1 vs #4) into percentages or dollar amounts.',
      'Do not merge ADP partner findings with WEF strategy shares into one unified dataset.',
      'Do not treat multi-select strategy shares as summing to 100%.',
    ],
    limitationsNote: {
      eli5: 'The worker ranking comes from ADP’s own global study—not the exact same survey as the boss chart.',
      simplified:
        'ADP Box 5.2 (ordinal ranks 1..15) is strictly isolated from WEF multi-select workforce strategies (VL-009).',
      detailed:
        'See VL-006 (WEF large-employer scope) and VL-009 (ADP partner separation).',
    },
    relatedExplorers: [
      {
        label: 'Workforce Strategies Explorer',
        to: '/workforce#training-100',
        description: 'Inspect training gaps, talent practices, and ADP rank pairs.',
      },
      {
        label: 'Global Employment Overview',
        to: '/overview',
        description: 'Revisit how 23% gross churn compares against +6% net growth.',
      },
    ],
  },

  'ST-12': {
    storyId: 'ST-12',
    sourceContextLabel: 'Chapter 2.1 · Figures 2.2 & 2.3 (pp. 23–25)',
    openingHook: {
      eli5: 'Quick puzzle: does a job growing by +44% automatically add more new workers than a job growing by +8%? Take a guess first!',
      simplified:
        'One of the most common misreadings of jobs reports is confusing fast percentage growth with large numbers of net jobs added. Base workforce size changes everything—and neither number counts total hiring events or vacancies.',
      detailed:
        'Figure 2.2 ranks percentage expansion (Security management specialists +43.96%, Process automation specialists +43.08%, AI & ML specialists +37.79%), whereas Figure 2.3 ranks net millions added (Agricultural workers +12.0M on +7.87%, Construction trades +9.69M on +13.97%, Nurses +8.4M on +32.7%).',
    },
    whyItMatters: {
      eli5: 'If you only read “fastest growing %” headlines, you might miss where millions of net new jobs are expected to be added.',
      simplified:
        'A small specialty growing fast represents far fewer net jobs added than an enormous everyday occupation growing modestly.',
      detailed:
        'Notice also VL-005: Figure 2.2 specialists without published absolute headcount bars are never back-calculated into fabricated millions.',
    },
    beats: [
      {
        id: 'st12-b1',
        stepIndex: 0,
        kicker: 'Test your guess',
        heading: 'Try predicting which creates more total jobs',
        body: {
          eli5: 'Pick your guess inside the chart card below before flipping between percent (%) and total millions (M)!',
          simplified:
            'Fast-percentage lists often feature specialized digital roles. Before revealing, guess whether specialists or everyday frontline jobs add more total positions.',
          detailed:
            'Interactive Predict-and-Reveal (optional, keyboard accessible) demonstrates denominator/base-rate reasoning without requiring statistics training.',
        },
        highlightNote: 'Use the optional guess buttons, then switch between Percentage (%) and Volume (M).',
      },
      {
        id: 'st12-b2',
        stepIndex: 1,
        kicker: 'View 1: Fastest percentage (%)',
        heading: 'Specialist tech & security roles top percentage speed',
        body: {
          eli5: 'Percentage speed asks: “Compared to how small this group is today, how fast is it stretching?”',
          simplified:
            'Top percentage growth goes to Security management specialists (+43.96%), Process automation (+43.08%), AI & ML (+37.79%), IoT (+35.28%), and Data warehousing (+35.07%).',
          detailed:
            'Published directly in Figure 2.2 (p. 23). Small base employment magnifies percentage expansion dramatically.',
        },
        highlightNote: 'Fastest % answers speed—not total hiring seats.',
      },
      {
        id: 'st12-b3',
        stepIndex: 2,
        kicker: 'View 2: Most new jobs (M)',
        heading: 'Everyday frontline jobs lead projected net additions',
        body: {
          eli5: 'When you count projected net jobs added (not total hiring events), farming, building, and nursing far outpace smaller specialist roles.',
          simplified:
            'Top net millions go to Agricultural workers (+12.0M, +7.87%), Construction trades (+9.69M, +13.97%), Nurses (+8.4M, +32.7%), Gardeners (+8.0M, +9.77%), and Food servers (+6.7M, +7.46%).',
          detailed:
            'Figure 2.3 (p. 24–25): even though Agricultural workers expand at less than one-fifth the percentage speed of Security management specialists, their massive base generates +12.0M expected net roles.',
        },
        highlightNote: 'Notice Nursing stands out—strong in BOTH percentage (+32.7%) and millions (+8.4M).',
      },
      {
        id: 'st12-b4',
        stepIndex: 3,
        kicker: 'Takeaway habit',
        heading: 'Always ask: “Percent of what?”',
        body: {
          eli5: 'Next time you see a big percentage in the news, ask how many people were in that group to start with.',
          simplified:
            'Checking both rate (%) and volume (M) protects students, job seekers, and policymakers from chasing tiny hype curves.',
          detailed:
            'Some Fig 2.2 roles lack published absolute million bars (`absNetMillions: undefined`); FutureWork 2032 displays those honestly as unavailable rather than interpolating.',
        },
        highlightNote: 'Good data literacy needs just one question: “What is the starting size?”',
      },
    ],
    misconception: {
      claim: '“The fastest-growing job by percentage is where the most new jobs will be.”',
      realityShort: 'A +7.87% gain in farming (+12.0M) beats niche +40%+ roles in total seats.',
      explanation: {
        eli5: 'Going from 10 bicycles to 15 is +50% (+5 bikes). Going from 100 bicycles to 110 is only +10%—yet adds +10 bikes!',
        simplified:
          'Starting workforce size controls how many net jobs added a percentage rate translates into (distinct from total vacancies or turnover hires).',
        detailed:
          'Compare Figure 2.2 (relative rate) and Figure 2.3 (absolute formal volume) side by side whenever evaluating occupation lists.',
      },
    },
    scenario: {
      label: 'Illustrative example — not a forecast',
      sectorContext: 'Simple everyday math analogy',
      description: {
        eli5: 'A town has 4 drone repair techs and hires 2 more (+50%). It also has 1,000 nurses and hires 80 more (+8%). Which job hired more people? Nursing—by 40 times!',
        simplified:
          'This simple analogy mirrors the report’s exact tension between niche percentage spikes and large-base essential occupations.',
        detailed:
          'Pure arithmetic illustration demonstrating base-rate effects (unrelated to local hiring forecasts).',
      },
      limitationNote: 'Analogy numbers are illustrative only—not report statistics.',
    },
    supportedTakeaways: [
      'Fastest % growth (Fig 2.2) is led by specialized security, automation, AI, IoT, and data roles.',
      'Largest volume growth (Fig 2.3) is led by farming (+12.0M), construction (+9.69M), and nursing (+8.4M).',
      'Always read % growth alongside starting size and absolute volume when available.',
    ],
    prohibitedConclusions: [
      'Do not fabricate million counts for Fig 2.2 roles lacking published volume bars (VL-005).',
      'Do not conclude specialist tech roles are unimportant—fast % growth still flags strong niche demand.',
      'Do not skip checking base size before quoting growth rankings.',
    ],
    limitationsNote: {
      eli5: 'Not every job in the percentage chart has a printed millions number in the report.',
      simplified:
        'Absolute volume bars apply mixed precision (VL-005) and are omitted where the PDF does not publish them.',
      detailed:
        'See Figures 2.2 & 2.3 (pp. 23–25) and VL-005 / VL-006.',
    },
    relatedExplorers: [
      {
        label: 'Jobs Explorer (158 Roles)',
        to: '/jobs',
        description: 'Toggle between % rate and millions across every occupation.',
      },
      {
        label: 'Largest Net Job Additions (ST-13)',
        to: '/stories/frontline-agriculture-care-trades-2032',
        description: 'Dive deeper into farming, construction, and care.',
      },
    ],
  },

  'ST-13': {
    storyId: 'ST-13',
    sourceContextLabel: 'Chapter 2.1 & Part II Industry Profiles (pp. 24–25)',
    openingHook: {
      eli5: 'The biggest projected net job additions aren’t in software skyscrapers—they are in farms, building sites, hospitals, kitchens, and care homes.',
      simplified:
        'Agricultural workers (+12.0M), Construction trades (+9.69M), Nurses (+8.4M), Gardeners (+8.0M), and Food servers (+6.7M) sit at the very top of projected global net job additions.',
      detailed:
        'Combines Figure 2.3 absolute net estimates (`occupations.json`, VL-005) with Part II sector indicators (`sectorExplorerIndex.json`): Healthcare (26% churn, 49% upskilling), Care/social services (34%, 46%), Construction (21%, 46%), and Agriculture/food (19%, 49%).',
    },
    whyItMatters: {
      eli5: 'Most families work in everyday jobs that keep food on tables, lights on, and people healthy.',
      simplified:
        'Highlighting frontline expansion keeps future-of-work discussions grounded in where the majority of real livelihoods actually exist.',
      detailed:
        'Note VL-002: Part II industry profiles report rates and shares, NOT industry-specific headcount totals—do not fabricate missing absolute sector employment.',
    },
    beats: [
      {
        id: 'st13-b1',
        stepIndex: 0,
        kicker: 'Essential volume leaders',
        heading: 'Farming, trades, and care lead global additions',
        body: {
          eli5: 'Growing food, fixing buildings, and caring for sick or older people add millions more formal jobs than any single tech role.',
          simplified:
            'Top 6 net additions globally (Fig 2.3) are led by Agricultural workers (+12.0M), Construction trades (+9.69M), Nurses (+8.4M), Gardeners (+8.0M), Food & beverage servers (+6.7M), and Social work/counselling (+5.3M).',
          detailed:
            'Note the dual standout: Nurses expand rapidly in BOTH absolute volume (+8.4M) AND percentage growth (+32.7%). Social work/counselling also combines high volume (+5.3M) with +20.28% growth.',
        },
        highlightNote: 'Explore sector churn, skill disruption, and upskilling across 9 sectors below.',
      },
      {
        id: 'st13-b2',
        stepIndex: 1,
        kicker: 'Why growth stays durable',
        heading: 'Population needs power real-world demand',
        body: {
          eli5: 'People always need food, safe homes, clean water, and care—even as new gadgets come and go.',
          simplified:
            'Aging societies, housing maintenance, food security, and energy retrofits sustain physical and care hiring independently of short-term tech cycles.',
          detailed:
            'Connects directly to Chapter 2.3 macrotrend attribution: demographics (+22M net) and climate/energy (+10M net) disproportionately reinforce care, trades, and agriculture.',
        },
        highlightNote: 'Essential demand stays durable across economic cycles.',
      },
      {
        id: 'st13-b3',
        stepIndex: 2,
        kicker: 'Changing inside the job',
        heading: 'Frontline does not mean “unchanging”',
        body: {
          eli5: 'Even outdoor and hands-on jobs use newer tools—like moisture sensors on farms, safety apps on roofs, and digital charts in clinics.',
          simplified:
            'Part II profiles project 38%–40% core skill disruption and 46%–49% planned workforce upskilling across Care, Healthcare, Construction, and Agriculture.',
          detailed:
            'Denominator check: sector upskilling (%) reflects covered formal workers represented by surveyed employers in that sector—informal farm and construction work falls outside the direct sample.',
        },
        highlightNote: 'Core skill disruption stays near 40% even in physical trades.',
      },
      {
        id: 'st13-b4',
        stepIndex: 3,
        kicker: 'Fairness & job quality',
        heading: 'More net jobs still need safe conditions and training',
        body: {
          eli5: 'A growing job only helps families if pay is fair, safety comes first, and training is actually offered.',
          simplified:
            'High-volume hiring fields frequently face physical strain, training access gaps, and staffing shortages—making workplace quality crucial alongside job count.',
          detailed:
            'WEF projections report expected counts and churn; they do not evaluate wage adequacy, informal protections, or occupational injury rates.',
        },
        highlightNote: 'Job volume alone does not measure job quality.',
      },
    ],
    misconception: {
      claim: '“All the good jobs of the future will be purely digital or remote.”',
      realityShort: 'Over 40 million projected additions cluster across farming, trades, nursing, and food service alone.',
      explanation: {
        eli5: 'You cannot build a roof, harvest tomatoes, or help someone walk from a laptop screen.',
        simplified:
          'Physical, care, and service jobs account for the largest projected net employment additions—and combine growing demand with evolving tool use.',
        detailed:
          'Figure 2.3 confirms top absolute additions lie overwhelmingly in hands-on and human-facing occupations rather than software development.',
      },
    },
    scenario: {
      label: 'Illustrative example — not a forecast',
      sectorContext: 'Vocational apprentice & rural farm cooperative',
      description: {
        eli5: 'An apprentice electrician learns solar panel wiring alongside classic house circuits. On a nearby farm, workers use weather alerts and soil gauges to water fields smarter while harvesting crops by hand.',
        simplified:
          'Modern trades and agriculture blend long-standing practical skills with newer instruments—creating accessible entry routes that do not require a four-year computer science degree.',
        detailed:
          'Illustrative cross-sector vignette (not a specific wage or apprenticeship guarantee).',
      },
      limitationNote: 'Informal agriculture and day-labour construction are not directly represented as standalone cohorts in WEF large-employer surveys.',
    },
    supportedTakeaways: [
      'Agricultural workers (+12.0M), Construction trades (+9.69M), and Nurses (+8.4M) lead net volume growth.',
      'Nurses (+32.7%) and Social workers (+20.28%) expand strongly in BOTH % and millions.',
      'Frontline sectors still face 38%–40% expected core skill disruption.',
    ],
    prohibitedConclusions: [
      'Do not assume frontline growth means zero technology or training change inside those jobs.',
      'Do not invent missing sector-level headcounts or local wage forecasts (VL-002).',
      'Do not generalize formal survey results seamlessly to informal farm labour.',
    ],
    limitationsNote: {
      eli5: 'Small family farms and independent tradespeople are not directly surveyed as separate groups in this large-company study.',
      simplified:
        'Large-employer formal projections underrepresent smallholder farming and micro-contractors.',
      detailed:
        'See VL-002 (no invented sector headcounts), VL-005 (bar geometry precision), and VL-006 (survey scope).',
    },
    relatedExplorers: [
      {
        label: 'Top Jobs by Volume (M)',
        to: '/jobs?metric=millions',
        description: 'Sort all 158 occupations by projected net millions.',
      },
      {
        label: 'Industries Explorer (28)',
        to: '/industries',
        description: 'Inspect Healthcare, Agriculture, and Construction profiles.',
      },
    ],
  },

  'ST-14': {
    storyId: 'ST-14',
    sourceContextLabel: 'Chapters 2.3 & Part II Industry Profiles (pp. 28, 246–305)',
    openingHook: {
      eli5: 'Stores, factories, delivery fleets, and clean-energy crews are all changing at the exact same time—and each relies on the others.',
      simplified:
        'Non-office sectors sit at the crossroads of automation, retail shifts, supply-chain rerouting, and climate transition—driving 21%–24% churn alongside ~50% planned upskilling.',
      detailed:
        'Comparing Part II profiles (`sectorExplorerIndex.json`): Retail/consumer goods (24% churn, 42% disruption, 50% upskilling), Manufacturing/industrial solutions (23%, 38%, 52%), Transport/logistics (22%, 40%, 52%), Construction (21%, 38%, 46%), and Agriculture/food (19%, 40%, 49%). Macrotrend driver: Climate & energy adds +10M net against ~1M displaced (Fig 2.5).',
    },
    whyItMatters: {
      eli5: 'What happens inside one factory or shop ripples outward to drivers, builders, and power crews.',
      simplified:
        'Understanding how industries adapt together prevents treating retail, manufacturing, and green energy as completely separate worlds.',
      detailed:
        'Sector profiles expose parallel workforce pressure across physical supply chains without inventing unpublished cross-sector migration headcounts (VL-002).',
    },
    beats: [
      {
        id: 'st14-b1',
        stepIndex: 0,
        kicker: 'Connected supply chains',
        heading: 'Retail, factories, and transport show similar churn (22%–24%)',
        body: {
          eli5: 'Shops, factories, and delivery companies all expect around 1 in 4 jobs to shift over the next five years.',
          simplified:
            'Consumer goods & retail (24% churn), Industrial solutions & manufacturing (23%), and Supply chain & transport (22%) track closely together.',
          detailed:
            'Validated Part II sector summaries (`sectorExplorerIndex.json`): note that multi-sector employers may report across up to three sectors.',
        },
        highlightNote: 'Toggle Churn (%), Skill Disruption (%), and Upskilling (%) below.',
      },
      {
        id: 'st14-b2',
        stepIndex: 1,
        kicker: 'Green transition boost',
        heading: 'Climate & energy shifts skew heavily positive (+10M net)',
        body: {
          eli5: 'Cleaner power, energy-saving buildings, and recycling create far more jobs than they shrink in the report.',
          simplified:
            'Across macrotrend families (Fig 2.5), Climate & energy projects 11M creations against ~1M displacements—linking clean power directly to construction and factories.',
          detailed:
            'Exact validated values: 11M created, 0.994M displaced (~1M), +10M net. Remember: unattributed overlapping pairs remain separated (VL-007).',
        },
        highlightNote: 'Clean energy creates demand inside existing manufacturing and building trades.',
      },
      {
        id: 'st14-b3',
        stepIndex: 2,
        kicker: 'Training at scale',
        heading: 'Over half of factory, transport, and retail workers face upskilling',
        body: {
          eli5: 'Roughly half of workers in factories, delivery networks, and retail chains are expected to learn updated tools.',
          simplified:
            'Planned upskilling reaches 52% in Manufacturing and Transport/logistics, 50% in Retail, and 49% in Agriculture—matching IT Services (52%).',
          detailed:
            'Denominator check: planned upskilling (%) measures covered formal workers represented by surveyed employers within each industry.',
        },
        highlightNote: 'Manufacturing and Transport match IT Services at 52% planned upskilling.',
      },
      {
        id: 'st14-b4',
        stepIndex: 3,
        kicker: 'What to watch',
        heading: 'Not every worker benefits automatically',
        body: {
          eli5: 'When a factory upgrades to new machines or cleaner power, towns and unions help decide whether local workers get first dibs on training.',
          simplified:
            'Even positive transitions create displacement pockets (like checkout cashiers −11.0M). Accessible local training bridges the gap between shrinking tasks and expanding roles.',
          detailed:
            'WEF data reports aggregate expectations; real community outcomes depend on regional policy, apprenticeship pipelines, and employer retention choices.',
        },
        highlightNote: 'Sector averages hide winners and losers inside the same supply chain.',
      },
    ],
    misconception: {
      claim: '“Manufacturing and retail are old industries that barely change or retrain.”',
      realityShort: 'Both plan ~50%–52% workforce upskilling—matching the pace in IT Services.',
      explanation: {
        eli5: 'Modern warehouses, shops, and factories run on smart sensors, greener packaging, and new delivery apps.',
        simplified:
          'Employer training plans in Manufacturing (52%), Transport (52%), and Retail (50%) sit right alongside Information & Technology Services (52%).',
        detailed:
          'Data disproves stereotypes separating “future-oriented tech” from “static industrial” work.',
      },
    },
    scenario: {
      label: 'Illustrative example — not a forecast',
      sectorContext: 'Appliance factory, freight depot & local retailer',
      description: {
        eli5: 'A factory switches to making energy-saving heat pumps. Delivery drivers learn safe loading for heavier units, and store staff explain energy rebates to families shopping on Saturday.',
        simplified:
          'One clean-energy shift ripples through three linked sectors—redesigning assembly lines, logistics handling, and customer guidance together.',
        detailed:
          'Illustrative value-chain example only (not an audited job-transfer projection between industries).',
      },
      limitationNote: 'Cross-sector worker flows are not quantified individually in the source report.',
    },
    supportedTakeaways: [
      'Retail (24%), Manufacturing (23%), and Transport (22%) show tight formal labour churn.',
      'Planned upskilling in Manufacturing (52%) and Transport (52%) matches IT Services (52%).',
      'Climate & energy adds +10M net attributed jobs against ~1M displaced (Fig 2.5).',
    ],
    prohibitedConclusions: [
      'Do not assume clean-energy growth automatically absorbs displaced workers in other regions.',
      'Do not fabricate exact cross-sector headcount migration numbers (VL-002).',
      'Do not apply large-chain averages directly to independent corner shops.',
    ],
    limitationsNote: {
      eli5: 'Small independent shops and family factories aren’t always represented in big-company surveys.',
      simplified:
        'Part II profiles aggregate large formal employers; multi-sector firms may appear across up to 3 sectors.',
      detailed:
        'See VL-002 (no invented sector headcounts), VL-006 (survey scope), and VL-013 (PDF rounding sums).',
    },
    relatedExplorers: [
      {
        label: 'Industries Explorer (28)',
        to: '/industries',
        description: 'Compare retail, manufacturing, logistics, and energy profiles.',
      },
      {
        label: 'Industry Clusters (17)',
        to: '/clusters',
        description: 'Explore grouped Table A1 cluster benchmarks.',
      },
    ],
  },
};
