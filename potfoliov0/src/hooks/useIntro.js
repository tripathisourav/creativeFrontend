"use client";

import { useEffect, useRef } from "react";
import gsap, { ScrollTrigger, useGSAP } from "@/libs/gsap";
import usePageReady from "@/hooks/usePageReady";
import { prefersReducedMotion } from "@/lib/utils";

/**
 * Builds a paused timeline for `scope` and plays it either when the page is
 * ready (default) or when the scope scrolls into view.
 *
 * Elements that must not flash before the intro runs are hidden with inline
 * styles in the markup (opacity / visibility / clip-path). With reduced
 * motion no timeline is built and those styles are simply cleared.
 *
 * @param {React.RefObject<HTMLElement>} scope  element the timeline belongs to
 * @param {(tl: gsap.core.Timeline, scopeEl: HTMLElement) => void} build  add tweens to `tl`
 * @param {{ trigger?: "ready" | "scroll", start?: string }} [options]
 */
export default function useIntro(scope, build, { trigger = "ready", start = "top 85%" } = {}) {
  const ready = usePageReady();
  const timeline = useRef(null);
  const played = useRef(false);

  useGSAP(
    () => {
      const element = scope.current;
      played.current = false;

      if (prefersReducedMotion()) {
        gsap.set(element, { clearProps: "opacity,visibility,clipPath" });
        return undefined;
      }

      const tl = gsap.timeline({ paused: true });
      build(tl, element);
      timeline.current = tl;

      if (trigger === "scroll") {
        ScrollTrigger.create({ trigger: element, start, once: true, onEnter: () => tl.play() });
      }

      return () => {
        tl.kill();
        timeline.current = null;
      };
    },
    { scope },
  );

  useEffect(() => {
    if (trigger !== "ready" || !ready || played.current || !timeline.current) return;
    played.current = true;
    timeline.current.play();
  }, [ready, trigger]);
}
