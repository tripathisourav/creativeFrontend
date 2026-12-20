"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "@/libs/gsap";
import TextReveal from "@/components/ui/TextReveal";
import TransitionLink from "@/components/ui/TransitionLink";
import RollText from "@/components/ui/RollText";
import WorkList from "@/components/sections/work/WorkList";
import WorkStrip from "@/components/sections/work/WorkStrip";
import { BACK_HREF, NAV_LINKS } from "@/data/navigation";
import { EASE, SITE } from "@/lib/constants";
import { prefersReducedMotion } from "@/lib/utils";

const VIEWS = { strip: "strip", list: "list" };
const SIDE_LINKS = NAV_LINKS.filter((link) => !["/", "/work"].includes(link.href));
const ROW = "font-mono text-[0.75rem] uppercase leading-none";

/**
 * Work index with its own chrome (the global navbar steps aside on /work).
 * Two views of the same data: the expanding strip and a typographic list.
 */
export default function WorkPage({ projects }) {
  const [view, setView] = useState(VIEWS.strip);
  const stripLayer = useRef(null);
  const listLayer = useRef(null);
  const caption = useRef(null);
  const mounted = useRef(false);

  const handleActive = useCallback((project) => {
    if (caption.current) {
      caption.current.textContent = project ? `${project.title}, ${project.category}, ©${project.year}` : "";
    }
  }, []);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return undefined;
    }
    const toList = view === VIEWS.list;
    const [out, into] = toList ? [stripLayer.current, listLayer.current] : [listLayer.current, stripLayer.current];
    const scale = prefersReducedMotion() ? 0 : 1;

    const tl = gsap
      .timeline()
      .to(out, { autoAlpha: 0, y: toList ? -30 : 30, duration: 0.5 * scale, ease: EASE.in })
      .fromTo(
        into,
        { autoAlpha: 0, y: toList ? 30 : -30 },
        { autoAlpha: 1, y: 0, duration: 0.7 * scale, ease: EASE.out },
        ">-0.1",
      );
    if (toList) {
      tl.fromTo(
        into.querySelectorAll("[data-row]"),
        { yPercent: 100 },
        { yPercent: 0, duration: 0.9 * scale, ease: EASE.expo, stagger: 0.05 * scale },
        "<0.15",
      );
    }
    return () => tl.kill();
  }, [view]);

  return (
    <main id="main" className="relative h-svh overflow-hidden bg-paper">
      <h1 className="sr-only">Selected work</h1>

      <header className={`absolute inset-x-0 top-0 z-30 grid grid-cols-3 items-start px-[var(--gutter)] pt-5 ${ROW}`}>
        <TextReveal splitBy="block">
          <TransitionLink href="/" className="group/roll inline-block">
            <RollText>{SITE.wordmark}</RollText>
          </TransitionLink>
        </TextReveal>
        <TextReveal splitBy="block" className="justify-self-center" delay={0.05}>
          <TransitionLink href={BACK_HREF} className="group/roll inline-block">
            <RollText>(Back)</RollText>
          </TransitionLink>
        </TextReveal>
        <nav aria-label="Work" className="flex justify-end gap-5">
          {SIDE_LINKS.map((link, index) => (
            <TextReveal key={link.href} splitBy="block" delay={0.1 + index * 0.05}>
              <TransitionLink href={link.href} className="group/roll inline-block">
                <RollText>{link.label}</RollText>
              </TransitionLink>
            </TextReveal>
          ))}
          <TextReveal splitBy="block" delay={0.2}>
            <button
              type="button"
              aria-pressed={view === VIEWS.list}
              onClick={() => setView(view === VIEWS.strip ? VIEWS.list : VIEWS.strip)}
              className="group/roll inline-block uppercase"
            >
              <RollText>{view === VIEWS.strip ? "Index" : "Strip"}</RollText>
            </button>
          </TextReveal>
        </nav>
      </header>

      <div ref={stripLayer} inert={view !== VIEWS.strip} className="absolute inset-0">
        <WorkStrip projects={projects} enabled={view === VIEWS.strip} onActiveChange={handleActive} />
      </div>
      <div ref={listLayer} inert={view !== VIEWS.list} className="absolute inset-0" style={{ visibility: "hidden", opacity: 0 }}>
        <WorkList projects={projects} visible={view === VIEWS.list} />
      </div>

      <footer className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 grid grid-cols-3 items-end px-[var(--gutter)] pb-5 ${ROW}`}>
        <TextReveal splitBy="block" delay={0.3}>
          <p className="font-mono">{SITE.wordmark}</p>
        </TextReveal>
        <TextReveal splitBy="block" delay={0.35} className="justify-self-center">
          <p className="hidden font-mono md:block">Drag · Scroll · ← →</p>
        </TextReveal>
        <p ref={caption} aria-hidden="true" className="max-w-[16rem] justify-self-end text-right font-mono leading-snug" />
      </footer>
    </main>
  );
}
