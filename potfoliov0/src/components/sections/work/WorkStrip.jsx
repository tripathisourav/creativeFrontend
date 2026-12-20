"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import gsap from "@/libs/gsap";
import Img from "@/components/ui/Img";
import TransitionLink from "@/components/ui/TransitionLink";
import useInertiaScroll from "@/hooks/useInertiaScroll";
import useIntro from "@/hooks/useIntro";
import useMediaQuery from "@/hooks/useMediaQuery";
import { useViewportHeight, useViewportWidth } from "@/hooks/useViewport";
import { DURATION, EASE, MEDIA, WORK_STRIP } from "@/lib/constants";
import { clamp } from "@/lib/easing";
import { getStripMetrics } from "@/lib/layout";
import { pad, prefersReducedMotion } from "@/lib/utils";

const NONE = -1;
const IMAGE_REST_SCALE = 1.2;
const HOVER_BAND = 24;

const BOWED_CLIP =
  "polygon(0 0, 50% var(--b), 100% 0, calc(100% - var(--b)) 50%, 100% 100%, 50% calc(100% - var(--b)), 0 100%, var(--b) 50%)";

/**
 * Which card sits under x (strip coordinates) given which card is expanded.
 * Uses the *target* layout, so the answer never oscillates while cards animate.
 */
const hitTest = (x, active, { w, W, gap }, count) => {
  const extra = W - w;
  for (let index = 0; index < count; index += 1) {
    const left = index * (w + gap) + (active !== NONE && index > active ? extra : 0);
    const width = index === active ? W : w;
    if (x >= left - gap / 2 && x < left + width + gap / 2) return index;
  }
  return NONE;
};

/**
 * Horizontal strip of thumbnails. The card under the pointer (desktop) or
 * nearest the centre (touch, with snapping) expands, bows into place and
 * shows its caption. Wheel, drag, arrows and focus all scroll the strip.
 */
export default function WorkStrip({ projects, enabled, onActiveChange }) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const cards = useRef([]);
  const active = useRef(NONE);
  const focused = useRef(NONE);
  const pointer = useRef({ x: 0, y: 0, inside: false });
  const enabledRef = useRef(enabled);

  const touch = useMediaQuery(MEDIA.coarse);
  const vw = useViewportWidth();
  const vh = useViewportHeight();
  const compact = touch || vw < 768;
  const metrics = useMemo(() => getStripMetrics(vw, compact), [vw, compact]);
  const live = useRef({ metrics, touch, vw, vh });

  useEffect(() => {
    live.current = { metrics, touch, vw, vh };
    enabledRef.current = enabled;
  });

  const count = projects.length;

  const apply = useCallback(
    (index, immediate = false) => {
      const { metrics: m } = live.current;
      const duration = immediate || prefersReducedMotion() ? 0 : WORK_STRIP.hoverDuration;
      const previous = active.current;
      active.current = index;

      cards.current.forEach((card, i) => {
        const on = i === index;
        gsap.to(card.el, {
          width: on ? m.W : m.w,
          height: on ? m.H : m.h,
          duration,
          ease: EASE.expo,
          overwrite: true,
        });
        gsap.to(card.image, { scale: on ? 1 : IMAGE_REST_SCALE, duration: duration * 1.4, ease: EASE.expo, overwrite: true });
        gsap.to(card.caption, {
          autoAlpha: on ? 1 : 0,
          y: on ? 0 : 10,
          duration: duration ? 0.5 : 0,
          ease: EASE.out,
          overwrite: true,
        });
        if (on && i !== previous && duration) {
          gsap.fromTo(
            card.mask,
            { "--b": `${WORK_STRIP.bulge}%` },
            { "--b": "0%", duration: WORK_STRIP.bulgeDuration, ease: EASE.expo, overwrite: true },
          );
        } else if (!on) {
          gsap.set(card.mask, { "--b": "0%" });
        }
      });

      if (index !== previous) onActiveChange?.(index === NONE ? null : projects[index]);
    },
    [onActiveChange, projects],
  );

  const getMax = useCallback(() => {
    const { metrics: m, vw: width } = live.current;
    return Math.max(0, m.pad * 2 + count * (m.w + m.gap) - m.gap + (m.W - m.w) - width);
  }, [count]);

  const centerOn = useCallback(
    (index) => {
      const { metrics: m, vw: width } = live.current;
      return m.pad + index * (m.w + m.gap) + m.W / 2 - width / 2;
    },
    [],
  );

  const { scrollTo, wasDragged } = useInertiaScroll(rootRef, {
    getMax,
    enabled: () => enabledRef.current,
    wheelGain: WORK_STRIP.wheelGain,
    friction: WORK_STRIP.friction,
    keyboard: WORK_STRIP.keyStep,
    snap: touch
      ? (pos) => {
          const { metrics: m, vw: width } = live.current;
          const index = clamp(Math.round((pos + width / 2 - m.pad - m.w / 2) / (m.w + m.gap)), 0, count - 1);
          return centerOn(index);
        }
      : undefined,
    snapDuration: WORK_STRIP.snapDuration,
    onUpdate: ({ pos }) => {
      const { metrics: m, touch: isTouch, vw: width, vh: height } = live.current;
      gsap.set(trackRef.current, { x: -pos });

      let next = NONE;
      if (enabledRef.current) {
        if (isTouch) {
          next = clamp(Math.round((pos + width / 2 - m.pad - m.w / 2) / (m.w + m.gap)), 0, count - 1);
        } else if (pointer.current.inside && Math.abs(pointer.current.y - height / 2) <= m.H / 2 + HOVER_BAND) {
          next = hitTest(pointer.current.x + pos - m.pad, active.current, m, count);
        } else {
          next = focused.current;
        }
      }
      if (next !== active.current) apply(next);
    },
  });

  useEffect(() => {
    cards.current = Array.from(trackRef.current.children).map((el) => ({
      el,
      mask: el.querySelector("[data-mask]"),
      image: el.querySelector("[data-image]"),
      caption: el.querySelector("[data-caption]"),
    }));
  }, [count]);

  /* Re-apply sizes when the viewport changes (React resets the inline widths). */
  useEffect(() => {
    apply(active.current, true);
  }, [metrics, apply]);

  /* Leaving the strip view collapses everything. */
  useEffect(() => {
    if (!enabled) {
      pointer.current.inside = false;
      focused.current = NONE;
      apply(NONE);
    }
  }, [enabled, apply]);

  useIntro(rootRef, (tl, element) => {
    tl.set(element, { opacity: 1 }).from(element.querySelectorAll("[data-image]"), {
      y: 80,
      opacity: 0,
      duration: DURATION.slow,
      ease: EASE.expo,
      stagger: { amount: 0.7 },
    });
  });

  return (
    <div
      ref={rootRef}
      data-cursor="drag"
      data-cursor-label="Drag"
      className="edge-fade absolute inset-0 touch-pan-y overflow-hidden"
      style={{ opacity: 0 }}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        pointer.current.x = event.clientX;
        pointer.current.y = event.clientY;
        pointer.current.inside = true;
      }}
      onPointerLeave={() => {
        pointer.current.inside = false;
      }}
    >
      <div
        ref={trackRef}
        className="absolute left-0 top-1/2 flex items-center"
        style={{
          height: metrics.H,
          marginTop: -metrics.H / 2,
          paddingInline: metrics.pad,
          gap: metrics.gap,
        }}
      >
        {projects.map((project, index) => (
          <TransitionLink
            key={project.id}
            href={`/projects/${project.slug}`}
            aria-label={`${project.title} — ${project.category}, ${project.year}`}
            data-cursor="view"
            data-cursor-label="View"
            className="relative block shrink-0"
            style={{ width: metrics.w, height: metrics.h }}
            onClick={(event) => {
              if (wasDragged()) event.preventDefault();
            }}
            onFocus={() => {
              focused.current = index;
              if (!pointer.current.inside) scrollTo(centerOn(index));
            }}
            onBlur={() => {
              if (focused.current === index) focused.current = NONE;
            }}
          >
            <div
              data-caption
              className="pointer-events-none absolute bottom-full left-0 mb-5 w-[min(18rem,70vw)] font-mono text-[0.72rem] uppercase leading-snug"
              style={{ opacity: 0, visibility: "hidden" }}
            >
              <p className="font-mono">({pad(index + 1)})</p>
              <p className="mt-3 font-mono">
                {project.title}, {project.category}, ©{project.year}
              </p>
            </div>
            <div data-mask className="absolute inset-0 overflow-hidden bg-neutral-200" style={{ clipPath: BOWED_CLIP, "--b": "0%" }}>
              <div data-image className="absolute inset-0" style={{ transform: `scale(${IMAGE_REST_SCALE})` }}>
                <Img src={project.coverImage} alt="" sizes="(min-width: 768px) 460px, 60vw" />
              </div>
            </div>
          </TransitionLink>
        ))}
      </div>
    </div>
  );
}
