"use client";

import { useEffect, useRef } from "react";
import gsap from "@/libs/gsap";
import useLerpCursor from "@/hooks/useLerpCursor";
import useMediaQuery from "@/hooks/useMediaQuery";
import { MEDIA } from "@/lib/constants";

const INTERACTIVE = "[data-cursor], a[href], button, label, summary";
const TEXT_FIELDS = "input, textarea, select";

/**
 * Custom cursor for fine pointers: a dot that tracks the pointer and a ring
 * that eases after it. Mark elements with data-cursor="view|drag|link" and an
 * optional data-cursor-label="View" to morph the ring over them.
 */
export default function Cursor() {
  const enabled = useMediaQuery(MEDIA.finePointer);
  const rootRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);

  useLerpCursor(
    (x, y, pointer) => {
      gsap.set(ringRef.current, { x, y });
      gsap.set(dotRef.current, { x: pointer.x, y: pointer.y });
    },
    { enabled },
  );

  useEffect(() => {
    if (!enabled) return undefined;
    const root = rootRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    const html = document.documentElement;
    html.classList.add("has-cursor");

    const setMode = (mode, text = "") => {
      ring.dataset.mode = mode;
      label.textContent = text;
    };
    const show = () => {
      root.style.opacity = "1";
    };
    const hide = () => {
      root.style.opacity = "0";
    };

    const onOver = (event) => {
      show();
      const target = event.target;
      if (target.closest?.(TEXT_FIELDS)) return setMode("text");
      const element = target.closest?.(INTERACTIVE);
      if (!element) return setMode("default");
      const { cursor, cursorLabel } = element.dataset;
      setMode(cursor ?? "link", cursorLabel ?? "");
    };
    const onDown = () => {
      ring.dataset.pressed = "true";
    };
    const onUp = () => {
      delete ring.dataset.pressed;
    };

    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    html.addEventListener("pointerleave", hide);
    html.addEventListener("pointerenter", show);

    return () => {
      html.classList.remove("has-cursor");
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      html.removeEventListener("pointerleave", hide);
      html.removeEventListener("pointerenter", show);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[var(--z-cursor)] text-white mix-blend-difference transition-opacity duration-300"
      style={{ opacity: 0 }}
    >
      <div ref={dotRef} className="absolute left-0 top-0">
        <span className="absolute left-0 top-0 block h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
      </div>
      <div ref={ringRef} data-mode="default" className="group absolute left-0 top-0">
        <span className="absolute left-0 top-0 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white transition-[width,height,background-color,opacity] duration-500 ease-expo group-data-[mode=drag]:h-24 group-data-[mode=drag]:w-24 group-data-[mode=drag]:bg-white group-data-[mode=link]:h-14 group-data-[mode=link]:w-14 group-data-[mode=text]:opacity-0 group-data-[mode=view]:h-24 group-data-[mode=view]:w-24 group-data-[mode=view]:bg-white group-data-[pressed=true]:scale-90">
          <span ref={labelRef} className="font-mono text-[0.7rem] uppercase tracking-wide text-black" />
        </span>
      </div>
    </div>
  );
}
