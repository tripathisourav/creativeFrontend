/**
 * Single source of truth for site metadata, motion tokens and layout metrics.
 * Colors and spacing live in src/app/globals.css (@theme / :root).
 */

export const SITE = {
  name: "Sourabh Tripathi",
  wordmark: "SOURABH TRIPATHI",
  defaultTitle: "Sourabh Tripathi — AI Developer Full Stack",
  titleTemplate: "%s — Sourabh Tripathi",
  description:
    "Portfolio of Sourabh Tripathi, an AI Developer and full-stack engineer building machine learning, AI/ML, agentic AI, and generative AI products.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en_US",
  location: "India",
  timeZone: "Asia/Kolkata",
  timeZoneLabel: "IST",
  status: "Available for work",
  ogImage: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80",
};

export const EASE = {
  out: "power3.out",
  in: "power3.in",
  inOut: "power3.inOut",
  expo: "expo.out",
  expoInOut: "expo.inOut",
  linear: "none",
};

export const DURATION = { fast: 0.25, base: 0.67, slow: 1.2, hero: 1.6 };

export const STAGGER = { text: 0.085, strips: 0.06, items: 0.07 };

export const MEDIA = {
  reducedMotion: "(prefers-reduced-motion: reduce)",
  motionOk: "(prefers-reduced-motion: no-preference)",
  coarse: "(hover: none), (pointer: coarse)",
  finePointer: "(hover: hover) and (pointer: fine)",
  mobile: "(max-width: 767px)",
};

export const LENIS_OPTIONS = {
  duration: 1.2,
  smoothWheel: true,
  wheelMultiplier: 1,
  touchMultiplier: 2,
  infinite: false,
};

export const TRANSITION = {
  stripCount: 12,
  coverDuration: 0.58,
  revealDuration: 0.7,
  revealDelay: 0.12,
  readyOffset: 0.3,
  labelDuration: 0.5,
  fallbackSeconds: 4,
  popFallbackSeconds: 1,
};

export const PRELOADER = {
  storageKey: "sg:visited",
  countDuration: 1.8,
  skipAttribute: "data-skip-preloader",
};

export const CAROUSEL = {
  cardW: 400,
  cardH: 520,
  scale: 1.35,
  gap: 27,
  loopSeconds: 25,
  hoverInDuration: 0.4,
  hoverOutDuration: 0.17,
  imageRestScale: 1.6,
  imageTouchScale: 1.15,
  wheelGain: 6,
  friction: 3.2,
  autoDamp: 7,
  maxSkew: 6,
  skewPerSpeed: 0.004,
  introOffset: 160,
  introAmount: 0.9,
  minCopyWidth: 2600,
};

export const WORK_STRIP = {
  ratio: 1.34,
  desktop: { widthVw: 0.09, minW: 76, maxW: 210, expand: 2.18, gap: 24, padVw: 0.14 },
  mobile: { widthVw: 0.42, minW: 130, maxW: 260, expand: 1.3, gap: 14, padVw: 0.29 },
  hoverDuration: 0.8,
  wheelGain: 9,
  friction: 3.5,
  keyStep: 1100,
  bulge: 5,
  bulgeDuration: 1.1,
  snapDuration: 0.7,
};

export const REVEAL = {
  clipHidden: "inset(0% 0% 100% 0%)",
  clipShown: "inset(0% 0% 0% 0%)",
};
