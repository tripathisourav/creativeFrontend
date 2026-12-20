"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap, { ScrollTrigger } from "@/libs/gsap";
import { DURATION, EASE, TRANSITION } from "@/lib/constants";
import { getTitle } from "@/data/navigation";

const TransitionContext = createContext(null);

export function useTransition() {
  const context = useContext(TransitionContext);
  if (!context) {
    throw new Error("useTransition must be used within TransitionProvider");
  }
  return context;
}

export function TransitionProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const overlayRef = useRef(null);
  const titleRef = useRef(null);
  const targetPathRef = useRef(null);
  const isAnimatingRef = useRef(false);
  const coverStartedRef = useRef(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [pageReady, setPageReady] = useState(true);
  const [transitionTitle, setTransitionTitle] = useState("");

  const navigateTo = useCallback((href) => {
    if (!href || href === pathname || isAnimatingRef.current) return;

    isAnimatingRef.current = true;
    coverStartedRef.current = false;
    targetPathRef.current = href;
    setTransitionTitle(getTitle(href));
    setPageReady(false);
    setIsTransitioning(true);
  }, [pathname]);

  useEffect(() => {
    if (!isTransitioning || coverStartedRef.current) return;
    const overlay = overlayRef.current;
    if (!overlay) return;

    coverStartedRef.current = true;
    const strips = overlay.querySelectorAll("[data-transition-strip]");
    gsap.fromTo(
      strips,
      { scaleY: 0, transformOrigin: "bottom" },
      {
        scaleY: 1,
        duration: DURATION.transition.cover,
        ease: EASE.power3InOut,
        stagger: { each: DURATION.transition.stripStagger, from: "edges" },
        onComplete: () => {
          if (targetPathRef.current) router.push(targetPathRef.current);
          if (titleRef.current) {
            gsap.to(titleRef.current, { autoAlpha: 1, duration: 0.2 });
          }
        },
      },
    );
  }, [isTransitioning, router]);

  useEffect(() => {
    const targetPath = targetPathRef.current;
    if (!targetPath) {
      setPageReady(true);
      return;
    }
    if (pathname !== targetPath || !isTransitioning) return;

    const strips = overlayRef.current?.querySelectorAll("[data-transition-strip]");
    if (!strips?.length) return;

    ScrollTrigger.refresh();
    gsap.to(strips, {
      scaleY: 0,
      transformOrigin: "top",
      duration: DURATION.transition.reveal,
      ease: EASE.power3InOut,
      delay: DURATION.transition.stripDelay,
      stagger: { each: DURATION.transition.stripStagger, from: "edges" },
      onComplete: () => {
        targetPathRef.current = null;
        coverStartedRef.current = false;
        isAnimatingRef.current = false;
        setIsTransitioning(false);
        setPageReady(true);
      },
    });
  }, [pathname, isTransitioning]);

  useEffect(() => {
    const title = titleRef.current;
    if (!isTransitioning || !title) return undefined;
    gsap.set(title, { autoAlpha: 0 });
    return () => gsap.killTweensOf(title);
  }, [isTransitioning]);

  return (
    <TransitionContext.Provider value={{ navigateTo, pageReady }}>
      {children}
      {isTransitioning && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[9999] flex"
          ref={overlayRef}
        >
          {Array.from({ length: TRANSITION.STRIP_COUNT }, (_, index) => (
            <span
              className="h-full flex-1 bg-ink"
              data-transition-strip
              key={index}
              style={{ transform: "scaleY(0)", transformOrigin: "bottom" }}
            />
          ))}
          <span
            className="absolute inset-0 flex items-center justify-center font-mono text-micro uppercase tracking-[0.2em] text-white opacity-0"
            ref={titleRef}
          >
            {transitionTitle}
          </span>
        </div>
      )}
    </TransitionContext.Provider>
  );
}

export default TransitionContext;
