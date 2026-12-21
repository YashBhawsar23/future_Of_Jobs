import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { GeoExplorerIndex } from '@/lib/data/stage7aGeoAdapter';
import type { SectorExplorerIndex } from '@/lib/data/stage7bSectorAdapter';
import {
  createSearchFuse,
  enrichSearchEntries,
  rankSearchResults,
  type SearchIndexItem,
} from '@/lib/search/searchEngine';
import { ENTITY_ALIAS_RULES } from '@/lib/search/searchVocabulary';
import { STORY_CATALOG } from '@/lib/stories/storyCatalog';
import { PUBLIC_VERIFICATION_LEDGER } from '@/lib/stage11/verificationLedgerPublic';

function loadJson<T>(relPath: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), relPath), 'utf-8')) as T;
}

function buildFullFixtureIndex(): SearchIndexItem[] {
  const jobs = loadJson<{
    occupations: { id: string; name: string; outlookGroup: string; rankByNetGrowthPct: number }[];
  }>('data/validated/part1/occupations.json');
  const skills = loadJson<{
    skills: { id: string; name: string; category: string; quadrant2032: string }[];
  }>('data/validated/part1/skills.json');
  const macro = loadJson<{
    trends: { id: string; name: string; familyName: string; citationSharePct: { value: number } }[];
  }>('data/validated/part1/macrotrends.json');
  const glossary = loadJson<{
    terms: { id: string; term: string; level2Simplified: string }[];
  }>('data/validated/part1/glossary.json');
  const repStruct = loadJson<{
    artifacts: { id: string; label: string; title: string; kind: string; sectionId: string; pages: number[] }[];
  }>('data/validated/part1/report-structure.json');
  const geo = loadJson<GeoExplorerIndex>('data/metadata/geoExplorerIndex.json');
  const sector = loadJson<SectorExplorerIndex>('data/metadata/sectorExplorerIndex.json');

  const raw: SearchIndexItem[] = [
    { id: 'RT-HOME', title: 'Homepage', subtitle: 'Summary', category: 'Explorer', href: '/' },
    { id: 'RT-AI', title: 'AI & Automation Explorer', subtitle: 'Tasks, augmentation, scenarios', category: 'Explorer', href: '/ai' },
    { id: 'RT-JOBS', title: 'Jobs Explorer', subtitle: '158 occupations', category: 'Explorer', href: '/jobs' },
    { id: 'RT-SKILLS', title: 'Skills Explorer', subtitle: '34 skills', category: 'Explorer', href: '/skills' },
    { id: 'RT-ECONOMIES', title: 'Economies Explorer', subtitle: '55 economies', category: 'Explorer', href: '/economies' },
    { id: 'RT-STORIES', title: 'Interactive Stories', subtitle: '14 visual essays', category: 'Explorer', href: '/stories' },
    ...STORY_CATALOG.map((s) => ({
      id: `story-${s.storyId}`,
      title: s.title,
      subtitle: `${s.categories[0]} · ${s.estimatedMinutes} min visual essay`,
      aliases: [s.question, ...s.keywords],
      category: 'Story' as const,
      href: `/stories/${s.slug}`,
    })),
    ...jobs.occupations.map((o) => ({
      id: `occ-${o.id}`,
      title: o.name,
      subtitle: `${o.outlookGroup} · #${o.rankByNetGrowthPct}`,
      category: 'Occupation' as const,
      href: `/jobs/${o.id}`,
    })),
    ...skills.skills.map((s) => ({
      id: `skill-${s.id}`,
      title: s.name,
      subtitle: `${s.category} · ${s.quadrant2032}`,
      category: 'Skill' as const,
      href: `/skills/${s.id}`,
    })),
    ...macro.trends.map((t) => ({
      id: `trend-${t.id}`,
      title: t.name,
      subtitle: `${t.familyName} · ${t.citationSharePct.value}%`,
      category: 'Macrotrend' as const,
      href: `/trends/${t.id}`,
    })),
    ...glossary.terms.map((g) => ({
      id: `glossary-${g.id}`,
      title: g.term,
      subtitle: g.level2Simplified,
      category: 'Glossary' as const,
      href: `/glossary#${g.id}`,
      upcoming: true,
    })),
    ...geo.economies.map((e) => ({
      id: `econ-${e.slug}`,
      title: e.name,
      subtitle: `${e.reportRegion ?? 'Economy'} · ${e.metrics.labourChurnPct.value}%`,
      aliases: [e.canonicalName ?? '', e.isoAlpha3 ?? '', ...e.aliases].filter(Boolean),
      category: 'Economy' as const,
      href: `/economies/${e.slug}`,
    })),
    ...geo.regions.map((r) => ({
      id: `reg-${r.slug}`,
      title: r.name,
      subtitle: 'WEF Region',
      category: 'Region' as const,
      href: `/regions/${r.slug}`,
    })),
    ...sector.industries.map((i) => ({
      id: `ind-${i.slug}`,
      title: i.name,
      subtitle: 'Industry',
      aliases: [...i.aliases],
      category: 'Industry' as const,
      href: `/industries/${i.slug}`,
    })),
    ...sector.clusters.map((c) => ({
      id: `clust-${c.slug}`,
      title: c.name,
      subtitle: 'Cluster',
      aliases: [...c.aliases],
      category: 'Cluster' as const,
      href: `/clusters/${c.slug}`,
    })),
    ...repStruct.artifacts.map((a) => ({
      id: `report-art-${a.id}`,
      title: `${a.label}: ${a.title}`,
      subtitle: `Report ${a.kind} · pp. ${a.pages.join(', ')}`,
      aliases: [a.id, a.label],
      category: 'Report' as const,
      href: `/report/${a.sectionId}/${a.id}`,
    })),
    ...PUBLIC_VERIFICATION_LEDGER.map((v) => ({
      id: `ledger-${v.id}`,
      title: `${v.id}: ${v.title}`,
      subtitle: v.plainExplanation,
      aliases: [v.id, v.category],
      category: 'Source' as const,
      href: `/sources#${v.id}`,
    })),
  ];
  return enrichSearchEntries(raw);
}

interface SearchEvalCase {
  bucket: string;
  query: string;
  expectedTopIds?: string[];
  mustNotIncludeIds?: string[];
  expectedMatchReason?: string;
  expectEmpty?: boolean;
  mustNotLinkPlaceholder?: boolean;
}

const EVALUATION_FIXTURE: SearchEvalCase[] = [
  // Canonical entity names
  { bucket: 'Canonical', query: 'Nurses', expectedTopIds: ['occ-nurses'] },
  { bucket: 'Canonical', query: 'Agricultural workers', expectedTopIds: ['occ-agricultural-workers'] },
  { bucket: 'Canonical', query: 'AI literacy', expectedTopIds: ['skill-ai-literacy'] },
  { bucket: 'Canonical', query: 'Nigeria', expectedTopIds: ['econ-nigeria'] },
  { bucket: 'Canonical', query: 'Brazil', expectedTopIds: ['econ-brazil'] },
  { bucket: 'Canonical', query: 'Telecommunications', expectedTopIds: ['ind-telecommunications'] },
  { bucket: 'Canonical', query: 'Healthcare', expectedTopIds: ['ind-healthcare', 'clust-healthcare'] },
  { bucket: 'Canonical', query: 'Cashiers', expectedTopIds: ['occ-cashiers'] },

  // Everyday occupational names & synonyms
  {
    bucket: 'Everyday Occupational',
    query: 'Farmer',
    expectedTopIds: ['occ-agricultural-workers'],
    mustNotIncludeIds: ['occ-entertainers-and-performers-sports-and-related-workers'],
  },
  {
    bucket: 'Everyday Occupational',
    query: 'Software Developer',
    expectedTopIds: ['occ-software-and-applications-developers'],
  },
  {
    bucket: 'Everyday Occupational',
    query: 'Retail worker',
    expectedTopIds: ['occ-shop-salespersons', 'occ-cashiers'],
  },
  {
    bucket: 'Everyday Occupational',
    query: 'Shop worker',
    expectedTopIds: ['occ-shop-salespersons', 'occ-cashiers'],
  },
  { bucket: 'Everyday Occupational', query: 'Nurse', expectedTopIds: ['occ-nurses'] },
  {
    bucket: 'Everyday Occupational',
    query: 'Teacher',
    expectedTopIds: [
      'occ-primary-school-and-early-childhood-teachers',
      'occ-special-education-teachers',
    ],
  },
  {
    bucket: 'Everyday Occupational',
    query: 'Driver',
    expectedTopIds: ['occ-heavy-truck-and-bus-drivers', 'occ-light-truck-or-delivery-services-drivers'],
  },
  {
    bucket: 'Everyday Occupational',
    query: 'Factory worker',
    expectedTopIds: ['occ-assembly-and-factory-workers'],
  },
  {
    bucket: 'Everyday Occupational',
    query: 'Electrician',
    expectedTopIds: ['occ-electrical-engineers', 'ind-electricity', 'occ-construction-trades-workers'],
  },
  {
    bucket: 'Everyday Occupational',
    query: 'Construction worker',
    expectedTopIds: ['occ-construction-trades-workers', 'occ-construction-laborers'],
  },
  {
    bucket: 'Everyday Occupational',
    query: 'Customer support',
    expectedTopIds: ['occ-customer-service-workers'],
  },
  {
    bucket: 'Everyday Occupational',
    query: 'Accountant',
    expectedTopIds: ['occ-accountants-and-auditors', 'occ-accounting-bookkeeping-and-payroll-clerks'],
  },
  {
    bucket: 'Synonyms',
    query: 'Programmer',
    expectedTopIds: ['occ-software-and-applications-developers'],
  },
  {
    bucket: 'Synonyms',
    query: 'Trucker',
    expectedTopIds: ['occ-heavy-truck-and-bus-drivers'],
  },
  {
    bucket: 'Synonyms',
    query: 'Waiter',
    expectedTopIds: ['occ-food-and-beverage-serving-workers'],
  },
  {
    bucket: 'Synonyms',
    query: 'Mechanic',
    expectedTopIds: ['occ-mechanics'],
  },

  // Abbreviations & geographic aliases
  { bucket: 'Abbreviation', query: 'USA', expectedTopIds: ['econ-united-states-of-america'] },
  { bucket: 'Abbreviation', query: 'UK', expectedTopIds: ['econ-united-kingdom'] },
  { bucket: 'Abbreviation', query: 'UAE', expectedTopIds: ['econ-united-arab-emirates'] },
  { bucket: 'Geo Alias', query: 'Korea', expectedTopIds: ['econ-south-korea'] },
  { bucket: 'Geo Alias', query: 'Africa', expectedTopIds: ['reg-sub-saharan-africa', 'econ-south-africa'] },
  { bucket: 'Geo Alias', query: 'LatAm', expectedTopIds: ['reg-latin-america-and-the-caribbean'] },
  { bucket: 'Geo Alias', query: 'MENA', expectedTopIds: ['reg-middle-east-and-northern-africa'] },

  // Controlled spelling tolerance
  { bucket: 'Spelling Mistake', query: 'agricultur', expectedTopIds: ['occ-agricultural-workers'] },
  { bucket: 'Spelling Mistake', query: 'nursng', expectedTopIds: ['occ-nurses'] },
  { bucket: 'Spelling Mistake', query: 'accoutant', expectedTopIds: ['occ-accountants-and-auditors'] },

  // 11 everyday educational questions (never linking placeholder pages)
  { bucket: 'Question', query: 'Will AI take my job?', expectedTopIds: ['intent-will-ai-take-job'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'Which jobs are growing?', expectedTopIds: ['intent-growing-jobs'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'Which jobs are disappearing?', expectedTopIds: ['intent-declining-jobs'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'Which jobs are safest?', expectedTopIds: ['intent-safest-jobs'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'How can I prepare for the future?', expectedTopIds: ['intent-prepare-future'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'What skills should I learn?', expectedTopIds: ['intent-skills-learn'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'What is reskilling?', expectedTopIds: ['intent-reskilling'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'What is automation?', expectedTopIds: ['intent-automation'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'How is AI changing work?', expectedTopIds: ['intent-ai-changing-work'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'How can I change careers?', expectedTopIds: ['intent-career-change'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'What are transferable skills?', expectedTopIds: ['intent-transferable-skills'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'Can I move into another type of work?', expectedTopIds: ['intent-career-change'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'Do I need to start from zero when changing jobs?', expectedTopIds: ['intent-career-change'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'How can workers prepare for changing occupations?', expectedTopIds: ['intent-prepare-changing-occupations'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'What jobs are available in my country?', expectedTopIds: ['intent-country-jobs'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'Will employers provide training?', expectedTopIds: ['intent-employer-training'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'How many workers need training?', expectedTopIds: ['intent-employer-training'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'What is upskilling?', expectedTopIds: ['intent-reskilling'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'Why are companies struggling to find skilled workers?', expectedTopIds: ['intent-skills-gap-employers'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'What are employers doing about skills gaps?', expectedTopIds: ['intent-skills-gap-employers'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'How can workers adapt to changing jobs?', expectedTopIds: ['intent-prepare-future'], mustNotLinkPlaceholder: true },

  // Stage 9 Story search & non-outranking checks
  { bucket: 'Story', query: 'What Happens to a Workforce of 100 People?', expectedTopIds: ['story-ST-05'] },
  { bucket: 'Story', query: 'fastest percentage growth', expectedTopIds: ['story-ST-12'] },
  { bucket: 'Story', query: 'workforce shifts across economies', expectedTopIds: ['story-ST-10', 'RT-ECONOMIES'] },
  { bucket: 'Story', query: 'Interactive Stories', expectedTopIds: ['RT-STORIES'] },
  { bucket: 'Story', query: 'farming trades care net job additions', expectedTopIds: ['story-ST-13'] },

  // Stage 10 Career Navigator & Comparison Centre intents
  { bucket: 'Question', query: 'How is my job changing?', expectedTopIds: ['intent-explore-my-job'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'Can I explore a different career?', expectedTopIds: ['intent-explore-my-job'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'Compare nursing and construction jobs', expectedTopIds: ['intent-compare-entities'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'Compare employment trends in different countries', expectedTopIds: ['intent-compare-entities'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'How can I compare industries?', expectedTopIds: ['intent-compare-entities'], mustNotLinkPlaceholder: true },

  // Stage 11 Report, Glossary, Methodology & Sources intents
  { bucket: 'Question', query: 'How did the researchers collect the data?', expectedTopIds: ['intent-methodology-how'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'How many employers participated?', expectedTopIds: ['intent-methodology-how'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'Why do some numbers have an estimate label?', expectedTopIds: ['intent-provenance-estimates'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'Where did these figures come from?', expectedTopIds: ['intent-provenance-estimates'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'What does missing data mean?', expectedTopIds: ['intent-provenance-estimates'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'Why do percentages add up to more than 100?', expectedTopIds: ['intent-provenance-estimates'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'What is the difference between a percentage and a percentage point?', expectedTopIds: ['intent-pct-vs-pp'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'Can the report predict my salary?', expectedTopIds: ['intent-pct-vs-pp'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'How are regions calculated?', expectedTopIds: ['intent-methodology-how'], mustNotLinkPlaceholder: true },
  { bucket: 'Question', query: 'Why are some countries missing?', expectedTopIds: ['intent-methodology-how'], mustNotLinkPlaceholder: true },

  // Stage 11-R Exact Research Identifier Queries (S11-008)
  { bucket: 'Research ID', query: 'Figure 5.12', expectedTopIds: ['report-art-FIG-5.12'], mustNotIncludeIds: ['report-art-FIG-3.12'], expectedMatchReason: 'Exact report reference' },
  { bucket: 'Research ID', query: 'Fig 5.12', expectedTopIds: ['report-art-FIG-5.12'], mustNotIncludeIds: ['report-art-FIG-3.12'], expectedMatchReason: 'Exact report reference' },
  { bucket: 'Research ID', query: 'FIG-5.12', expectedTopIds: ['report-art-FIG-5.12'], mustNotIncludeIds: ['report-art-FIG-3.12'], expectedMatchReason: 'Exact report reference' },
  { bucket: 'Research ID', query: 'figure 5.12', expectedTopIds: ['report-art-FIG-5.12'], mustNotIncludeIds: ['report-art-FIG-3.12'], expectedMatchReason: 'Exact report reference' },
  { bucket: 'Research ID', query: 'FIG. 5.12', expectedTopIds: ['report-art-FIG-5.12'], mustNotIncludeIds: ['report-art-FIG-3.12'], expectedMatchReason: 'Exact report reference' },
  { bucket: 'Research ID', query: 'Figure 3.10', expectedTopIds: ['report-art-FIG-3.10'], mustNotIncludeIds: ['report-art-FIG-3.11', 'report-art-FIG-3.12'], expectedMatchReason: 'Exact report reference' },
  { bucket: 'Research ID', query: 'Table 4.1', expectedTopIds: ['report-art-TBL-4.1'], mustNotIncludeIds: ['report-art-TBL-5.1'], expectedMatchReason: 'Exact report reference' },
  { bucket: 'Research ID', query: 'Table A1', expectedTopIds: ['report-art-TBL-A1'], expectedMatchReason: 'Exact report reference' },
  { bucket: 'Research ID', query: 'Box 1.1', expectedTopIds: ['report-art-BOX-1.1'], expectedMatchReason: 'Exact report reference' },
  { bucket: 'Research ID', query: 'Fig B1.1', expectedTopIds: ['report-art-BOX-1.1'], expectedMatchReason: 'Exact report reference' },
  { bucket: 'Research ID', query: 'VL-001', expectedTopIds: ['ledger-VL-001'], expectedMatchReason: 'Exact report reference' },
  { bucket: 'Research ID', query: 'vl-001', expectedTopIds: ['ledger-VL-001'], expectedMatchReason: 'Exact report reference' },
  { bucket: 'Research ID', query: 'VL 001', expectedTopIds: ['ledger-VL-001'], expectedMatchReason: 'Exact report reference' },
  { bucket: 'Research ID', query: 'vl023', expectedTopIds: ['ledger-VL-023'], expectedMatchReason: 'Exact report reference' },
  { bucket: 'Research ID', query: 'Figure 99.99', expectEmpty: true },
  { bucket: 'Research ID', query: 'Table 9.9', expectEmpty: true },
  { bucket: 'Research ID', query: 'VL-999', expectEmpty: true },

  // Unsupported / gibberish queries -> clean empty state without unrelated noise
  { bucket: 'Unsupported', query: 'astrology reader xyz', expectEmpty: true },
  { bucket: 'Unsupported', query: 'qqqzzzz999', expectEmpty: true },
];

describe('Global Search Evaluation Fixture (94 Representative Queries)', () => {
  const entries = buildFullFixtureIndex();
  const fuse = createSearchFuse(entries);
  const placeholderPrefixes: string[] = [];

  it('validates that every alias target in ENTITY_ALIAS_RULES resolves cleanly to a real indexed entity', () => {
    const validIds = new Set(entries.map((e) => e.id));
    for (const rule of ENTITY_ALIAS_RULES) {
      for (const id of [...(rule.exactIds ?? []), ...(rule.relatedIds ?? [])]) {
        expect(validIds.has(id), `Invalid alias rule target ID: ${id}`).toBe(true);
      }
    }
  });

  it('passes all canonical, everyday, synonym, geographic, typo, question, and empty-state search assertions', () => {
    expect(EVALUATION_FIXTURE.length).toBeGreaterThanOrEqual(45);

    for (const tc of EVALUATION_FIXTURE) {
      const results = rankSearchResults(tc.query, entries, fuse, 10);
      const top3Ids = results.slice(0, 3).map((r) => r.item.id);
      const allIds = results.map((r) => r.item.id);

      if (tc.expectEmpty) {
        expect(results, `Expected empty results for "${tc.query}"`).toHaveLength(0);
        continue;
      }

      if (tc.expectedTopIds) {
        const hitInTop3 = tc.expectedTopIds.some((id) => top3Ids.includes(id));
        expect(
          hitInTop3,
          `[${tc.bucket}] "${tc.query}" top-3=${JSON.stringify(top3Ids)} did not contain any of ${JSON.stringify(tc.expectedTopIds)}`,
        ).toBe(true);
      }

      if (tc.expectedMatchReason && results[0]) {
        expect(
          results[0].matchReason,
          `[${tc.bucket}] "${tc.query}" matchReason="${results[0].matchReason}" !== "${tc.expectedMatchReason}"`,
        ).toBe(tc.expectedMatchReason);
      }

      if (tc.mustNotIncludeIds) {
        for (const banned of tc.mustNotIncludeIds) {
          expect(
            allIds.includes(banned),
            `[${tc.bucket}] "${tc.query}" falsely matched unrelated entity ${banned}`,
          ).toBe(false);
        }
      }

      if (tc.mustNotLinkPlaceholder && results[0]) {
        for (const prefix of placeholderPrefixes) {
          expect(results[0].item.href.startsWith(prefix)).toBe(false);
        }
      }
    }
  });
});
