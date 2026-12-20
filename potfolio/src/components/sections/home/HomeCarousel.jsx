"use client";

import { useEffect, useRef, useState } from "react";
import gsap, { useGSAP } from "@/libs/gsap";
import { projects } from "@/data/projects";
import { site } from "@/data/navigation";
import { CAROUSEL } from "@/lib/constants";
import { useIsTouch, useReducedMotion } from "@/hooks/useMediaQuery";
import CarouselCard from "./CarouselCard";

const repeatedProjects = [...projects, ...projects];

function getLocalTime(timeZone) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date());
}

export default function HomeCarousel() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const tweenRef = useRef(null);
  const pointerRef = useRef(null);
  const dragStateRef = useRef({ moved: false });
  const resetSpeedTimerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localTime, setLocalTime] = useState("");
  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouch();

  useEffect(() => {
    const updateTime = () => setLocalTime(getLocalTime(site.timezone));
    updateTime();
    const interval = window.setInterval(updateTime, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track || reducedMotion || isTouch) return;

      const cards = Array.from(track.querySelectorAll("[data-carousel-card]"));
      gsap.from(cards, {
        y: 40,
        autoAlpha: 0,
        duration: 0.9,
        stagger: 0.06,
        ease: "expo.out",
      });

      tweenRef.current = gsap.to(track, {
        xPercent: -50,
        duration: CAROUSEL.LOOP_DURATION,
        ease: "none",
        repeat: -1,
      });

      return () => {
        tweenRef.current?.kill();
        tweenRef.current = null;
        if (resetSpeedTimerRef.current) window.clearTimeout(resetSpeedTimerRef.current);
      };
    },
    { scope: sectionRef, dependencies: [isTouch, reducedMotion] },
  );

  const handlePointerDown = (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0 || reducedMotion || isTouch) return;
    const track = trackRef.current;
    if (!track?.contains(event.target)) return;
    const card = event.target instanceof Element
      ? event.target.closest("[data-carousel-card]")
      : null;
    const captureTarget = card || track;
    pointerRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startOffset: Number(gsap.getProperty(track, "x")) || 0,
    };
    dragStateRef.current.moved = false;
    tweenRef.current?.pause();
    captureTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.pointerId !== event.pointerId) return;
    const delta = event.clientX - pointer.startX;
    if (Math.abs(delta) > 5) {
      dragStateRef.current.moved = true;
      setIsDragging(true);
    }
    if (dragStateRef.current.moved) {
      gsap.set(trackRef.current, { x: pointer.startOffset + delta });
    }
  };

  const handlePointerUp = (event) => {
    if (!pointerRef.current || pointerRef.current.pointerId !== event.pointerId) return;
    pointerRef.current = null;
    setIsDragging(false);
    tweenRef.current?.play();
    window.setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 0);
  };

  const handleWheel = (event) => {
    if (reducedMotion || isTouch || !tweenRef.current) return;
    const speed = gsap.utils.clamp(0.65, 2.5, 1 + event.deltaY / 180);
    tweenRef.current.timeScale(speed);
    if (resetSpeedTimerRef.current) window.clearTimeout(resetSpeedTimerRef.current);
    resetSpeedTimerRef.current = window.setTimeout(() => {
      gsap.to(tweenRef.current, { timeScale: 1, duration: 0.8, ease: "power3.out" });
    }, 180);
  };

  return (
    <section
      aria-label="Selected projects"
      className="relative flex min-h-[calc(100svh-5rem)] w-full flex-col justify-center overflow-hidden bg-paper px-page pb-20 pt-24"
      onPointerCancel={handlePointerUp}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
      ref={sectionRef}
    >
      <h1 className="sr-only">Selected work by Swaraj Singh</h1>
      <div
        className={`flex w-max items-center gap-[var(--carousel-gap)] py-24 ${isDragging ? "cursor-grabbing" : "cursor-grab"} ${
          reducedMotion || isTouch ? "overflow-x-auto" : ""
        }`}
        ref={trackRef}
        style={{
          "--carousel-gap": `${CAROUSEL.GAP}px`,
          touchAction: "pan-y",
          width: reducedMotion || isTouch ? "100%" : "max-content",
          touchAction: "pan-x pan-y",
        }}
      >
        {repeatedProjects.map((project, index) => (
          <CarouselCard
            dragState={dragStateRef}
            loading={index < 5 ? "eager" : "lazy"}
            key={`${project.slug}-${index}`}
            onHoverEnd={() => {
              if (!isDragging) tweenRef.current?.play();
            }}
            onHoverStart={() => tweenRef.current?.pause()}
            project={project}
          />
        ))}
      </div>

      <div className="pointer-events-none absolute bottom-6 left-[var(--space-page)] right-[var(--space-page)] flex items-end justify-between font-mono text-micro uppercase tracking-wider text-ink/55">
        <div className="flex flex-col gap-1">
          <span>{site.location}</span>
          <span>{localTime || "—"} IST</span>
        </div>
        <span className="text-right">Available for work<br />{isDragging ? "Drag to explore" : "Move to explore"}</span>
      </div>
    </section>
  );
}
