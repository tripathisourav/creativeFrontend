"use client";

import { useCallback, useContext, useEffect } from "react";
import LenisContext from "@/context/LenisContext";

/**
 * Hook: consume the global Lenis instance with safe defaults.
 * Returns { lenis, stop, start, scrollTo } — no-ops when Lenis is not mounted
 * (e.g. SSR or before hydration), so callers never need null checks.
 *
 * Unlike the default export, this version gracefully handles the case where
 * LenisContext is not wrapped in a provider (e.g. on pages that don't use
 * SmoothScroller). It returns a dummy object instead of throwing.
 */
export default function useLenisControls() {
  const lenis = useContext(LenisContext);

  const stop = useCallback(() => lenis?.stop(), [lenis]);
  const start = useCallback(() => lenis?.start(), [lenis]);
  const scrollTo = useCallback((target, options = {}) => {
    lenis?.scrollTo(target, { duration: 1.2, ...options });
  }, [lenis]);

  return { lenis, stop, start, scrollTo };
}

/**
 * Hook: lock body scroll while `locked` is true (used by the preloader and
 * the mobile menu). Restores scrolling when it flips back to false.
 * Safe to use on any page — if Lenis is not available, it's a no-op.
 */
export function useScrollLock(locked) {
  const { stop, start } = useLenisControls();

  useEffect(() => {
    if (locked) {
      stop();
    } else {
      start();
    }
  }, [locked, stop, start]);
}