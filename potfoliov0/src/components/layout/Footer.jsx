"use client";

import TextReveal from "@/components/ui/TextReveal";
import TransitionLink from "@/components/ui/TransitionLink";
import RollText from "@/components/ui/RollText";
import SectionLabel from "@/components/ui/SectionLabel";
import LocalClock from "@/components/layout/LocalClock";
import { NAV_LINKS } from "@/data/navigation";
import { contact } from "@/data/contact";
import useLenis from "@/hooks/useLenis";
import { DURATION, EASE, SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** Shared footer: status row, links, and a giant wordmark that reveals on scroll. */
export default function Footer({ className }) {
  const lenis = useLenis();

  return (
    <footer className={cn("px-[var(--gutter)] pb-[var(--gutter)] pt-24", className)}>
      <div className="grid gap-10 md:grid-cols-4">
        <div className="flex flex-col gap-2">
          <SectionLabel>Status</SectionLabel>
          <p className="flex items-center gap-2 font-mono text-[0.85rem]">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-500" />
            {SITE.status}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <SectionLabel>Local time</SectionLabel>
          <p className="font-mono text-[0.85rem]">
            <LocalClock /> · {SITE.location}
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2">
          <SectionLabel>Pages</SectionLabel>
          <ul className="flex flex-col gap-1 font-mono text-[0.85rem]">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <TransitionLink href={link.href} className="group/roll inline-block">
                  <RollText>{link.label}</RollText>
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-2">
          <SectionLabel>Elsewhere</SectionLabel>
          <ul className="flex flex-col gap-1 font-mono text-[0.85rem]">
            {contact.socials.map((social) => (
              <li key={social.label}>
                <a href={social.href} target="_blank" rel="noopener noreferrer" className="group/roll inline-block">
                  <RollText>{social.label}</RollText>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <TextReveal
        trigger="scroll"
        scrollStart="top 98%"
        splitBy="chars"
        duration={DURATION.slow}
        stagger={0.035}
        ease={EASE.expo}
        className="mt-20"
      >
        <p className="select-none whitespace-nowrap font-mono text-[12.6vw] leading-[0.9]">{SITE.wordmark}</p>
      </TextReveal>

      <div className="mt-6 flex items-center justify-between font-mono text-[0.75rem] text-muted">
        <p>{contact.credit}</p>
        <button type="button" onClick={() => lenis.scrollTo(0)} className="group/roll">
          <RollText>Back to top ↑</RollText>
        </button>
      </div>
    </footer>
  );
}
