"use client";

import ImageReveal from "@/components/ui/ImageReveal";
import Marquee from "@/components/ui/Marquee";
import SectionLabel from "@/components/ui/SectionLabel";
import TextReveal from "@/components/ui/TextReveal";
import { about } from "@/data/about";
import { pad } from "@/lib/utils";

/** Client marquee plus a hover-dimmed list of disciplines. */
export default function AboutDisciplines() {
  return (
    <section data-panel-section className="flex flex-col gap-16 py-[var(--gutter)]">
      <div className="flex flex-col gap-3">
        <SectionLabel className="px-[var(--gutter)]">Trusted by</SectionLabel>
        <Marquee items={about.clients} speed={60} className="font-sans text-[clamp(2.5rem,5vw,4.5rem)] leading-none tracking-tight" />
      </div>

      <div className="px-[var(--gutter)]">
        <TextReveal trigger="scroll" splitBy="lines">
          <h2 className="mb-6 font-mono text-[0.85rem]">Disciplines</h2>
        </TextReveal>
        <ul className="hover-dim border-t border-ink/15">
          {about.marquee.map((item, index) => (
            <li key={item} className="hover-dim__item group relative border-b border-ink/15 py-4">
              <div className="flex items-baseline gap-5">
                <span className="font-mono text-[0.75rem] text-muted">{pad(index + 1)}</span>
                <span className="font-sans text-[clamp(1.5rem,2.4vw,2.4rem)] leading-tight tracking-tight transition-transform duration-700 ease-expo group-hover:translate-x-3">
                  {item}
                </span>
              </div>
              <span
                aria-hidden="true"
                className="absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-ink transition-transform duration-700 ease-expo group-hover:scale-x-100"
              />
            </li>
          ))}
        </ul>
      </div>

      <div className="px-[var(--gutter)] md:hidden">
        <ImageReveal
          src={about.panels[1].src}
          alt={about.panels[1].alt}
          sizes="100vw"
          trigger="scroll"
          className="aspect-[4/5] w-full"
        />
      </div>
    </section>
  );
}
