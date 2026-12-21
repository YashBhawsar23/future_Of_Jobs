import type { Part1DatasetMap, Part2SharedMap } from '@/lib/data/client';

export type TrendSortKey = 'citation' | 'impact' | 'netJobs' | 'created' | 'name';
export type TrendMetricView = 'citation' | 'impact' | 'jobs';
export type SortDirection = 'asc' | 'desc';

export type MacrotrendItem = Part1DatasetMap['macrotrends']['trends'][number];
export type MacrotrendFamily = Part1DatasetMap['macrotrends']['families'][number];

const FAMILY_PLAIN_SUMMARY: Record<
  string,
  { eli5: string; simplified: string; detailed: string }
> = {
  tech: {
    eli5: 'New digital tools, faster internet, and smart helpers like AI change how people build things, write reports, and get help online.',
    simplified:
      'Digital access, AI, robotics, and cybersecurity push companies to hire tech specialists while automating routine office or manual steps.',
    detailed:
      'Captures five technology forces led by generative/agentic AI (60% citing) and digital access (39%), combining positive business expectations (+86 pp to +90 pp) with 75M attributed additions and 52M displacements (Figs 1.1, 1.2, 2.5).',
  },
  demographics: {
    eli5: 'In some places many workers are getting close to retirement age, while in other places large numbers of young people are just starting work.',
    simplified:
      'Ageing populations shrink labour supply in high-income economies, whereas young, growing populations expand the workforce in lower-income regions.',
    detailed:
      'Tracks ageing working-age cohorts and migration shifts; Figure 1.3 (p. 17) contrasts 37% ageing pressure in high-income economies with 37% youth expansion in low- and lower-middle-income economies.',
  },
  geopolitics: {
    eli5: 'Rules between countries, import taxes, and conflicts change where companies build factories or hire workers in other nations.',
    simplified:
      'Tariffs, government industrial policies, conflicts, and remote cross-border services reshape global supply chains and compliance work.',
    detailed:
      'Encompasses trade restrictions, industrial policy, geopolitical tensions, and digitally delivered cross-border services (Ch. 1.2, pp. 14–16); aggregate family selection is omitted in Section 1.2 prose (p. 17).',
  },
  macroeconomics: {
    eli5: 'When everyday groceries cost more or borrowing money gets expensive, companies spend more carefully and slow down extra hiring.',
    simplified:
      'Higher living costs, interest rates, slower economic growth, and income gaps squeeze company budgets and reshape hiring plans.',
    detailed:
      'Covers rising cost of living, cost of capital, and societal polarization (pp. 16–18), where employers report substantial net negative business expectations despite large gross employment volumes (Fig 2.10, p. 33).',
  },
  climate: {
    eli5: 'Switching to solar panels, cleaner buildings, and preparing for storms creates green jobs while changing traditional fuel jobs.',
    simplified:
      'Clean-energy investment, extreme-weather adaptation, and fossil-fuel shifts reshape energy, construction, and manufacturing roles.',
    detailed:
      'Separates climate mitigation, adaptation, nature conservation, and fossil-fuel transitions (Ch. 1.5, pp. 18–20); mitigation carries positive net business impact (+62 pp) while transition effects vary across sectors.',
  },
};

export function getFamilyPlainExplanation(familyId: string) {
  return (
    FAMILY_PLAIN_SUMMARY[familyId] ?? {
      eli5: 'Big long-term shifts across tools, prices, population, and nature change what workers do.',
      simplified: 'Surveyed employers identify intersecting technical, economic, demographic, and climate forces.',
      detailed: 'Employer trend citations and attributed jobs from Chapters 1 and 2.',
    }
  );
}

export function getTrendPlainExplanation(trend: MacrotrendItem) {
  const cite = Number(trend.citationSharePct.value ?? 0);
  const pos = Number(trend.netPositivePct.value ?? 0);
  const neg = Number(trend.netNegativePct.value ?? 0);
  const netJobs = Number(trend.jobsNetMillions.value ?? 0);

  const jobsFigLabel = trend.jobsNetMillions.sourceFigure ?? 'Figure 2.6';
  const jobsFigPage = trend.jobsNetMillions.sourcePage ?? 29;
  return {
    eli5: `"${trend.name}" is one major force of change in ${trend.familyName.toLowerCase()}. Out of 100 big companies surveyed, ${cite} picked it as a big influence—with employers expecting ${netJobs >= 0 ? 'more jobs to open than disappear' : 'more jobs to disappear than open'} because of it.`,
    simplified: `${cite}% of surveyed large employers say "${trend.name}" will reshape business operations by 2032. Among companies expecting this change, ${pos}% anticipate positive business effects versus ${neg}% negative.`,
    detailed: `Classified under ${trend.familyName}. Employer citation share: ${cite}% of 1,568 surveyed firms (Fig 1.1, p. 13). Net business expectation among selecting firms: +${pos}% positive vs. ${neg}% negative (${trend.netImpactPp.value ?? 'N/A'} pp derived difference, Fig 1.2, p. 14). Attributed formal job shifts (${jobsFigLabel}, p. ${jobsFigPage}): +${trend.jobsCreatedMillions.value ?? 'N/A'}M created (vector bar), −${Math.abs(Number(trend.jobsDisplacedMillions.value ?? 0))}M displaced (vector bar), ${netJobs >= 0 ? '+' : '−'}${Math.abs(netJobs)}M net.`,
  };
}

export function getTrendEducationalContext(trend: MacrotrendItem): {
  everydayExample: string;
  whyItMatters: string;
} {
  const fam = trend.familyId;
  if (fam === 'tech') {
    return {
      everydayExample:
        'A logistics warehouse installs smart scanning software and automated routing tools—so workers spend less time typing paper slips and more time handling damaged packages or coordinating drivers.',
      whyItMatters:
        'Technology can simultaneously remove repetitive steps while creating demand for specialists who build, secure, or guide the new tools.',
    };
  }
  if (fam === 'demographics') {
    return {
      everydayExample:
        'When a town has more older residents and fewer young trainees, local clinics and home-care services work harder to hire nurses and support staff.',
      whyItMatters:
        'Population age shifts directly influence who is available to work and which everyday services societies need most.',
    };
  }
  if (fam === 'geopolitics') {
    return {
      everydayExample:
        'If new import taxes make shipping parts across borders pricier, a manufacturer may open an assembly workshop closer to its customers or hire extra trade-compliance staff.',
      whyItMatters:
        'Cross-border rules determine where jobs grow, which remote services expand, and how resilient supply chains must be.',
    };
  }
  if (fam === 'climate') {
    return {
      everydayExample:
        'Power companies hire electricians and solar technicians to upgrade local grids for electric vehicles and extreme summer heat.',
      whyItMatters:
        'Clean-energy projects and weather adaptation shift jobs toward construction, electrical engineering, and environmental management.',
    };
  }
  return {
    everydayExample:
      'When interest rates and food prices climb, families eat out less often and businesses delay store expansions until costs settle.',
    whyItMatters:
      'Macroeconomic pressures affect company budgets across every industry, tightening hiring plans even without new automation.',
  };
}

export function filterAndSortMacrotrends(
  trends: MacrotrendItem[],
  params: {
    familyId?: string;
    query?: string;
    sortBy?: TrendSortKey;
    direction?: SortDirection;
  },
): MacrotrendItem[] {
  const q = (params.query ?? '').trim().toLowerCase();
  const fam = params.familyId && params.familyId !== 'all' ? params.familyId : null;
  const sortBy = params.sortBy ?? 'citation';
  const dir = params.direction ?? 'desc';

  const filtered = trends.filter((tr) => {
    if (fam && tr.familyId !== fam) return false;
    if (!q) return true;
    return (
      tr.name.toLowerCase().includes(q) ||
      tr.familyName.toLowerCase().includes(q) ||
      tr.id.toLowerCase().includes(q)
    );
  });

  return [...filtered].sort((a, b) => {
    let cmp = 0;
    if (sortBy === 'name') {
      cmp = a.name.localeCompare(b.name);
    } else if (sortBy === 'impact') {
      cmp = Number(a.netImpactPp.value ?? -999) - Number(b.netImpactPp.value ?? -999);
    } else if (sortBy === 'netJobs') {
      cmp = Number(a.jobsNetMillions.value ?? -999) - Number(b.jobsNetMillions.value ?? -999);
    } else if (sortBy === 'created') {
      cmp = Number(a.jobsCreatedMillions.value ?? -999) - Number(b.jobsCreatedMillions.value ?? -999);
    } else {
      cmp = Number(a.citationSharePct.value ?? -999) - Number(b.citationSharePct.value ?? -999);
    }
    return dir === 'asc' ? cmp : -cmp;
  });
}

export function getTrendEntitySummary(
  trendId: string,
  entityLinks: Part2SharedMap['entity-relationships'] | null,
) {
  if (!entityLinks) return null;
  return (
    entityLinks.links.find(
      (l) => l.entityType === 'macrotrend' && l.matchedPart1Id === trendId,
    ) ?? null
  );
}
