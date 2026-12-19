import type { EChartsCoreOption } from 'echarts/core';
import { useMemo } from 'react';
import { EChartCanvas } from '@/components/charts/primitives/EChartCanvas';
import { getChartTheme } from '@/lib/theme/chartTheme';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

interface LineTrendChartProps {
  xLabels: string[];
  values: number[];
  seriesName: string;
  unitSuffix?: string;
  height?: number;
  ariaLabel: string;
}

export function LineTrendChart({
  xLabels,
  values,
  seriesName,
  unitSuffix = '%',
  height = 240,
  ariaLabel,
}: LineTrendChartProps) {
  const resolvedTheme = usePreferencesStore((s) => s.resolvedTheme);
  const palette = getChartTheme(resolvedTheme);

  const option = useMemo<EChartsCoreOption>(
    () => ({
      tooltip: {
        trigger: 'axis',
        backgroundColor: palette.tooltipBg,
        textStyle: { color: palette.tooltipText, fontSize: 12 },
      },
      grid: { left: 16, right: 24, top: 20, bottom: 28, containLabel: true },
      xAxis: {
        type: 'category',
        data: xLabels,
        axisLabel: { color: palette.axisText },
        axisLine: { lineStyle: { color: palette.gridline } },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: palette.axisText, formatter: `{value}${unitSuffix}` },
        splitLine: { lineStyle: { color: palette.gridline, type: 'dashed' } },
      },
      series: [
        {
          name: seriesName,
          type: 'line',
          symbolSize: 8,
          lineStyle: { width: 2.5, color: palette.accent },
          itemStyle: { color: palette.accent },
          data: values,
        },
      ],
    }),
    [xLabels, values, seriesName, unitSuffix, palette],
  );

  return <EChartCanvas option={option} height={height} ariaLabel={ariaLabel} />;
}
