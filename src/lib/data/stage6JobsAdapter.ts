import type { Part1DatasetMap, Part2SharedMap } from '@/lib/data/client';
import type { OccupationComparisonRow } from '@/lib/data/stage5Adapters';

export type CanonicalOccupation = Part1DatasetMap['occupations']['occupations'][number];
export type JobOutlookFilter = 'all' | 'growing' | 'stable' | 'declining';
export type JobMetricMode = 'percentage' | 'millions';
export type JobSortKey = 'netDesc' | 'netAsc' | 'createdDesc' | 'displacedDesc' | 'name';

export function toComparisonRow(o: CanonicalOccupation): OccupationComparisonRow {
  return {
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
  };
}

export function getUniqueJobFamilies(occupations: CanonicalOccupation[]): string[] {
  const fams = new Set<string>();
  for (const o of occupations) {
    if (o.jobFamily) fams.add(o.jobFamily);
  }
  return Array.from(fams).sort((a, b) => a.localeCompare(b));
}

export function filterAndSortOccupations(
  occupations: CanonicalOccupation[],
  params: {
    query?: string;
    outlook?: JobOutlookFilter;
    metric?: JobMetricMode;
    sortBy?: JobSortKey;
    jobFamily?: string;
  },
): CanonicalOccupation[] {
  const q = (params.query ?? '').trim().toLowerCase();
  const outlook = params.outlook ?? 'all';
  const metric = params.metric ?? 'percentage';
  const sortBy = params.sortBy ?? 'netDesc';
  const family = params.jobFamily && params.jobFamily !== 'all' ? params.jobFamily : null;

  const filtered = occupations.filter((o) => {
    if (outlook !== 'all' && o.outlookGroup !== outlook) return false;
    if (family && o.jobFamily !== family) return false;
    if (metric === 'millions' && typeof o.absNetMillions?.value !== 'number') return false;
    if (!q) return true;
    return (
      o.name.toLowerCase().includes(q) ||
      o.id.toLowerCase().includes(q) ||
      (o.jobFamily?.toLowerCase().includes(q) ?? false)
    );
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'createdDesc') {
      const av = metric === 'millions' ? Number(a.absCreationMillions?.value ?? -999) : Number(a.jobCreationPct.value ?? -999);
      const bv = metric === 'millions' ? Number(b.absCreationMillions?.value ?? -999) : Number(b.jobCreationPct.value ?? -999);
      return bv - av;
    }
    if (sortBy === 'displacedDesc') {
      const av = metric === 'millions' ? Math.abs(Number(a.absDisplacementMillions?.value ?? 0)) : Math.abs(Number(a.jobDisplacementPct.value ?? 0));
      const bv = metric === 'millions' ? Math.abs(Number(b.absDisplacementMillions?.value ?? 0)) : Math.abs(Number(b.jobDisplacementPct.value ?? 0));
      return bv - av;
    }
    const aNet =
      metric === 'millions'
        ? Number(a.absNetMillions?.value ?? -999)
        : Number(a.netGrowthPct.value ?? -999);
    const bNet =
      metric === 'millions'
        ? Number(b.absNetMillions?.value ?? -999)
        : Number(b.netGrowthPct.value ?? -999);
    return sortBy === 'netAsc' ? aNet - bNet : bNet - aNet;
  });
}

export function getOccupationPlainExplanation(occ: CanonicalOccupation) {
  const netPct = Number(occ.netGrowthPct.value ?? 0);
  const absNet = occ.absNetMillions?.value;
  const isGrowing = occ.outlookGroup === 'growing';
  const isDeclining = occ.outlookGroup === 'declining';

  const absEli5 =
    typeof absNet === 'number'
      ? ` It is also one of the Top-15 roles for total number of jobs added or lost worldwide (about ${absNet >= 0 ? '+' : '−'}${Math.abs(absNet).toFixed(1)} million net change).`
      : ' It is not among the Top-15 roles with the biggest total worker swings measured in millions, so only percentage rate is shown here.';

  const absPhrase =
    typeof absNet === 'number'
      ? ` It also ranks among the Top-15 roles for largest projected job-volume shift globally (${absNet >= 0 ? '+' : '−'}${Math.abs(absNet).toFixed(1)}M net change in Figure 2.3, p. 26).`
      : ' It falls outside Figure 2.3’s Top-15 largest projected additions and declines in millions (p. 26), so volume headcounts are unreported rather than zero.';

  return {
    eli5:
      (isGrowing
        ? `Companies expect more "${occ.name}" job spots to open than disappear between 2027 and 2032 (${netPct >= 0 ? '+' : ''}${netPct.toFixed(1)}% rate).`
        : isDeclining
          ? `Companies expect fewer total "${occ.name}" spots overall by 2032 (${netPct.toFixed(1)}% rate)—though many existing workers remain needed or learn nearby tasks.`
          : `Companies expect the total number of "${occ.name}" spots to stay roughly steady through 2032 (${netPct >= 0 ? '+' : ''}${netPct.toFixed(1)}% rate).`) +
      absEli5,
    simplified: `Surveyed large employers project ${netPct >= 0 ? '+' : '−'}${Math.abs(netPct).toFixed(1)}% net growth for "${occ.name}" between 2027 and 2032 (${occ.jobCreationPct.value}% expected additions minus ${occ.jobDisplacementPct.value}% displacements).${absPhrase}`,
    detailed: `Part I occupation #${occ.rankByNetGrowthPct} of 158 (outlook: ${occ.outlookGroup}). Relative creation/displacement extracted from Figure 2.2 (p. 24) via calibrated PDF vector geometry (±0.5 pp tolerance, VL-005); printed benchmarks corroborated on pp. 22–23.${absPhrase} Aggregate expectations reflect large covered employers (≥500 staff) rather than guaranteed hiring.`,
  };
}

export function getOccupationEducationalContext(occ: CanonicalOccupation): {
  everydaySummary: string;
  pctVsVolumeExample: string;
} {
  const pct = Number(occ.netGrowthPct.value ?? 0);
  const isGrowing = occ.outlookGroup === 'growing';
  const isDeclining = occ.outlookGroup === 'declining';
  const familyLabel = occ.jobFamily ?? 'the broader workforce';

  return {
    everydaySummary: isGrowing
      ? `Workers in "${occ.name}" belong to ${familyLabel}, an area where surveyed employers plan to add more new spots than they phase out through 2032.`
      : isDeclining
        ? `"${occ.name}" belongs to ${familyLabel}, where digital software, automation, or changing demand may reduce total headcount—making adjacent skill upgrades valuable.`
        : `"${occ.name}" sits in ${familyLabel}, where job openings and retirements or task changes roughly balance out through 2032.`,
    pctVsVolumeExample:
      typeof occ.absNetMillions?.value === 'number'
        ? `A ${pct >= 0 ? '+' : '−'}${Math.abs(pct).toFixed(1)}% percentage rate applied across a very large global workforce translates into roughly ${occ.absNetMillions.value >= 0 ? '+' : '−'}${Math.abs(occ.absNetMillions.value).toFixed(1)} million total net jobs shifted by 2032.`
        : `Think of a 10-person team hiring 4 people (+40% growth) vs. a 1,000-person factory hiring 50 (+5% growth). "${occ.name}" reports percentage speed from Figure 2.2, not total millions from Figure 2.3's Top-15 volume ranking.`,
  };
}

export function getUnmatchedAviationRoles(
  entityLinks: Part2SharedMap['entity-relationships'] | null,
) {
  if (!entityLinks) return [];
  return entityLinks.links.filter(
    (l) => l.entityType === 'occupation' && l.matchMethod.includes('unmatched'),
  );
}

export function checkOccupationsComparable(selected: CanonicalOccupation[]) {
  if (selected.length < 2) {
    return { comparable: false, reason: 'Select at least 2 canonical roles to compare side by side.' };
  }
  const hasMissingAbs = selected.some((o) => typeof o.absNetMillions?.value !== 'number');
  return {
    comparable: true,
    note: hasMissingAbs
      ? 'Percentage rates (%) use the uniform Figure 2.2 denominator across all selected roles. Absolute Millions (Fig 2.3) are shown only where reported and remain blank ("Not in Top 15") for smaller occupations.'
      : 'All selected roles support both Figure 2.2 relative rates (%) and Figure 2.3 Top-15 headcount estimates (Millions).',
  };
}
