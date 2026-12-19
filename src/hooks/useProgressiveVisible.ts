import { useEffect, useRef, useState } from 'react';

/**
 * Triggers true once an element enters (or nears) the viewport, allowing below-the-fold
 * sections to defer heavy JSON fetches without blocking initial paint.
 */
export function useProgressiveVisible(rootMargin = '320px') {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(node);

    // Also hydrate after initial paint idle so anchor jumps, Ctrl+F, and full-page
    // captures never encounter empty below-the-fold frames without scrolling.
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
    const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
    let idleId: number | undefined;
    let timerId: ReturnType<typeof setTimeout> | undefined;
    if (typeof ric === 'function') {
      idleId = ric(() => setVisible(true), { timeout: 250 });
    } else {
      timerId = setTimeout(() => setVisible(true), 120);
    }

    return () => {
      observer.disconnect();
      if (idleId !== undefined && typeof cic === 'function') cic(idleId);
      if (timerId !== undefined) clearTimeout(timerId);
    };
  }, [visible, rootMargin]);

  return { ref, visible };
}
