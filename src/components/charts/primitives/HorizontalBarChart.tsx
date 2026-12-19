import type { EChartsCoreOption } from 'echarts/core';
import { useMemo } from 'react';
import { EChartCanvas } from '@/components/charts/primitives/EChartCanvas';
import { getChartTheme } from '@/lib/theme/chartTheme';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

export interface HorizontalBarDatum {
  label: string;
  value: number;
  benchmark?: number;
  tone?: 'accent' | 'growth' | 'decline';
}

interface HorizontalBarChartProps {
  data: HorizontalBarDatum[];
  unitSuffix?: string;
  height?: number;
  ariaLabel: string;
}

export function HorizontalBarChart({
  data,
  unitSuffix = '%',
  height,
  ariaLabel,
}: HorizontalBarChartProps) {
  const resolvedTheme = usePreferencesStore((s) => s.resolvedTheme);
  const palette = getChartTheme(resolvedTheme);
  const computedHeight = height ?? Math.max(220, data.length * 40 + 48);

  const option = useMemo<EChartsCoreOption>(() => {
    const labels = data.map((d) => d.label).reverse();
    const reversed = [...data].reverse();

    return {
      grid: { left: 16, right: 48, top: 16, bottom: 24, containLabel: true },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: palette.tooltipBg,
        textStyle: { color: palette.tooltipText, fontSize: 12 },
      },
      xAxis: {
        type: 'value',
        axisLabel: { color: palette.axisText, formatter: `{value}${unitSuffix}` },
        splitLine: { lineStyle: { color: palette.gridline, type: 'dashed' } },
      },
      yAxis: {
        type: 'category',
        data: labels,
        axisLabel: { color: palette.textPrimary, width: 170, overflow: 'truncate' },
        axisLine: { lineStyle: { color: palette.gridline } },
      },
      series: [
        {
          type: 'bar',
          barMaxWidth: 22,
          data: reversed.map((d) => ({
            value: d.value,
            itemStyle: {
              borderRadius: [0, 3, 3, 0],
              color:
                d.tone === 'growth'
                  ? palette.growth
                  : d.tone === 'decline'
                    ? palette.decline
                    : palette.accent,
            },
          })),
          label: {
            show: true,
            position: 'right',
            color: palette.textPrimary,
            formatter: `{c}${unitSuffix}`,
          },
        },
      ],
    };
  }, [data, unitSuffix, palette]);

  return <EChartCanvas option={option} height={computedHeight} ariaLabel={ariaLabel} />;
}
