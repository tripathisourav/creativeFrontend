"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap, { ScrollTrigger, useGSAP } from "@/libs/gsap";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { useTransition } from "@/context/TransitionContext";
import SiteFooter from "@/components/layout/SiteFooter";

export default function ProjectPage({ project, nextProject }) {
  const pageRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const { navigateTo } = useTransition();

  useGSAP(
    () => {
      if (reducedMotion) return;

      const heroImage = pageRef.current.querySelector("[data-project-hero-image]");
      gsap.fromTo(
        heroImage,
        { clipPath: "inset(100% 0 0)", scale: 1.15 },
        { clipPath: "inset(0 0 0)", scale: 1, duration: 1.4, ease: "expo.out" },
      );

      const gallerySections = gsap.utils.toArray("[data-project-gallery]", pageRef.current);
      gallerySections.forEach((section, index) => {
        const image = section.querySelector("[data-project-gallery-image]");
        gsap.fromTo(
          image,
          { yPercent: 8, scale: 1.08 },
          {
            yPercent: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );

        if (index < gallerySections.length - 1) {
          ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: "bottom top",
            pin: true,
            pinSpacing: false,
          });
        }
      });
    },
    { scope: pageRef, dependencies: [project.slug, reducedMotion] },
  );

  const handleNextProject = (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigateTo(`/projects/${nextProject.slug}`);
  };

  return (
    <main className="bg-paper text-ink">
      <div ref={pageRef}>
        <section className="grid min-h-screen items-end gap-10 px-page pb-16 pt-28 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:pb-24">
          <div className="relative mx-auto aspect-[3/4] w-full max-w-md overflow-hidden bg-paper-dim" data-project-hero-image>
            <Image
              alt={`${project.title} — ${project.category} project`}
              className="object-cover"
              fill
              preload
              sizes="(max-width: 1024px) 85vw, 36vw"
              src={project.heroImage}
            />
          </div>
          <div className="max-w-4xl lg:pb-8">
            <p className="font-mono text-micro uppercase tracking-[0.18em] text-ink/50">
              ({project.number}) · {project.category} · {project.year}
            </p>
            <h1 className="mt-5 font-sans text-display leading-[0.9] tracking-[-0.07em]">
              {project.title}
            </h1>
            <p className="mt-5 text-2xl tracking-tight sm:text-4xl">{project.subtitle}</p>
            <p className="mt-8 max-w-2xl text-body leading-relaxed text-ink/65">
              {project.description}
            </p>
            <div className="mt-10 grid gap-6 border-t border-line pt-6 sm:grid-cols-2">
              <div>
                <p className="font-mono text-micro uppercase tracking-wider text-ink/45">Role</p>
                <p className="mt-2">{project.role}</p>
              </div>
              <div>
                <p className="font-mono text-micro uppercase tracking-wider text-ink/45">Focus</p>
                <p className="mt-2">{project.tags.join(" / ")}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="px-page py-section">
          <p className="mx-auto max-w-3xl text-center font-sans text-lead leading-relaxed tracking-tight">
            {project.longDescription}
          </p>
        </section>

        {project.gallery.map((image, index) => (
          <section
            className="relative h-[70svh] min-h-[26rem] overflow-hidden bg-paper-dim sm:h-screen"
            data-project-gallery
            key={`${project.slug}-${image}-${index}`}
          >
            <Image
              alt={`${project.title}, gallery image ${index + 1}`}
              className="object-cover"
              data-project-gallery-image
              fill
              sizes="100vw"
              src={image}
            />
            <p className="absolute bottom-6 left-[var(--space-page)] font-mono text-micro uppercase tracking-wider text-white">
              {project.number} / {String(index + 1).padStart(2, "0")}
            </p>
          </section>
        ))}

        <section className="px-page py-section">
          <Link
            className="group mx-auto flex max-w-6xl flex-col border-y border-line py-10 sm:py-16"
            href={`/projects/${nextProject.slug}`}
            onClick={handleNextProject}
          >
            <span className="font-mono text-micro uppercase tracking-[0.18em] text-ink/50">
              Next project · {nextProject.category}
            </span>
            <span className="mt-5 flex items-center justify-between gap-5 text-[clamp(2rem,8vw,7rem)] leading-none tracking-[-0.07em]">
              {nextProject.title}
              <span aria-hidden="true" className="text-[0.6em] transition-transform group-hover:translate-x-3">↗</span>
            </span>
          </Link>
        </section>
      </div>
      <SiteFooter />
    </main>
  );
}
