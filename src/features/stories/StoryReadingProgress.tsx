import { useEffect, useState } from 'react';

/**
 * Lightweight, decorative reading-progress bar along the top edge of the viewport.
 * Uses requestAnimationFrame throttling and respects scroll bounds cleanly.
 */
export function StoryReadingProgress() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const next = Math.max(0, Math.min(100, Math.round((window.scrollY / max) * 100)));
      setPct(next);
    };

    const onScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-40 h-1 bg-[var(--bg-recessed)]/80 pointer-events-none"
    >
      <div
        className="h-full bg-[var(--accent-primary)] transition-[width] duration-100 motion-reduce:transition-none"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
