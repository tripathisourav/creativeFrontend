import { CAROUSEL, WORK_STRIP } from "@/lib/constants";
import { clamp } from "@/lib/easing";

/** Home carousel sizes scaled by `fit` so it also works on short and narrow screens. */
export const getCarouselMetrics = (fit) => ({
  cardW: CAROUSEL.cardW * fit,
  cardH: CAROUSEL.cardH * fit,
  gap: CAROUSEL.gap * fit,
  scale: CAROUSEL.scale,
});

/** Largest factor (<= 1) at which the carousel fits the viewport. */
export const getCarouselFit = (vw, vh, touch) => {
  const hoverH = CAROUSEL.cardH * CAROUSEL.scale;
  const hoverW = CAROUSEL.cardW * CAROUSEL.scale;
  const fit = touch
    ? Math.min((vh * 0.6) / CAROUSEL.cardH, (vw * 0.76) / CAROUSEL.cardW)
    : Math.min((vh - 190) / hoverH, (vw * 0.8) / hoverW);
  return Math.round(clamp(fit, 0.45, 1) * 1000) / 1000;
};

/** Work-strip sizes for the current viewport. W/H are the expanded card size. */
export const getStripMetrics = (vw, compact) => {
  const config = compact ? WORK_STRIP.mobile : WORK_STRIP.desktop;
  const w = clamp(vw * config.widthVw, config.minW, config.maxW);
  const h = w * WORK_STRIP.ratio;
  return { w, h, W: w * config.expand, H: h * config.expand, gap: config.gap, pad: vw * config.padVw };
};
