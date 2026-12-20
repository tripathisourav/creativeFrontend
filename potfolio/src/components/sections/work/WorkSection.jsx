"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { projects } from "@/data/projects";
import { useTransition } from "@/context/TransitionContext";
import SiteFooter from "@/components/layout/SiteFooter";

function isUnmodifiedClick(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export default function WorkSection() {
  const [view, setView] = useState("strip");
  const [hoveredSlug, setHoveredSlug] = useState(null);
  const [preview, setPreview] = useState(null);
  const trackRef = useRef(null);
  const pointerRef = useRef(null);
  const draggedRef = useRef(false);
  const { navigateTo } = useTransition();

  useEffect(() => {
    const finishPointer = (event) => {
      if (!pointerRef.current || pointerRef.current.pointerId !== event.pointerId) return;
      pointerRef.current = null;
      setHoveredSlug(null);
      window.setTimeout(() => {
        draggedRef.current = false;
      }, 0);
    };

    window.addEventListener("pointerup", finishPointer);
    window.addEventListener("pointercancel", finishPointer);
    return () => {
      window.removeEventListener("pointerup", finishPointer);
      window.removeEventListener("pointercancel", finishPointer);
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const handleNativeWheel = (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      track.scrollLeft += event.deltaY;
    };

    track.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => track.removeEventListener("wheel", handleNativeWheel);
  }, []);

  const navigateToProject = (event, slug) => {
    if (!isUnmodifiedClick(event)) return;
    event.preventDefault();
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    navigateTo(`/projects/${slug}`);
  };

  const handlePointerDown = (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    pointerRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      scrollLeft: trackRef.current.scrollLeft,
    };
    draggedRef.current = false;
  };

  const handlePointerMove = (event) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.pointerId !== event.pointerId) return;
    const delta = event.clientX - pointer.x;
    if (Math.abs(delta) > 10) draggedRef.current = true;
    if (draggedRef.current) trackRef.current.scrollLeft = pointer.scrollLeft - delta;
  };

  return (
    <main className="min-h-screen bg-paper text-ink">
      <section className="flex min-h-[85vh] flex-col justify-center px-page pb-20 pt-28">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-4 font-mono text-micro uppercase tracking-[0.2em] text-ink/50">
              Selected work / {String(projects.length).padStart(2, "0")} projects
            </p>
            <h1 className="font-sans text-display leading-[0.9] tracking-[-0.07em]">
              A study in
              <br />
              image &amp; form.
            </h1>
          </div>
          <button
            aria-pressed={view === "list"}
            className="border-b border-ink/30 pb-2 font-mono text-micro uppercase tracking-[0.15em] transition-colors hover:border-ink"
            onClick={() => setView((current) => current === "strip" ? "list" : "strip")}
            type="button"
          >
            {view === "strip" ? "Index +" : "Strip −"}
          </button>
        </div>

        {view === "strip" ? (
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-paper to-transparent md:w-24" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-paper to-transparent md:w-24" />
            <div
              ref={trackRef}
              aria-label="Project carousel. Scroll or drag horizontally."
              className="work-strip flex cursor-grab items-center gap-3 overflow-x-auto py-16 active:cursor-grabbing"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              role="region"
              tabIndex={0}
            >
              {projects.map((project) => {
                const expanded = hoveredSlug === project.slug;
                return (
                  <Link
                    aria-label={`Open ${project.title}, ${project.category}, ${project.year}`}
                    className="group relative block h-[clamp(17rem,45vh,32rem)] shrink-0 snap-center overflow-hidden bg-paper-dim transition-[width] duration-500 ease-[var(--ease-power3)]"
                    href={`/projects/${project.slug}`}
                    key={project.slug}
                    onClick={(event) => navigateToProject(event, project.slug)}
                    onFocus={() => setHoveredSlug(project.slug)}
                    onMouseEnter={() => setHoveredSlug(project.slug)}
                    onMouseLeave={() => setHoveredSlug(null)}
                    style={{ width: expanded ? "clamp(16rem, 32vw, 29rem)" : "clamp(9rem, 16vw, 14rem)" }}
                  >
                    <Image
                      alt={project.title}
                      className="object-cover transition-transform duration-700 ease-[var(--ease-power3)] group-hover:scale-105"
                      fill
                      sizes="(max-width: 640px) 65vw, (max-width: 1024px) 32vw, 29rem"
                      src={project.coverImage}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-70 transition-opacity group-hover:opacity-100" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 text-white sm:p-6">
                      <div>
                        <p className="font-mono text-micro uppercase tracking-[0.15em] text-white/70">
                          ({project.number}) · {project.year}
                        </p>
                        <h2 className="mt-2 text-lg leading-tight sm:text-2xl">{project.title}</h2>
                        <p className="mt-1 font-mono text-micro uppercase tracking-wider text-white/70">
                          {project.category}
                        </p>
                      </div>
                      <span aria-hidden="true" className="pb-1 text-2xl transition-transform group-hover:translate-x-1">
                        →
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="relative">
            <div className="divide-y divide-line border-y border-line">
              {projects.map((project) => (
                <Link
                  className="group grid grid-cols-[3rem_1fr_auto] items-center gap-4 py-5 sm:grid-cols-[4rem_1fr_12rem_auto] sm:py-7"
                  href={`/projects/${project.slug}`}
                  key={project.slug}
                  onClick={(event) => navigateToProject(event, project.slug)}
                  onMouseEnter={(event) => setPreview({
                    project,
                    x: event.clientX,
                    y: event.clientY,
                  })}
                  onMouseMove={(event) => setPreview((current) => current && ({
                    ...current,
                    x: event.clientX,
                    y: event.clientY,
                  }))}
                  onMouseLeave={() => setPreview(null)}
                >
                  <span className="font-mono text-micro text-ink/45">{project.number}</span>
                  <span className="text-[clamp(1.5rem,4vw,3.5rem)] leading-none tracking-[-0.05em] transition-transform group-hover:translate-x-2">
                    {project.title}
                  </span>
                  <span className="hidden font-mono text-micro uppercase tracking-wider text-ink/50 sm:block">
                    {project.category} · {project.year}
                  </span>
                  <span aria-hidden="true" className="text-xl transition-transform group-hover:translate-x-1">↗</span>
                </Link>
              ))}
            </div>
            {preview && (
              <div
                aria-hidden="true"
                className="pointer-events-none fixed z-30 hidden h-52 w-40 -translate-x-1/2 -translate-y-1/2 overflow-hidden lg:block"
                style={{ left: preview.x, top: preview.y }}
              >
                <Image
                  alt=""
                  className="object-cover"
                  fill
                  sizes="10rem"
                  src={preview.project.coverImage}
                />
              </div>
            )}
          </div>
        )}
      </section>
      <SiteFooter />
    </main>
  );
}
