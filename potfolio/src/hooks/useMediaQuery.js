"use client";

import { useEffect, useState } from "react";

/**
 * Subscribes to a media query and returns whether it currently matches.
 * SSR-safe: returns `false` until the first client effect runs.
 *
 * @param {string} query - e.g. "(max-width: 768px)" or "(pointer: coarse)"
 * @returns {boolean}
 */
export default function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (event) => setMatches(event.matches);
    mql.addEventListener("change", onChange);
    const timer = window.setTimeout(() => setMatches(mql.matches), 0);
    return () => {
      window.clearTimeout(timer);
      mql.removeEventListener("change", onChange);
    };
  }, [query]);

  return matches;
}

/** True on devices without a fine pointer (phones/tablets). */
export const useIsTouch = () => useMediaQuery("(pointer: coarse)");

/** True when the user prefers reduced motion. */
export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

/** True below the lg breakpoint (1024px) — mobile menu, stacked layouts. */
export const useIsMobile = () => useMediaQuery("(max-width: 1023px)");