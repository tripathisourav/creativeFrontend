"use client";

import ImageReveal from "@/components/ui/ImageReveal";
import SectionLabel from "@/components/ui/SectionLabel";
import TextReveal from "@/components/ui/TextReveal";
import { EASE } from "@/lib/constants";

/** First stacked section of a project: number, cover image and the story text. */
export default function ProjectHero({ project }) {
  return (
    <section data-stack className="h-svh w-full">
      <div className="flex h-full w-full flex-col gap-6 px-[var(--gutter)] pb-10 pt-[calc(var(--nav-h)+1.5rem)] md:flex-row md:gap-0 md:pb-16">
        <div className="md:w-[10%]">
          <TextReveal>
            <h3 className="text-[2rem] leading-none">{project.number}</h3>
          </TextReveal>
        </div>

        <div className="h-[38%] w-full md:h-[85%] md:w-[30%]">
          <ImageReveal
            src={project.coverImage}
            alt={`${project.title} cover`}
            sizes="(min-width: 768px) 30vw, 100vw"
            className="h-full w-full"
            delay={0.1}
            eager
          />
        </div>

        <div className="flex flex-1 flex-col justify-end gap-3 md:h-[85%] md:pl-[8rem]">
          <TextReveal delay={0.1} ease={EASE.out} splitBy="chars">
            <h1 className="text-[clamp(2.5rem,6vw,5rem)] leading-[1.1]">{project.title}</h1>
          </TextReveal>
          <div className="flex flex-wrap gap-x-12 gap-y-1">
            <TextReveal delay={0.15} splitBy="words">
              <p className="font-mono text-[clamp(1.1rem,2vw,2rem)]">{project.subtitle}</p>
            </TextReveal>
            <TextReveal delay={0.15} splitBy="chars">
              <p className="font-mono text-[clamp(1.1rem,2vw,2rem)]">{project.year}</p>
            </TextReveal>
          </div>
          <div className="mt-4 w-full text-balance md:w-[70%]">
            <TextReveal delay={0.2} splitBy="lines">
              <p className="text-[clamp(1.05rem,1.5vw,1.5rem)] leading-[1.2]">{project.description}</p>
            </TextReveal>
          </div>
          <TextReveal delay={0.25} splitBy="lines">
            <SectionLabel as="p" className="mt-2 block">
              {project.category} · {project.role}
            </SectionLabel>
          </TextReveal>
        </div>
      </div>
    </section>
  );
}
