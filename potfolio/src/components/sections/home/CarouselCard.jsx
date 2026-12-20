"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "@/libs/gsap";
import TextReveal from "@/components/ui/TextReveal";
import { useTransition } from "@/context/TransitionContext";
import { CAROUSEL } from "@/lib/constants";
import { useReducedMotion } from "@/hooks/useMediaQuery";

const { CARD_W, CARD_H, SCALE } = CAROUSEL;

/**
 * CarouselCard — one project in the home marquee.
 *
 * Keeps the original interaction language exactly: hover expands the card
 * (power3.out), the image settles from scale 1.6 → 1, and the number/title
 * reveal manually via TextReveal refs. Additions: per-card image parallax
 * (driven by the parent's rAF loop through [data-parallax]), cursor "View"
 * label, drag-suppressed clicks, and next/image with stable dimensions.
 *
 * @param {object} props
 * @param {object} props.project - entry from src/data/projects.js
 * @param {function} props.onHoverStart
 * @param {function} props.onHoverEnd
 * @param {{current: {moved: boolean}}} props.dragState - shared drag guard;
 *        clicks are suppressed when the user was dragging the marquee
 */
const CarouselCard = ({ project, onHoverStart, onHoverEnd, dragState, loading = "lazy" }) => {
  const cardRef = useRef(null);
  const imgRef = useRef(null);
  const numberRef = useRef(null);
  const titleRef = useRef(null);

  const { navigateTo } = useTransition();
  const reducedMotion = useReducedMotion();

  const onEnter = () => {
    onHoverStart?.();
    if (reducedMotion) return;

    gsap.to(cardRef.current, {
      width: CARD_W * SCALE,
      height: CARD_H * SCALE,
      duration: 0.4,
      ease: "power3.out",
    });

    gsap.to(imgRef.current, {
      scale: 1,
      duration: 0.42,
      ease: "power3.out",
    });

    numberRef.current?.play();
    titleRef.current?.play();
  };

  const onLeave = () => {
    onHoverEnd?.();
    if (reducedMotion) return;

    gsap.to(cardRef.current, {
      width: CARD_W,
      height: CARD_H,
      duration: 0.17,
      ease: "power3.out",
    });

    gsap.to(imgRef.current, {
      scale: 1.6,
      duration: 0.19,
      ease: "power3.out",
    });

    numberRef.current?.reverse();
    titleRef.current?.reverse();
  };

  const handleClick = () => {
    // Suppress navigation when the press was part of a marquee drag.
    if (dragState?.current?.moved) return;
    navigateTo(`/projects/${project.slug}`);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleClick();
    }
  };

  return (
    <div
      ref={cardRef}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      tabIndex={0}
      data-cursor="view"
      data-cursor-label="View"
      data-carousel-card
      role="link"
      aria-label={`${project.title} — ${project.category}, ${project.year}. Open project`}
      style={{
        width: CARD_W,
        height: CARD_H,
        flexShrink: 0,
        overflow: "visible",
      }}
      className="carousel-card relative"
    >
      {/* Title panel */}
      <div
        style={{ bottom: "calc(100% + 1.5rem)" }}
        className="titlePanel pointer-events-none absolute left-0 flex flex-col gap-[0.8rem]"
      >
        <TextReveal ref={numberRef} duration="0.25" trigger="manual" splitBy="chars">
          <h3 className="font-mono text-[1.2rem] text-[#010101]">{project.number}</h3>
        </TextReveal>
        <TextReveal ref={titleRef} duration="0.25" trigger="manual" splitBy="words">
          <h3 className="font-mono text-[1.2rem] text-[#010101]">{project.title}</h3>
        </TextReveal>
      </div>

      <div className="absolute h-full w-full overflow-hidden">
        <div data-parallax className="absolute inset-0 will-change-transform">
          <Image
            ref={imgRef}
            style={{ transformOrigin: "center center", userSelect: "none" }}
            className="scale-[1.6] object-cover"
            fill
            sizes="(max-width: 768px) 70vw, 400px"
            src={project.coverImage}
            alt={project.title}
            loading={loading}
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
};

export default CarouselCard;