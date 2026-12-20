"use client";

import { useCallback, useEffect, useRef } from "react";
import gsap from "@/libs/gsap";
import { EASE } from "@/lib/constants";
import { damp } from "@/lib/easing";
import { prefersReducedMotion } from "@/lib/utils";

const DRAG_THRESHOLD = 6;
const SETTLE_SPEED = 40;
const MAX_FRAME = 64;
const RELEASE_IDLE_MS = 90;

/**
 * Shared engine behind the home marquee and the work strip: wheel, drag,
 * touch and keyboard input feed one velocity that decays with friction.
 *
 * Position model: `pos` grows as content moves left. Looping content passes
 * `wrap` (loop length in px); bounded content passes `getMax`.
 *
 * @param {React.RefObject<HTMLElement>} ref  element that receives drag input
 * @param {{
 *   wrap?: number,
 *   getMax?: () => number,
 *   auto?: () => number,           // autoplay speed in px/s (eased)
 *   enabled?: () => boolean,       // gate wheel + keyboard input
 *   wheelGain?: number, friction?: number, autoDamp?: number,
 *   keyboard?: number,             // px/s impulse per arrow key, 0 = off
 *   snap?: (pos: number) => number,
 *   snapDuration?: number,
 *   onUpdate?: (state: object) => void,
 * }} options
 * @returns {{ state: React.RefObject<{pos:number,vel:number,auto:number}>, scrollTo: Function, wasDragged: () => boolean }}
 */
export default function useInertiaScroll(ref, options) {
  const optionsRef = useRef(options);
  const state = useRef({ pos: 0, vel: 0, auto: 0, dragging: false, moved: false });
  const tween = useRef(null);

  useEffect(() => {
    optionsRef.current = options;
  });

  const scrollTo = useCallback((target, duration = 0.7) => {
    const { wrap, getMax } = optionsRef.current;
    const current = state.current;
    const end = wrap ? target : gsap.utils.clamp(0, getMax?.() ?? 0, target);
    const proxy = { value: current.pos };

    tween.current?.kill();
    current.vel = 0;
    tween.current = gsap.to(proxy, {
      value: end,
      duration,
      ease: EASE.out,
      onUpdate: () => {
        current.pos = proxy.value;
      },
      onComplete: () => {
        tween.current = null;
      },
    });
  }, []);

  const wasDragged = useCallback(() => state.current.moved, []);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const current = state.current;
    const reduced = prefersReducedMotion();
    let settled = true;
    let startX = 0;
    let lastX = 0;
    let lastTime = 0;

    const config = () => optionsRef.current;
    const allowed = () => config().enabled?.() ?? true;
    const interrupt = () => {
      tween.current?.kill();
      tween.current = null;
      settled = false;
    };

    const normalise = () => {
      const { wrap, getMax } = config();
      if (wrap) {
        current.pos = gsap.utils.wrap(0, wrap, current.pos);
        return;
      }
      const max = getMax?.() ?? 0;
      if (current.pos < 0 || current.pos > max) {
        current.pos = gsap.utils.clamp(0, max, current.pos);
        current.vel = 0;
      }
    };

    const tick = (_time, deltaMs) => {
      const dt = Math.min(deltaMs, MAX_FRAME) / 1000;
      const { auto, friction = 3, autoDamp = 6, snap, snapDuration, onUpdate } = config();

      current.auto = damp(current.auto, reduced ? 0 : (auto?.() ?? 0), autoDamp, dt);

      if (!current.dragging && !tween.current) {
        current.pos += (current.auto + current.vel) * dt;
        current.vel *= Math.exp(-friction * dt);
        if (Math.abs(current.vel) < 0.5) current.vel = 0;
      }

      normalise();

      if (snap && !settled && !current.dragging && !tween.current && Math.abs(current.vel) < SETTLE_SPEED) {
        settled = true;
        scrollTo(snap(current.pos), snapDuration);
      }

      onUpdate?.(current);
    };

    const onWheel = (event) => {
      if (!allowed()) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      interrupt();
      current.vel += delta * unit * (config().wheelGain ?? 6);
    };

    const onKeyDown = (event) => {
      const step = config().keyboard;
      if (!step || !allowed()) return;
      if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
      if (event.key === "ArrowRight") current.vel += step;
      else if (event.key === "ArrowLeft") current.vel -= step;
      else return;
      interrupt();
    };

    const onPointerMove = (event) => {
      const now = performance.now();
      const dx = event.clientX - lastX;
      const dt = Math.max(now - lastTime, 1) / 1000;

      if (!current.moved && Math.abs(event.clientX - startX) > DRAG_THRESHOLD) {
        current.moved = true;
      }
      if (current.moved) {
        current.pos -= dx;
        current.vel = gsap.utils.interpolate(current.vel, -dx / dt, 0.35);
      }
      lastX = event.clientX;
      lastTime = now;
    };

    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      current.dragging = false;
      if (!current.moved || performance.now() - lastTime > RELEASE_IDLE_MS) current.vel = 0;
      // The click that follows a drag fires before this timer; afterwards
      // keyboard activation of a link must work again.
      setTimeout(() => {
        current.moved = false;
      }, 0);
    };

    const onPointerDown = (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      interrupt();
      current.dragging = true;
      current.moved = false;
      current.vel = 0;
      startX = lastX = event.clientX;
      lastTime = performance.now();
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onPointerUp);
    };

    const onDragStart = (event) => event.preventDefault();

    gsap.ticker.add(tick);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    element.addEventListener("pointerdown", onPointerDown);
    element.addEventListener("dragstart", onDragStart);

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("dragstart", onDragStart);
      tween.current?.kill();
      tween.current = null;
    };
  }, [ref, scrollTo]);

  return { state, scrollTo, wasDragged };
}
