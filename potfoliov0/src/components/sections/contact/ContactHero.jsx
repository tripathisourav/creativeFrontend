"use client";

import ImageReveal from "@/components/ui/ImageReveal";
import SectionLabel from "@/components/ui/SectionLabel";
import TextReveal from "@/components/ui/TextReveal";
import { contact } from "@/data/contact";
import { DURATION, EASE } from "@/lib/constants";

const SPEC = "flex flex-col gap-1 font-mono text-[0.75rem] leading-snug";

/** Editorial opener: big heading on the left, spec-sheet text and imagery on the right. */
export default function ContactHero() {
  const { images } = contact;

  return (
    <section className="grid min-h-svh gap-14 px-[var(--gutter)] pb-20 pt-[calc(var(--nav-h)+3rem)] md:grid-cols-2">
      <div className="flex flex-col justify-between gap-16">
        <div className="flex flex-col gap-8">
          <TextReveal splitBy="lines" duration={DURATION.slow} ease={EASE.expo}>
            <h1 className="font-sans text-[clamp(2.6rem,6vw,5.5rem)] leading-[1.02] tracking-tight">
              {contact.heading}
            </h1>
          </TextReveal>
          <TextReveal splitBy="lines" delay={0.2}>
            <p className="max-w-[28rem] text-[1.05rem] leading-snug">{contact.intro}</p>
          </TextReveal>
        </div>

        <TextReveal splitBy="lines" delay={0.3}>
          <div className={SPEC}>
            <p className="font-mono">{contact.availability}</p>
            <p className="font-mono">{contact.credit}</p>
          </div>
        </TextReveal>
      </div>

      <div className="flex flex-col gap-8">
        <TextReveal splitBy="lines" delay={0.25}>
          <address className={`${SPEC} not-italic`}>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
            {contact.phone && <a href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a>}
            <span>{contact.location}</span>
          </address>
        </TextReveal>

        <div className="flex items-start gap-4">
          <ImageReveal
            src={images.main.src}
            alt={images.main.alt}
            sizes="(min-width: 768px) 32vw, 70vw"
            className="aspect-[4/5] w-[68%]"
            delay={0.2}
            eager
          />
          <ImageReveal
            src={images.inset.src}
            alt={images.inset.alt}
            sizes="(min-width: 768px) 12vw, 25vw"
            className="aspect-[3/4] w-[24%] bg-ink"
            delay={0.4}
            eager
          />
        </div>
        <SectionLabel>(01)</SectionLabel>
      </div>
    </section>
  );
}
