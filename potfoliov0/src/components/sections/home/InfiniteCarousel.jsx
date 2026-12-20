"use client";

import { useEffect, useMemo, useRef } from "react";
import gsap from "@/libs/gsap";
import CarouselCard from "@/components/sections/home/CarouselCard";
import useInertiaScroll from "@/hooks/useInertiaScroll";
import useIntro from "@/hooks/useIntro";
import useMediaQuery from "@/hooks/useMediaQuery";
import { useViewportHeight, useViewportWidth } from "@/hooks/useViewport";
import { CAROUSEL, DURATION, EASE, MEDIA } from "@/lib/constants";
import { clamp } from "@/lib/easing";
import { getCarouselFit, getCarouselMetrics } from "@/lib/layout";

/**
 * Looping, draggable project marquee. Autoplay pauses on hover; wheel, drag
 * and touch add momentum; the strip skews with speed and each image shifts
 * with its distance from the viewport centre.
 */
const InfiniteCarousel = ({ projects }) => {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const hovered = useRef(false);
  const setters = useRef(null);
  const cards = useRef([]);

  const touch = useMediaQuery(MEDIA.coarse);
  const vw = useViewportWidth();
  const vh = useViewportHeight();
  const metrics = useMemo(() => getCarouselMetrics(getCarouselFit(vw, vh, touch)), [vw, vh, touch]);

  const step = metrics.cardW + metrics.gap;
  const singleWidth = projects.length * step;
  const copies = Math.ceil(CAROUSEL.minCopyWidth / singleWidth) + 1;
  const trackHeight = metrics.cardH * metrics.scale;

  useEffect(() => {
    const track = trackRef.current;
    setters.current = {
      x: gsap.quickSetter(track, "x", "px"),
      skew: gsap.quickSetter(track, "skewX", "deg"),
    };
    cards.current = Array.from(track.children);
  }, [copies, projects.length]);

  const { wasDragged } = useInertiaScroll(rootRef, {
    wrap: singleWidth,
    auto: () => (hovered.current ? 0 : singleWidth / CAROUSEL.loopSeconds),
    wheelGain: CAROUSEL.wheelGain,
    friction: CAROUSEL.friction,
    autoDamp: CAROUSEL.autoDamp,
    keyboard: 900,
    onUpdate: ({ pos, vel, auto }) => {
      setters.current?.x(-pos);
      setters.current?.skew(
        clamp(-(auto + vel) * CAROUSEL.skewPerSpeed, -CAROUSEL.maxSkew, CAROUSEL.maxSkew),
      );

      const half = window.innerWidth / 2;
      cards.current.forEach((card, index) => {
        const center = index * step + metrics.cardW / 2 - pos;
        card.style.setProperty("--px", clamp((center - half) / half, -1, 1).toFixed(3));
      });
    },
  });

  useIntro(rootRef, (tl, element) => {
    const first = element.querySelectorAll('[data-copy="0"]');
    tl.set(element, { opacity: 1 }).from(first, {
      y: CAROUSEL.introOffset,
      opacity: 0,
      duration: DURATION.slow,
      ease: EASE.expo,
      stagger: { amount: CAROUSEL.introAmount },
    });
  });

  return (
    <div
      ref={rootRef}
      data-cursor="drag"
      data-cursor-label="Drag"
      className="absolute inset-0 flex touch-pan-y items-center overflow-hidden"
      style={{ opacity: 0 }}
    >
      <div
        ref={trackRef}
        className="flex w-max items-center"
        style={{ gap: metrics.gap, height: trackHeight }}
      >
        {Array.from({ length: copies }, (_, copy) =>
          projects.map((project) => (
            <CarouselCard
              key={`${copy}-${project.id}`}
              project={project}
              metrics={metrics}
              copy={copy}
              touch={touch}
              onHoverChange={(value) => {
                hovered.current = value;
              }}
              shouldBlockClick={wasDragged}
            />
          )),
        )}
      </div>
    </div>
  );
};

export default InfiniteCarousel;
