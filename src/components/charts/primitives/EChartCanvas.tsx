import type { EChartsCoreOption, EChartsType } from 'echarts/core';
import { useEffect, useRef, useState } from 'react';
import { SkeletonBlock } from '@/components/feedback/FeedbackStates';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

let echartsInitPromise: Promise<typeof import('echarts/core')> | null = null;

async function getModularECharts() {
  if (!echartsInitPromise) {
    echartsInitPromise = (async () => {
      const [core, charts, components, renderers] = await Promise.all([
        import('echarts/core'),
        import('echarts/charts'),
        import('echarts/components'),
        import('echarts/renderers'),
      ]);
      core.use([
        charts.BarChart,
        charts.LineChart,
        charts.HeatmapChart,
        components.GridComponent,
        components.TooltipComponent,
        components.LegendComponent,
        components.VisualMapComponent,
        renderers.CanvasRenderer,
      ]);
      return core;
    })();
  }
  return echartsInitPromise;
}

interface EChartCanvasProps {
  option: EChartsCoreOption;
  height?: number;
  ariaLabel: string;
}

export function EChartCanvas({ option, height = 320, ariaLabel }: EChartCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<EChartsType | null>(null);
  const resolvedTheme = usePreferencesStore((s) => s.resolvedTheme);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let observer: ResizeObserver | null = null;

    getModularECharts().then((echarts) => {
      if (cancelled || !containerRef.current) return;
      const instance = echarts.init(containerRef.current, undefined, { renderer: 'canvas' });
      instanceRef.current = instance;
      setReady(true);

      observer = new ResizeObserver(() => {
        instance.resize();
      });
      observer.observe(containerRef.current);
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      instanceRef.current?.dispose();
      instanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const instance = instanceRef.current;
    if (!instance || !ready) return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    instance.setOption(
      {
        animation: !reducedMotion,
        animationDuration: reducedMotion ? 0 : 420,
        ...option,
      },
      { notMerge: true },
    );
  }, [option, ready, resolvedTheme]);

  return (
    <div className="relative w-full" style={{ height }}>
      {!ready && (
        <div className="absolute inset-0">
          <SkeletonBlock heightClass="h-full" label={ariaLabel} />
        </div>
      )}
      <div
        ref={containerRef}
        role="img"
        aria-label={ariaLabel}
        className="h-full w-full"
      />
    </div>
  );
}
