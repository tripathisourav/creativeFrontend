"use client";

import { useRef, useEffect } from "react";
import Link from "next/link";
import gsap, { useGSAP } from "@/libs/gsap";
import { navigation, site } from "@/data/navigation";
import { useTransition } from "@/context/TransitionContext";
import { useScrollLock } from "@/hooks/useLenisControls";
import { useReducedMotion } from "@/hooks/useMediaQuery";

/**
 * MobileMenu — fullscreen overlay navigation for small screens.
 *
 * - Staggered link reveal (chars slide up) each time it opens.
 * - Locks body scroll through Lenis while open; restores on close.
 * - Closes on Escape or on link activation (which then runs the strip
 *   transition through the shared context).
 */
const MobileMenu = ({ isOpen, onClose }) => {
  const overlayRef = useRef(null);
  const yearRef = useRef(null);
  const linksRef = useRef([]);
  const { navigateTo } = useTransition();
  const reducedMotion = useReducedMotion();

  useScrollLock(isOpen);

  useEffect(() => {
    if (yearRef.current) yearRef.current.textContent = String(new Date().getFullYear());
  }, []);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  useGSAP(
    () => {
      const overlay = overlayRef.current;
      if (!overlay) return;

      if (reducedMotion) {
        gsap.set(overlay, { autoAlpha: isOpen ? 1 : 0 });
        gsap.set(linksRef.current, { yPercent: 0, autoAlpha: 1 });
        return;
      }

      if (isOpen) {
        const tl = gsap.timeline();
        tl.set(overlay, { autoAlpha: 1 })
          .fromTo(
            overlay,
            { clipPath: "inset(0 0 100% 0)" },
            { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "expo.out" },
          )
          .fromTo(
            linksRef.current.filter(Boolean),
            { yPercent: 120 },
            {
              yPercent: 0,
              duration: 0.8,
              ease: "expo.out",
              stagger: 0.07,
            },
            "-=0.35",
          );
      } else {
        gsap.to(overlay, {
          autoAlpha: 0,
          duration: 0.4,
          ease: "power3.inOut",
          onComplete: () => gsap.set(overlay, { clipPath: "inset(0 0 0% 0)" }),
        });
      }
    },
    { dependencies: [isOpen, reducedMotion] },
  );

  const handleNav = (href) => (event) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    onClose();
    navigateTo(href);
  };

  return (
    <div
      id="mobile-menu"
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      className="fixed inset-0 z-30 invisible flex flex-col justify-between bg-[#f4f2ed] px-[3rem] pb-[4rem] pt-[12vh] md:hidden"
    >
      <nav aria-label="Mobile">
        <ul className="flex flex-col gap-[1.2rem]">
          {navigation.map((item, index) => (
            <li key={item.href} className="overflow-hidden">
              <Link
                href={item.href}
                onClick={handleNav(item.href)}
                ref={(el) => {
                  linksRef.current[index] = el;
                }}
                data-cursor="hover"
                className="block font-mono text-[2.4rem] leading-none text-[#010101]"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex flex-col gap-2 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-[#010101]/60">
        <a href={`mailto:${site.email}`} data-cursor="hover">
          {site.email}
        </a>
        <span>{site.location}</span>
        <span>© <span ref={yearRef} /> {site.name}</span>
      </div>
    </div>
  );
};

export default MobileMenu;