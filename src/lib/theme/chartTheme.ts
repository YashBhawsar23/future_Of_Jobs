import tokens from '@design/tokens.json';
import type { ResolvedTheme } from '@/types';

export interface ChartThemePalette {
  textPrimary: string;
  textSecondary: string;
  axisText: string;
  gridline: string;
  surface: string;
  tooltipBg: string;
  tooltipText: string;
  accent: string;
  growth: string;
  decline: string;
  estimated: string;
  missing: string;
  benchmarkDiamond: string;
  seriesCategorical: string[];
  heatmapSequential: string[];
  divergingNegativeToPositive: string[];
}

export function getChartTheme(resolvedTheme: ResolvedTheme): ChartThemePalette {
  const t = tokens.themes[resolvedTheme];
  return {
    textPrimary: t.text.primary,
    textSecondary: t.text.secondary,
    axisText: t.charts.axisText,
    gridline: t.charts.gridline,
    surface: t.surfaces.primary,
    tooltipBg: t.overlays.tooltipBg,
    tooltipText: t.overlays.tooltipText,
    accent: t.accents.primary,
    growth: t.semantics.growth,
    decline: t.semantics.decline,
    estimated: t.semantics.estimated,
    missing: t.semantics.missing,
    benchmarkDiamond: t.charts.benchmarkDiamond,
    seriesCategorical: t.charts.seriesCategorical,
    heatmapSequential: t.charts.heatmapSequential,
    divergingNegativeToPositive: t.charts.divergingNegativeToPositive,
  };
}
