"use client";

import { createContext, useEffect, useState } from "react";
import Lenis from "lenis";
import gsap, { ScrollTrigger } from "@/libs/gsap";
import { LENIS_OPTIONS } from "@/lib/constants";

export const LenisContext = createContext(null);

/**
 * Stable facade over the Lenis instance. Consumers can call it from any
 * effect (children mount before the provider creates Lenis) and locks are
 * counted, so the preloader and the mobile menu never fight over stop/start.
 */
const createController = () => {
  let instance = null;
  let locks = 0;

  return {
    get instance() {
      return instance;
    },
    attach(next) {
      instance = next;
      if (locks > 0) instance.stop();
    },
    detach() {
      instance = null;
    },
    lock() {
      locks += 1;
      instance?.stop();
    },
    unlock() {
      locks = Math.max(0, locks - 1);
      if (locks === 0) instance?.start();
    },
    scrollTo(target, options) {
      if (instance) instance.scrollTo(target, options);
      else window.scrollTo(0, typeof target === "number" ? target : 0);
    },
  };
};

export function LenisProvider({ children }) {
  const [controller] = useState(createController);

  useEffect(() => {
    const lenis = new Lenis(LENIS_OPTIONS);
    const onScroll = () => ScrollTrigger.update();
    const tick = (time) => lenis.raf(time * 1000);

    lenis.on("scroll", onScroll);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    controller.attach(lenis);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tick);
      lenis.off("scroll", onScroll);
      controller.detach();
      lenis.destroy();
    };
  }, [controller]);

  return <LenisContext value={controller}>{children}</LenisContext>;
}
