"use client";

import { useRef } from "react";
import gsap, { useGSAP } from "@/libs/gsap";
import { EASE } from "@/lib/constants";

/** Thin page-progress bar. Scrubs without smoothing, so reduced motion is safe. */
export default function ScrollProgress() {
  const barRef = useRef(null);

  useGSAP(
    () => {
      gsap.to(barRef.current, {
        scaleX: 1,
        ease: EASE.linear,
        scrollTrigger: { start: 0, end: "max", scrub: true, invalidateOnRefresh: true },
      });
    },
    { scope: barRef },
  );

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[var(--z-progress)] h-[2px]">
      <div ref={barRef} className="h-full origin-left bg-white mix-blend-difference" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
