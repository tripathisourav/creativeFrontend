"use client";

import { useRef } from "react";
import gsap, { useGSAP } from "@/libs/gsap";
import { useTransitionContext } from "@/context/TransitionContext";
import useLenis from "@/hooks/useLenis";
import { EASE, PRELOADER, SITE } from "@/lib/constants";
import { prefersReducedMotion } from "@/lib/utils";

const markVisited = () => {
  try {
    sessionStorage.setItem(PRELOADER.storageKey, "1");
  } catch {
    /* storage can be unavailable (private mode); the intro then simply replays */
  }
};

/**
 * First-visit intro: counter 0 → 100, the name rises, then the curtain lifts.
 * Skipped for repeat visits, non-home entry routes and reduced motion; the
 * inline script in the root layout sets the skip attribute before first paint.
 * The page's mount animations start while the curtain is lifting.
 */
export default function Preloader() {
  const rootRef = useRef(null);
  const countRef = useRef(null);
  const barRef = useRef(null);
  const nameRef = useRef(null);
  const lenis = useLenis();
  const { setPageReady } = useTransitionContext();

  useGSAP(
    () => {
      const root = rootRef.current;
      const skip =
        document.documentElement.hasAttribute(PRELOADER.skipAttribute) || prefersReducedMotion();

      markVisited();
      if (skip) {
        gsap.set(root, { display: "none" });
        setPageReady(true);
        return undefined;
      }

      let locked = true;
      lenis.lock();
      const release = () => {
        if (!locked) return;
        locked = false;
        lenis.unlock();
      };

      const counter = { value: 0 };
      const tl = gsap
        .timeline({
          onComplete: () => {
            gsap.set(root, { display: "none" });
            release();
          },
        })
        .fromTo(nameRef.current, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: EASE.expo }, 0)
        .to(
          counter,
          {
            value: 100,
            duration: PRELOADER.countDuration,
            ease: "power2.inOut",
            onUpdate: () => {
              countRef.current.textContent = String(Math.round(counter.value));
            },
          },
          0.1,
        )
        .to(barRef.current, { scaleX: 1, duration: PRELOADER.countDuration, ease: "power2.inOut" }, 0.1)
        .to([countRef.current, nameRef.current], { yPercent: -110, duration: 0.6, ease: EASE.in }, ">0.15")
        .to(root, { yPercent: -100, duration: 1, ease: EASE.expoInOut }, ">-0.1")
        .call(() => setPageReady(true), null, "<0.45");

      return () => {
        tl.kill();
        release();
      };
    },
    { scope: rootRef },
  );

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="preloader fixed inset-0 z-[var(--z-preloader)] flex flex-col justify-between bg-ink p-[var(--gutter)] text-paper"
    >
      <div className="overflow-hidden">
        <p ref={nameRef} className="font-mono text-[1.1rem] leading-tight" style={{ transform: "translateY(110%)" }}>
          {SITE.wordmark}
        </p>
      </div>
      <div>
        <div className="overflow-hidden">
          <p
            ref={countRef}
            className="font-mono text-[clamp(5rem,22vw,20rem)] leading-[0.85] tabular-nums"
          >
            0
          </p>
        </div>
        <div className="mt-6 h-px w-full bg-paper/20">
          <div ref={barRef} className="h-full origin-left bg-paper" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>
    </div>
  );
}
