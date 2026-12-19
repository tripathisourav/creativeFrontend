/* src/three/HeroCanvas.tsx - Upgraded "Wireframe-to-Ember" living instrument
 * Bigger commanding scale, molten mood-tinted fissures, 3-ring gyroscope,
 * 72 precision orbital ticks, dual-shell pinpoint embers & click shockwave.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useDeviceTier } from '@hooks/useDeviceTier'
import { hexToVec3, world } from '../lib/world'

const CORE_RADIUS = 1.28
const EMBER_COUNT = 720
const TICK_COUNT = 72
const WIRE_BLUE = '#8FB6CC'

/* ---------- Shared GLSL: Ashima 3D simplex noise ---------- */
const SIMPLEX_NOISE = /* glsl */ `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373474140159 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
        i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }
`

/* Shared fluid displacement field (solid & wireframe stay locked together) */
const WAVE_FIELD = /* glsl */ `
  uniform vec2 uMouse;
  uniform float uPulse;
  float waveField(vec3 p, float t) {
    float n = 0.0;
    n += snoise(p * 0.68 + vec3(0.0, 0.0, t * 0.22)) * 0.58;
    n += snoise(p * 1.42 - vec3(t * 0.16, t * 0.11, 0.0)) * 0.28;
    n += sin(p.y * 2.7 + t * 0.9) * sin(p.x * 2.2 - t * 0.65) * 0.07;
    float prox = smoothstep(1.75, 0.15, length(p.xy - uMouse));
    n += prox * 0.18 * sin(t * 2.8 + p.z * 3.0);
    n += uPulse * 0.09 * sin(p.y * 5.0 - t * 14.0);
    return n;
  }
`

/* ---------- Molten obsidian shell with glowing hairline fissures ---------- */
const SOLID_VERT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;
  varying float vDisp;
  varying float vH;

  ${SIMPLEX_NOISE}
  ${WAVE_FIELD}

  void main() {
    float t = uTime;
    vec3 n = normalize(position);
    float amp = 0.145;
    float d0 = waveField(position, t) * amp;

    // Finite-difference normals for silky-smooth glossy reflections
    vec3 up = abs(n.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(n, up));
    vec3 bitangent = normalize(cross(n, tangent));
    float eps = 0.09;
    float dT = waveField(position + tangent * eps, t) * amp;
    float dB = waveField(position + bitangent * eps, t) * amp;

    vec3 displaced = position + n * d0;
    vec3 pT = position + tangent * eps + n * dT;
    vec3 pB = position + bitangent * eps + n * dB;
    vec3 fdNormal = normalize(cross(pT - displaced, pB - displaced));
    if (dot(fdNormal, n) < 0.0) fdNormal = -fdNormal;

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * fdNormal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    vDisp = d0;
    vH = (position.y / ${CORE_RADIUS.toFixed(2)}) * 0.5 + 0.5;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const SOLID_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uBoot;
  uniform float uFade;
  uniform float uPulse;
  uniform vec2 uMouse;
  uniform vec3 uAccent;
  uniform vec3 uHot;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;
  varying float vDisp;
  varying float vH;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  void main() {
    float line = mix(-0.06, 1.12, uBoot);
    if (vH > line) discard;

    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewDir);

    float ndv = max(dot(N, V), 0.0);
    float fres = pow(1.0 - ndv, 3.0);
    float fresHot = pow(1.0 - ndv, 5.6);

    vec3 obsidian = vec3(0.022, 0.022, 0.032);

    vec3 L1 = normalize(vec3(0.65, 0.85, 0.5));
    float diff = max(dot(N, L1), 0.0);
    vec3 col = obsidian * (0.5 + 0.55 * diff);

    // Rich molten rim lighting (follows live mood accent)
    col = mix(col, uAccent, fres * 0.92);
    col = mix(col, uHot, fresHot * 1.05);

    // Subtle glowing magma fissures inside the deep wave valleys
    float breathe = 0.78 + 0.22 * sin(uTime * 1.6 + vH * 6.0);
    float crack = smoothstep(0.015, -0.095, vDisp);
    float crackCore = smoothstep(-0.035, -0.115, vDisp);
    col += uAccent * crack * 0.34 * breathe;
    col += uHot * crackCore * (0.52 + uPulse * 0.9) * breathe;

    // Sharp wet-obsidian specular glint tracking the cursor
    vec3 L2 = normalize(vec3(clamp(uMouse, -1.8, 1.8) * 0.8 + vec2(0.22, 0.42), 0.9));
    vec3 H = normalize(L2 + V);
    float nh = max(dot(N, H), 0.0);
    col += mix(uHot, vec3(1.0), 0.7) * pow(nh, 260.0) * 1.35;
    col += uHot * pow(nh, 34.0) * 0.09;

    // Cool slate-blue sky reflection sheen (contrasts warm core)
    float sheen = pow(max(dot(N, normalize(vec3(-0.6, 0.78, 0.45))), 0.0), 3.0);
    col += vec3(0.045, 0.072, 0.11) * sheen * (0.45 + 0.65 * fres);

    // Swelling crest glow
    float crest = smoothstep(0.055, 0.145, vDisp);
    col += uAccent * crest * (0.22 + uPulse * 0.4);

    // Delicate grazing iridescence
    float irid = sin(fres * 13.0 + uTime * 0.45) * 0.5 + 0.5;
    col += vec3(0.055, 0.025, 0.10) * irid * fres;

    // Click shockwave ring sweeping vertically through the body
    float pulseBand = exp(-pow((vH - (1.0 - uPulse)) * 7.5, 2.0)) * uPulse;
    col += mix(uAccent, vec3(1.0), 0.35) * pulseBand * 1.35;

    // Hot boot scanline edge
    float edge = smoothstep(0.05, 0.0, line - vH) * (1.0 - smoothstep(0.985, 1.0, uBoot));
    col += uHot * edge * 1.85;

    // Fine surface grain
    float grain = hash(vWorldPos.xy * 320.0 + fract(uTime) * 91.0) - 0.5;
    col += grain * 0.032;

    gl_FragColor = vec4(col, uFade);
  }
`

/* ---------- Matched geodesic wireframe shell ---------- */
const WIRE_VERT = /* glsl */ `
  uniform float uTime;
  varying float vH;
  varying float vD;

  ${SIMPLEX_NOISE}
  ${WAVE_FIELD}

  void main() {
    vec3 n = normalize(position);
    float d = waveField(position, uTime) * 0.145;
    vec3 p = position + n * (d + 0.014);
    vD = d;
    vH = (position.y / ${CORE_RADIUS.toFixed(2)}) * 0.5 + 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const WIRE_FRAG = /* glsl */ `
  uniform float uBoot;
  uniform float uFade;
  uniform float uPulse;
  uniform vec3 uWireColor;
  uniform vec3 uHot;
  varying float vH;
  varying float vD;

  void main() {
    float line = mix(-0.06, 1.12, uBoot);
    float above = smoothstep(line - 0.015, line + 0.04, vH);
    float edge = smoothstep(0.075, 0.0, abs(vH - line)) * (1.0 - smoothstep(0.985, 1.0, uBoot));
    vec3 col = mix(uWireColor, uHot, max(edge, uPulse * 0.65));
    float crest = smoothstep(-0.02, 0.11, vD);
    float a = mix(0.065 + crest * 0.16 + uPulse * 0.25, 0.94, above);
    a = max(a, edge * 0.95);
    gl_FragColor = vec4(col, a * uFade);
  }
`

/* ---------- Larger volumetric ambient backlight halo ---------- */
const HALO_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const HALO_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uBoot;
  uniform float uFade;
  uniform float uLight;
  uniform float uPulse;
  uniform vec3 uAccent;
  uniform vec3 uCrimson;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float breathe = 0.94 + 0.06 * sin(uTime * 0.72);
    float dd = clamp(d / breathe, 0.0, 1.0);
    float alpha = pow(1.0 - smoothstep(0.0, 1.0, dd), 2.0) * (0.42 + uPulse * 0.2);
    alpha *= smoothstep(0.04, 0.85, uBoot) * uFade * mix(1.0, 0.62, uLight);
    gl_FragColor = vec4(mix(uAccent, uCrimson, dd), alpha);
  }
`

/* ---------- Dual-shell crisp pinpoint stardust ---------- */
const EMBER_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uDpr;
  uniform float uAspect;
  uniform vec2 uPointer;
  attribute float aSeed;
  attribute float aSize;
  attribute float aMix;

  varying float vMix;
  varying float vTwinkle;

  void main() {
    vMix = aMix;
    vTwinkle = 0.52 + 0.48 * sin(uTime * (0.85 + aSeed * 0.025) + aSeed * 12.9);

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec4 clip = projectionMatrix * mv;

    // Cursor repulsion in screen space
    vec2 ndc = clip.xy / clip.w;
    vec2 delta = (ndc - uPointer) * vec2(uAspect, 1.0);
    float dist = length(delta);
    float push = smoothstep(0.42, 0.0, dist);
    clip.xy += normalize(delta + vec2(0.0001)) * push * 0.085 * clip.w * vec2(1.0 / uAspect, 1.0);

    gl_Position = clip;
    gl_PointSize = clamp(aSize * (7.8 / -mv.z), 1.2, 4.6) * uDpr;
  }
`

const EMBER_FRAG = /* glsl */ `
  uniform float uBoot;
  uniform float uFade;
  uniform float uLight;
  uniform vec3 uAccent;
  varying float vMix;
  varying float vTwinkle;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.18, d) * (0.26 + vTwinkle * 0.48);
    alpha *= smoothstep(0.3, 1.0, uBoot) * uFade;
    vec3 ivory = mix(vec3(0.94, 0.92, 0.90), vec3(0.28, 0.31, 0.34), uLight);
    vec3 col = mix(ivory, uAccent, vMix);
    col = mix(col, vec3(1.0), vTwinkle * 0.18 * (1.0 - uLight));
    gl_FragColor = vec4(col, alpha);
  }
`

interface SculptureProps {
  solidDetail: number
  wireDetail: number
}

function Sculpture({ solidDetail, wireDetail }: SculptureProps) {
  const rig = useRef<THREE.Group>(null)
  const tilt = useRef<THREE.Group>(null)
  const solid = useRef<THREE.ShaderMaterial>(null)
  const wire = useRef<THREE.ShaderMaterial>(null)
  const halo = useRef<THREE.ShaderMaterial>(null)
  const embers = useRef<THREE.ShaderMaterial>(null)
  const innerRing = useRef<THREE.Mesh>(null)
  const outerRing = useRef<THREE.Mesh>(null)
  const diagRing = useRef<THREE.Mesh>(null)
  const tickRing = useRef<THREE.LineSegments>(null)
  const emberPoints = useRef<THREE.Points>(null)

  const aperture = useRef<HTMLElement | null>(null)
  const time = useRef(0)
  const pointerPx = useRef({ x: -1, y: -1, active: false })
  const pointerNdc = useRef({ x: 0, y: 0 })
  const pulse = useRef(0)

  const dpr = useThree((s) => s.viewport.dpr)

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerPx.current.x = e.clientX
      pointerPx.current.y = e.clientY
      pointerPx.current.active = true
    }
    const onDown = () => {
      pulse.current = 1.0
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [])

  const solidUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBoot: { value: 0 },
      uFade: { value: 1 },
      uPulse: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uAccent: { value: world.accent },
      uHot: { value: world.hot },
    }),
    []
  )
  const wireUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBoot: { value: 0 },
      uFade: { value: 1 },
      uPulse: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uWireColor: { value: hexToVec3(WIRE_BLUE) },
      uHot: { value: world.hot },
    }),
    []
  )
  const haloUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBoot: { value: 0 },
      uFade: { value: 1 },
      uLight: { value: 0 },
      uPulse: { value: 0 },
      uAccent: { value: world.accent },
      uCrimson: { value: world.crimson },
    }),
    []
  )
  const emberUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBoot: { value: 0 },
      uFade: { value: 1 },
      uLight: { value: 0 },
      uDpr: { value: 1 },
      uAspect: { value: 1 },
      uPointer: { value: new THREE.Vector2(9, 9) },
      uAccent: { value: world.accent },
    }),
    []
  )

  /* Dual-shell pinpoint stardust (inner close swarm + wider halo) */
  const emberData = useMemo(() => {
    const positions = new Float32Array(EMBER_COUNT * 3)
    const seeds = new Float32Array(EMBER_COUNT)
    const sizes = new Float32Array(EMBER_COUNT)
    const mixes = new Float32Array(EMBER_COUNT)
    for (let i = 0; i < EMBER_COUNT; i++) {
      const inner = i < EMBER_COUNT * 0.45
      const r = inner ? 1.52 + Math.random() * 0.45 : 1.9 + Math.random() * 0.72
      const theta = Math.random() * Math.PI * 2
      const lift = (Math.random() - 0.5) * (inner ? 0.9 : 0.65)
      positions[i * 3] = Math.cos(theta) * r
      positions[i * 3 + 1] = lift
      positions[i * 3 + 2] = Math.sin(theta) * r
      seeds[i] = Math.random() * 100
      sizes[i] = inner ? 1.1 + Math.random() * 2.1 : 1.3 + Math.random() * 2.8
      mixes[i] = Math.random() < 0.36 ? 0.65 + Math.random() * 0.35 : Math.random() * 0.25
    }
    return { positions, seeds, sizes, mixes }
  }, [])

  /* 72 precision instrument dial ticks orbiting outside the rings */
  const tickPositions = useMemo(() => {
    const arr = new Float32Array(TICK_COUNT * 2 * 3)
    for (let i = 0; i < TICK_COUNT; i++) {
      const a = (i / TICK_COUNT) * Math.PI * 2
      const major = i % 6 === 0
      const r0 = 1.98
      const r1 = major ? 2.13 : 2.05
      const c = Math.cos(a)
      const s = Math.sin(a)
      arr[i * 6] = c * r0
      arr[i * 6 + 1] = s * r0
      arr[i * 6 + 2] = 0
      arr[i * 6 + 3] = c * r1
      arr[i * 6 + 4] = s * r1
      arr[i * 6 + 5] = 0
    }
    return arr
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    time.current += dt
    const t = time.current
    const camW = state.viewport.width
    const camH = state.viewport.height

    // Smooth click pulse decay
    pulse.current = Math.max(0, pulse.current - dt * 0.85)

    // Frame-rate independent mood + theme smoothing
    const k = 1 - Math.exp(-dt * 4)
    world.accent.lerp(world.accentTarget, k)
    world.hot.lerp(world.hotTarget, k)
    world.crimson.lerp(world.crimsonTarget, k)
    const lightTarget = document.documentElement.getAttribute('data-theme') === 'light' ? 1 : 0
    world.light += (lightTarget - world.light) * k

    // Anchor to the DOM aperture with a much bolder, larger scale
    const canvasRect = state.gl.domElement.getBoundingClientRect()
    if (canvasRect.width < 2 || canvasRect.height < 2) return
    if (!aperture.current) aperture.current = document.querySelector<HTMLElement>('[data-hero-aperture]')

    let cx = 0.5
    let cy = 0.5
    let diameterPx = Math.min(canvasRect.width, canvasRect.height) * 0.62
    if (aperture.current) {
      const a = aperture.current.getBoundingClientRect()
      cx = (a.left + a.width / 2 - canvasRect.left) / canvasRect.width
      cy = (a.top + a.height / 2 - canvasRect.top) / canvasRect.height
      diameterPx = a.width
    }
    const worldPerPx = camW / canvasRect.width
    const fitAperture = (diameterPx * worldPerPx * 1.34) / 3.15
    const fitViewport = (camW * 0.62) / 2.05
    const p = world.scrollProgress
    const s = Math.min(fitAperture, fitViewport) * (1 - 0.14 * p)

    const rigObj = rig.current
    const tiltObj = tilt.current
    if (!rigObj || !tiltObj) return
    rigObj.position.set((cx - 0.5) * camW, (0.5 - cy) * camH, -p * 1.25)
    rigObj.scale.setScalar(s)

    // Smoothed canvas-relative pointer NDC
    const px = pointerPx.current
    let tx = 0
    let ty = 0
    if (px.active) {
      tx = ((px.x - canvasRect.left) / canvasRect.width) * 2 - 1
      ty = -(((px.y - canvasRect.top) / canvasRect.height) * 2 - 1)
    }
    const pk = 1 - Math.exp(-dt * 3.8)
    pointerNdc.current.x += (tx - pointerNdc.current.x) * pk
    pointerNdc.current.y += (ty - pointerNdc.current.y) * pk
    const mx = pointerNdc.current.x
    const my = pointerNdc.current.y

    const localX = THREE.MathUtils.clamp((mx * camW * 0.5 - rigObj.position.x) / s, -3, 3)
    const localY = THREE.MathUtils.clamp((my * camH * 0.5 - rigObj.position.y) / s, -3, 3)

    // Interactive tilt + scroll choreography
    tiltObj.rotation.y += (mx * 0.4 + p * 0.95 - tiltObj.rotation.y) * 0.055
    tiltObj.rotation.x += (-my * 0.28 + p * 0.48 - tiltObj.rotation.x) * 0.055
    const fade = 1 - 0.72 * p

    // Uniform updates straight into materials
    const boot = world.boot
    if (solid.current) {
      const u = solid.current.uniforms
      u.uTime.value = t
      u.uBoot.value = boot
      u.uFade.value = fade
      u.uPulse.value = pulse.current
      ;(u.uMouse.value as THREE.Vector2).set(localX, localY)
    }
    if (wire.current) {
      const u = wire.current.uniforms
      u.uTime.value = t
      u.uBoot.value = boot
      u.uFade.value = fade
      u.uPulse.value = pulse.current
      ;(u.uMouse.value as THREE.Vector2).set(localX, localY)
    }
    if (halo.current) {
      const u = halo.current.uniforms
      u.uTime.value = t
      u.uBoot.value = boot
      u.uFade.value = fade
      u.uPulse.value = pulse.current
      u.uLight.value = world.light
    }
    if (embers.current) {
      const u = embers.current.uniforms
      u.uTime.value = t
      u.uBoot.value = boot
      u.uFade.value = fade
      u.uLight.value = world.light
      u.uDpr.value = dpr
      u.uAspect.value = canvasRect.width / canvasRect.height
      ;(u.uPointer.value as THREE.Vector2).set(px.active ? mx : 9, px.active ? my : 9)
    }

    // Precision 3-ring gyroscope + rotating orbital ticks
    const ringFade = THREE.MathUtils.smoothstep(boot, 0.42, 1) * fade
    if (innerRing.current) {
      innerRing.current.rotation.z += dt * 0.14
      innerRing.current.rotation.x = 1.15 + Math.sin(t * 0.32) * 0.14
      innerRing.current.rotation.y += dt * 0.06
      const m = innerRing.current.material as THREE.MeshBasicMaterial
      m.color.setRGB(world.accent.x, world.accent.y, world.accent.z, THREE.SRGBColorSpace)
      m.opacity = (0.78 + pulse.current * 0.22) * ringFade
    }
    if (outerRing.current) {
      outerRing.current.rotation.z -= dt * 0.09
      outerRing.current.rotation.y = -0.45 + Math.cos(t * 0.24) * 0.12
      const m = outerRing.current.material as THREE.MeshBasicMaterial
      m.opacity = 0.48 * ringFade
    }
    if (diagRing.current) {
      diagRing.current.rotation.z += dt * 0.065
      diagRing.current.rotation.x = 0.62 + Math.sin(t * 0.21) * 0.1
      const m = diagRing.current.material as THREE.MeshBasicMaterial
      m.color.setRGB(world.hot.x, world.hot.y, world.hot.z, THREE.SRGBColorSpace)
      m.opacity = (0.34 + pulse.current * 0.3) * ringFade
    }
    if (tickRing.current) {
      tickRing.current.rotation.z -= dt * 0.035
      const m = tickRing.current.material as THREE.LineBasicMaterial
      m.color.setRGB(world.accent.x, world.accent.y, world.accent.z, THREE.SRGBColorSpace)
      m.opacity = 0.34 * ringFade
    }
    if (emberPoints.current) {
      emberPoints.current.rotation.y += dt * 0.048
    }
  })

  useEffect(() => {
    const group = rig.current
    return () => {
      group?.traverse((obj) => {
        const o = obj as unknown as {
          geometry?: THREE.BufferGeometry
          material?: THREE.Material | THREE.Material[]
        }
        o.geometry?.dispose()
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose())
        else o.material?.dispose()
      })
    }
  }, [])

  return (
    <group ref={rig}>
      <group ref={tilt}>
        {/* Expanded volumetric backlight halo */}
        <mesh position={[0, 0, -1.6]} renderOrder={0}>
          <circleGeometry args={[3.6, 64]} />
          <shaderMaterial
            ref={halo}
            vertexShader={HALO_VERT}
            fragmentShader={HALO_FRAG}
            uniforms={haloUniforms}
            transparent
            depthWrite={false}
          />
        </mesh>

        {/* Larger molten obsidian core */}
        <mesh renderOrder={1}>
          <icosahedronGeometry args={[CORE_RADIUS, solidDetail]} />
          <shaderMaterial
            ref={solid}
            vertexShader={SOLID_VERT}
            fragmentShader={SOLID_FRAG}
            uniforms={solidUniforms}
            transparent
          />
        </mesh>

        {/* Matched geodesic wireframe shell */}
        <mesh renderOrder={2}>
          <icosahedronGeometry args={[CORE_RADIUS, wireDetail]} />
          <shaderMaterial
            ref={wire}
            vertexShader={WIRE_VERT}
            fragmentShader={WIRE_FRAG}
            uniforms={wireUniforms}
            wireframe
            transparent
            depthWrite={false}
          />
        </mesh>

        {/* 3-ring precision gyroscopic armature */}
        <mesh ref={innerRing} rotation={[1.15, 0, 0]} renderOrder={3}>
          <torusGeometry args={[1.64, 0.0065, 10, 220]} />
          <meshBasicMaterial color="#FF4400" transparent opacity={0} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh ref={outerRing} rotation={[-0.45, 0, 0]} renderOrder={3}>
          <torusGeometry args={[1.92, 0.0042, 10, 240]} />
          <meshBasicMaterial color={WIRE_BLUE} transparent opacity={0} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh ref={diagRing} rotation={[0.62, 0.55, 0]} renderOrder={3}>
          <torusGeometry args={[1.78, 0.0032, 8, 220]} />
          <meshBasicMaterial color="#FF9A52" transparent opacity={0} depthWrite={false} toneMapped={false} />
        </mesh>

        {/* 72 precision instrument dial ticks */}
        <lineSegments ref={tickRing} rotation={[0.18, -0.1, 0]} renderOrder={3}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[tickPositions, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color="#FF4400" transparent opacity={0} depthWrite={false} />
        </lineSegments>

        {/* Dual-shell pinpoint stardust */}
        <points ref={emberPoints} rotation={[0.42, 0, 0.16]} renderOrder={4} frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[emberData.positions, 3]} />
            <bufferAttribute attach="attributes-aSeed" args={[emberData.seeds, 1]} />
            <bufferAttribute attach="attributes-aSize" args={[emberData.sizes, 1]} />
            <bufferAttribute attach="attributes-aMix" args={[emberData.mixes, 1]} />
          </bufferGeometry>
          <shaderMaterial
            ref={embers}
            vertexShader={EMBER_VERT}
            fragmentShader={EMBER_FRAG}
            uniforms={emberUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
    </group>
  )
}

export function HeroCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(true)
  const { isMobile } = useDeviceTier()

  useEffect(() => {
    const el = wrapRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), {
      rootMargin: '200px 0px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrapRef} className="w-full h-full">
      <Canvas
        className="w-full h-full"
        frameloop={active ? 'always' : 'never'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none' }}
      >
        <Sculpture solidDetail={isMobile ? 42 : 68} wireDetail={isMobile ? 8 : 11} />
      </Canvas>
    </div>
  )
}