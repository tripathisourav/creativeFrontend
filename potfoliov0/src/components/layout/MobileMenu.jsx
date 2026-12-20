"use client";

import { useEffect, useRef } from "react";
import gsap, { useGSAP } from "@/libs/gsap";
import TransitionLink from "@/components/ui/TransitionLink";
import { NAV_LINKS } from "@/data/navigation";
import { contact } from "@/data/contact";
import useLenis from "@/hooks/useLenis";
import { EASE, STAGGER } from "@/lib/constants";
import { pad, prefersReducedMotion, toPathname } from "@/lib/utils";

/** Fullscreen menu for small screens: clip-path wipe, then staggered link reveal. */
export default function MobileMenu({ id, open, pathname, onClose }) {
  const lenis = useLenis();
  const rootRef = useRef(null);
  const timeline = useRef(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const items = gsap.utils.toArray("[data-menu-item]", root);
      const fast = prefersReducedMotion();

      gsap.set(root, { visibility: "hidden", clipPath: "inset(0% 0% 100% 0%)" });
      gsap.set(items, { yPercent: 110 });

      timeline.current = gsap
        .timeline({
          paused: true,
          onReverseComplete: () => gsap.set(root, { visibility: "hidden" }),
        })
        .to(root, { clipPath: "inset(0% 0% 0% 0%)", duration: fast ? 0 : 0.8, ease: EASE.expoInOut })
        .to(
          items,
          { yPercent: 0, duration: fast ? 0 : 0.8, ease: EASE.expo, stagger: STAGGER.items },
          fast ? 0 : 0.25,
        );

      return () => timeline.current?.kill();
    },
    { scope: rootRef },
  );

  useEffect(() => {
    const tl = timeline.current;
    if (!tl) return undefined;

    if (!open) {
      tl.reverse();
      return undefined;
    }

    gsap.set(rootRef.current, { visibility: "visible" });
    tl.play();
    lenis.lock();

    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lenis.unlock();
    };
  }, [open, lenis, onClose]);

  return (
    <div
      ref={rootRef}
      id={id}
      inert={!open}
      className="fixed inset-0 z-[var(--z-menu)] flex flex-col justify-between bg-ink px-[var(--gutter)] pb-[var(--gutter)] pt-[calc(var(--nav-h)+2rem)] text-paper md:hidden"
    >
      <nav aria-label="Mobile">
        <ul className="flex flex-col gap-2">
          {NAV_LINKS.map((link, index) => {
            const active = toPathname(pathname) === link.href;
            return (
              <li key={link.href} className="overflow-hidden">
                <div data-menu-item>
                  <TransitionLink
                    href={link.href}
                    onNavigate={onClose}
                    aria-current={active ? "page" : undefined}
                    className="flex items-baseline gap-4 py-1 font-sans text-[clamp(2.75rem,13vw,5rem)] leading-none tracking-tight"
                  >
                    <span className="font-mono text-[0.8rem] text-paper/50">{pad(index + 1)}</span>
                    <span className={active ? "italic" : undefined}>{link.label}</span>
                  </TransitionLink>
                </div>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="overflow-hidden">
        <div data-menu-item className="flex flex-col gap-4 font-mono text-[0.8rem]">
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-paper/60">
            {contact.socials.map((social) => (
              <li key={social.label}>
                <a href={social.href} target="_blank" rel="noopener noreferrer">
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
