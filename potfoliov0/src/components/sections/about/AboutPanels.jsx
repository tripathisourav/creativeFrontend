"use client";

import { useRef } from "react";
import Img from "@/components/ui/Img";
import { about } from "@/data/about";
import useIntro from "@/hooks/useIntro";
import { DURATION, EASE, REVEAL } from "@/lib/constants";

/**
 * Sticky image column (desktop). AboutPage opens and closes the panels as
 * the matching text sections scroll past; panel 0 is open from the start.
 */
export default function AboutPanels() {
  const ref = useRef(null);

  useIntro(ref, (tl, element) => {
    tl.fromTo(
      element,
      { clipPath: REVEAL.clipHidden },
      { clipPath: REVEAL.clipShown, duration: DURATION.hero, ease: EASE.expo },
      0.15,
    );
  });

  return (
    <aside className="relative hidden md:block" aria-label="Selected imagery">
      <div ref={ref} className="sticky top-0 h-svh overflow-hidden" style={{ clipPath: REVEAL.clipHidden }}>
        {about.panels.map((panel, index) => (
          <div
            key={panel.src}
            data-panel
            className="absolute inset-0"
            style={{ clipPath: index === 0 ? REVEAL.clipShown : "inset(100% 0% 0% 0%)" }}
          >
            <Img src={panel.src} alt={panel.alt} sizes="50vw" eager={index === 0} />
          </div>
        ))}
      </div>
    </aside>
  );
}
