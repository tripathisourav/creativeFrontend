/* src/three/HeroCanvas.tsx — Volumetric Orion Nebula (M42 + M43), v2
 *
 * What's new vs v1 (point-sprite version):
 *  - The gas is now a REAL volume: a domain-warped raymarcher over a baked 3D noise
 *    texture, rendered at reduced resolution into a render target and composited.
 *    Parallax, fly-through and lighting are physically 3D, not stacked sprites.
 *  - Layout is mapped 1:1 from the reference photo: blue-grey horseshoe shell with a
 *    bright right-hand rim, crimson curtains (left + red streak right), dark crown
 *    on top, white-lavender Trapezium core at the bottom, brown dust lane lower-right.
 *  - Dark dust truly ABSORBS light (stars behind it get dimmed).
 *  - Every landmark star from the photo is placed (incl. the big blue star, top-right).
 *  - Extras: orange cluster stars, drifting ember motes, shooting stars,
 *    cursor "ignites" the gas, click = shockwave ring through the volume,
 *    scroll = camera dives through the cavity to the Trapezium (FOV + roll),
 *    cinematic intro, adaptive resolution to hold ~60fps.
 *
 * Dependencies: only three + @react-three/fiber (needs WebGL2, i.e. any modern browser).
 * Tune the look from the CONFIG block below.
 */
import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

/* ====================================================================== */
/*  CONFIG — tweak these first                                            */
/* ====================================================================== */
const CONFIG = {
  steps: 34, // raymarch steps (quality vs speed)
  exposure: 1.55, // overall nebula brightness
  saturation: 1.14, // colour richness
  resolution: { desktop: 0.55, mobile: 0.4, min: 0.3, max: 0.8 }, // nebula render scale
  cameraStartZ: 6.2,
  scrollDive: 5.0, // how far the camera dives on scroll (world units)
  scrollFov: 18, // extra FOV at full scroll
}

/* ---------- Seeded RNG ---------- */
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ---------- Photo (u,v) -> nebula local space. Core of the photo ≈ (0.58, 0.78) ---------- */
const uv2xy = (u: number, v: number): [number, number] => [(u - 0.5) * 5.6, (0.5 - v) * 4.9]
const CORE: [number, number, number] = [0.45, -1.37, -0.55] // Trapezium, matches shader

/* ====================================================================== */
/*  Baked, tileable 3D value-noise (4 decorrelated channels, quintic)      */
/* ====================================================================== */
function createNoise3D(): THREE.Data3DTexture {
  const N = 64
  const G = 16
  const cell = N / G
  const rng = mulberry32(20261218)
  const lattice = Array.from({ length: 4 }, () => {
    const a = new Float32Array(G * G * G)
    for (let i = 0; i < a.length; i++) a[i] = rng()
    return a
  })
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
  const L = (ch: number, x: number, y: number, z: number) =>
    lattice[ch][((z % G) * G + (y % G)) * G + (x % G)]
  const data = new Uint8Array(N * N * N * 4)

  for (let z = 0; z < N; z++) {
    const fz = z / cell
    const z0 = Math.floor(fz)
    const tz = fade(fz - z0)
    for (let y = 0; y < N; y++) {
      const fy = y / cell
      const y0 = Math.floor(fy)
      const ty = fade(fy - y0)
      for (let x = 0; x < N; x++) {
        const fx = x / cell
        const x0 = Math.floor(fx)
        const tx = fade(fx - x0)
        const o = ((z * N + y) * N + x) * 4
        for (let ch = 0; ch < 4; ch++) {
          const c000 = L(ch, x0, y0, z0)
          const c100 = L(ch, x0 + 1, y0, z0)
          const c010 = L(ch, x0, y0 + 1, z0)
          const c110 = L(ch, x0 + 1, y0 + 1, z0)
          const c001 = L(ch, x0, y0, z0 + 1)
          const c101 = L(ch, x0 + 1, y0, z0 + 1)
          const c011 = L(ch, x0, y0 + 1, z0 + 1)
          const c111 = L(ch, x0 + 1, y0 + 1, z0 + 1)
          const x00 = c000 + (c100 - c000) * tx
          const x10 = c010 + (c110 - c010) * tx
          const x01 = c001 + (c101 - c001) * tx
          const x11 = c011 + (c111 - c011) * tx
          const y0v = x00 + (x10 - x00) * ty
          const y1v = x01 + (x11 - x01) * ty
          let v = y0v + (y1v - y0v) * tz
          v = Math.min(1, Math.max(0, 0.5 + (v - 0.5) * 1.5)) // contrast
          data[o + ch] = Math.round(v * 255)
        }
      }
    }
  }

  const tex = new THREE.Data3DTexture(data, N, N, N)
  tex.format = THREE.RGBAFormat
  tex.type = THREE.UnsignedByteType
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.wrapS = tex.wrapT = tex.wrapR = THREE.RepeatWrapping
  tex.unpackAlignment = 1
  tex.needsUpdate = true
  return tex
}

/* ====================================================================== */
/*  Shaders                                                                */
/* ====================================================================== */
const FULLSCREEN_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

/* Volumetric raymarcher. Output: rgb = emitted light (tone-mapped), a = transmittance */
const NEBULA_FRAG = /* glsl */ `
  precision highp float;
  precision highp sampler3D;

  uniform sampler3D uNoise;
  uniform mat4 uCamWorld;
  uniform mat4 uInvProj;
  uniform mat3 uRotInv;
  uniform float uTime;
  uniform float uPulse;
  uniform float uPulseT;
  uniform float uExposure;
  uniform float uSat;
  uniform float uIntro;
  uniform float uMouseI;
  uniform vec3 uMouse;
  varying vec2 vUv;

  #define STEPS ${CONFIG.steps}
  const vec3 CORE = vec3(${CORE[0].toFixed(3)}, ${CORE[1].toFixed(3)}, ${CORE[2].toFixed(3)});

  float sq(float x) { return x * x; }
  vec4 N(vec3 p) { return texture(uNoise, p * 0.0625); }

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  bool boxHit(vec3 ro, vec3 rd, vec3 bmin, vec3 bmax, out float t0, out float t1) {
    vec3 inv = 1.0 / rd;
    vec3 ta = (bmin - ro) * inv;
    vec3 tb = (bmax - ro) * inv;
    vec3 tmn = min(ta, tb);
    vec3 tmx = max(ta, tb);
    t0 = max(max(tmn.x, tmn.y), tmn.z);
    t1 = min(min(tmx.x, tmx.y), tmx.z);
    return t1 > max(t0, 0.0);
  }

  void main() {
    vec2 ndc = vUv * 2.0 - 1.0;
    vec4 view = uInvProj * vec4(ndc, 1.0, 1.0);
    vec3 rdW = normalize((uCamWorld * vec4(view.xyz / view.w, 0.0)).xyz);
    vec3 roW = uCamWorld[3].xyz;
    vec3 ro = uRotInv * roW;
    vec3 rd = uRotInv * rdW;

    vec3 C = vec3(0.0);
    float T = 1.0;

    float t0, t1;
    if (boxHit(ro, rd, vec3(-4.0, -3.4, -2.8), vec3(4.0, 3.4, 2.0), t0, t1)) {
      t0 = max(t0, 0.0);
      float dt = (t1 - t0) / float(STEPS);
      float t = t0 + dt * hash12(gl_FragCoord.xy);
      float tt = uTime * 0.04;

      for (int i = 0; i < STEPS; i++, t += dt) {
        vec3 p = ro + rd * t;
        vec3 pc = p - CORE;
        float dC = length(pc);

        // click shockwave: a ring of excited gas sweeping out from the Trapezium
        float ring = uPulse * exp(-sq((dC - uPulseT * 2.6) / 0.35));
        p += pc / (dC + 1e-3) * ring * 0.22;

        // photo-space coordinates (q spans -1..1 across the reference image)
        vec2 q = vec2(p.x / 2.8, p.y / 2.45);
        vec2 qc = q - vec2(0.0, -0.05);
        float r = length(qc);
        if (r > 1.6) continue;
        float th = atan(qc.y, qc.x);

        // ---- domain-warped 3D noise (6 texture fetches / step) ----
        vec4 w = N(p * 0.42 + vec3(tt, -tt * 0.6, tt * 0.3));
        vec3 pw = p + (w.xyz - 0.5) * 1.9;
        vec4 a = N(pw * 0.85 + vec3(0.0, tt * 0.8, 0.0));
        vec4 b = N(pw * 1.9 + (a.xyz - 0.5) * 1.2 - vec3(tt, 0.0, tt * 0.5));
        vec4 c = N(pw * 4.1 + (b.xyz - 0.5) * 0.9);
        float fb = a.r * 0.52 + b.g * 0.31 + c.b * 0.17;
        float rv = a.g * 0.55 + b.r * 0.45;
        float ridge = 1.0 - abs(2.0 * rv - 1.0);
        ridge = pow(ridge, 5.0); // thin glowing filaments

        // ---- 1. blue-grey reflection shell (bowl shaped, bright right-hand rim) ----
        float R = 0.9 + (fb - 0.5) * 0.55;
        float band = exp(-sq((r - R) / 0.27));
        float zb = -1.5 + 1.35 * r * r;
        float zs = exp(-sq((p.z - zb) / 0.8));
        float rimArc = smoothstep(-2.0, -1.0, th) * (1.0 - smoothstep(0.5, 1.3, th));
        float rim = exp(-sq((r - 0.98) / 0.15)) * rimArc;
        float shell = band * zs * (0.18 + 1.5 * ridge + 0.6 * smoothstep(0.45, 0.7, fb));
        shell += exp(-sq((r - 1.25) / 0.45)) * zs * 0.35 * smoothstep(0.35, 0.65, fb) * (0.3 + ridge);
        shell += rim * zs * (0.4 + 1.8 * ridge);

        // ---- 2. ionised hydrogen: crimson curtains inside the cavity ----
        float cav = 1.0 - smoothstep(0.2, 0.9, r);
        float zr = exp(-sq((p.z - (-0.8 + 0.7 * r * r)) / 0.85));
        float topDark = smoothstep(-0.05, 0.55, q.y);
        float curtain = exp(-sq((q.x + 0.42) / 0.17)) * exp(-sq((q.y + 0.2) / 0.38));
        float streak = exp(-sq((q.x - 0.57) / 0.05)) * exp(-sq((q.y + 0.33) / 0.24));
        float red = cav * zr * (0.25 + smoothstep(0.38, 0.7, fb) * 0.9 + ridge * 0.9);
        red *= (1.0 - 0.8 * topDark) + curtain * 1.6 + streak * 3.0;
        red += cav * zr * topDark * (0.15 + fb * 0.35); // dim wine glow in the dark upper cavity

        // ---- 3. lavender reflection fog around the core ----
        vec2 lq = (q - vec2(0.08, -0.5)) / vec2(0.62, 0.42);
        float lav = exp(-dot(lq, lq) * 1.3) * smoothstep(0.25, 0.62, fb + 0.2 * ridge) * exp(-sq((p.z + 0.5) / 1.0));

        // ---- 4. dark absorbing dust: crown, lower-right lane, inner veins ----
        float jag = (a.b - 0.5) * 0.5 + (c.r - 0.5) * 0.35;
        float crown = smoothstep(0.38, 0.62, qc.y + 0.05)
          * (1.0 - smoothstep(0.78 + jag, 0.98 + jag, q.y))
          * (1.0 - smoothstep(0.3, 0.72, abs(q.x - 0.03 + (b.b - 0.5) * 0.25)))
          * exp(-sq((p.z + 0.1) / 0.75)) * (0.55 + 0.9 * fb);
        float dl = q.y - (-0.95 + 0.38 * (q.x - 0.35) + (b.g - 0.5) * 0.12);
        float laneZ = exp(-sq((p.z - 0.3) / 0.7));
        float laneX = smoothstep(0.25, 0.5, q.x);
        float lane = exp(-sq(dl / 0.15)) * laneX * laneZ * (0.5 + 1.1 * fb);
        float laneRim = exp(-sq((dl - 0.14) / 0.05)) * laneX * laneZ;
        float vein = cav * zr * smoothstep(0.6, 0.78, c.g + 0.15 * a.b) * 0.9;

        // ---- colours ----
        vec3 shellCol = mix(vec3(0.10, 0.22, 0.36), vec3(0.30, 0.46, 0.60), smoothstep(0.35, 0.7, fb));
        shellCol = mix(shellCol, vec3(0.78, 0.90, 1.0), clamp(rim * 1.2 + ridge * 0.25, 0.0, 1.0));

        vec3 crim = vec3(0.86, 0.13, 0.27);
        vec3 rose = vec3(1.0, 0.45, 0.58);
        vec3 wine = vec3(0.32, 0.05, 0.13);
        vec3 redCol = mix(crim, wine, topDark * 0.85);
        redCol = mix(redCol, rose, exp(-dC * 0.75) * 0.75);
        redCol *= 0.7 + 0.8 * ridge;

        // core is lit from the Trapezium: nearby gas glows brighter
        float lit = 1.0 + 1.5 * exp(-dC * 0.6);
        float gas = shell + red + lav;

        vec3 E = vec3(0.0);
        E += shellCol * shell * lit;
        E += redCol * red * 1.25 * lit;
        E += vec3(0.64, 0.66, 0.97) * lav * 1.1;
        float glowI = exp(-dC * dC * 1.5) + 0.16 * exp(-dC * 1.2);
        E += mix(vec3(0.82, 0.90, 1.0), vec3(1.0, 0.78, 0.88), smoothstep(0.1, 1.1, dC)) * glowI * (0.55 + 0.9 * fb) * 2.6;
        E += vec3(0.30, 0.18, 0.09) * lane * 0.45 + vec3(0.95, 0.64, 0.34) * laneRim * 1.1;

        // cursor ignites the gas, click sends a ring through it
        vec3 dm = p - uMouse;
        E += vec3(1.0, 0.70, 0.50) * exp(-dot(dm, dm) * 1.2) * (gas * 1.2 + 0.05) * uMouseI * 1.1;
        E += vec3(0.70, 0.92, 1.0) * ring * (0.25 + gas) * 2.4;

        float sigma = shell * 0.30 + red * 0.55 + lav * 0.2 + crown * 3.2 + lane * 3.0 + vein * 1.4;

        C += T * E * dt;
        T *= exp(-sigma * dt);
        if (T < 0.02) break;
      }
    }

    // faint deep-blue space haze behind everything
    vec3 bg = vec3(0.006, 0.016, 0.034) + vec3(0.010, 0.030, 0.055) * (1.0 - smoothstep(0.0, 1.4, length(ndc * vec2(0.8, 1.0))));
    C += T * bg;
    C *= uIntro;

    vec3 col = vec3(1.0) - exp(-C * uExposure);
    float l = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(l), col, uSat);
    col = pow(col, vec3(0.92));
    gl_FragColor = vec4(col, T);
  }
`

/* Composite: dst = nebula + dst * transmittance  (dust dims the stars behind it) */
const COMP_FRAG = /* glsl */ `
  uniform sampler2D uTex;
  varying vec2 vUv;
  void main() {
    gl_FragColor = texture2D(uTex, vUv);
  }
`

/* ---------- Deep-space stars (3D, parallax) ---------- */
const STAR_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vTwinkle;
  void main() {
    vColor = aColor;
    float speed = 0.8 + mod(aSeed, 2.4);
    vTwinkle = 0.7 + 0.3 * sin(uTime * speed + aSeed * 21.0);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (12.5 / max(-mv.z, 0.5)), 1.0, 6.0);
    gl_Position = projectionMatrix * mv;
  }
`

const STAR_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    if (d > 0.5) discard;
    float core = exp(-d * 9.0);
    float halo = smoothstep(0.5, 0.05, d) * 0.55;
    float a = (core + halo) * vTwinkle;
    gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.82), clamp(a, 0.0, 1.0));
  }
`

/* ---------- Hero stars: halo + 4-point diffraction spikes ---------- */
const HERO_STAR_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aSeed;
  attribute float aSpikes;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vPulse;
  varying float vSpikes;
  void main() {
    vColor = aColor;
    vSpikes = aSpikes;
    vPulse = 0.9 + 0.1 * sin(uTime * 1.15 + aSeed * 8.5);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (23.0 / max(-mv.z, 0.7)), 12.0, 210.0);
    gl_Position = projectionMatrix * mv;
  }
`

const HERO_STAR_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vPulse;
  varying float vSpikes;
  void main() {
    vec2 p = (gl_PointCoord - 0.5) * 2.0;
    float d = length(p);
    if (d > 1.0) discard;
    float core = exp(-d * 10.5);
    float halo = exp(-d * 3.0) * 0.7;
    float sx = exp(-abs(p.y) * 26.0) * exp(-abs(p.x) * 2.3);
    float sy = exp(-abs(p.x) * 26.0) * exp(-abs(p.y) * 2.3);
    float spikes = (sx + sy) * 0.62 * vSpikes;
    float intensity = (core + halo + spikes) * vPulse;
    vec3 col = mix(vColor, vec3(1.0), clamp(core * 1.18, 0.0, 1.0));
    gl_FragColor = vec4(col * intensity, clamp(intensity, 0.0, 1.0));
  }
`

/* ---------- Embers: drifting motes of ionised gas ---------- */
const EMBER_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float spd = 0.5 + fract(aSeed * 7.31);
    float life = fract(uTime * 0.03 * spd + aSeed);
    vec3 p = position;
    p.x += sin(uTime * 0.3 + aSeed * 6.28) * 0.14;
    p.y += (life - 0.5) * 1.3 + cos(uTime * 0.25 + aSeed * 9.1) * 0.1;
    p.z += sin(uTime * 0.2 + aSeed * 3.7) * 0.12;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (10.0 / max(-mv.z, 0.6)), 1.0, 8.0);
    float tw = 0.65 + 0.35 * sin(uTime * (1.0 + spd) + aSeed * 40.0);
    vAlpha = sin(life * 3.14159) * tw;
    vColor = aColor;
    gl_Position = projectionMatrix * mv;
  }
`

const EMBER_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float a = pow(1.0 - d, 2.0) * vAlpha * 0.9;
    gl_FragColor = vec4(vColor, a);
  }
`

interface Meteor {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  len: number
  life: number
  maxLife: number
  delay: number
}

const easeOutCubic = (k: number) => 1 - Math.pow(1 - k, 3)
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

/* ====================================================================== */
/*  Scene                                                                  */
/* ====================================================================== */
function OrionNebula3D() {
  const rigRef = useRef<THREE.Group>(null!)
  const meteorLineRef = useRef<THREE.LineSegments>(null!)

  const pointerTarget = useRef({ x: 0, y: 0, moved: false })
  const pointerSmooth = useRef({ x: 0, y: 0, i: 0 })
  const scrollTarget = useRef(0)
  const scrollSmooth = useRef(0)
  const pulse = useRef({ active: false, age: 0 })
  const perf = useRef({ ema: 1 / 60, scale: 0.55, timer: 0 })
  const tmp = useMemo(
    () => ({ m3: new THREE.Matrix3(), v: new THREE.Vector3(), look: new THREE.Vector3(), base: new THREE.Vector3(), core: new THREE.Vector3(...CORE) }),
    []
  )

  const reduceMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  )
  const pr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1

  /* ---------- nebula volume: noise + render target + two materials ---------- */
  const neb = useMemo(() => {
    const noise = createNoise3D()
    const uniforms = {
      uNoise: { value: noise },
      uCamWorld: { value: new THREE.Matrix4() },
      uInvProj: { value: new THREE.Matrix4() },
      uRotInv: { value: new THREE.Matrix3() },
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uPulseT: { value: 0 },
      uExposure: { value: CONFIG.exposure },
      uSat: { value: CONFIG.saturation },
      uIntro: { value: 0 },
      uMouseI: { value: 0 },
      uMouse: { value: new THREE.Vector3() },
    }
    const mat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: NEBULA_FRAG,
      uniforms,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
    })
    const geo = new THREE.PlaneGeometry(2, 2)
    const mesh = new THREE.Mesh(geo, mat)
    mesh.frustumCulled = false
    const scene = new THREE.Scene()
    scene.add(mesh)
    const rt = new THREE.WebGLRenderTarget(2, 2, {
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
    })
    const compMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: COMP_FRAG,
      uniforms: { uTex: { value: rt.texture } },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.SrcAlphaFactor,
    })
    return { noise, uniforms, mat, geo, scene, rt, compMat }
  }, [])

  const starUniforms = useMemo(() => ({ uTime: { value: 0 }, uPixelRatio: { value: pr } }), [pr])
  const heroUniforms = useMemo(() => ({ uTime: { value: 0 }, uPixelRatio: { value: pr } }), [pr])
  const emberUniforms = useMemo(() => ({ uTime: { value: 0 }, uPixelRatio: { value: pr } }), [pr])

  useEffect(() => {
    perf.current.scale = window.innerWidth < 768 ? CONFIG.resolution.mobile : CONFIG.resolution.desktop
    const onMove = (e: PointerEvent) => {
      pointerTarget.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointerTarget.current.y = -(e.clientY / window.innerHeight) * 2 + 1
      pointerTarget.current.moved = true
    }
    const onScroll = () => {
      const h = Math.max(window.innerHeight, 1)
      scrollTarget.current = Math.min(1, Math.max(0, window.scrollY / h))
    }
    const onDown = () => {
      pulse.current.active = true
      pulse.current.age = 0
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [])

  /* ---------- Background + cluster stars (~6,200, true 3D parallax) ---------- */
  const starGeo = useMemo(() => {
    const rng = mulberry32(9001)
    const count = 6200
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const seeds = new Float32Array(count)
    const colors = new Float32Array(count * 3)
    const gold = ['#FFC980', '#FFB060', '#FFD9A0', '#FF9E50', '#FFE2B8'].map((h) => new THREE.Color(h))
    const blue = ['#FFFFFF', '#9DD4FF', '#7CB8FF', '#C9E3FF'].map((h) => new THREE.Color(h))
    const bg = ['#FFFFFF', '#9DD4FF', '#5AA9FF', '#FFE2A8', '#FFBA75', '#D0A8FF', '#FFA5C2'].map((h) => new THREE.Color(h))

    for (let i = 0; i < count; i++) {
      let c: THREE.Color
      if (i < 1700) {
        // Orion Nebula Cluster: small orange-gold stars scattered through the cavity
        const a = rng() * Math.PI * 2
        const rr = Math.sqrt(rng())
        positions[i * 3] = Math.cos(a) * rr * 2.4
        positions[i * 3 + 1] = Math.sin(a) * rr * 2.1 - 0.2
        positions[i * 3 + 2] = -1.3 + rng() * 2.2
        sizes[i] = 0.7 + rng() * 1.0
        c = gold[Math.floor(rng() * gold.length)]
      } else if (i < 2300) {
        // blue-white stars inside the cavity
        positions[i * 3] = (rng() - 0.5) * 5.4
        positions[i * 3 + 1] = (rng() - 0.5) * 4.6
        positions[i * 3 + 2] = -1.4 + rng() * 2.4
        sizes[i] = rng() < 0.15 ? 2.2 + rng() * 1.6 : 1.0 + rng() * 1.2
        c = blue[Math.floor(rng() * blue.length)]
      } else {
        // deep-space field
        positions[i * 3] = (rng() - 0.5) * 30
        positions[i * 3 + 1] = (rng() - 0.5) * 18
        positions[i * 3 + 2] = -18 + rng() * 20
        sizes[i] = rng() < 0.07 ? 2.0 + rng() * 1.6 : 0.65 + rng() * 1.1
        c = bg[Math.floor(rng() * bg.length)]
      }
      seeds[i] = rng() * 100
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    return g
  }, [])

  /* ---------- Hero stars: landmark stars placed from the reference photo ---------- */
  const heroGeo = useMemo(() => {
    const rng = mulberry32(1337)
    // [u, v, size, colour, spikes]  — (u,v) are positions in the reference image
    const photo: Array<[number, number, number, string, number]> = [
      [0.893, 0.052, 34, '#7FC6FF', 1.0], // the big blue star, top-right
      [0.78, 0.075, 9.5, '#8FC4FF', 0.5],
      [0.853, 0.145, 10, '#8CC0FF', 0.55],
      [0.845, 0.215, 9, '#8DB8FF', 0.5],
      [0.912, 0.143, 6, '#EAF4FF', 0.2],
      [0.935, 0.133, 5.5, '#EAF4FF', 0.2],
      [0.525, 0.145, 8, '#7FB8FF', 0.45],
      [0.503, 0.213, 9, '#79B4FF', 0.5],
      [0.258, 0.278, 8.5, '#9CC4FF', 0.45],
      [0.345, 0.322, 7, '#A8C8FF', 0.35],
      [0.172, 0.37, 6.5, '#A8C8FF', 0.3],
      [0.505, 0.476, 17, '#8FD2FF', 0.9], // glowing star in the middle of the cavity
      [0.557, 0.563, 7, '#BFD2FF', 0.35],
      [0.382, 0.575, 6.5, '#A5B8FF', 0.3],
      [0.905, 0.55, 10, '#78B4FF', 0.55],
      [0.8, 0.578, 6, '#B7A9FF', 0.3],
      [0.225, 0.672, 6.5, '#D5E4FF', 0.3],
      [0.3, 0.72, 6.5, '#FFD7C7', 0.25],
      [0.58, 0.69, 8, '#E9F2FF', 0.4],
      [0.865, 0.915, 8, '#7DB6FF', 0.45],
      [0.97, 0.965, 6.5, '#DDE8FF', 0.3],
    ]
    const defs: Array<[number, number, number, number, string, number]> = photo.map(([u, v, s, hex, sp]) => {
      const [x, y] = uv2xy(u, v)
      return [x, y, -0.8 + rng() * 1.5, s, hex, sp]
    })

    // Trapezium: the blazing quartet at the heart of the core
    defs.push([CORE[0], CORE[1], CORE[2] + 0.1, 15, '#F5FCFF', 0.9])
    defs.push([CORE[0] + 0.26, CORE[1] + 0.1, CORE[2] + 0.05, 10.5, '#AEE8FF', 0.4])
    defs.push([CORE[0] - 0.22, CORE[1] - 0.12, CORE[2] + 0.15, 9.5, '#FFE3EE', 0.35])
    defs.push([CORE[0] + 0.1, CORE[1] - 0.26, CORE[2] + 0.2, 8.5, '#CFEFFF', 0.3])

    // jewel-coloured scatter inside the gas
    const jewel = ['#5BA8FF', '#FFD17A', '#C8A2FF', '#8EEBFF', '#FF99B8', '#FFFFFF']
    for (let i = 0; i < 18; i++) {
      defs.push([
        (rng() - 0.5) * 6.2,
        (rng() - 0.5) * 4.2,
        -0.8 + rng() * 1.7,
        4.4 + rng() * 3.4,
        jewel[Math.floor(rng() * jewel.length)],
        0.15 + rng() * 0.25,
      ])
    }

    const n = defs.length
    const positions = new Float32Array(n * 3)
    const sizes = new Float32Array(n)
    const seeds = new Float32Array(n)
    const spikes = new Float32Array(n)
    const colors = new Float32Array(n * 3)
    const col = new THREE.Color()
    defs.forEach(([x, y, z, size, hex, sp], i) => {
      positions.set([x, y, z], i * 3)
      sizes[i] = size
      seeds[i] = i * 3.7 + 1.1
      spikes[i] = sp
      col.set(hex)
      colors.set([col.r, col.g, col.b], i * 3)
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    g.setAttribute('aSpikes', new THREE.BufferAttribute(spikes, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    return g
  }, [])

  /* ---------- Embers: 900 glowing motes drifting through the cavity ---------- */
  const emberGeo = useMemo(() => {
    const rng = mulberry32(4242)
    const count = 900
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const seeds = new Float32Array(count)
    const colors = new Float32Array(count * 3)
    const pal = ['#FF7A9A', '#FFB0C4', '#8AD2EC', '#CCF2FF', '#FFD9A0'].map((h) => new THREE.Color(h))
    for (let i = 0; i < count; i++) {
      const a = rng() * Math.PI * 2
      const rr = Math.pow(rng(), 0.7)
      positions[i * 3] = Math.cos(a) * rr * 2.6
      positions[i * 3 + 1] = Math.sin(a) * rr * 2.2 - 0.2
      positions[i * 3 + 2] = -1.2 + rng() * 2.0
      sizes[i] = 0.6 + rng() * 1.4
      seeds[i] = rng()
      const c = pal[Math.floor(rng() * pal.length)]
      colors.set([c.r, c.g, c.b], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    return g
  }, [])

  /* ---------- Shooting stars ---------- */
  const meteorCount = 5
  const meteorsRef = useRef<Meteor[]>(
    Array.from({ length: meteorCount }, (_, i) => ({
      x: -5 + Math.random() * 10,
      y: 2.5 + Math.random() * 2.5,
      z: -3 - Math.random() * 4,
      vx: -3.8 - Math.random() * 2.5,
      vy: -2.0 - Math.random() * 1.4,
      len: 0.8 + Math.random() * 0.7,
      life: 0,
      maxLife: 0.9 + Math.random() * 0.6,
      delay: 1.5 + i * 2.6,
    }))
  )
  const meteorGeo = useMemo(() => {
    const pos = new Float32Array(meteorCount * 2 * 3)
    const col = new Float32Array(meteorCount * 2 * 3)
    for (let i = 0; i < meteorCount; i++) {
      col.set([0.78, 0.93, 1.0, 0, 0, 0], i * 6) // bright head, tail fades to black (additive => invisible)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return g
  }, [])

  /* ====================================================================== */
  /*  Frame loop                                                             */
  /* ====================================================================== */
  useFrame((state, delta) => {
    const raw = Math.min(delta, 0.1)
    const dt = Math.min(delta, 0.05)
    const timeScale = reduceMotion ? 0.35 : 1
    const elapsed = state.clock.elapsedTime
    const t = elapsed * timeScale
    const cam = state.camera as THREE.PerspectiveCamera

    // input smoothing
    const pt = pointerTarget.current
    const ps = pointerSmooth.current
    const damp = reduceMotion ? 0.02 : 0.055
    ps.x += (pt.x - ps.x) * damp
    ps.y += (pt.y - ps.y) * damp
    ps.i += ((pt.moved ? 1 : 0) - ps.i) * 0.04
    scrollSmooth.current += (scrollTarget.current - scrollSmooth.current) * 0.08
    const px = ps.x
    const py = ps.y
    const s = scrollSmooth.current

    // shockwave
    let pulseStrength = 0
    if (pulse.current.active) {
      pulse.current.age += dt
      if (pulse.current.age > 2.6) pulse.current.active = false
      else pulseStrength = 1 - pulse.current.age / 2.6
    }

    // adaptive resolution: hold ~60fps by trading nebula pixels
    const pf = perf.current
    pf.ema = pf.ema * 0.95 + raw * 0.05
    pf.timer += raw
    if (pf.timer > 1.2) {
      pf.timer = 0
      if (pf.ema > 0.024) pf.scale = Math.max(CONFIG.resolution.min, pf.scale * 0.86)
      else if (pf.ema < 0.0185) pf.scale = Math.min(CONFIG.resolution.max, pf.scale * 1.06)
    }
    const dpr = state.viewport.dpr
    const rw = Math.max(2, Math.floor(state.size.width * dpr * pf.scale))
    const rh = Math.max(2, Math.floor(state.size.height * dpr * pf.scale))
    if (Math.abs(rw - neb.rt.width) > 2 || Math.abs(rh - neb.rt.height) > 2) neb.rt.setSize(rw, rh)

    // cinematic intro + scroll dive camera
    const intro = easeOutCubic(Math.min(1, elapsed / 3.5))
    const targetX = px * 1.1 + Math.sin(t * 0.12) * 0.18 + s * 0.45
    const targetY = py * 0.7 + Math.cos(t * 0.1) * 0.12 - s * 1.0
    const targetZ = CONFIG.cameraStartZ - s * CONFIG.scrollDive + (1 - intro) * 2.4
    cam.position.x += (targetX - cam.position.x) * 0.08
    cam.position.y += (targetY - cam.position.y) * 0.08
    cam.position.z += (targetZ - cam.position.z) * 0.08
    cam.fov = 50 + s * CONFIG.scrollFov + (1 - intro) * 6
    cam.updateProjectionMatrix()
    tmp.base.set(px * 0.14, -0.15 + py * 0.08, -0.7)
    tmp.look.copy(tmp.base).lerp(tmp.core, s * 0.8)
    cam.lookAt(tmp.look)
    cam.rotateZ(s * 0.22 + Math.sin(t * 0.07) * 0.015)
    cam.updateMatrixWorld()

    // the whole nebula + stars rig sways with the pointer and turns on scroll
    const rig = rigRef.current
    if (rig) {
      rig.rotation.y = px * 0.22 + s * 0.5 + Math.sin(t * 0.11) * 0.06
      rig.rotation.x = -py * 0.14 + s * 0.12 + Math.cos(t * 0.09) * 0.04
      rig.updateMatrix()
    }

    // uniforms
    const u = neb.uniforms
    u.uTime.value = t
    u.uPulse.value = pulseStrength
    u.uPulseT.value = pulse.current.age
    u.uIntro.value = intro
    u.uMouseI.value = ps.i
    u.uCamWorld.value.copy(cam.matrixWorld)
    u.uInvProj.value.copy(cam.projectionMatrixInverse)
    tmp.m3.setFromMatrix4(rig.matrix).transpose() // rotation only → inverse = transpose
    u.uRotInv.value.copy(tmp.m3)
    tmp.v.set(px * 3.6, py * 2.6, -0.3).applyMatrix3(tmp.m3) // cursor light in nebula space
    u.uMouse.value.copy(tmp.v)

    starUniforms.uTime.value = t
    heroUniforms.uTime.value = t
    emberUniforms.uTime.value = t

    // render the volume into the low-res target
    const gl = state.gl
    gl.setRenderTarget(neb.rt)
    gl.render(neb.scene, cam)
    gl.setRenderTarget(null)

    // shooting stars
    if (meteorLineRef.current && !reduceMotion) {
      const attr = meteorLineRef.current.geometry.getAttribute('position') as THREE.BufferAttribute
      const arr = attr.array as Float32Array
      for (let i = 0; i < meteorCount; i++) {
        const m = meteorsRef.current[i]
        if (m.delay > 0) {
          m.delay -= dt
          arr[i * 6] = 999
          arr[i * 6 + 3] = 999
          continue
        }
        m.life += dt
        m.x += m.vx * dt
        m.y += m.vy * dt
        const speed = Math.hypot(m.vx, m.vy)
        arr[i * 6] = m.x
        arr[i * 6 + 1] = m.y
        arr[i * 6 + 2] = m.z
        arr[i * 6 + 3] = m.x - (m.vx / speed) * m.len
        arr[i * 6 + 4] = m.y - (m.vy / speed) * m.len
        arr[i * 6 + 5] = m.z
        if (m.life >= m.maxLife) {
          m.x = 1.5 + Math.random() * 6.5
          m.y = 2.6 + Math.random() * 2.2
          m.z = -2.5 - Math.random() * 4.5
          m.vx = -3.8 - Math.random() * 2.6
          m.vy = -1.9 - Math.random() * 1.4
          m.life = 0
          m.maxLife = 0.85 + Math.random() * 0.55
          m.delay = 2.4 + Math.random() * 4.5
        }
      }
      attr.needsUpdate = true
    }
  })

  useEffect(() => {
    return () => {
      neb.noise.dispose()
      neb.mat.dispose()
      neb.geo.dispose()
      neb.rt.dispose()
      neb.compMat.dispose()
      starGeo.dispose()
      heroGeo.dispose()
      emberGeo.dispose()
      meteorGeo.dispose()
    }
  }, [neb, starGeo, heroGeo, emberGeo, meteorGeo])

  return (
    <>
      <color attach="background" args={['#01030a']} />

      <group ref={rigRef}>
        {/* deep-space + cluster stars (drawn first so dust can dim them) */}
        <points geometry={starGeo} renderOrder={0}>
          <shaderMaterial
            vertexShader={STAR_VERT}
            fragmentShader={STAR_FRAG}
            uniforms={starUniforms}
            transparent
            depthWrite={false}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
          />
        </points>

        {/* drifting ember motes */}
        <points geometry={emberGeo} renderOrder={0}>
          <shaderMaterial
            vertexShader={EMBER_VERT}
            fragmentShader={EMBER_FRAG}
            uniforms={emberUniforms}
            transparent
            depthWrite={false}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
          />
        </points>

        {/* shooting stars */}
        <lineSegments ref={meteorLineRef} geometry={meteorGeo} frustumCulled={false} renderOrder={0}>
          <lineBasicMaterial vertexColors transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} />
        </lineSegments>

        {/* landmark hero stars (drawn after the nebula so they always pop) */}
        <points geometry={heroGeo} renderOrder={2}>
          <shaderMaterial
            vertexShader={HERO_STAR_VERT}
            fragmentShader={HERO_STAR_FRAG}
            uniforms={heroUniforms}
            transparent
            depthWrite={false}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      {/* volumetric nebula composite: out = nebula + stars * transmittance */}
      <mesh geometry={neb.geo} material={neb.compMat} renderOrder={1} frustumCulled={false} />
    </>
  )
}

/* ====================================================================== */
/*  Public component (same API as before)                                  */
/* ====================================================================== */
export function HeroCanvas0() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const io = new IntersectionObserver((entries) => setVisible(entries[0]?.isIntersecting ?? true), {
      threshold: 0.01,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrapperRef} className="w-full h-full">
      <Canvas
        className="w-full h-full"
        frameloop={visible ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, CONFIG.cameraStartZ], fov: 50, near: 0.1, far: 100 }}
        gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none' }}
      >
        <OrionNebula3D />
      </Canvas>
    </div>
  )
}