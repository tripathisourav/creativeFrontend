"use client";

import { useState } from "react";
import ImageReveal from "@/components/ui/ImageReveal";
import SectionLabel from "@/components/ui/SectionLabel";
import TextReveal from "@/components/ui/TextReveal";
import { about } from "@/data/about";
import { cn } from "@/lib/utils";

/** Accordion timeline. The row line draws on hover; one row is open at a time. */
export default function AboutExperience() {
  const [open, setOpen] = useState(0);

  return (
    <section data-panel-section className="flex min-h-svh flex-col justify-center gap-10 px-[var(--gutter)] py-24">
      <div className="flex flex-col gap-3">
        <SectionLabel>Experience</SectionLabel>
        <TextReveal trigger="scroll" splitBy="lines">
          <h2 className="font-sans text-[clamp(1.75rem,2.6vw,2.9rem)] leading-[1.08] tracking-tight">
            Building intelligent products, one reliable system at a time.
          </h2>
        </TextReveal>
      </div>

      <ul className="border-t border-ink/15">
        {about.experience.map((job, index) => {
          const isOpen = open === index;
          const panelId = `experience-${index}`;
          return (
            <li key={job.period} className="group relative border-b border-ink/15">
              <h3 className="font-sans">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? -1 : index)}
                  className="grid w-full grid-cols-[5.5rem_1fr_auto] items-baseline gap-4 py-5 text-left md:grid-cols-[8rem_1fr_auto]"
                >
                  <span className="font-mono text-[0.75rem] text-muted">{job.period}</span>
                  <span className="text-[clamp(1.1rem,1.5vw,1.5rem)] leading-tight">
                    {job.role} <span className="text-muted">— {job.company}</span>
                  </span>
                  <span aria-hidden="true" className="font-mono text-[1.1rem] leading-none">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                className={cn(
                  "grid transition-[grid-template-rows] duration-700 ease-expo",
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                )}
              >
                <div className="overflow-hidden">
                  <p className="max-w-[34rem] pb-6 text-[0.95rem] leading-relaxed md:ml-[8rem]">{job.summary}</p>
                </div>
              </div>
              <span
                aria-hidden="true"
                className="absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-ink transition-transform duration-700 ease-expo group-hover:scale-x-100"
              />
            </li>
          );
        })}
      </ul>

      <div className="md:hidden">
        <ImageReveal
          src={about.panels[2].src}
          alt={about.panels[2].alt}
          sizes="100vw"
          trigger="scroll"
          className="aspect-[4/5] w-full"
        />
      </div>
    </section>
  );
}
