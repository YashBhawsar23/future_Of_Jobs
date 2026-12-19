import type { Part1DatasetMap, Part2SharedMap } from '@/lib/data/client';

export type CanonicalSkill = Part1DatasetMap['skills']['skills'][number];
export type HeatmapKey =
  | 'fig3_4_coreImportanceByIndustry'
  | 'fig3_8_skillEvolutionByIndustry'
  | 'fig3_12_hardToHireByIndustry';

export type SkillMetricKey =
  | 'netIncrease'
  | 'core2027'
  | 'increasing'
  | 'decreasing'
  | 'hardToHire';

export interface SkillDefinitionCopy {
  definition: string;
  example: string;
}

const SKILL_EDUCATION_COPY: Record<string, SkillDefinitionCopy> = {
  'ai-literacy': {
    definition: 'Understanding what AI tools can and cannot do, verifying outputs critically, and using AI responsibly in daily tasks.',
    example: 'Checking an AI-drafted client summary for factual mistakes before sending it out.',
  },
  'ai-automation-and-data-application': {
    definition: 'Building, configuring, or applying AI models, automated workflows, and structured data pipelines.',
    example: 'Connecting an inventory spreadsheet to an automated alert when stock runs low.',
  },
  'analytical-and-systems-thinking': {
    definition: 'Breaking big unclear problems into parts and seeing how actions in one area affect the whole system.',
    example: 'Tracing why delivery delays spiked by examining warehouse staffing, route schedules, and supplier lead times together.',
  },
  'agility-flexibility-and-resilience': {
    definition: 'Staying steady during rapid change, adjusting plans when conditions shift, and recovering from setbacks.',
    example: 'Reorganizing a project schedule calmly when new regulations arrive mid-quarter.',
  },
  'cybersecurity-and-networks': {
    definition: 'Protecting digital accounts, company networks, and connected devices against unauthorized access or leaks.',
    example: 'Spotting phishing attempts and enforcing secure network permissions across remote devices.',
  },
  'creative-thinking': {
    definition: 'Generating original ideas, reframing stale problems, and designing novel solutions across tools and teams.',
    example: 'Inventing a clearer onboarding flow when standard manuals confuse new hires.',
  },
  'leadership-and-social-influence': {
    definition: 'Aligning people around shared goals, building trust, and guiding teams through uncertain transitions.',
    example: 'Helping a team adopt new software by listening to bottlenecks rather than issuing top-down mandates.',
  },
};

export function getSkillEducationalCopy(skill: CanonicalSkill): SkillDefinitionCopy {
  if (SKILL_EDUCATION_COPY[skill.id]) return SKILL_EDUCATION_COPY[skill.id]!;
  return {
    definition: `Part of the report's "${skill.category}" family (${skill.quadrant2032}), tracking how employers rate this capability across workplaces today and through 2032.`,
    example: `Applying ${skill.name.toLowerCase()} in day-to-day team workflows alongside complementary technical or human skills.`,
  };
}

export function getSkillThreeLevelProse(skill: CanonicalSkill) {
  const copy = getSkillEducationalCopy(skill);
  const core = Number(skill.coreShare2027Pct.value ?? 0);
  const inc = Number(skill.increasingUsePct.value ?? 0);
  const dec = Number(skill.decreasingUsePct.value ?? 0);
  const net = Number(skill.netIncrease2027to2032Pp.value ?? 0);
  const h2h = Number(skill.hardToHire2027Pct.value ?? 0);

  return {
    eli5: `${copy.definition} Imagine asking 100 big employers today: ${core} already call this a daily essential, and ${inc} say teams will lean on it even more by 2032 (${net >= 0 ? `a +${net} percentage-point net gain` : `a −${Math.abs(net)} percentage-point drop`}).`,
    simplified: `${copy.definition} ${core}% of surveyed employers view "${skill.name}" as core in 2027, with a ${net >= 0 ? `+${net} percentage-point` : `−${Math.abs(net)} percentage-point`} net expected rise by 2032 (${inc}% increasing vs. ${dec}% decreasing) and ${h2h}% flagging hiring shortages today.`,
    detailed: `Category: ${skill.category}; 2032 Quadrant: ${skill.quadrant2032} (Fig 3.13, p. 53). Core 2027 share: ${core}% (Fig 3.3, p. 37). 2027–2032 evolution (Fig 3.6, p. 43): ${inc}% increasing, ${skill.stableUsePct.value}% stable, ${dec}% decreasing (net ${net >= 0 ? `+${net}` : net} pp). Hard-to-hire overall: ${h2h}% (Fig 3.10, p. 50); hard-to-hire among core selectors: ~${skill.hardToHireAmongCorePct.value}% (±2 pp bubble scale).`,
  };
}

export function filterAndSortSkills(
  skills: CanonicalSkill[],
  params: {
    query?: string;
    category?: string;
    quadrant?: string;
    sortBy?: SkillMetricKey;
    direction?: 'asc' | 'desc';
  },
): CanonicalSkill[] {
  const q = (params.query ?? '').trim().toLowerCase();
  const cat = params.category && params.category !== 'all' ? params.category : null;
  const quad = params.quadrant && params.quadrant !== 'all' ? params.quadrant : null;
  const sortBy = params.sortBy ?? 'netIncrease';
  const dir = params.direction ?? 'desc';

  const filtered = skills.filter((s) => {
    if (cat && s.category !== cat) return false;
    if (quad && s.quadrant2032 !== quad) return false;
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      s.quadrant2032.toLowerCase().includes(q)
    );
  });

  return [...filtered].sort((a, b) => {
    const valOf = (s: CanonicalSkill) => {
      if (sortBy === 'core2027') return Number(s.coreShare2027Pct.value ?? 0);
      if (sortBy === 'increasing') return Number(s.increasingUsePct.value ?? 0);
      if (sortBy === 'decreasing') return Number(s.decreasingUsePct.value ?? 0);
      if (sortBy === 'hardToHire') return Number(s.hardToHire2027Pct.value ?? 0);
      return Number(s.netIncrease2027to2032Pp.value ?? 0);
    };
    const diff = valOf(a) - valOf(b);
    return dir === 'asc' ? diff : -diff;
  });
}

export function getSkillMetricValue(skill: CanonicalSkill, metric: SkillMetricKey): number {
  if (metric === 'core2027') return Number(skill.coreShare2027Pct.value ?? 0);
  if (metric === 'increasing') return Number(skill.increasingUsePct.value ?? 0);
  if (metric === 'decreasing') return Number(skill.decreasingUsePct.value ?? 0);
  if (metric === 'hardToHire') return Number(skill.hardToHire2027Pct.value ?? 0);
  return Number(skill.netIncrease2027to2032Pp.value ?? 0);
}

export interface IndexedHeatmap {
  industries: { index: number; name: string }[];
  skills: { id: string; name: string }[];
  cellMap: Map<string, Part1DatasetMap['skills']['heatmaps']['fig3_4_coreImportanceByIndustry']['cells'][number]>;
}

export function buildHeatmapIndex(
  matrix: Part1DatasetMap['skills']['heatmaps'][HeatmapKey],
): IndexedHeatmap {
  const indMap = new Map<number, string>();
  const skillMap = new Map<string, string>();
  const cellMap = new Map<string, (typeof matrix.cells)[number]>();

  for (const c of matrix.cells) {
    if (!indMap.has(c.industryIndex)) indMap.set(c.industryIndex, c.industryName);
    if (!skillMap.has(c.skillId)) skillMap.set(c.skillId, c.skillName);
    cellMap.set(`${c.skillId}::${c.industryIndex}`, c);
  }

  const industries = Array.from(indMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([index, name]) => ({ index, name }));
  const skills = Array.from(skillMap.entries())
    .sort((a, b) => a[1].localeCompare(b[1]))
    .map(([id, name]) => ({ id, name }));

  return { industries, skills, cellMap };
}

export function getHeatmapCellBg(value: number | null, scaleMin: number, scaleMax: number): string {
  if (value === null) return 'var(--data-missing-bg)';
  // Cap mix saturation at <= 40% over --bg-surface so dark --text-primary (Light) and
  // light --text-primary (Dark) keep >= 4.5:1 WCAG contrast on all 2,856 heatmap cells.
  if (scaleMin < 0) {
    if (value >= 0) {
      const t = Math.min(1, value / Math.max(1, scaleMax));
      const pct = Math.round((0.06 + t * 0.32) * 100);
      return `color-mix(in srgb, var(--data-growth) ${pct}%, var(--bg-surface))`;
    }
    const t = Math.min(1, Math.abs(value) / Math.max(1, Math.abs(scaleMin)));
    const pct = Math.round((0.08 + t * 0.3) * 100);
    return `color-mix(in srgb, var(--data-decline) ${pct}%, var(--bg-surface))`;
  }
  const t = Math.max(0, Math.min(1, (value - scaleMin) / Math.max(1, scaleMax - scaleMin)));
  const pct = Math.round((0.06 + t * 0.34) * 100);
  return `color-mix(in srgb, var(--accent-primary) ${pct}%, var(--bg-surface))`;
}

export function getSkillEntityLink(
  skillId: string,
  entityLinks: Part2SharedMap['entity-relationships'] | null,
) {
  if (!entityLinks) return null;
  return (
    entityLinks.links.find((l) => l.entityType === 'skill' && l.matchedPart1Id === skillId) ?? null
  );
}
