import type { EChartsCoreOption } from 'echarts/core';
import { useMemo } from 'react';
import { EChartCanvas } from '@/components/charts/primitives/EChartCanvas';
import { getChartTheme } from '@/lib/theme/chartTheme';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

interface HeatmapGridChartProps {
  xLabels: string[];
  yLabels: string[];
  cells: [number, number, number][];
  min?: number;
  max?: number;
  height?: number;
  ariaLabel: string;
}

export function HeatmapGridChart({
  xLabels,
  yLabels,
  cells,
  min = 0,
  max = 100,
  height = 300,
  ariaLabel,
}: HeatmapGridChartProps) {
  const resolvedTheme = usePreferencesStore((s) => s.resolvedTheme);
  const palette = getChartTheme(resolvedTheme);

  const option = useMemo<EChartsCoreOption>(
    () => ({
      tooltip: {
        position: 'top',
        backgroundColor: palette.tooltipBg,
        textStyle: { color: palette.tooltipText, fontSize: 12 },
        formatter: (params: unknown) => {
          const p = params as { value?: [number, number, number] };
          if (!p.value) return '';
          const [xi, yi, val] = p.value;
          return `${yLabels[yi] ?? ''} · ${xLabels[xi] ?? ''}<br/><b>~${Math.round(val)}%</b> (colour-estimated ±1–2 pp)`;
        },
      },
      grid: { left: 16, right: 16, top: 12, bottom: 48, containLabel: true },
      xAxis: {
        type: 'category',
        data: xLabels,
        axisLabel: { color: palette.axisText, rotate: 20, fontSize: 11 },
      },
      yAxis: {
        type: 'category',
        data: yLabels,
        axisLabel: { color: palette.textPrimary, fontSize: 11 },
      },
      visualMap: {
        min,
        max,
        calculable: false,
        orient: 'horizontal',
        left: 'center',
        bottom: 0,
        inRange: { color: palette.heatmapSequential },
        textStyle: { color: palette.textSecondary, fontSize: 11 },
      },
      series: [
        {
          type: 'heatmap',
          data: cells,
          label: { show: false },
          emphasis: { itemStyle: { shadowBlur: 6, shadowColor: 'rgba(0,0,0,0.25)' } },
        },
      ],
    }),
    [xLabels, yLabels, cells, min, max, palette],
  );

  return <EChartCanvas option={option} height={height} ariaLabel={ariaLabel} />;
}
