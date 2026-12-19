import type { EChartsCoreOption } from 'echarts/core';
import { useMemo } from 'react';
import { EChartCanvas } from '@/components/charts/primitives/EChartCanvas';
import { getChartTheme } from '@/lib/theme/chartTheme';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

export interface DivergingBarDatum {
  label: string;
  positive: number;
  negative: number;
  net: number;
}

interface DivergingBarChartProps {
  data: DivergingBarDatum[];
  positiveLabel?: string;
  negativeLabel?: string;
  unitSuffix?: string;
  height?: number;
  ariaLabel: string;
}

export function DivergingBarChart({
  data,
  positiveLabel = 'Creation',
  negativeLabel = 'Displacement',
  unitSuffix = '%',
  height,
  ariaLabel,
}: DivergingBarChartProps) {
  const resolvedTheme = usePreferencesStore((s) => s.resolvedTheme);
  const palette = getChartTheme(resolvedTheme);
  const computedHeight = height ?? Math.max(260, data.length * 38 + 64);

  const option = useMemo<EChartsCoreOption>(() => {
    const rev = [...data].reverse();
    return {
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
      grid: { left: 16, right: 32, top: 36, bottom: 24, containLabel: true },
      xAxis: {
        type: 'value',
        axisLabel: { color: palette.axisText, formatter: `{value}${unitSuffix}` },
        splitLine: { lineStyle: { color: palette.gridline, type: 'dashed' } },
      },
      yAxis: {
        type: 'category',
        data: rev.map((d) => d.label),
        axisLabel: { color: palette.textPrimary, width: 170, overflow: 'truncate' },
        axisLine: { lineStyle: { color: palette.gridline } },
      },
      series: [
        {
          name: positiveLabel,
          type: 'bar',
          stack: 'churn',
          barMaxWidth: 20,
          itemStyle: { color: palette.growth, borderRadius: [0, 3, 3, 0] },
          data: rev.map((d) => Number(d.positive.toFixed(1))),
        },
        {
          name: negativeLabel,
          type: 'bar',
          stack: 'churn',
          barMaxWidth: 20,
          itemStyle: { color: palette.decline, borderRadius: [3, 0, 0, 3] },
          data: rev.map((d) => -Math.abs(Number(d.negative.toFixed(1)))),
        },
      ],
    };
  }, [data, positiveLabel, negativeLabel, unitSuffix, palette]);

  return <EChartCanvas option={option} height={computedHeight} ariaLabel={ariaLabel} />;
}
