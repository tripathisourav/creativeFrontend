"use client";

import { useEffect, useRef } from "react";

/**
 * ScrollProgress — hairline indicator along the top edge showing page scroll
 * progress. Driven by Lenis when available, otherwise a passive scroll
 * listener. Transform-only animation (scaleX), no layout reads per frame.
 */
const ScrollProgress = () => {
  const barRef = useRef(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return undefined;

    let frameId = null;
    const update = () => {
      frameId = null;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? window.scrollY / max : 0;
      bar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    };

    const onScroll = () => {
      if (frameId) return;
      frameId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-px">
      <div
        ref={barRef}
        className="h-full w-full origin-left scale-x-0 bg-[#010101]/40 mix-blend-difference invert"
      />
    </div>
  );
};

export default ScrollProgress;