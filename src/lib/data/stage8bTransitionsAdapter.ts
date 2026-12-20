import type { Part1DatasetMap } from '@/lib/data/client';
import type { ProvenanceRecord } from '@/types';

export type TransitionTier = 'Clear pathways' | 'Stretch pathways' | 'Limited pathways';
export type GapDriverFlow = 'decliningToGrowing' | 'growingToGrowing';
export type Fig48FlowPair =
  | 'From declining into growing roles'
  | 'From declining into declining roles'
  | 'From growing into growing roles';

export type RawDecliningPathwayRow =
  Part1DatasetMap['job-transitions']['decliningRolesPathways'][number];
export type RawGapDriverRow =
  Part1DatasetMap['job-transitions']['pathwaySkillGapDrivers'][number];

function toNum(v: string | number | null | undefined): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

/**
 * Verified mapping from Chapter 4 Figure 4.7 shorthand names to canonical
 * `DS-JOBS` (`occupations.json`) identifiers (audited against Stage 2 data).
 */
const TRANSITION_ROLE_SLUG_OVERRIDES: Record<string, string> = {
  'material-recording and stock clerks': 'material-recording-and-stock-keeping-clerks',
  'title examiners and searchers': 'title-examiners-abstractors-and-searchers',
  'door-to-door sales and street vendors': 'street-and-door-to-door-sales-workers',
  'door-to-door sales workers, news and street vendors, and related workers':
    'street-and-door-to-door-sales-workers',
};

/**
 * Everyday search aliases for the 27 Chapter 4 declining roles so visitors
 * without HR taxonomy knowledge can locate familiar jobs directly.
 */
const ROLE_EVERYDAY_ALIASES: Record<string, string[]> = {
  'material-recording-and-stock-keeping-clerks': ['warehouse', 'inventory', 'stock clerk', 'logistics', 'shipping'],
  'web-developers': ['web dev', 'frontend', 'website builder', 'coding'],
  'bank-tellers-and-related-clerks': ['bank teller', 'bank clerk', 'teller', 'branch'],
  'software-testers': ['qa', 'quality assurance', 'bug tester', 'testing'],
  'insurance-underwriters': ['insurance', 'risk assessor', 'underwriter'],
  'graphic-designers': ['designer', 'visual design', 'illustrator', 'layout'],
  recruiters: ['hiring', 'hr', 'talent acquisition'],
  'survey-researchers': ['polling', 'research', 'market research'],
  'paralegals-and-legal-assistants': ['legal assistant', 'law clerk', 'paralegal'],
  'title-examiners-abstractors-and-searchers': ['property title', 'real estate records', 'deed'],
  'business-services-and-administration-managers': ['office manager', 'operations manager', 'admin manager'],
  'credit-and-loans-officers': ['loan officer', 'mortgage', 'lending', 'credit'],
  'financial-analysts': ['finance', 'investing', 'budget analyst'],
  'administrative-assistants': ['office assistant', 'secretary', 'receptionist', 'admin'],
  'customer-service-workers': ['customer support', 'call center', 'helpdesk', 'service rep'],
  telemarketers: ['sales calls', 'phone sales', 'outbound calling'],
  'street-and-door-to-door-sales-workers': ['street vendor', 'hawker', 'market stall', 'door sales'],
  'executive-assistants': ['ea', 'personal assistant', 'director assistant'],
  'accountants-and-auditors': ['accountant', 'audit', 'tax', 'cpa'],
  'shop-salespersons': ['retail worker', 'store clerk', 'sales associate', 'shop assistant'],
  'finance-and-insurance-clerks': ['billing clerk', 'claims clerk', 'insurance clerk'],
  'postal-workers': ['mail carrier', 'post office', 'sorting clerk', 'courier'],
  'data-entry-clerks': ['typing', 'data entry', 'records clerk', 'form processing'],
  'accounting-bookkeeping-and-payroll-clerks': ['bookkeeper', 'payroll', 'accounts clerk', 'invoices'],
  cashiers: ['checkout', 'register', 'supermarket', 'retail cashier', 'grocery'],
  'handicraft-workers': ['artisan', 'craft worker', 'handmade', 'maker', 'weaver'],
  'sheet-and-structural-metal-workers': ['metalworker', 'welder', 'fabricator', 'sheet metal', 'trades'],
};

export interface ResolvedDecliningPathway {
  row: RawDecliningPathwayRow;
  canonicalId: string;
  canonicalName: string;
  netGrowthPct: number | null;
  jobFamily: string | null;
  everydayAliases: string[];
  totalMappedDestinations: number;
  growing2027Count: number;
  fastGrowingCloseCount: number;
  viableDelta: number | null;
  provenanceRecord: ProvenanceRecord;
}

export interface TransitionSkillBundlePair {
  id: string;
  label: string;
  plainLabel: string;
  growingPct: number;
  decliningPct: number;
  growingRecord: ProvenanceRecord;
  decliningRecord: ProvenanceRecord;
}

export interface Fig46StackedRow {
  originType: 'Declining origin' | 'Growing origin';
  closeness: 'Very close' | 'Close' | 'Distant';
  decliningPct: number;
  growingBelowPct: number;
  growingAbovePct: number;
  records: ProvenanceRecord[];
}

export interface Fig48StackedRow {
  flowPair: Fig48FlowPair;
  tier: TransitionTier;
  convergingPct: number;
  stablePct: number;
  divergingPct: number;
  noSurveyDataPct: number;
  records: ProvenanceRecord[];
}

export interface Fig45ScatterPoint {
  occupationName: string;
  canonicalId: string;
  tier: TransitionTier | null;
  originNetGrowthPct: number;
  closeDestAvgNetGrowthPct: number;
  record: ProvenanceRecord;
}

export interface TransitionGapDriverItem {
  row: RawGapDriverRow;
  skillId: string;
  narrows: number;
  widens: number;
  netEffect: number;
  provenanceRecord: ProvenanceRecord;
}

export interface TransferWalkthroughExample {
  id: string;
  sectorTag: string;
  roleTitle: string;
  canonicalOccupationId: string;
  pathTier: TransitionTier;
  whyIncluded: string;
  easySummary: string;
  standardSummary: string;
  existingCrossCuttingSkills: { name: string; skillId: string }[];
  helpfulBridgeAreas: { name: string; skillId: string }[];
  realWorldConstraint: string;
}

export function resolveTransitionRoleCanonicalId(
  rawRoleName: string,
  occupations: Part1DatasetMap['occupations']['occupations'],
): string {
  const key = rawRoleName.trim().toLowerCase();
  const override = TRANSITION_ROLE_SLUG_OVERRIDES[key];
  if (override && occupations.some((o) => o.id === override)) {
    return override;
  }
  const exact = occupations.find((o) => o.name.replace(/\*+$/g, '').trim().toLowerCase() === key);
  if (exact) return exact.id;
  const rawExact = occupations.find((o) => o.name.toLowerCase() === key);
  if (rawExact) return rawExact.id;
  throw new Error(`Unresolved Chapter 4 role name: "${rawRoleName}"`);
}

export function resolveTransitionSkillId(
  rawSkillName: string,
  skills: Part1DatasetMap['skills']['skills'],
): string {
  const key = rawSkillName.trim().toLowerCase();
  const found = skills.find((s) => s.name.trim().toLowerCase() === key);
  if (!found) {
    throw new Error(`Unresolved Chapter 4 skill name: "${rawSkillName}"`);
  }
  return found.id;
}

export function resolveAllDecliningPathways(
  transitions: Part1DatasetMap['job-transitions'],
  jobs: Part1DatasetMap['occupations'],
): ResolvedDecliningPathway[] {
  const occById = new Map(jobs.occupations.map((o) => [o.id, o]));
  return transitions.decliningRolesPathways.map((row) => {
    const canonicalId = resolveTransitionRoleCanonicalId(row.role, jobs.occupations);
    const occ = occById.get(canonicalId);
    const totalMappedDestinations =
      row.veryCloseDeclining +
      row.veryCloseGrowingBelow +
      row.veryCloseGrowingAbove +
      row.closeDeclining +
      row.closeGrowingBelow +
      row.closeGrowingAbove +
      row.distantDeclining +
      row.distantGrowingBelow +
      row.distantGrowingAbove;
    const growing2027Count =
      row.veryCloseGrowingBelow +
      row.veryCloseGrowingAbove +
      row.closeGrowingBelow +
      row.closeGrowingAbove +
      row.distantGrowingBelow +
      row.distantGrowingAbove;
    const fastGrowingCloseCount = row.veryCloseGrowingAbove + row.closeGrowingAbove;
    const viableDelta =
      row.viable2027 !== null && row.viable2032 !== null
        ? row.viable2032 - row.viable2027
        : null;

    const provenanceRecord: ProvenanceRecord = {
      recordId: `REC-TRANS-FIG4-7-${canonicalId}`,
      datasetId: 'DS-TRANSITIONS',
      metricId: 'declining_role_pathway_counts',
      value: totalMappedDestinations,
      originalDisplayedValue: `${totalMappedDestinations} mapped related roles (${row.tier})`,
      unit: 'count of O*NET related roles',
      timePeriod: '2027–2032',
      geography: 'Global / O*NET Related Occupations',
      industry: null,
      occupation: row.role,
      skill: null,
      population: '27 declining WEF roles present in O*NET Related Occupations (out of 119 mapped roles)',
      denominator: 'Count of modeled destination roles meeting O*NET relatedness and WEF outlook thresholds',
      sourcePage: row.sourcePages[0] ?? 72,
      sourceFigure: 'Figure 4.7',
      sourceTable: null,
      sourceBox: null,
      sourceSection: 'Chapter 4 — Current & Future Transition Pathways',
      originalPublisher: 'World Economic Forum',
      extractionMethod: 'table_value',
      precision: 'explicitly_published',
      estimatedUncertainty: null,
      verificationStatus: 'visually_verified',
      methodologicalNotes:
        'Individual destination role names are not printed in Figure 4.7. Excludes 5 emerging AI/energy skills lacking standard O*NET ratings.',
      ledgerIds: ['VL-008'],
      missingReason: null,
    };

    return {
      row,
      canonicalId,
      canonicalName: occ?.name.replace(/\*+$/g, '') ?? row.role,
      netGrowthPct: toNum(occ?.netGrowthPct.value),
      jobFamily: occ?.jobFamily ?? null,
      everydayAliases: ROLE_EVERYDAY_ALIASES[canonicalId] ?? [],
      totalMappedDestinations,
      growing2027Count,
      fastGrowingCloseCount,
      viableDelta,
      provenanceRecord,
    };
  });
}

const BUNDLE_PLAIN_LABELS: Record<string, string> = {
  'Human-centric + Business & management': 'People & business skills only',
  'Human-centric + Business & management + Technology': 'People, business & tech',
  'Human-centric + Business & management + Energy + Technology': 'People, business, energy & tech',
  'Human-centric + Technology': 'People & tech',
  'Human-centric only': 'People skills only',
  'Human-centric + Business & management + Energy': 'People, business & energy',
  'Human-centric + Energy + Technology': 'People, energy & tech',
  'Human-centric + Business + Maker + Technology': 'People, business, hands-on & tech',
  'Human-centric + Business + Energy + Maker + Technology': 'All five skill groups combined',
};

export function buildSkillBundlePairs(
  transitions: Part1DatasetMap['job-transitions'],
): TransitionSkillBundlePair[] {
  const byBundle = new Map<string, { grow?: ProvenanceRecord; dec?: ProvenanceRecord }>();
  for (const rec of transitions.skillBundles) {
    const label = rec.methodologicalNotes ?? rec.recordId;
    const entry = byBundle.get(label) ?? {};
    if (rec.metricId === 'growing_jobs_bundle_share_pct') {
      entry.grow = rec;
    } else {
      entry.dec = rec;
    }
    byBundle.set(label, entry);
  }
  return Array.from(byBundle.entries()).map(([label, pair], idx) => ({
    id: `bundle-${idx + 1}`,
    label,
    plainLabel: BUNDLE_PLAIN_LABELS[label] ?? label,
    growingPct: toNum(pair.grow?.value) ?? 0,
    decliningPct: toNum(pair.dec?.value) ?? 0,
    growingRecord: pair.grow!,
    decliningRecord: pair.dec!,
  }));
}

export function buildFig46Rows(
  transitions: Part1DatasetMap['job-transitions'],
): Fig46StackedRow[] {
  const origins: ('Declining origin' | 'Growing origin')[] = [
    'Declining origin',
    'Growing origin',
  ];
  const closenessLevels: ('Very close' | 'Close' | 'Distant')[] = [
    'Very close',
    'Close',
    'Distant',
  ];

  const rows: Fig46StackedRow[] = [];
  for (const originType of origins) {
    for (const closeness of closenessLevels) {
      const matching = transitions.destinationGrowthByCloseness.filter((r) => {
        const note = r.methodologicalNotes ?? '';
        return note.includes(`${originType} -> ${closeness} destinations`);
      });
      const findVal = (suffix: string) =>
        toNum(matching.find((r) => (r.methodologicalNotes ?? '').includes(suffix))?.value) ?? 0;
      rows.push({
        originType,
        closeness,
        decliningPct: findVal('(Declining)'),
        growingBelowPct: findVal('(Growing (below median))'),
        growingAbovePct: findVal('(Growing (above median))'),
        records: matching,
      });
    }
  }
  return rows;
}

export function buildFig48Rows(
  transitions: Part1DatasetMap['job-transitions'],
): Fig48StackedRow[] {
  const flowPairs: Fig48FlowPair[] = [
    'From declining into growing roles',
    'From declining into declining roles',
    'From growing into growing roles',
  ];
  const tiers: TransitionTier[] = ['Clear pathways', 'Stretch pathways', 'Limited pathways'];

  const rows: Fig48StackedRow[] = [];
  for (const flowPair of flowPairs) {
    for (const tier of tiers) {
      const matching = transitions.futurePathwayOutcomes.filter((r) => {
        const note = r.methodologicalNotes ?? '';
        return note.startsWith(`${flowPair} | ${tier} |`);
      });
      const findVal = (label: string) =>
        toNum(matching.find((r) => (r.methodologicalNotes ?? '').endsWith(`| ${label}`))?.value) ?? 0;
      rows.push({
        flowPair,
        tier,
        convergingPct: findVal('Converging'),
        stablePct: findVal('Stable'),
        divergingPct: findVal('Diverging'),
        noSurveyDataPct: findVal('No survey data'),
        records: matching,
      });
    }
  }
  return rows;
}

export function buildFig45ScatterPoints(
  transitions: Part1DatasetMap['job-transitions'],
  jobs: Part1DatasetMap['occupations'],
  resolvedPathways: ResolvedDecliningPathway[],
): Fig45ScatterPoint[] {
  const tierById = new Map(resolvedPathways.map((r) => [r.canonicalId, r.row.tier]));
  const occById = new Map(jobs.occupations.map((o) => [o.id, o]));

  return transitions.originVsDestinationGrowth.labeledRoles.map((rec) => {
    const rawName = rec.occupation ?? '';
    const canonicalId = resolveTransitionRoleCanonicalId(rawName, jobs.occupations);
    const note = rec.methodologicalNotes ?? '';
    const xMatch = note.match(/x=(-?\d+(?:\.\d+)?)%/);
    const occGrowth = toNum(occById.get(canonicalId)?.netGrowthPct.value);
    const originNetGrowthPct = xMatch ? Number(xMatch[1]) : (occGrowth ?? 0);
    return {
      occupationName: rawName.replace(/\*+$/g, ''),
      canonicalId,
      tier: (tierById.get(canonicalId) as TransitionTier | undefined) ?? null,
      originNetGrowthPct,
      closeDestAvgNetGrowthPct: toNum(rec.value) ?? 0,
      record: rec,
    };
  });
}

export function buildGapDriverItems(
  transitions: Part1DatasetMap['job-transitions'],
  skills: Part1DatasetMap['skills'],
  flow: GapDriverFlow,
): TransitionGapDriverItem[] {
  return transitions.pathwaySkillGapDrivers
    .map((row) => {
      const skillId = resolveTransitionSkillId(row.skill, skills.skills);
      const narrows =
        flow === 'decliningToGrowing' ? row.decliningToGrowingNarrows : row.growingToGrowingNarrows;
      const widens =
        flow === 'decliningToGrowing' ? row.decliningToGrowingWidens : row.growingToGrowingWidens;
      const netEffect = narrows - widens;
      const provenanceRecord: ProvenanceRecord = {
        recordId: `REC-TRANS-FIG4-10-${flow}-${skillId}`,
        datasetId: 'DS-TRANSITIONS',
        metricId: 'pathway_skill_gap_driver_count',
        value: netEffect,
        originalDisplayedValue: `+${narrows} narrows / −${widens} widens`,
        unit: 'count of modeled role pathways',
        timePeriod: '2027–2032',
        geography: 'Global / O*NET Related Occupations',
        industry: null,
        occupation: null,
        skill: row.skill,
        population: '119 roles & 29 O*NET-mapped skills modeled in Chapter 4',
        denominator: 'Count of origin-destination role pairs shifted by this skill',
        sourcePage: row.sourcePage,
        sourceFigure: 'Figure 4.10',
        sourceTable: null,
        sourceBox: null,
        sourceSection: 'Chapter 4 — Skills Driving Pathway Shifts',
        originalPublisher: 'World Economic Forum',
        extractionMethod: 'vector_geometry',
        precision: 'explicitly_published',
        estimatedUncertainty: null,
        verificationStatus: 'automatically_validated',
        methodologicalNotes:
          'Excludes 5 AI and green-resource skills lacking standard O*NET importance ratings.',
        ledgerIds: ['VL-008'],
        missingReason: null,
      };
      return { row, skillId, narrows, widens, netEffect, provenanceRecord };
    })
    .sort((a, b) => b.netEffect - a.netEffect || b.narrows - a.narrows);
}

/**
 * Balanced, audience-neutral illustrative walkthroughs anchored strictly to
 * verified Figure 4.7 roles and Figure 4.3/4.10 skill categories (GA-015).
 * Contains ZERO fabricated destination job guarantees, salaries, or probabilities.
 */
export const ILLUSTRATIVE_TRANSFER_WALKTHROUGHS: TransferWalkthroughExample[] = [
  {
    id: 'wt-cashier',
    sectorTag: 'Retail & Checkout',
    roleTitle: 'Cashiers',
    canonicalOccupationId: 'cashiers',
    pathTier: 'Limited pathways',
    whyIncluded: 'Represents one of the largest frontline volume declines globally.',
    easySummary:
      'Checkout workers already handle people, calm busy moments, and stay accurate under pressure—skills that count in many service and operations jobs even when direct checkout openings shrink.',
    standardSummary:
      'Cashiers show 0 modeled viable fast-growing pathways in Figure 4.7/4.9 using current O*NET pairings alone. That does not mean zero real-world opportunities—moves may involve lateral steps, local service hiring, or building new digital/operations skills.',
    existingCrossCuttingSkills: [
      { name: 'Active listening and empathy', skillId: 'active-listening-and-empathy' },
      { name: 'Attention to detail and dependability', skillId: 'attention-to-detail-and-dependability' },
      { name: 'Customer service and service orientation', skillId: 'customer-service-and-service-orientation' },
    ],
    helpfulBridgeAreas: [
      { name: 'Technological literacy (excluding AI)', skillId: 'technological-literacy-excluding-ai' },
      { name: 'Quality and risk management', skillId: 'quality-and-risk-management' },
    ],
    realWorldConstraint:
      'Without employer-funded training time or local childcare/transport flexibility, multi-step transitions can be difficult to pursue alongside hourly shifts.',
  },
  {
    id: 'wt-stock-clerk',
    sectorTag: 'Logistics & Warehousing',
    roleTitle: 'Material-recording and stock clerks',
    canonicalOccupationId: 'material-recording-and-stock-keeping-clerks',
    pathTier: 'Clear pathways',
    whyIncluded: 'Shows how everyday warehouse and supply-chain work can unlock expanding options.',
    easySummary:
      'Tracking shipments and checking stock levels builds real habits around accuracy, schedules, and teamwork—making it easier to move into expanding supply and coordination work.',
    standardSummary:
      'Modeled with 8 viable pathways in 2027 expanding to 11 by 2032 (+3) in Figure 4.9—tied for sixth-largest increase among the 24 roles with published Figure 4.9 counts.',
    existingCrossCuttingSkills: [
      { name: 'Attention to detail and dependability', skillId: 'attention-to-detail-and-dependability' },
      { name: 'Collaboration', skillId: 'collaboration' },
    ],
    helpfulBridgeAreas: [
      { name: 'Analytical and systems thinking', skillId: 'analytical-and-systems-thinking' },
      { name: 'Technological literacy (excluding AI)', skillId: 'technological-literacy-excluding-ai' },
    ],
    realWorldConstraint:
      'Actual job openings vary by local port, factory, and warehouse demand rather than following global averages.',
  },
  {
    id: 'wt-metal-worker',
    sectorTag: 'Trades & Manufacturing',
    roleTitle: 'Sheet and structural metal workers',
    canonicalOccupationId: 'sheet-and-structural-metal-workers',
    pathTier: 'Limited pathways',
    whyIncluded: 'Highlights skilled manual trades where hands-on expertise needs broader recognition.',
    easySummary:
      'Skilled metalworkers bring safety focus, tool mastery, and problem-solving on real physical objects—yet formal job-matching models miss informal trade and site-supervisor steps.',
    standardSummary:
      'Figure 4.7 classifies this role as Limited pathways under O*NET skill counts (0 modeled viable fast-growing pairs, which does not mean zero real-world trade opportunities), showing why apprenticeships and on-site credentials matter alongside digital models.',
    existingCrossCuttingSkills: [
      { name: 'Attention to detail and dependability', skillId: 'attention-to-detail-and-dependability' },
      { name: 'Operating equipment and machinery', skillId: 'operating-equipment-and-machinery' },
    ],
    helpfulBridgeAreas: [
      { name: 'Quality and risk management', skillId: 'quality-and-risk-management' },
      { name: 'Energy and environmental systems literacy', skillId: 'energy-and-environmental-systems-literacy' },
    ],
    realWorldConstraint:
      'Regional safety licenses, union apprenticeships, and equipment access can affect trade mobility alongside formal coursework.',
  },
  {
    id: 'wt-handicraft',
    sectorTag: 'Artisan & Craft',
    roleTitle: 'Handicraft workers',
    canonicalOccupationId: 'handicraft-workers',
    pathTier: 'Limited pathways',
    whyIncluded: 'Represents informal, small-workshop, and creative manual livelihoods worldwide.',
    easySummary:
      'Makers and craft workers rely on patience, visual judgment, and quality standards. Pairing craft experience with online selling or small-business basics can widen local options.',
    standardSummary:
      'Shows Limited pathways in Figure 4.7 and is omitted from Figure 4.9’s 2027→2032 comparison (null, not 0). Note the WEF survey excludes many informal micro-enterprises.',
    existingCrossCuttingSkills: [
      { name: 'Creative thinking', skillId: 'creative-thinking' },
      { name: 'Attention to detail and dependability', skillId: 'attention-to-detail-and-dependability' },
    ],
    helpfulBridgeAreas: [
      { name: 'Marketing and media', skillId: 'marketing-and-media' },
      { name: 'Economic and financial literacy', skillId: 'economic-and-financial-literacy' },
    ],
    realWorldConstraint:
      'Many craft workers operate independently without corporate HR departments or employer-paid reskilling programs.',
  },
  {
    id: 'wt-shop-sales',
    sectorTag: 'Retail & Service',
    roleTitle: 'Shop salespersons',
    canonicalOccupationId: 'shop-salespersons',
    pathTier: 'Stretch pathways',
    whyIncluded: 'Illustrates the difference between "adjacent roles exist" and "fast-growing roles exist".',
    easySummary:
      'Helping shoppers every day builds communication and problem-solving confidence. Even when nearby jobs look familiar, stepping into expanding work often takes one extra skill bridge.',
    standardSummary:
      'Figure 4.7 maps multiple close/distant options (Stretch tier), though none qualify as both closely related and fast-growing (≥9.2% median) under current O*NET data.',
    existingCrossCuttingSkills: [
      { name: 'Verbal and written communication', skillId: 'verbal-and-written-communication' },
      { name: 'Active listening and empathy', skillId: 'active-listening-and-empathy' },
    ],
    helpfulBridgeAreas: [
      { name: 'Curiosity and lifelong learning', skillId: 'curiosity-and-lifelong-learning' },
      { name: 'Marketing and media', skillId: 'marketing-and-media' },
    ],
    realWorldConstraint:
      'Shift scheduling and hourly pay pressures can make unpaid training difficult without structured on-the-job support.',
  },
  {
    id: 'wt-admin-assistant',
    sectorTag: 'Office & Administration',
    roleTitle: 'Administrative assistants',
    canonicalOccupationId: 'administrative-assistants',
    pathTier: 'Stretch pathways',
    whyIncluded: 'Shows how coordinating work across teams opens more doors over 2027→2032.',
    easySummary:
      'People who keep schedules, records, and teams running already practice planning and communication—habits that connect well to growing coordinator and operations roles.',
    standardSummary:
      'Figure 4.9 shows viable pathways rising from 0 in 2027 to 4 by 2032 as changing skill needs bring adjacent growing roles closer.',
    existingCrossCuttingSkills: [
      { name: 'Collaboration', skillId: 'collaboration' },
      { name: 'Verbal and written communication', skillId: 'verbal-and-written-communication' },
    ],
    helpfulBridgeAreas: [
      { name: 'Analytical and systems thinking', skillId: 'analytical-and-systems-thinking' },
      { name: 'Quality and risk management', skillId: 'quality-and-risk-management' },
    ],
    realWorldConstraint:
      'Moving into expanding coordination roles can involve internal trial projects and on-the-job experience alongside formal credentials.',
  },
  {
    id: 'wt-web-developer',
    sectorTag: 'Technology',
    roleTitle: 'Web developers',
    canonicalOccupationId: 'web-developers',
    pathTier: 'Clear pathways',
    whyIncluded: 'Included proportionally (1 of 7) to show narrowing pathways can also affect technical work.',
    easySummary:
      'Even technology roles with multiple mapped options in 2027 can shift quickly—showing that staying curious and building broader problem-solving habits matters in every kind of work.',
    standardSummary:
      'Listed with Clear pathways in Figure 4.7, yet Figure 4.9 shows viable pathways narrowing from 8 in 2027 to 3 by 2032 as skill requirements diverge.',
    existingCrossCuttingSkills: [
      { name: 'Analytical and systems thinking', skillId: 'analytical-and-systems-thinking' },
      { name: 'Curiosity and lifelong learning', skillId: 'curiosity-and-lifelong-learning' },
    ],
    helpfulBridgeAreas: [
      { name: 'Cybersecurity and networks', skillId: 'cybersecurity-and-networks' },
      { name: 'Leadership and social influence', skillId: 'leadership-and-social-influence' },
    ],
    realWorldConstraint:
      'Note that Chapter 4 excludes AI literacy and AI application skills from O*NET scoring; real-world pathways also factor in evolving AI tools.',
  },
];

export function buildTransitionsHeadlineProvenance(): ProvenanceRecord {
  return {
    recordId: 'REC-TRANS-OVERVIEW-CH4',
    datasetId: 'DS-TRANSITIONS',
    metricId: 'chapter_4_methodology_scope',
    value: 119,
    originalDisplayedValue: '119 roles, 29 O*NET-mapped skills (27 declining roles mapped)',
    unit: 'roles & skills modeled',
    timePeriod: '2027–2032',
    geography: 'Global (WEF Survey 2026 + O*NET Related Occupations)',
    industry: null,
    occupation: null,
    skill: null,
    population: 'Roles covered in both WEF Survey 2026 and O*NET Related Occupations',
    denominator: '158 WEF occupations / 34 WEF skills baseline',
    sourcePage: 64,
    sourceFigure: 'Figures 4.1–4.10',
    sourceTable: 'Table 4.1',
    sourceBox: 'Box 4.1 (LinkedIn, isolated)',
    sourceSection: 'Chapter 4 — Mapping Job Transitions (pp. 64–78)',
    originalPublisher: 'World Economic Forum',
    extractionMethod: 'explicit_text',
    precision: 'explicitly_published',
    estimatedUncertainty: null,
    verificationStatus: 'automatically_validated',
    methodologicalNotes:
      'Represents a structural lower bound on real-world mobility. Excludes 5 emerging AI/energy skills lacking O*NET importance ratings (VL-008) and keeps unlabeled scatter points anonymous (VL-004).',
    ledgerIds: ['VL-004', 'VL-008', 'VL-009'],
    missingReason: null,
  };
}
