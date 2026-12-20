/**
 * Linear interpolation helper for smooth-follow animations.
 * @param {number} start
 * @param {number} end
 * @param {number} factor - 0..1, higher = snappier
 */
export const lerp = (start, end, factor) => start + (end - start) * factor;