import type { EChartsCoreOption } from 'echarts/core';
import { useMemo } from 'react';
import { EChartCanvas } from '@/components/charts/primitives/EChartCanvas';
import { getChartTheme } from '@/lib/theme/chartTheme';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

export interface StackedSeriesInput {
  name: string;
  values: number[];
  color?: string;
}

interface StackedBarChartProps {
  categories: string[];
  series: StackedSeriesInput[];
  height?: number;
  ariaLabel: string;
}

export function StackedBarChart({
  categories,
  series,
  height = 240,
  ariaLabel,
}: StackedBarChartProps) {
  const resolvedTheme = usePreferencesStore((s) => s.resolvedTheme);
  const palette = getChartTheme(resolvedTheme);

  const option = useMemo<EChartsCoreOption>(
    () => ({
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: palette.tooltipBg,
        textStyle: { color: palette.tooltipText, fontSize: 12 },
      },
      legend: {
        top: 0,
        textStyle: { color: palette.textSecondary, fontSize: 12 },
      },
      grid: { left: 16, right: 24, top: 40, bottom: 24, containLabel: true },
      xAxis: {
        type: 'value',
        max: 100,
        axisLabel: { color: palette.axisText, formatter: '{value}%' },
        splitLine: { lineStyle: { color: palette.gridline, type: 'dashed' } },
      },
      yAxis: {
        type: 'category',
        data: categories,
        axisLabel: { color: palette.textPrimary },
      },
      series: series.map((s, idx) => ({
        name: s.name,
        type: 'bar',
        stack: 'total100',
        barMaxWidth: 28,
        itemStyle: {
          color: s.color ?? palette.seriesCategorical[idx % palette.seriesCategorical.length],
        },
        data: s.values,
      })),
    }),
    [categories, series, palette],
  );

  return <EChartCanvas option={option} height={height} ariaLabel={ariaLabel} />;
}
