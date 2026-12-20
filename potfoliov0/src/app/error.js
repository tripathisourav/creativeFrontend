"use client";

import TextReveal from "@/components/ui/TextReveal";
import RollText from "@/components/ui/RollText";

export default function ErrorPage({ reset }) {
  return (
    <main id="main" className="flex min-h-svh flex-col items-start justify-center gap-8 px-[var(--gutter)]">
      <TextReveal splitBy="lines" duration={1} ease="expo.out">
        <h1 className="text-[clamp(2.5rem,7vw,6rem)] leading-[1]">Something broke.</h1>
      </TextReveal>
      <TextReveal splitBy="lines" delay={0.2}>
        <p className="max-w-[26rem] text-[1.1rem] leading-snug">
          An unexpected error stopped this page from loading. You can try again.
        </p>
      </TextReveal>
      <button type="button" onClick={reset} className="group/roll font-mono text-[0.9rem] underline underline-offset-4">
        <RollText>Try again</RollText>
      </button>
    </main>
  );
}
