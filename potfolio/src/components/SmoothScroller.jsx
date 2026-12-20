"use client";

import useLenis from "@/hooks/useLenis";
import LenisContext from "@/context/LenisContext";

/**
 * Wraps the app in a LenisContext provider.
 * Mounts Lenis smooth scroll once, globally, and exposes the instance so
 * pages/components can stop/start scrolling (preloader, mobile menu) and
 * call lenis.scrollTo.
 */
const SmoothScroller = ({ children }) => {
  const lenis = useLenis();

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
};

export default SmoothScroller;