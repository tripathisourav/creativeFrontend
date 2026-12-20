/**
 * Centralized site configuration and constants
 * Single source of truth for all animation timings, easing, and layout values
 */

// Animation durations (in seconds)
export const DURATION = {
  fast: 0.25,
  normal: 0.4,
  slow: 0.67,
  verySlow: 1.2,
  transition: {
    cover: 0.58,
    reveal: 0.7,
    stripDelay: 0.12,
    stripStagger: 0.06,
  },
};

// Animation easings (GSAP format)
export const EASE = {
  power3Out: "power3.out",
  power3InOut: "power3.inOut",
  power4Out: "power4.out",
  expoOut: "expo.out",
  none: "none",
};

// Text reveal defaults
export const TEXT_REVEAL = {
  duration: DURATION.slow,
  stagger: 0.085,
  ease: EASE.power3Out,
  scrollStart: "top 75%",
};

// Page transition strips
export const TRANSITION = {
  STRIP_COUNT: 12,
  STRIP_COLOR: "#010101",
};

// Infinite carousel card dimensions
export const CAROUSEL = {
  CARD_W: 400,
  CARD_H: 520,
  SCALE: 1.35,
  GAP: 27,
  LOOP_DURATION: 25, // seconds for full loop
  TRACK_H: 520 * 1.35, // CARD_H * SCALE — the pinned track height
};

// Breakpoints (for responsive logic)
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
};

// Animation stagger amounts
export const STAGGER = {
  fast: 0.03,
  normal: 0.06,
  slow: 0.1,
};

// Lenis scroll settings
export const LENIS = {
  duration: 1.2,
  smoothWheel: true,
  wheelMultiplier: 1,
  touchMultiplier: 2,
};

// Custom cursor
export const CURSOR = {
  DOT_SIZE: 8,
  RING_SIZE: 40,
  LERP_FACTOR: 0.15,
};

// Magnetic button settings
export const MAGNETIC = {
  STRENGTH: 0.3,
  RADIUS: 100,
};

// Marquee settings
export const MARQUEE = {
  DURATION: 20, // seconds for one full cycle
};