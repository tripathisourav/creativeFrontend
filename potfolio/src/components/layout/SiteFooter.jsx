"use client";

import { useEffect, useRef } from "react";
import gsap, { useGSAP } from "@/libs/gsap";
import { site } from "@/data/navigation";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import TextReveal from "@/components/ui/TextReveal";

/**
 * SiteFooter — thin info row plus a giant name wordmark that reveals on
 * scroll (clip-path lift + inner settle). Rendered at the bottom of the
 * about, contact and project pages.
 */
const SiteFooter = () => {
  const wordmarkRef = useRef(null);
  const yearRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (yearRef.current) yearRef.current.textContent = String(new Date().getFullYear());
  }, []);

  useGSAP(
    () => {
      const el = wordmarkRef.current;
      if (!el || reducedMotion) return;

      gsap.fromTo(
        el,
        { clipPath: "inset(100% 0 0 0)", yPercent: 30 },
        {
          clipPath: "inset(0% 0 0 0)",
          yPercent: 0,
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        },
      );
    },
    { scope: wordmarkRef, dependencies: [reducedMotion] },
  );

  return (
    <footer className="relative border-t border-[#010101]/10 px-[3rem] pb-[2rem] pt-[3rem]">
      <div className="flex flex-wrap items-end justify-between gap-4 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-[#010101]/50">
        <span>© <span ref={yearRef} /> {site.name}</span>
        <span>{site.location}</span>
        <a
          href={`mailto:${site.email}`}
          data-cursor="hover"
          className="transition-colors duration-300 hover:text-[#010101]"
        >
          {site.email}
        </a>
      </div>

      <div className="mt-[2rem] overflow-hidden">
        <TextReveal splitBy="chars" stagger={0.03} duration={0.9} trigger="scroll">
          <h2
            ref={wordmarkRef}
            className="select-none whitespace-nowrap font-mono text-[clamp(3rem,12vw,11rem)] leading-[0.9] tracking-tight text-[#010101]"
            aria-label={site.name}
          >
            {site.name}
          </h2>
        </TextReveal>
      </div>
    </footer>
  );
};

export default SiteFooter;