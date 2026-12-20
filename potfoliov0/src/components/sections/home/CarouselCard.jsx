"use client";

import { useRef } from "react";
import gsap from "@/libs/gsap";
import Img from "@/components/ui/Img";
import TextReveal from "@/components/ui/TextReveal";
import TransitionLink from "@/components/ui/TransitionLink";
import { CAROUSEL, EASE } from "@/lib/constants";

/**
 * One project card. On hover (fine pointers) the card grows, the image
 * settles from its zoomed-in rest scale and the number/title reveal above it.
 * `copy > 0` marks the duplicated loop copies: hidden from assistive tech.
 */
export default function CarouselCard({ project, metrics, copy, touch, onHoverChange, shouldBlockClick }) {
  const cardRef = useRef(null);
  const imageRef = useRef(null);
  const numberRef = useRef(null);
  const titleRef = useRef(null);
  const { cardW, cardH, scale } = metrics;
  const restScale = touch ? CAROUSEL.imageTouchScale : CAROUSEL.imageRestScale;

  const expand = (open) => {
    gsap.to(cardRef.current, {
      width: open ? cardW * scale : cardW,
      height: open ? cardH * scale : cardH,
      duration: open ? CAROUSEL.hoverInDuration : CAROUSEL.hoverOutDuration,
      ease: EASE.out,
    });
    gsap.to(imageRef.current, {
      scale: open ? 1 : restScale,
      duration: open ? CAROUSEL.hoverInDuration : CAROUSEL.hoverOutDuration,
      ease: EASE.out,
    });
    if (open) {
      numberRef.current?.play();
      titleRef.current?.play();
    } else {
      numberRef.current?.reverse();
      titleRef.current?.reverse();
    }
  };

  const handleEnter = (event) => {
    if (touch || event.pointerType !== "mouse") return;
    onHoverChange(true);
    expand(true);
  };

  const handleLeave = (event) => {
    if (touch || event.pointerType !== "mouse") return;
    onHoverChange(false);
    expand(false);
  };

  return (
    <TransitionLink
      ref={cardRef}
      href={`/projects/${project.slug}`}
      aria-label={`${project.title} — ${project.category}`}
      aria-hidden={copy > 0 || undefined}
      tabIndex={copy > 0 ? -1 : undefined}
      data-card
      data-copy={copy}
      data-cursor="view"
      data-cursor-label="View"
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      onClick={(event) => {
        if (shouldBlockClick()) event.preventDefault();
      }}
      className="relative block shrink-0 bg-neutral-200"
      style={{ width: cardW, height: cardH }}
    >
      <div
        className="pointer-events-none absolute left-0 flex flex-col gap-[0.8rem]"
        style={{ bottom: "calc(100% + 1.5rem)" }}
      >
        <TextReveal ref={numberRef} duration={0.25} trigger="manual" splitBy="chars">
          <h3 className="text-[1.2rem] text-ink">{project.number}</h3>
        </TextReveal>
        <TextReveal ref={titleRef} duration={0.25} trigger="manual" splitBy="words">
          <h3 className="whitespace-nowrap text-[1.2rem] text-ink">{project.title}</h3>
        </TextReveal>
      </div>

      <div className="absolute inset-0 overflow-hidden">
        <div ref={imageRef} className="absolute inset-0" style={{ transform: `scale(${restScale})` }}>
          <Img
            src={project.coverImage}
            alt={project.title}
            sizes="(min-width: 768px) 540px, 80vw"
            className="parallax-img"
            eager={copy === 0}
          />
        </div>
      </div>
    </TransitionLink>
  );
}
