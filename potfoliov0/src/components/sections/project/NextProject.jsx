"use client";

import { useCallback, useRef } from "react";
import RollText from "@/components/ui/RollText";
import SectionLabel from "@/components/ui/SectionLabel";
import TextReveal from "@/components/ui/TextReveal";
import TransitionLink from "@/components/ui/TransitionLink";
import usePullToContinue from "@/hooks/usePullToContinue";
import useViewTransition from "@/hooks/useViewTransition";

/**
 * Closing section. Scroll past the bottom to fill the progress line and
 * continue to the next project, or just click / tap the title.
 */
export default function NextProject({ nextProject }) {
  const barRef = useRef(null);
  const { navigateTo } = useViewTransition();
  const href = `/projects/${nextProject.slug}`;

  const onProgress = useCallback((value) => {
    if (barRef.current) barRef.current.style.transform = `scaleX(${value})`;
  }, []);
  const onComplete = useCallback(() => navigateTo(href), [navigateTo, href]);

  usePullToContinue({ onProgress, onComplete });

  return (
    <section className="relative flex h-svh w-full flex-col items-center justify-center gap-8 bg-paper px-[var(--gutter)] text-center">
      <TextReveal trigger="scroll" splitBy="chars" scrollStart="top 60%">
        <SectionLabel as="p" className="font-mono">Next project ({nextProject.number})</SectionLabel>
      </TextReveal>

      <TextReveal trigger="scroll" splitBy="words" scrollStart="top 60%" duration={1} ease="expo.out">
        <TransitionLink
          href={href}
          data-cursor="view"
          data-cursor-label="Go"
          className="group/roll block font-sans text-[clamp(2.75rem,9vw,9rem)] leading-[1] tracking-tight"
        >
          <RollText>{nextProject.title}</RollText>
        </TransitionLink>
      </TextReveal>

      <div className="w-full max-w-[22rem]">
        <div className="h-px w-full bg-ink/15">
          <div ref={barRef} className="h-full origin-left bg-ink" style={{ transform: "scaleX(0)" }} />
        </div>
        <p className="mt-3 font-mono text-[0.75rem] text-muted">
          <span className="pointer-coarse:hidden">Keep scrolling to continue</span>
          <span className="hidden pointer-coarse:inline">Tap the title to continue</span>
        </p>
      </div>
    </section>
  );
}
