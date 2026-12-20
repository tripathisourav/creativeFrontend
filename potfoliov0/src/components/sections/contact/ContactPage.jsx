"use client";

import ContactForm from "@/components/sections/contact/ContactForm";
import ContactHero from "@/components/sections/contact/ContactHero";
import ContactWall from "@/components/sections/contact/ContactWall";
import Footer from "@/components/layout/Footer";
import SectionLabel from "@/components/ui/SectionLabel";
import TextReveal from "@/components/ui/TextReveal";

export default function ContactPage() {
  return (
    <main id="main">
      <ContactHero />

      <section aria-labelledby="inquiry-heading" className="grid gap-12 px-[var(--gutter)] py-[clamp(4rem,10vw,9rem)] md:grid-cols-[1fr_2fr]">
        <div className="flex flex-col gap-4">
          <SectionLabel>Project inquiry</SectionLabel>
          <TextReveal trigger="scroll" splitBy="lines">
            <h2 id="inquiry-heading" className="font-sans text-[clamp(1.5rem,2.2vw,2.2rem)] leading-tight tracking-tight">
              Start with a few details.
            </h2>
          </TextReveal>
        </div>
        <ContactForm />
      </section>

      <ContactWall />
      <Footer />
    </main>
  );
}
