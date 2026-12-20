"use client";

import { useEffect, useRef } from "react";
import gsap from "@/libs/gsap";
import useMousePosition from "@/hooks/useMousePosition";
import { damp } from "@/lib/easing";

/**
 * Calls `onUpdate(x, y, pointer)` every frame with a position that eases
 * towards the pointer. `smoothing` is the damping rate (higher = snappier).
 * `pointer` is the raw, unsmoothed position.
 */
export default function useLerpCursor(onUpdate, { smoothing = 12, enabled = true } = {}) {
  const pointer = useMousePosition();
  const handlerRef = useRef(onUpdate);

  useEffect(() => {
    handlerRef.current = onUpdate;
  });

  useEffect(() => {
    if (!enabled) return undefined;
    const current = { x: 0, y: 0, started: false };

    const tick = (_time, deltaMs) => {
      if (!pointer.current.moved) return;
      if (!current.started) {
        current.x = pointer.current.x;
        current.y = pointer.current.y;
        current.started = true;
      }
      const dt = Math.min(deltaMs, 64) / 1000;
      current.x = damp(current.x, pointer.current.x, smoothing, dt);
      current.y = damp(current.y, pointer.current.y, smoothing, dt);
      handlerRef.current(current.x, current.y, pointer.current);
    };

    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [pointer, smoothing, enabled]);
}
