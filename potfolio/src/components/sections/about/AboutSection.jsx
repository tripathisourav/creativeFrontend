"use client";

import Image from "next/image";
import Link from "next/link";
import { about } from "@/data/about";
import { site } from "@/data/navigation";
import { useTransition } from "@/context/TransitionContext";
import CountUp from "@/components/ui/CountUp";
import ImageReveal from "@/components/ui/ImageReveal";
import Marquee from "@/components/ui/Marquee";
import SectionLabel from "@/components/ui/SectionLabel";
import TextReveal from "@/components/ui/TextReveal";
import SiteFooter from "@/components/layout/SiteFooter";

export default function AboutSection() {
  const { navigateTo } = useTransition();

  const followTransition = (event, href) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigateTo(href);
  };

  return (
    <main className="bg-paper text-ink">
      <section className="grid lg:grid-cols-2">
        <div className="px-page pb-20 pt-28 sm:pb-28">
          <SectionLabel text={about.hero.eyebrow} />
          <div className="relative mt-8 aspect-[4/3] max-w-sm overflow-hidden bg-paper-dim">
            <Image
              alt={about.hero.portraitAlt}
              className="object-cover"
              fill
              sizes="(max-width: 1024px) 80vw, 35vw"
              src={about.hero.portrait}
            />
          </div>

          <TextReveal className="mt-10" splitBy="lines" trigger="scroll">
            <h1 className="max-w-3xl font-sans text-lead leading-[1.13] tracking-[-0.045em]">
              {about.hero.statement}
            </h1>
          </TextReveal>
          <TextReveal className="mt-8 max-w-2xl text-body leading-[1.8] text-ink/60" splitBy="words" trigger="scroll">
            <p>{about.hero.body}</p>
          </TextReveal>

          <Link
            className="group mt-8 inline-flex items-center gap-3 border-b border-ink/30 pb-2 font-mono text-micro uppercase tracking-[0.12em]"
            href={about.hero.cta.href}
            onClick={(event) => followTransition(event, about.hero.cta.href)}
          >
            {about.hero.cta.label}
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
          </Link>

          <div className="mt-20 space-y-8 border-t border-line pt-8">
            {about.infoRows.map((row) => (
              <div className="grid grid-cols-[7rem_1fr] gap-4 sm:grid-cols-[10rem_1fr]" key={row.label}>
                <h2 className="font-mono text-micro uppercase tracking-[0.14em] text-ink/45">{row.label}</h2>
                <p className="leading-relaxed">{row.values.join(" / ")}</p>
              </div>
            ))}
            <div className="grid grid-cols-[7rem_1fr] gap-4 sm:grid-cols-[10rem_1fr]">
              <h2 className="font-mono text-micro uppercase tracking-[0.14em] text-ink/45">Contact</h2>
              <Link
                className="underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
                href="/contact"
                onClick={(event) => followTransition(event, "/contact")}
              >
                {about.contact.cta} →
              </Link>
            </div>
          </div>

          <div className="mt-20 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-line pt-8 sm:grid-cols-4">
            {about.stats.map((stat) => (
              <div key={stat.label}>
                <CountUp className="block font-sans text-4xl tracking-tight sm:text-5xl" suffix={stat.suffix} value={stat.value} />
                <span className="mt-2 block font-mono text-micro uppercase tracking-wider text-ink/50">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        <aside className="relative hidden lg:block">
          <div className="sticky top-0 h-screen p-5 pl-0">
            <ImageReveal
              alt={about.hero.sideImageAlt}
              className="h-full w-full bg-paper-dim"
              priority
              sizes="50vw"
              src={about.hero.sideImage}
            />
            <p className="absolute bottom-10 left-8 font-mono text-micro uppercase tracking-wider text-white">
              Swaraj Singh · {site.location}
            </p>
          </div>
        </aside>
      </section>

      <section className="overflow-hidden border-y border-line py-8">
        <Marquee
          className="font-mono text-micro uppercase tracking-[0.18em] text-ink/60"
          items={about.services.map((service) => (
            <span className="px-8" key={service}>{service} <span aria-hidden="true">✳</span></span>
          ))}
        />
      </section>

      <section className="px-page py-section">
        <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <SectionLabel text="(Experience)" />
            <h2 className="mt-5 max-w-sm font-sans text-heading leading-[0.95] tracking-[-0.06em]">
              The path so far.
            </h2>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {about.timeline.map((item) => (
              <details className="group py-6" key={item.period}>
                <summary className="grid cursor-pointer list-none grid-cols-[8rem_1fr_auto] items-center gap-4 sm:grid-cols-[11rem_1fr_auto]">
                  <span className="font-mono text-micro text-ink/50">{item.period}</span>
                  <span className="text-lg sm:text-2xl">{item.title}</span>
                  <span aria-hidden="true" className="transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="ml-[calc(8rem+1rem)] mt-5 max-w-2xl text-ink/60 sm:ml-[calc(11rem+1rem)]">
                  {item.description}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
