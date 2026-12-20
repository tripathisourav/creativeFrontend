"use client";

import { useRef } from "react";
import gsap, { useGSAP } from "@/libs/gsap";
import { useReducedMotion } from "@/hooks/useMediaQuery";

/**
 * CountUp — animates a number from 0 to `value` when scrolled into view.
 * Uses a GSAP tween on a proxy object with a snap plugin-free round.
 *
 * @param {object} props
 * @param {number} props.value - target number
 * @param {string} [props.suffix] - e.g. "+"
 * @param {string} [props.className]
 */
const CountUp = ({ value, suffix = "", className = "" }) => {
  const numRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const el = numRef.current;
      if (!el) return;

      if (reducedMotion) {
        el.textContent = `${value}${suffix}`;
        return;
      }

      const counter = { n: 0 };
      gsap.to(counter, {
        n: value,
        duration: 2,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
        onUpdate: () => {
          el.textContent = `${Math.round(counter.n)}${suffix}`;
        },
      });
    },
    { scope: numRef, dependencies: [value, suffix, reducedMotion] },
  );

  return (
    <span ref={numRef} className={className}>
      0{suffix}
    </span>
  );
};

export default CountUp;