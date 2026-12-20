import ArrowLink from "@/components/ui/ArrowLink";
import TextReveal from "@/components/ui/TextReveal";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-svh flex-col items-start justify-center gap-8 px-[var(--gutter)]">
      <TextReveal splitBy="chars" duration={1} ease="expo.out">
        <h1 className="text-[clamp(6rem,24vw,22rem)] leading-[0.85]">404</h1>
      </TextReveal>
      <TextReveal splitBy="lines" delay={0.2}>
        <p className="max-w-[26rem] text-[1.1rem] leading-snug">
          This page doesn&rsquo;t exist, or it has moved. Head back and keep exploring.
        </p>
      </TextReveal>
      <ArrowLink href="/" className="font-mono text-[0.9rem]">
        Back to home
      </ArrowLink>
    </main>
  );
}
