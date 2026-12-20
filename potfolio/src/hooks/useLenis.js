"use client";

import { useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "@/libs/gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LENIS } from "@/lib/constants";

gsap.registerPlugin(ScrollTrigger);

/**
 * Initializes Lenis smooth scroll and syncs it with the GSAP ticker.
 * Returns the Lenis instance (null until mounted).
 *
 * - The ticker callback is stored in a variable so it can be properly removed.
 * - ScrollTrigger.killAll() is intentionally NOT called on cleanup: it would
 *   destroy triggers owned by other mounted components. useGSAP handles its own
 *   cleanup; we only remove the ticker and destroy Lenis here.
 *
 * @returns {Lenis | null}
 */
export default function useLenis() {
  const [lenis, setLenis] = useState(null);

  useEffect(() => {
    const instance = new Lenis({
      duration: LENIS.duration,
      smoothWheel: LENIS.smoothWheel,
      wheelMultiplier: LENIS.wheelMultiplier,
      touchMultiplier: LENIS.touchMultiplier,
      infinite: false,
    });

    const onScroll = () => ScrollTrigger.update();
    instance.on("scroll", onScroll);

    const tickerCallback = (time) => instance.raf(time * 1000);
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    const refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    const readyTimer = window.setTimeout(() => setLenis(instance), 0);

    return () => {
      window.clearTimeout(readyTimer);
      cancelAnimationFrame(refreshFrame);
      gsap.ticker.remove(tickerCallback);
      instance.off("scroll", onScroll);
      instance.destroy();
    };
  }, []);

  return lenis;
}