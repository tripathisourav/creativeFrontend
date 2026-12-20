"use client";

import { useRef } from "react";
import gsap, { useGSAP } from "@/libs/gsap";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { MAGNETIC } from "@/lib/constants";

/**
 * MagneticButton — a button/link that leans toward the cursor when it enters
 * the magnetic radius and springs back on leave.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @param {string} [props.className]
 * @param {number} [props.strength] - pull intensity (default MAGNETIC.STRENGTH)
 * @param {number} [props.radius] - activation radius in px (default MAGNETIC.RADIUS)
 * @param {function} [props.onClick]
 * @param {object} [props.rest] - extra props (href for anchors, etc.)
 */
const MagneticButton = ({
  children,
  className = "",
  strength = MAGNETIC.STRENGTH,
  radius = MAGNETIC.RADIUS,
  onClick,
  as: Tag = "button",
  ...rest
}) => {
  const wrapperRef = useRef(null);
  const innerRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion) return;
      const wrapper = wrapperRef.current;
      const inner = innerRef.current;
      if (!wrapper || !inner) return;

      const onMove = (event) => {
        const rect = wrapper.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = event.clientX - cx;
        const dy = event.clientY - cy;
        const dist = Math.hypot(dx, dy);

        if (dist < radius) {
          gsap.to(inner, {
            x: dx * strength,
            y: dy * strength,
            duration: 0.4,
            ease: "power3.out",
          });
          gsap.to(wrapper, {
            x: dx * strength * 0.35,
            y: dy * strength * 0.35,
            duration: 0.4,
            ease: "power3.out",
          });
        }
      };

      const onLeave = () => {
        gsap.to([inner, wrapper], {
          x: 0,
          y: 0,
          duration: 0.7,
          ease: "elastic.out(1, 0.4)",
        });
      };

      wrapper.addEventListener("mousemove", onMove);
      wrapper.addEventListener("mouseleave", onLeave);

      return () => {
        wrapper.removeEventListener("mousemove", onMove);
        wrapper.removeEventListener("mouseleave", onLeave);
      };
    },
    { scope: wrapperRef, dependencies: [strength, radius, reducedMotion] },
  );

  return (
    <Tag
      ref={wrapperRef}
      onClick={onClick}
      className={`inline-block ${className}`}
      data-cursor="hover"
      {...rest}
    >
      <span ref={innerRef} className="inline-block will-change-transform">
        {children}
      </span>
    </Tag>
  );
};

export default MagneticButton;