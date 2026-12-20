"use client";

import { useRef } from "react";
import gsap, { useGSAP } from "@/libs/gsap";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { MARQUEE } from "@/lib/constants";

/**
 * Marquee — infinite horizontal ticker built on a duplicated track + GSAP
 * xPercent loop with a modulo modifier so it wraps seamlessly.
 * Pauses on hover; reduced motion renders a static row.
 *
 * @param {object} props
 * @param {React.ReactNode[]} props.items - rendered twice for the seamless loop
 * @param {string} [props.className]
 * @param {number} [props.duration] - seconds per cycle
 * @param {boolean} [props.reverse] - scroll right instead of left
 * @param {boolean} [props.pauseOnHover]
 */
const Marquee = ({
  items = [],
  className = "",
  duration = MARQUEE.DURATION,
  reverse = false,
  pauseOnHover = true,
}) => {
  const trackRef = useRef(null);
  const tweenRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track || reducedMotion) return;

      const half = track.children.length / 2;
      const singleWidth = Array.from(track.children)
        .slice(0, half)
        .reduce((sum, el) => sum + el.offsetWidth, 0);
      if (!singleWidth) return;

      tweenRef.current = gsap.to(track, {
        x: reverse ? singleWidth : -singleWidth,
        duration,
        ease: "none",
        repeat: -1,
        modifiers: {
          x: gsap.utils.unitize((x) => parseFloat(x) % singleWidth),
        },
      });

      return () => tweenRef.current?.kill();
    },
    { scope: trackRef, dependencies: [duration, reverse, reducedMotion] },
  );

  const doubled = [...items, ...items];

  return (
    <div
      className={`overflow-hidden ${className}`}
      onMouseEnter={() => {
        if (pauseOnHover) tweenRef.current?.pause();
      }}
      onMouseLeave={() => {
        if (pauseOnHover) tweenRef.current?.play();
      }}
    >
      <div ref={trackRef} className="flex w-max items-center will-change-transform">
        {doubled.map((item, i) => (
          <div key={`${i}-${typeof item === "string" ? item : i}`} className="flex shrink-0 items-center">
            {item}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Marquee;