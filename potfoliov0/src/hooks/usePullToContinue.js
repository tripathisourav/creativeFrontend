"use client";

import { useEffect } from "react";
import gsap from "@/libs/gsap";
import { clamp } from "@/lib/easing";

const PULL_DISTANCE = 700;
const DECAY_PER_SECOND = 1.4;
const BOTTOM_TOLERANCE = 4;

const atBottom = () =>
  window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - BOTTOM_TOLERANCE;

/**
 * "Keep scrolling to continue": once the page is at the bottom, extra wheel
 * input fills a 0..1 progress that decays when the user stops.
 * Pass stable (memoised) handlers.
 *
 * @param {{ onProgress: (value: number) => void, onComplete: () => void }} handlers
 */
export default function usePullToContinue({ onProgress, onComplete }) {
  useEffect(() => {
    let pulled = 0;
    let completed = false;

    const onWheel = (event) => {
      if (completed || event.deltaY <= 0 || !atBottom()) return;
      pulled = clamp(pulled + event.deltaY, 0, PULL_DISTANCE);
      onProgress(pulled / PULL_DISTANCE);
      if (pulled >= PULL_DISTANCE) {
        completed = true;
        onComplete();
      }
    };

    const tick = (_time, deltaMs) => {
      if (completed || pulled === 0) return;
      pulled = clamp(pulled - (PULL_DISTANCE * DECAY_PER_SECOND * deltaMs) / 1000, 0, PULL_DISTANCE);
      onProgress(pulled / PULL_DISTANCE);
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    gsap.ticker.add(tick);
    return () => {
      window.removeEventListener("wheel", onWheel);
      gsap.ticker.remove(tick);
    };
  }, [onProgress, onComplete]);
}
