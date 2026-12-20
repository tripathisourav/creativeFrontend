"use client";

import { useRef } from "react";
import gsap from "@/libs/gsap";
import Img from "@/components/ui/Img";
import TransitionLink from "@/components/ui/TransitionLink";
import useLerpCursor from "@/hooks/useLerpCursor";
import useMediaQuery from "@/hooks/useMediaQuery";
import { EASE, MEDIA } from "@/lib/constants";
import { clamp } from "@/lib/easing";
import { pad } from "@/lib/utils";

const NONE = -1;

/**
 * Index view: one big typographic row per project. Hovering a row dims the
 * rest and a preview image follows the cursor (fine pointers only).
 */
export default function WorkList({ projects, visible }) {
  const previewRef = useRef(null);
  const frameRef = useRef(null);
  const current = useRef(NONE);
  const finePointer = useMediaQuery(MEDIA.finePointer);

  useLerpCursor(
    (x, y, pointer) => {
      gsap.set(previewRef.current, { x, y, rotate: clamp((pointer.x - x) * 0.04, -8, 8) });
    },
    { smoothing: 9, enabled: finePointer && visible },
  );

  const show = (index) => {
    if (!finePointer || current.current === index) return;
    current.current = index;
    gsap.to(frameRef.current.children, {
      opacity: (i) => (i === index ? 1 : 0),
      duration: 0.35,
      ease: EASE.out,
      overwrite: true,
    });
    gsap.to(previewRef.current, { scale: 1, duration: 0.6, ease: EASE.expo, overwrite: "auto" });
  };

  const hide = () => {
    current.current = NONE;
    gsap.to(previewRef.current, { scale: 0, duration: 0.4, ease: EASE.out, overwrite: "auto" });
  };

  return (
    <div data-lenis-prevent className="absolute inset-0 overflow-y-auto px-[var(--gutter)] pb-24 pt-[calc(var(--nav-h)+3rem)]">
      <ul className="hover-dim mx-auto max-w-[110rem] border-t border-ink/15" onPointerLeave={hide}>
        {projects.map((project, index) => (
          <li key={project.id} className="hover-dim__item overflow-hidden border-b border-ink/15">
            <div data-row>
              <TransitionLink
                href={`/projects/${project.slug}`}
                data-cursor="view"
                data-cursor-label="View"
                className="group/roll grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 py-5 md:grid-cols-[4rem_1fr_16rem_5rem] md:py-7"
                onPointerEnter={() => show(index)}
                onFocus={() => show(index)}
                onBlur={hide}
              >
                <span className="font-mono text-[0.75rem] text-muted">({pad(index + 1)})</span>
                <span className="font-sans text-[clamp(2rem,6.5vw,6rem)] leading-[1] tracking-tight transition-transform duration-700 ease-expo group-hover/roll:translate-x-3 md:group-hover/roll:translate-x-6">
                  {project.title}
                </span>
                <span className="hidden font-mono text-[0.75rem] uppercase md:block">{project.category}</span>
                <span className="text-right font-mono text-[0.75rem]">{project.year}</span>
              </TransitionLink>
            </div>
          </li>
        ))}
      </ul>

      <div
        ref={previewRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-20"
        style={{ transform: "scale(0)" }}
      >
        <div ref={frameRef} className="relative aspect-[3/4] w-[clamp(11rem,18vw,18rem)] -translate-x-1/2 -translate-y-1/2 overflow-hidden bg-neutral-200">
          {projects.map((project) => (
            <div key={project.id} className="absolute inset-0" style={{ opacity: 0 }}>
              <Img src={project.coverImage} alt="" sizes="288px" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
