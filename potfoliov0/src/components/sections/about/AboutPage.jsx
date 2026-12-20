"use client";

import { useRef } from "react";
import gsap, { ScrollTrigger, useGSAP } from "@/libs/gsap";
import AboutDisciplines from "@/components/sections/about/AboutDisciplines";
import AboutExperience from "@/components/sections/about/AboutExperience";
import AboutIntro from "@/components/sections/about/AboutIntro";
import AboutPanels from "@/components/sections/about/AboutPanels";
import Footer from "@/components/layout/Footer";
import { EASE } from "@/lib/constants";

const DESKTOP = "(min-width: 768px)";
const OPEN = "inset(0% 0% 0% 0%)";
const CLOSED = "inset(100% 0% 0% 0%)";

/**
 * Split-screen About page: text scrolls on the left while the sticky image
 * column on the right swaps panels, one per text section.
 */
export default function AboutPage() {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(DESKTOP, () => {
        const sections = gsap.utils.toArray("[data-panel-section]", rootRef.current);
        const panels = gsap.utils.toArray("[data-panel]", rootRef.current);
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const show = (index) => {
          panels.forEach((panel, i) => {
            if (i === 0) return;
            gsap.to(panel, {
              clipPath: i <= index ? OPEN : CLOSED,
              duration: reduced ? 0 : 1.1,
              ease: EASE.expo,
              overwrite: true,
            });
          });
        };

        sections.forEach((section, index) => {
          ScrollTrigger.create({
            trigger: section,
            start: "top 55%",
            end: "bottom 55%",
            onToggle: (self) => {
              if (self.isActive) show(index);
            },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <main id="main" ref={rootRef}>
      <div className="md:grid md:grid-cols-2">
        <div>
          <AboutIntro />
          <AboutDisciplines />
          <AboutExperience />
        </div>
        <AboutPanels />
      </div>
      <Footer />
    </main>
  );
}
