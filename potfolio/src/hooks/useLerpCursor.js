"use client";

import { useEffect, useRef } from "react";
import { lerp } from "@/hooks/useMousePosition";

/**
 * Runs a lightweight animation-frame loop that eases a follower toward the
 * pointer and reports position and velocity without forcing React renders.
 */
export function useLerpCursor({ lerpFactor = 0.15, onFrame }) {
  const targetRef = useRef({ x: -100, y: -100 });
  const positionRef = useRef({ x: -100, y: -100 });
  const onFrameRef = useRef(onFrame);

  useEffect(() => {
    onFrameRef.current = onFrame;
  }, [onFrame]);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return undefined;

    const handlePointerMove = (event) => {
      targetRef.current.x = event.clientX;
      targetRef.current.y = event.clientY;
    };

    let frameId;
    const tick = () => {
      const previous = positionRef.current;
      const x = lerp(previous.x, targetRef.current.x, lerpFactor);
      const y = lerp(previous.y, targetRef.current.y, lerpFactor);
      positionRef.current = { x, y };
      onFrameRef.current?.({ x, y, vx: x - previous.x, vy: y - previous.y });
      frameId = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    frameId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      cancelAnimationFrame(frameId);
    };
  }, [lerpFactor]);

}

export default useLerpCursor;
