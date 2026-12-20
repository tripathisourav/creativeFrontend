"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import gsap, { ScrollTrigger, SplitText, useGSAP } from "@/libs/gsap";
import usePageReady from "@/hooks/usePageReady";
import { DURATION, EASE, STAGGER } from "@/lib/constants";
import { cn, prefersReducedMotion } from "@/lib/utils";

/**
 * Masked reveal for text. `splitBy` is "lines" | "words" | "chars" | "block"
 * ("block" animates the first child as one unit, for links and live text).
 *
 * trigger:
 *  - "mount":  plays once the page is ready (after preloader / page transition)
 *  - "scroll": plays when the wrapper enters the viewport (and the page is ready)
 *  - "manual": controlled through the ref: play() / reverse() / reset()
 *
 * One-shot reveals revert the split afterwards so text re-wraps on resize.
 */
const TextReveal = forwardRef(function TextReveal(
  {
    children,
    className = "",
    trigger = "mount",
    scrollStart = "top 75%",
    splitBy = "lines",
    duration = DURATION.base,
    stagger = STAGGER.text,
    delay = 0,
    ease = EASE.out,
  },
  ref,
) {
  const wrapperRef = useRef(null);
  const timeline = useRef(null);
  const pageReady = usePageReady();
  const readyRef = useRef(pageReady);
  const waiting = useRef(false);

  useImperativeHandle(ref, () => ({
    play: () => timeline.current?.play(),
    reverse: () => timeline.current?.reverse(),
    reset: () => timeline.current?.pause(0),
  }));

  useEffect(() => {
    readyRef.current = pageReady;
    if (pageReady && waiting.current) {
      waiting.current = false;
      timeline.current?.play();
    }
  }, [pageReady]);

  useGSAP(
    () => {
      const wrapper = wrapperRef.current;
      const reduced = prefersReducedMotion();

      if (reduced && trigger !== "manual") {
        gsap.set(wrapper, { visibility: "visible" });
        return undefined;
      }

      const split =
        splitBy === "block" ? null : new SplitText(wrapper, { type: splitBy, lineThreshold: 0.3 });
      const elements = split ? split[splitBy] : [wrapper.firstElementChild];

      gsap.set(elements, { yPercent: 110 });
      gsap.set(wrapper, { visibility: "visible" });

      const tl = gsap.timeline({ paused: true, defaults: { delay: Number(delay) } });
      tl.to(elements, {
        yPercent: 0,
        opacity: 1,
        duration: reduced ? 0 : Number(duration),
        ease,
        stagger: { each: reduced ? 0 : Number(stagger), from: "start" },
      });
      if (trigger !== "manual") tl.eventCallback("onComplete", () => split?.revert());
      timeline.current = tl;

      const playWhenReady = () => {
        if (readyRef.current) tl.play();
        else waiting.current = true;
      };

      if (trigger === "mount") playWhenReady();
      if (trigger === "scroll") {
        ScrollTrigger.create({
          trigger: wrapper,
          start: scrollStart,
          once: true,
          onEnter: playWhenReady,
        });
      }

      return () => {
        tl.kill();
        split?.revert();
        timeline.current = null;
        waiting.current = false;
      };
    },
    { scope: wrapperRef, dependencies: [splitBy, trigger, stagger, duration] },
  );

  return (
    <div ref={wrapperRef} style={{ visibility: "hidden" }} className={cn("overflow-hidden", className)}>
      {children}
    </div>
  );
});

export default TextReveal;
