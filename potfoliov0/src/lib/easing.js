export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const lerp = (from, to, t) => from + (to - from) * t;

/** Frame-rate independent exponential smoothing. */
export const damp = (current, target, lambda, dt) =>
  lerp(current, target, 1 - Math.exp(-lambda * dt));
