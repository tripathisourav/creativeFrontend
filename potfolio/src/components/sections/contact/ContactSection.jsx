"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { contact } from "@/data/contact";
import { site } from "@/data/navigation";
import { useTransition } from "@/context/TransitionContext";
import MagneticButton from "@/components/ui/MagneticButton";
import SiteFooter from "@/components/layout/SiteFooter";

const initialForm = {
  name: "",
  email: "",
  projectType: contact.form.projectTypes[0],
  budget: contact.form.budgets[0],
  message: "",
};

export default function ContactSection() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");
  const { navigateTo } = useTransition();

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("sending");
    setFeedback("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();

      if (!response.ok) {
        setStatus("error");
        setFeedback(result.error || result.errors?.[0] || contact.form.labels.error);
        return;
      }

      setForm(initialForm);
      setStatus("success");
      setFeedback(contact.form.labels.success);
    } catch {
      setStatus("error");
      setFeedback(contact.form.labels.error);
    }
  };

  const handleOverlayNavigation = (event, href) => {
    if (
      !href.startsWith("/") ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    navigateTo(href);
  };

  return (
    <main className="bg-white text-ink">
      <section className="grid min-h-screen grid-cols-1 gap-12 px-page pb-20 pt-28 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20">
        <div className="max-w-2xl">
          <p className="mb-6 font-mono text-micro uppercase tracking-[0.2em] text-ink/50">
            {contact.hero.eyebrow}
          </p>
          <h1 className="max-w-xl font-sans text-heading leading-[0.98] tracking-[-0.06em]">
            {contact.hero.heading}
          </h1>
          <p className="mt-6 max-w-lg text-body leading-relaxed text-ink/60">
            {contact.hero.intro}
          </p>

          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-y border-line py-6 sm:grid-cols-3">
            {contact.specBlocks.map((block) => (
              <div key={block.label}>
                <dt className="font-mono text-micro uppercase tracking-wider text-ink/45">
                  {block.label}
                </dt>
                <dd className="mt-2 text-sm leading-relaxed">
                  {block.href ? (
                    <a
                      href={block.href}
                      className="underline decoration-ink/20 underline-offset-4 transition-colors hover:decoration-ink"
                    >
                      {block.value}
                    </a>
                  ) : (
                    block.value
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <form onSubmit={handleSubmit} className="mt-10 space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="contact-field">
                <span>{contact.form.labels.name}</span>
                <input
                  autoComplete="name"
                  name="name"
                  onChange={updateField}
                  placeholder={contact.form.placeholders.name}
                  required
                  value={form.name}
                />
              </label>
              <label className="contact-field">
                <span>{contact.form.labels.email}</span>
                <input
                  autoComplete="email"
                  name="email"
                  onChange={updateField}
                  placeholder={contact.form.placeholders.email}
                  required
                  type="email"
                  value={form.email}
                />
              </label>
              <label className="contact-field">
                <span>Project type</span>
                <select name="projectType" onChange={updateField} value={form.projectType}>
                  {contact.form.projectTypes.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>
              <label className="contact-field">
                <span>Budget range</span>
                <select name="budget" onChange={updateField} value={form.budget}>
                  {contact.form.budgets.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="contact-field">
              <span>{contact.form.labels.message}</span>
              <textarea
                name="message"
                onChange={updateField}
                placeholder={contact.form.placeholders.message}
                required
                rows={4}
                value={form.message}
              />
            </label>
            <div className="flex flex-wrap items-center gap-5">
              <MagneticButton
                className="bg-ink px-7 py-4 font-mono text-micro uppercase tracking-[0.15em] text-white disabled:cursor-not-allowed disabled:opacity-50"
                disabled={status === "sending"}
                type="submit"
              >
                {status === "sending" ? contact.form.labels.sending : contact.form.labels.submit}
              </MagneticButton>
              <p
                aria-live="polite"
                className={`max-w-md text-sm ${status === "error" ? "text-red-700" : "text-ink/65"}`}
                role={status === "error" ? "alert" : "status"}
              >
                {feedback}
              </p>
            </div>
          </form>
        </div>

        <figure className="relative mx-auto w-full max-w-xl">
          <div className="relative aspect-[4/5] overflow-hidden bg-paper-dim">
            <Image
              alt={contact.hero.imageAlt}
              className="object-cover"
              fill
              preload
              sizes="(max-width: 1024px) 90vw, 42vw"
              src={contact.hero.image}
            />
          </div>
          <div className="absolute -bottom-8 -left-5 w-[36%] border-8 border-white sm:-left-10">
            <div className="relative aspect-[3/4]">
              <Image
                alt={contact.hero.insetImageAlt}
                className="object-cover"
                fill
                sizes="(max-width: 640px) 32vw, 14vw"
                src={contact.hero.insetImage}
              />
            </div>
          </div>
          <figcaption className="mt-4 text-right font-mono text-micro uppercase tracking-wider text-ink/50">
            ({contact.hero.indexNumber}) — {site.location}
          </figcaption>
        </figure>
      </section>

      <section className="relative isolate flex min-h-[70vh] items-center overflow-hidden bg-ink px-page py-24 text-white">
        <Image
          alt={contact.overlay.imageAlt}
          className="absolute inset-0 -z-20 object-cover opacity-55"
          fill
          sizes="100vw"
          src={contact.overlay.image}
        />
        <div className="absolute inset-0 -z-10 bg-ink/25" />
        <div className="mx-auto max-w-6xl text-center font-serif text-[clamp(2rem,6vw,6rem)] leading-[1.1]">
          {contact.overlay.words.map((word) => {
            const internal = word.href.startsWith("/");
            const content = (
              <span className="transition-opacity duration-300 hover:opacity-45">
                {word.text}
              </span>
            );

            return (
              <span key={`${word.text}-${word.href}`}>
                {internal ? (
                  <Link
                    href={word.href}
                    onClick={(event) => handleOverlayNavigation(event, word.href)}
                  >
                    {content}
                  </Link>
                ) : (
                  <a
                    href={word.href}
                    rel={word.href.startsWith("http") ? "noreferrer" : undefined}
                    target={word.href.startsWith("http") ? "_blank" : undefined}
                  >
                    {content}
                  </a>
                )}
                {" / "}
              </span>
            );
          })}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
