"use client";

import { useRef } from "react";
import gsap, { useGSAP } from "@/libs/gsap";
import { EASE } from "@/lib/constants";
import { cn, isCoarsePointer, prefersReducedMotion } from "@/lib/utils";

/**
 * Wraps a button/link so it leans towards the pointer. The field is the
 * wrapper plus `padding` px around it; touch and reduced motion are skipped.
 */
export default function MagneticButton({ children, className, strength = 0.35, padding = 28 }) {
  const fieldRef = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || isCoarsePointer()) return undefined;

      const field = fieldRef.current;
      const body = field.firstElementChild;
      const moveX = gsap.quickTo(body, "x", { duration: 0.7, ease: "elastic.out(1, 0.5)" });
      const moveY = gsap.quickTo(body, "y", { duration: 0.7, ease: "elastic.out(1, 0.5)" });

      const onMove = (event) => {
        const rect = field.getBoundingClientRect();
        moveX((event.clientX - (rect.left + rect.width / 2)) * strength);
        moveY((event.clientY - (rect.top + rect.height / 2)) * strength);
      };
      const onLeave = () => {
        moveX(0);
        moveY(0);
      };

      field.addEventListener("pointermove", onMove);
      field.addEventListener("pointerleave", onLeave);
      return () => {
        field.removeEventListener("pointermove", onMove);
        field.removeEventListener("pointerleave", onLeave);
        gsap.to(body, { x: 0, y: 0, duration: 0.2, ease: EASE.out });
      };
    },
    { scope: fieldRef, dependencies: [strength] },
  );

  return (
    <span ref={fieldRef} className={cn("inline-flex", className)} style={{ padding, margin: -padding }}>
      <span className="inline-flex">{children}</span>
    </span>
  );
}
