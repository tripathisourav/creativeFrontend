"use client";

import { useRef } from "react";
import Img from "@/components/ui/Img";
import useIntro from "@/hooks/useIntro";
import { DURATION, EASE, REVEAL } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * Clip-path wipe with an inner scale settle. Plays when the page is ready, or
 * on scroll with trigger="scroll". Give it a size (aspect ratio / height).
 */
export default function ImageReveal({ src, alt = "", sizes, className, trigger = "ready", delay = 0, eager = false }) {
  const ref = useRef(null);

  useIntro(
    ref,
    (tl, element) => {
      const inner = element.firstElementChild;
      tl.fromTo(
        element,
        { clipPath: REVEAL.clipHidden },
        { clipPath: REVEAL.clipShown, duration: DURATION.hero, ease: EASE.expo },
        delay,
      ).fromTo(inner, { scale: 1.3 }, { scale: 1, duration: DURATION.hero + 0.2, ease: EASE.expo }, delay);
    },
    { trigger },
  );

  return (
    <div
      ref={ref}
      style={{ clipPath: REVEAL.clipHidden }}
      className={cn("relative overflow-hidden", className)}
    >
      <div className="absolute inset-0">
        <Img src={src} alt={alt} sizes={sizes} eager={eager} />
      </div>
    </div>
  );
}
