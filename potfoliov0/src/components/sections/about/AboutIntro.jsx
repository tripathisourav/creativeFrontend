"use client";

import { useRef } from "react";
import ArrowLink from "@/components/ui/ArrowLink";
import CountUp from "@/components/ui/CountUp";
import ImageReveal from "@/components/ui/ImageReveal";
import ScrubWords from "@/components/ui/ScrubWords";
import SectionLabel from "@/components/ui/SectionLabel";
import TextReveal from "@/components/ui/TextReveal";
import { about } from "@/data/about";
import useIntro from "@/hooks/useIntro";
import { DURATION, EASE, STAGGER } from "@/lib/constants";

const ROW = "grid grid-cols-[6rem_1fr] items-baseline gap-x-4 md:grid-cols-[8rem_1fr]";

function Facts() {
  const ref = useRef(null);

  useIntro(
    ref,
    (tl, element) => {
      tl.set(element, { opacity: 1 }).from(element.children, {
        y: 24,
        opacity: 0,
        duration: DURATION.slow,
        ease: EASE.expo,
        stagger: STAGGER.items,
      });
    },
    { trigger: "scroll", start: "top 95%" },
  );

  return (
    <dl ref={ref} className="flex flex-col gap-7 font-mono text-[0.85rem] leading-snug" style={{ opacity: 0 }}>
      <div className={ROW}>
        <dt><SectionLabel>Services</SectionLabel></dt>
        <dd>{about.services.join(" / ")}</dd>
      </div>
      <div className={ROW}>
        <dt><SectionLabel>Statistics</SectionLabel></dt>
        <dd>
          <ul className="flex flex-col gap-1">
            {about.stats.map((stat) => (
              <li key={stat.label}>
                <CountUp value={stat.value} suffix={stat.suffix} /> {stat.label}
              </li>
            ))}
          </ul>
        </dd>
      </div>
      <div className={ROW}>
        <dt><SectionLabel>Clients</SectionLabel></dt>
        <dd>{about.clients.join(" / ")}</dd>
      </div>
      <div className={ROW}>
        <dt><SectionLabel>Contact</SectionLabel></dt>
        <dd>
          <ArrowLink href={about.contact.href}>{about.contact.label}</ArrowLink>
        </dd>
      </div>
    </dl>
  );
}

/** Portrait, statement, scrubbed body copy and the facts table. */
export default function AboutIntro() {
  const { portrait } = about;

  return (
    <section
      data-panel-section
      className="flex min-h-svh flex-col justify-between gap-20 px-[var(--gutter)] pb-10 pt-[calc(var(--nav-h)+2rem)]"
    >
      <div className="grid gap-8 sm:grid-cols-[minmax(8rem,0.75fr)_1.25fr]">
        <ImageReveal
          src={portrait.src}
          alt={portrait.alt}
          sizes="(min-width: 768px) 22vw, 60vw"
          className="aspect-[3/4] w-full"
          delay={0.1}
          eager
        />
        <div className="flex flex-col items-start gap-8">
          <TextReveal splitBy="lines" duration={0.9} ease={EASE.expo}>
            <h1 className="font-sans text-[clamp(1.75rem,2.6vw,2.9rem)] leading-[1.08] tracking-tight">
              {about.statement}
            </h1>
          </TextReveal>
          <ScrubWords className="max-w-[34rem] text-[0.95rem] leading-relaxed">{about.body}</ScrubWords>
          <ArrowLink href={about.cta.href} className="font-mono text-[0.85rem]">
            {about.cta.label}
          </ArrowLink>
        </div>
      </div>
      <Facts />
    </section>
  );
}
