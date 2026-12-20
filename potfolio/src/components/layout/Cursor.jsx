"use client";

import { useEffect, useRef } from "react";
import useLerpCursor from "@/hooks/useLerpCursor";
import { useIsTouch, useReducedMotion } from "@/hooks/useMediaQuery";
import { CURSOR } from "@/lib/constants";

/** Ring diameter per interaction mode (px). */
const MODE_SIZE = {
  default: CURSOR.RING_SIZE,
  hover: 64,
  view: 88,
  drag: 88,
};

/**
 * Cursor — the site's custom pointer: a precise dot plus a lerped ring that
 * morphs over interactive elements.
 *
 * Elements opt in with data attributes:
 *   data-cursor="hover"                             → ring scales up
 *   data-cursor="view"  data-cursor-label="View"    → ring becomes a labelled pill
 *   data-cursor="drag"  data-cursor-label="Drag"    → ring becomes a drag pill
 *
 * Adds `has-custom-cursor` to <html> while active so the native cursor is
 * hidden; if JS never runs (or reduced motion / touch), the native cursor
 * stays untouched. The ring uses mix-blend-difference to read on any background.
 */
const Cursor = () => {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);
  const sizeRef = useRef(CURSOR.RING_SIZE);
  const isTouch = useIsTouch();
  const reducedMotion = useReducedMotion();

  const enabled = !isTouch && !reducedMotion;

  useLerpCursor({
    lerpFactor: CURSOR.LERP_FACTOR,
    onFrame: ({ x, y, vx }) => {
      if (!enabled) return;
      const dot = dotRef.current;
      const ring = ringRef.current;
      if (!dot || !ring) return;

      const size = sizeRef.current;
      dot.style.transform = `translate3d(${x - CURSOR.DOT_SIZE / 2}px, ${y - CURSOR.DOT_SIZE / 2}px, 0)`;

      // Ring leans slightly with horizontal velocity (marquee-skew feel)
      const skew = Math.max(-12, Math.min(12, vx * 0.4));
      ring.style.transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0) skewX(${skew}deg)`;
    },
  });

  useEffect(() => {
    if (!enabled) return undefined;

    document.documentElement.classList.add("has-custom-cursor");

    let currentMode = "default";
    let currentLabel = "";

    const onOver = (event) => {
      const target = event.target.closest?.("[data-cursor]");
      const mode = target?.dataset?.cursor ?? "default";
      const label = target?.dataset?.cursorLabel ?? "";
      if (mode === currentMode && label === currentLabel) return;
      currentMode = mode;
      currentLabel = label;

      const ring = ringRef.current;
      if (!ring) return;
      ring.dataset.mode = mode;
      if (labelRef.current) labelRef.current.textContent = label;
      sizeRef.current = MODE_SIZE[mode] ?? CURSOR.RING_SIZE;
    };

    document.addEventListener("mouseover", onOver, { passive: true });
    return () => {
      document.removeEventListener("mouseover", onOver);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[10000] hidden md:block">
      <div
        ref={dotRef}
        className="absolute left-0 top-0 rounded-full bg-black"
        style={{
          width: CURSOR.DOT_SIZE,
          height: CURSOR.DOT_SIZE,
          boxShadow: "0 0 0 1px #fff",
        }}
      />
      <div
        ref={ringRef}
        data-mode="default"
        className="cursor-ring absolute left-0 top-0 flex items-center justify-center rounded-full border border-white mix-blend-difference transition-[width,height] duration-300"
        style={{
          width: CURSOR.RING_SIZE,
          height: CURSOR.RING_SIZE,
          transitionTimingFunction: "var(--ease-power3)",
        }}
      >
        <span
          ref={labelRef}
          className="cursor-ring-label font-mono text-[0.6rem] uppercase tracking-[0.15em] text-white opacity-0 transition-opacity duration-200"
        />
      </div>
    </div>
  );
};

export default Cursor;