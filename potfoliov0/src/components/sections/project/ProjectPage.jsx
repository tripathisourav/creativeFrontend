"use client";

import { useRef } from "react";
import gsap, { ScrollTrigger, useGSAP } from "@/libs/gsap";
import NextProject from "@/components/sections/project/NextProject";
import ProjectGallery from "@/components/sections/project/ProjectGallery";
import ProjectHero from "@/components/sections/project/ProjectHero";
import { EASE } from "@/lib/constants";

/**
 * Project detail: stacked full-screen sections. Each section pins while the
 * next one scrolls over it, and gallery images rotate into place.
 */
const ProjectPage = ({ project, nextProject }) => {
  const containerRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (context) => {
          const { reduce } = context.conditions;
          const sections = gsap.utils.toArray("[data-stack]", containerRef.current);

          sections.forEach((section, index) => {
            const rotating = section.querySelector("[data-rotate]");

            if (rotating && reduce) gsap.set(rotating, { rotate: 0 });
            if (rotating && !reduce) {
              gsap.to(rotating, {
                rotate: 0,
                ease: EASE.linear,
                scrollTrigger: { trigger: section, start: "top bottom", end: "top 20%", scrub: true },
              });
            }

            if (reduce || index === sections.length - 1) return;
            ScrollTrigger.create({
              trigger: section,
              start: "bottom bottom",
              end: "bottom top",
              pin: true,
              pinSpacing: false,
            });
          });
        },
      );

      return () => mm.revert();
    },
    { scope: containerRef },
  );

  return (
    <main id="main" ref={containerRef}>
      <ProjectHero project={project} />
      <ProjectGallery project={project} />
      <NextProject nextProject={nextProject} />
    </main>
  );
};

export default ProjectPage;
