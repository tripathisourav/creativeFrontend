"use client";

import { useCallback, useState } from "react";
import { usePathname } from "next/navigation";
import TextReveal from "@/components/ui/TextReveal";
import TransitionLink from "@/components/ui/TransitionLink";
import RollText from "@/components/ui/RollText";
import MobileMenu from "@/components/layout/MobileMenu";
import { CHROMELESS_ROUTES, NAV_LINKS } from "@/data/navigation";
import { SITE } from "@/lib/constants";
import { cn, toPathname } from "@/lib/utils";

const MENU_ID = "mobile-menu";

/**
 * Global header. The name always routes home. Links come from NAV_LINKS, so
 * adding a page never needs a change here. Blend mode keeps it legible on
 * light and dark sections; routes in CHROMELESS_ROUTES draw their own header.
 */
export default function Navbar() {
  const pathname = usePathname();
  // The menu is open only for the route it was opened on, so any navigation closes it.
  const [openAt, setOpenAt] = useState(null);
  const open = openAt === pathname;
  const close = useCallback(() => setOpenAt(null), []);

  if (CHROMELESS_ROUTES.includes(toPathname(pathname))) return null;

  const current = toPathname(pathname);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[var(--z-nav)] flex h-[var(--nav-h)] items-center justify-between px-[var(--gutter)] text-white mix-blend-difference">
        <TextReveal splitBy="block">
          <TransitionLink
            href="/"
            aria-label={`${SITE.name}, home`}
            className="group/roll inline-block font-mono text-[1.1rem] leading-tight"
          >
            <RollText>{SITE.wordmark}</RollText>
          </TransitionLink>
        </TextReveal>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex gap-[1.6rem]">
            {NAV_LINKS.map((link, index) => {
              const active = current === link.href;
              return (
                <li key={link.href}>
                  <TextReveal splitBy="block" delay={0.08 * (index + 1)}>
                    <TransitionLink
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className="group/roll relative block py-1 font-mono text-[1.05rem]"
                    >
                      <RollText>{link.label}</RollText>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute inset-x-0 bottom-0 h-px origin-left bg-current transition-transform duration-500 ease-expo",
                          active ? "scale-x-100" : "scale-x-0",
                        )}
                      />
                    </TransitionLink>
                  </TextReveal>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={MENU_ID}
          onClick={() => setOpenAt(open ? null : pathname)}
          className="flex items-center gap-3 font-mono text-[0.95rem] md:hidden"
        >
          <span>{open ? "Close" : "Menu"}</span>
          <span aria-hidden="true" className="relative block h-3 w-6">
            <span
              className={cn(
                "absolute left-0 h-px w-full bg-current transition-all duration-500 ease-expo",
                open ? "top-1/2 rotate-45" : "top-0",
              )}
            />
            <span
              className={cn(
                "absolute left-0 h-px w-full bg-current transition-all duration-500 ease-expo",
                open ? "top-1/2 -rotate-45" : "bottom-0",
              )}
            />
          </span>
        </button>
      </header>
      <MobileMenu id={MENU_ID} open={open} pathname={pathname} onClose={close} />
    </>
  );
}
