"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation, site } from "@/data/navigation";
import { useTransition } from "@/context/TransitionContext";
import RollText from "@/components/ui/RollText";
import MobileMenu from "./MobileMenu";

/**
 * Navbar — fixed site header.
 *
 * - Name (top-left) always navigates home through the strip transition;
 *   clicking it while already on "/" is a no-op.
 * - Links come from src/data/navigation.js (add an entry there to add an item).
 * - Active route gets aria-current + a mono dot marker.
 * - mix-blend-difference keeps it legible over light and dark pages.
 * - On mobile the links collapse into a burger that opens the fullscreen menu.
 */
const Navbar = () => {
  const pathname = usePathname();
  const { navigateTo } = useTransition();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = useCallback(
    (href) => (event) => {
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
      setMenuOpen(false);
      navigateTo(href);
    },
    [navigateTo],
  );

  const isActive = (href) =>
    href === "/"
      ? pathname === "/"
      : href === "/work"
        ? pathname.startsWith("/work") || pathname.startsWith("/projects/")
        : pathname.startsWith(href);

  return (
    <>
      <header className="fixed left-0 top-0 z-40 flex h-[6vh] w-full items-center justify-between px-[3rem] mix-blend-difference">
        <nav aria-label="Primary" className="flex w-full items-center justify-between">
          {/* Name → home, from anywhere */}
          <Link
            href="/"
            onClick={handleNav("/")}
            aria-label={`${site.name} — home`}
            data-cursor="hover"
            className="group font-mono text-[1.2rem] text-white"
          >
            <RollText text={site.name} />
          </Link>

          {/* Desktop links */}
          <ul className="hidden items-center gap-[1.6rem] md:flex">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={handleNav(item.href)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  data-cursor="hover"
                  className="group relative flex items-center gap-2 font-mono text-[1.1rem] text-white"
                >
                  <span
                    aria-hidden="true"
                    className={`h-1 w-1 rounded-full bg-white transition-opacity duration-300 ${
                      isActive(item.href) ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  <RollText text={item.label} />
                </Link>
              </li>
            ))}
          </ul>

          {/* Mobile burger */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="burger relative z-50 flex h-10 w-10 items-center justify-center md:hidden"
            data-cursor="hover"
          >
            <span
              className={`burger-line absolute h-px w-6 bg-white transition-transform duration-300 ease-out ${
                menuOpen ? "translate-y-0 rotate-45" : "-translate-y-1"
              }`}
            />
            <span
              className={`burger-line absolute h-px w-6 bg-white transition-transform duration-300 ease-out ${
                menuOpen ? "translate-y-0 -rotate-45" : "translate-y-1"
              }`}
            />
          </button>
        </nav>
      </header>

      <MobileMenu isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
};

export default Navbar;