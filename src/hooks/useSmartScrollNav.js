import { useEffect, useRef, useState } from 'react';

// Smooth mobile scroll behavior:
// - Hides navigation cleanly when scrolling down the page (finger swiping up)
// - Immediately reappears on even a slight scroll back up (finger swiping down) or near top
export function useSmartScrollNav(forceVisible = false, resetKey = '') {
  const [hiddenState, setHiddenState] = useState({ hidden: false, key: resetKey });
  const lastY = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    lastY.current = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
    let rafId = 0;

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const y = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
        const delta = y - lastY.current;
        if (forceVisible || y <= 64) {
          setHiddenState((prev) => (prev.hidden || prev.key !== resetKey ? { hidden: false, key: resetKey } : prev));
        } else if (delta > 8) {
          setHiddenState((prev) => (!prev.hidden || prev.key !== resetKey ? { hidden: true, key: resetKey } : prev));
        } else if (delta < -3) {
          setHiddenState((prev) => (prev.hidden || prev.key !== resetKey ? { hidden: false, key: resetKey } : prev));
        }
        lastY.current = y;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [forceVisible, resetKey]);

  const isHidden = !forceVisible && hiddenState.key === resetKey && hiddenState.hidden;
  return !isHidden;
}
