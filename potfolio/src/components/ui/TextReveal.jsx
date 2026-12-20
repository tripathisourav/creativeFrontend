"use client";

import gsap, { ScrollTrigger, SplitText, useGSAP } from "@/libs/gsap";
import { forwardRef, useImperativeHandle, useRef, useEffect } from "react";
import { useTransition } from "@/context/TransitionContext";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { TEXT_REVEAL } from "@/lib/constants";

/**
 * TextReveal — the signature line/char/word split reveal.
 *
 * Props:
 *  - splitBy: "chars" | "words" | "lines"
 *  - trigger: "mount" | "scroll" | "manual"
 *      mount  — plays automatically, but waits for the page transition to
 *               finish (pageReady signal) so reveals never fire under the wipe
 *      scroll — plays once when scrolled into view
 *      manual — controlled imperatively via ref (play/reverse/reset)
 *  - duration, stagger, delay, ease — animation tuning
 *  - scrollStart — ScrollTrigger start position for trigger="scroll"
 *
 * With prefers-reduced-motion the text is simply shown — no splitting, no
 * transform, no scroll triggers.
 *
 * Exposes via ref: { play, reverse, reset }.
 */
const TextReveal = forwardRef(
  (
    {
      children,
      className = "",
      trigger = "mount",
      scrollStart = TEXT_REVEAL.scrollStart,
      splitBy = "lines",
      duration = TEXT_REVEAL.duration,
      stagger = TEXT_REVEAL.stagger,
      delay = 0,
      ease = TEXT_REVEAL.ease,
    },
    ref,
  ) => {
    const wrapperRef = useRef(null);
    const splitRef = useRef(null);
    const tlRef = useRef(null);
    const playedRef = useRef(false);
    const { pageReady } = useTransition();
    const reducedMotion = useReducedMotion();

    useImperativeHandle(ref, () => ({
      play: () => tlRef.current?.play(),
      reverse: () => tlRef.current?.reverse(),
      reset: () => tlRef.current?.pause(0),
    }));

    useGSAP(
      () => {
        const wrapper = wrapperRef.current;
        if (!wrapper) return;

        // Reduced motion: content is already visible, nothing to animate.
        if (reducedMotion) {
          gsap.set(wrapper.querySelectorAll("[data-text]"), { yPercent: 0, opacity: 1 });
          return;
        }

        splitRef.current = new SplitText(wrapper, {
          type: splitBy,
          lineThreshold: 0.3,
        });

        const elements = splitRef.current[splitBy];

        gsap.set(elements, { yPercent: 110 });

        tlRef.current = gsap.timeline({ paused: true, defaults: { delay } });

        tlRef.current.to(elements, {
          yPercent: 0,
          opacity: 1,
          duration,
          ease,
          stagger: { each: stagger, from: "start" },
        });

        if (trigger === "mount") {
          // Play as soon as the transition overlay has cleared.
          if (pageReady && !playedRef.current) {
            playedRef.current = true;
            tlRef.current.play();
          }
        }

        if (trigger === "scroll") {
          ScrollTrigger.create({
            trigger: wrapper,
            start: scrollStart,
            once: true,
            onEnter: () => tlRef.current?.play(),
          });
        }

        return () => {
          tlRef.current?.kill();
          splitRef.current?.revert();
          tlRef.current = null;
          splitRef.current = null;
        };
      },
      {
        scope: wrapperRef,
        dependencies: [splitBy, trigger, stagger, duration, reducedMotion],
      },
    );

    // When pageReady flips true after a transition, kick off pending mount
    // reveals that were created before the wipe finished.
    useEffect(() => {
      if (pageReady && trigger === "mount" && tlRef.current && !playedRef.current) {
        playedRef.current = true;
        tlRef.current.play();
      }
    }, [pageReady, trigger]);

    return (
      <div ref={wrapperRef} className={`overflow-hidden ${className}`}>
        {children}
      </div>
    );
  },
);

TextReveal.displayName = "TextReveal";

export default TextReveal;