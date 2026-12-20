"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap, { ScrollTrigger, useGSAP } from "@/libs/gsap";
import { TransitionContext } from "@/context/TransitionContext";
import { getRouteTitle } from "@/data/navigation";
import useLenis from "@/hooks/useLenis";
import { EASE, STAGGER, TRANSITION } from "@/lib/constants";
import { createSignal, prefersReducedMotion, toPathname } from "@/lib/utils";

/**
 * Owns the strip-wipe page transition and the shared "page ready" signal.
 *
 *  navigateTo(href) -> strips cover the screen -> router.push -> the new route
 *  mounts -> strips lift and `pageReady` flips to true mid-lift, which is what
 *  TextReveal / useIntro wait for. Browser back/forward is handled too: the
 *  strips are snapped shut before paint and lifted once the route is in.
 */
export default function TransitionProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const rootRef = useRef(null);
  const labelRef = useRef(null);
  const [readySignal] = useState(() => createSignal(false));
  const session = useRef({ busy: false, covered: false, pathname, timeline: null, fallback: null });

  const getStrips = useCallback(() => gsap.utils.toArray("[data-strip]", rootRef.current), []);

  const finish = useCallback(() => {
    const current = session.current;
    current.busy = false;
    current.covered = false;
    current.timeline = null;
  }, []);

  const reveal = useCallback(() => {
    const current = session.current;
    current.fallback?.kill();
    current.fallback = null;
    current.timeline?.kill();

    lenis.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    ScrollTrigger.refresh();

    if (prefersReducedMotion()) {
      readySignal.set(true);
      finish();
      return;
    }

    const strips = getStrips();
    const { revealDuration, revealDelay, readyOffset, labelDuration } = TRANSITION;

    current.timeline = gsap
      .timeline({ onComplete: finish })
      .to(labelRef.current, { yPercent: -110, duration: labelDuration, ease: EASE.in }, 0)
      .set(strips, { transformOrigin: "top" }, 0)
      .to(
        strips,
        {
          scaleY: 0,
          duration: revealDuration,
          ease: EASE.inOut,
          stagger: { each: STAGGER.strips, from: "edges" },
        },
        revealDelay,
      )
      .call(() => readySignal.set(true), null, revealDelay + readyOffset);
  }, [finish, getStrips, lenis, readySignal]);

  const cover = useCallback(
    (href) => {
      const current = session.current;
      const strips = getStrips();
      const { coverDuration, labelDuration, fallbackSeconds } = TRANSITION;

      labelRef.current.textContent = getRouteTitle(href);

      current.timeline = gsap
        .timeline({
          onComplete: () => {
            current.covered = true;
            router.push(href);
            current.fallback = gsap.delayedCall(fallbackSeconds, reveal);
          },
        })
        .set(strips, { transformOrigin: "bottom" })
        .set(labelRef.current, { yPercent: 110 })
        .to(strips, {
          scaleY: 1,
          duration: coverDuration,
          ease: EASE.inOut,
          stagger: { each: STAGGER.strips, from: "edges" },
        })
        .to(labelRef.current, { yPercent: 0, duration: labelDuration, ease: EASE.out }, "-=0.25");
    },
    [getStrips, reveal, router],
  );

  const navigateTo = useCallback(
    (href) => {
      const current = session.current;
      if (current.busy) return;

      if (toPathname(href) === current.pathname) {
        lenis.scrollTo(0);
        return;
      }

      current.busy = true;
      readySignal.set(false);

      if (prefersReducedMotion()) {
        router.push(href);
        current.fallback = gsap.delayedCall(TRANSITION.fallbackSeconds, reveal);
        return;
      }
      cover(href);
    },
    [cover, lenis, readySignal, reveal, router],
  );

  /* The route changed: lift the strips (snapping them shut first for back/forward). */
  useLayoutEffect(() => {
    const current = session.current;
    if (current.pathname === pathname) return;
    current.pathname = pathname;

    if (!current.covered && !prefersReducedMotion()) {
      readySignal.set(false);
      labelRef.current.textContent = getRouteTitle(pathname);
      gsap.set(getStrips(), { scaleY: 1, transformOrigin: "top" });
      gsap.set(labelRef.current, { yPercent: 0 });
    }
    current.busy = true;
    reveal();
  }, [pathname, getStrips, readySignal, reveal]);

  /* Browser back/forward: mark the page not-ready the moment history navigation starts. */
  useEffect(() => {
    const onPopState = () => {
      const current = session.current;
      if (current.busy) return;
      current.busy = true;
      readySignal.set(false);
      current.fallback = gsap.delayedCall(TRANSITION.popFallbackSeconds, reveal);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [readySignal, reveal]);

  useGSAP(
    () => {
      gsap.set(labelRef.current, { yPercent: 110 });
      const current = session.current;
      return () => {
        current.timeline?.kill();
        current.fallback?.kill();
      };
    },
    { scope: rootRef },
  );

  const value = useMemo(
    () => ({ navigateTo, readySignal, setPageReady: readySignal.set }),
    [navigateTo, readySignal],
  );

  return (
    <TransitionContext value={value}>
      {children}
      <div
        ref={rootRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[var(--z-transition)] flex"
      >
        {Array.from({ length: TRANSITION.stripCount }, (_, index) => (
          <div
            key={index}
            data-strip
            className="h-full flex-1 bg-ink"
            style={{ transform: "scaleY(0)", transformOrigin: "bottom" }}
          />
        ))}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="overflow-hidden px-4 py-2">
            <span
              ref={labelRef}
              className="block font-mono text-[clamp(1.75rem,6vw,4.5rem)] uppercase leading-none tracking-tight text-paper"
            />
          </div>
        </div>
      </div>
    </TransitionContext>
  );
}
