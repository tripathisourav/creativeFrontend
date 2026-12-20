"use client";

import { Fragment, useRef } from "react";
import Img from "@/components/ui/Img";
import TransitionLink from "@/components/ui/TransitionLink";
import { contact } from "@/data/contact";
import useIntro from "@/hooks/useIntro";
import { DURATION, EASE } from "@/lib/constants";
import { cn, isExternalHttp } from "@/lib/utils";

/**
 * Full-bleed image with a serif link wall. Hovering one link dims the rest;
 * internal links use the page transition, external ones open in a new tab.
 */
export default function ContactWall() {
  const listRef = useRef(null);
  const { wall } = contact.images;

  useIntro(
    listRef,
    (tl, element) => {
      tl.set(element, { opacity: 1 }).from(element.children, {
        y: 60,
        opacity: 0,
        duration: DURATION.slow,
        ease: EASE.expo,
        stagger: 0.08,
      });
    },
    { trigger: "scroll", start: "top 80%" },
  );

  return (
    <section aria-label="Find me elsewhere" className="relative isolate overflow-hidden text-paper">
      <div className="absolute inset-0 -z-10">
        <Img src={wall.src} alt="" sizes="100vw" />
        <div className="absolute inset-0 bg-ink/55" />
      </div>

      <div className="flex min-h-[90svh] items-center px-[var(--gutter)] py-28">
        <ul
          ref={listRef}
          className="hover-dim mx-auto max-w-[72rem] text-center font-serif text-[clamp(2.4rem,7vw,6.5rem)] leading-[1.08]"
          style={{ opacity: 0 }}
        >
          {contact.wall.map((item) => (
            <Fragment key={item.label}>
              <li className="hover-dim__item inline-block">
                <TransitionLink
                  href={item.href}
                  {...(isExternalHttp(item.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={cn("inline-block", item.italic && "italic")}
                >
                  {item.label}
                  <sup className="ml-1 font-mono text-[0.7rem] not-italic tracking-wide">{item.note}</sup>
                </TransitionLink>
                <span aria-hidden="true" className="px-[0.35em] text-paper/60">/</span>
              </li>{" "}
            </Fragment>
          ))}
        </ul>
      </div>
    </section>
  );
}
