/* src/lib/world.ts - Mutable bridge between GSAP / DOM and the WebGL render loop.
 *
 * GSAP (and plain event handlers) WRITE to this object, `useFrame` READS from it.
 * Nothing here is React state, so animating these values causes zero re-renders.
 * Colours are raw sRGB 0..1 vectors (the hero shaders author colours in sRGB).
 */
import { Vector3 } from 'three'

/** Fired on `window` the moment the preloader starts opening (hero entrance cue). */
export const BOOT_EVENT = 'portfolio:boot'

export function hexToVec3(hex: string, out: Vector3 = new Vector3()): Vector3 {
  const h = hex.replace('#', '')
  return out.set(
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255
  )
}

export const world = {
  /** 0 = pure cold wireframe, 1 = fully rendered molten obsidian */
  boot: 0,
  /** 0 at the top of the page, 1 once the hero has scrolled away */
  scrollProgress: 0,
  /** 0 = dark obsidian theme, 1 = light paper theme (smoothed per frame) */
  light: 0,

  /* Live (smoothed) mood colours - read by every shader */
  accent: hexToVec3('#FF4400'),
  hot: hexToVec3('#FF9A52'),
  crimson: hexToVec3('#A81005'),

  /* Targets - written by the mood switch, lerped toward every frame */
  accentTarget: hexToVec3('#FF4400'),
  hotTarget: hexToVec3('#FF9A52'),
  crimsonTarget: hexToVec3('#A81005'),
}
