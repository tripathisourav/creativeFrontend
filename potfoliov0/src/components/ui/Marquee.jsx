"use client";

import { useRef } from "react";
import gsap, { ScrollTrigger, useGSAP } from "@/libs/gsap";
import { EASE, MEDIA } from "@/lib/constants";
import { clamp } from "@/lib/easing";
import { cn } from "@/lib/utils";

const VELOCITY_STEP = 350;
const MAX_BOOST = 5;
const MAX_SKEW = 8;

/**
 * Seamless text marquee. Scrolling the page speeds it up and skews it by the
 * scroll velocity; it settles back afterwards. Static with reduced motion.
 */
export default function Marquee({ items, speed = 70, reverse = false, className, itemClassName }) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOk, () => {
        const track = trackRef.current;
        const distance = track.scrollWidth / 2;
        const loop = gsap.fromTo(
          track,
          { xPercent: reverse ? -50 : 0 },
          { xPercent: reverse ? 0 : -50, duration: distance / speed, ease: EASE.linear, repeat: -1 },
        );
        const skewTo = gsap.quickTo(track, "skewX", { duration: 0.4, ease: EASE.out });
        const settle = gsap.delayedCall(0.12, () => {
          gsap.to(loop, { timeScale: 1, duration: 0.9, overwrite: true });
          skewTo(0);
        });
        settle.pause();

        ScrollTrigger.create({
          trigger: rootRef.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const velocity = self.getVelocity();
            gsap.killTweensOf(loop);
            loop.timeScale(1 + Math.min(Math.abs(velocity) / VELOCITY_STEP, MAX_BOOST));
            skewTo(clamp(-velocity / VELOCITY_STEP, -MAX_SKEW, MAX_SKEW));
            settle.restart(true);
          },
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [speed, reverse] },
  );

  const group = (hidden) => (
    <ul className="flex shrink-0" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item} className={cn("shrink-0 whitespace-nowrap pr-[0.6em]", itemClassName)}>
          {item}
          <span aria-hidden="true" className="pl-[0.6em]">/</span>
        </li>
      ))}
    </ul>
  );

  return (
    <div ref={rootRef} className={cn("overflow-hidden", className)}>
      <div ref={trackRef} className="flex w-max">
        {group(false)}
        {group(true)}
      </div>
    </div>
  );
}
