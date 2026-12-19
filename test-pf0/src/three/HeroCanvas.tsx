/* src/three/HeroCanvas.tsx - "Wireframe-to-Ember" living sculpture
 *
 *   boot 0 -> 1 : a render scanline sweeps upward. Below it, molten liquid obsidian;
 *                 above it, a cold slate-blue geodesic wireframe. At rest the wireframe
 *                 settles into a razor-thin ghost hugging the glossy crests.
 *
 * All animated values flow through `world` (GSAP writes, useFrame reads). Uniforms are
 * ALWAYS written through the material ref, because R3F copies the `uniforms` prop.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useDeviceTier } from '@hooks/useDeviceTier'
import { hexToVec3, world } from '../lib/world'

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

/* Broad, slow, low-frequency waves = sleek liquid (never bumpy), plus a cursor ripple.
   The solid shell and the wireframe shell share this exact field so they stay matched. */
const WAVE_FIELD = /* glsl */ `
  uniform vec2 uMouse;
  float waveField(vec3 p, float t) {
    float n = 0.0;
    n += snoise(p * 0.74 + vec3(0.0, 0.0, t * 0.22)) * 0.55;
    n += snoise(p * 1.48 - vec3(t * 0.16, t * 0.10, 0.0)) * 0.26;
    n += sin(p.y * 2.8 + t * 0.9) * sin(p.x * 2.2 - t * 0.7) * 0.06;
    float prox = smoothstep(1.5, 0.15, length(p.xy - uMouse));
    n += prox * 0.14 * sin(t * 2.6 + p.z * 2.8);
    return n;
  }
`

/* ---------- Molten obsidian shell ---------- */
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
    float d0 = waveField(position, t) * 0.12;

    // Finite-difference normals on the displaced surface (smooth, no faceting)
    vec3 up = abs(n.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(n, up));
    vec3 bitangent = normalize(cross(n, tangent));
    float eps = 0.09;
    float dT = waveField(position + tangent * eps, t) * 0.12;
    float dB = waveField(position + bitangent * eps, t) * 0.12;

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
    vH = position.y / 1.12 * 0.5 + 0.5;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const SOLID_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uBoot;
  uniform float uFade;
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
    // Render scanline: everything above it is still wireframe
    float line = mix(-0.06, 1.10, uBoot);
    if (vH > line) discard;

    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewDir);

    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.4);
    float fresHot = pow(1.0 - max(dot(N, V), 0.0), 6.0);

    vec3 obsidian = vec3(0.024, 0.024, 0.031); // #060608 - clean jet obsidian

    vec3 L1 = normalize(vec3(0.6, 0.8, 0.5));
    float diff = max(dot(N, L1), 0.0);
    vec3 col = obsidian * (0.55 + 0.45 * diff);

    col = mix(col, uAccent, fres * 0.85);
    col = mix(col, uHot, fresHot * 0.9);

    // Tight specular glint that drifts with the pointer: a hot pinpoint core + a faint skirt
    vec3 L2 = normalize(vec3(clamp(uMouse, -1.6, 1.6) * 0.8 + vec2(0.2, 0.4), 0.9));
    vec3 H = normalize(L2 + V);
    float nh = max(dot(N, H), 0.0);
    col += mix(uHot, vec3(1.0), 0.65) * pow(nh, 280.0) * 1.15;
    col += uHot * pow(nh, 36.0) * 0.07;

    // Cool slate sheen from above-left: reads as wet, glossy obsidian
    float sheen = pow(max(dot(N, normalize(vec3(-0.55, 0.75, 0.45))), 0.0), 3.0);
    col += vec3(0.035, 0.05, 0.075) * sheen * (0.4 + 0.6 * fres);

    // Faint crest glow where the surface swells
    float crest = smoothstep(0.05, 0.12, vDisp);
    col += uAccent * crest * 0.16;

    // Delicate grazing-angle iridescence
    float irid = sin(fres * 12.0 + uTime * 0.4) * 0.5 + 0.5;
    col += vec3(0.05, 0.02, 0.08) * irid * fres;

    // Hot scanline edge while the render sweeps up the body
    float edge = smoothstep(0.045, 0.0, line - vH) * (1.0 - smoothstep(0.985, 1.0, uBoot));
    col += uHot * edge * 1.7;

    // Whisper-thin film grain
    float grain = hash(vWorldPos.xy * 320.0 + fract(uTime) * 91.0) - 0.5;
    col += grain * 0.035;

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
    float d = waveField(position, uTime) * 0.12;
    vec3 p = position + n * (d + 0.012); // hug the crests, sit just proud of the surface
    vD = d;
    vH = position.y / 1.12 * 0.5 + 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const WIRE_FRAG = /* glsl */ `
  uniform float uBoot;
  uniform float uFade;
  uniform vec3 uWireColor;
  uniform vec3 uHot;
  varying float vH;
  varying float vD;

  void main() {
    float line = mix(-0.06, 1.10, uBoot);
    float above = smoothstep(line - 0.015, line + 0.04, vH);
    float edge = smoothstep(0.07, 0.0, abs(vH - line)) * (1.0 - smoothstep(0.985, 1.0, uBoot));
    vec3 col = mix(uWireColor, uHot, edge);
    float crest = smoothstep(-0.02, 0.1, vD);
    float a = mix(0.05 + crest * 0.13, 0.9, above); // razor-thin ghost once rendered
    a = max(a, edge * 0.9);
    gl_FragColor = vec4(col, a * uFade);
  }
`

/* ---------- Ambient halo behind the sculpture ---------- */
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
  uniform vec3 uAccent;
  uniform vec3 uCrimson;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float breathe = 0.95 + 0.05 * sin(uTime * 0.7);
    float dd = clamp(d / breathe, 0.0, 1.0);
    float alpha = pow(1.0 - smoothstep(0.0, 1.0, dd), 2.2) * 0.32;
    alpha *= smoothstep(0.05, 0.85, uBoot) * uFade * mix(1.0, 0.7, uLight);
    gl_FragColor = vec4(mix(uAccent, uCrimson, dd), alpha);
  }
`

/* ---------- Crisp pinpoint stardust ---------- */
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
    vTwinkle = 0.55 + 0.45 * sin(uTime * (0.8 + aSeed * 0.02) + aSeed * 12.9);

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec4 clip = projectionMatrix * mv;

    // Soft cursor repulsion, resolved in screen space
    vec2 ndc = clip.xy / clip.w;
    vec2 delta = (ndc - uPointer) * vec2(uAspect, 1.0);
    float dist = length(delta);
    float push = smoothstep(0.38, 0.0, dist);
    clip.xy += normalize(delta + vec2(0.0001)) * push * 0.075 * clip.w * vec2(1.0 / uAspect, 1.0);

    gl_Position = clip;
    // Delicate pinpoints: 1.2px - 4.2px, never fuzzy bokeh blobs
    gl_PointSize = clamp(aSize * (7.0 / -mv.z), 1.2, 4.2) * uDpr;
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
    float alpha = smoothstep(0.5, 0.2, d) * (0.22 + vTwinkle * 0.4);
    alpha *= smoothstep(0.35, 1.0, uBoot) * uFade;
    vec3 ivory = mix(vec3(0.918, 0.898, 0.882), vec3(0.34, 0.36, 0.37), uLight);
    vec3 col = mix(ivory, uAccent, vMix);
    col = mix(col, vec3(1.0), vTwinkle * 0.12 * (1.0 - uLight));
    gl_FragColor = vec4(col, alpha);
  }
`

const EMBER_COUNT = 480
const WIRE_BLUE = '#8FB6CC'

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
  const emberPoints = useRef<THREE.Points>(null)

  const aperture = useRef<HTMLElement | null>(null)
  const time = useRef(0)
  const pointerPx = useRef({ x: -1, y: -1, active: false })
  const pointerNdc = useRef({ x: 0, y: 0 })

  const dpr = useThree((s) => s.viewport.dpr)

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerPx.current.x = e.clientX
      pointerPx.current.y = e.clientY
      pointerPx.current.active = true
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  /* Initial uniform objects. Vector3s are shared by reference with `world`, so mood
     lerps reach the GPU automatically; scalars are written through the refs below. */
  const solidUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBoot: { value: 0 },
      uFade: { value: 1 },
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

  /* 480 pinpoint embers in a tilted shell that stays inside the viewport */
  const emberData = useMemo(() => {
    const positions = new Float32Array(EMBER_COUNT * 3)
    const seeds = new Float32Array(EMBER_COUNT)
    const sizes = new Float32Array(EMBER_COUNT)
    const mixes = new Float32Array(EMBER_COUNT)
    for (let i = 0; i < EMBER_COUNT; i++) {
      const r = 1.5 + Math.random() * 0.65
      const theta = Math.random() * Math.PI * 2
      const lift = (Math.random() - 0.5) * 0.55 * (r / 2.15)
      positions[i * 3] = Math.cos(theta) * r
      positions[i * 3 + 1] = lift
      positions[i * 3 + 2] = Math.sin(theta) * r
      seeds[i] = Math.random() * 100
      sizes[i] = 1.2 + Math.random() * 2.6
      mixes[i] = Math.random() < 0.3 ? 0.65 + Math.random() * 0.35 : Math.random() * 0.25
    }
    return { positions, seeds, sizes, mixes }
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    time.current += dt
    const t = time.current
    const camW = state.viewport.width
    const camH = state.viewport.height

    /* ---- Frame-rate independent mood + theme smoothing ---- */
    const k = 1 - Math.exp(-dt * 4)
    world.accent.lerp(world.accentTarget, k)
    world.hot.lerp(world.hotTarget, k)
    world.crimson.lerp(world.crimsonTarget, k)
    const lightTarget = document.documentElement.getAttribute('data-theme') === 'light' ? 1 : 0
    world.light += (lightTarget - world.light) * k

    /* ---- Glue the sculpture to the DOM aperture ---- */
    const canvasRect = state.gl.domElement.getBoundingClientRect()
    if (canvasRect.width < 2 || canvasRect.height < 2) return
    if (!aperture.current) aperture.current = document.querySelector<HTMLElement>('[data-hero-aperture]')

    let cx = 0.5
    let cy = 0.5
    let diameterPx = Math.min(canvasRect.width, canvasRect.height) * 0.5
    if (aperture.current) {
      const a = aperture.current.getBoundingClientRect()
      cx = (a.left + a.width / 2 - canvasRect.left) / canvasRect.width
      cy = (a.top + a.height / 2 - canvasRect.top) / canvasRect.height
      diameterPx = a.width
    }
    const worldPerPx = camW / canvasRect.width
    const fitAperture = (diameterPx * worldPerPx * 1.06) / 3.4 // outer ring sits just outside the DOM aperture
    const fitViewport = (camW * 0.46) / 2.15 // the ember shell never leaves the screen
    const p = world.scrollProgress
    const s = Math.min(fitAperture, fitViewport) * (1 - 0.16 * p)

    const rigObj = rig.current
    const tiltObj = tilt.current
    if (!rigObj || !tiltObj) return
    rigObj.position.set((cx - 0.5) * camW, (0.5 - cy) * camH, -p * 1.2)
    rigObj.scale.setScalar(s)

    /* ---- Pointer (canvas-relative NDC), smoothed ---- */
    const px = pointerPx.current
    let tx = 0
    let ty = 0
    if (px.active) {
      tx = ((px.x - canvasRect.left) / canvasRect.width) * 2 - 1
      ty = -(((px.y - canvasRect.top) / canvasRect.height) * 2 - 1)
    }
    const pk = 1 - Math.exp(-dt * 3.5)
    pointerNdc.current.x += (tx - pointerNdc.current.x) * pk
    pointerNdc.current.y += (ty - pointerNdc.current.y) * pk
    const mx = pointerNdc.current.x
    const my = pointerNdc.current.y

    // Pointer in the sculpture's local space (drives ripple + glint)
    const localX = THREE.MathUtils.clamp((mx * camW * 0.5 - rigObj.position.x) / s, -3, 3)
    const localY = THREE.MathUtils.clamp((my * camH * 0.5 - rigObj.position.y) / s, -3, 3)

    /* ---- Tilt + scroll choreography (rotate, pull back, fade) ---- */
    tiltObj.rotation.y += (mx * 0.35 + p * 0.9 - tiltObj.rotation.y) * 0.05
    tiltObj.rotation.x += (-my * 0.25 + p * 0.45 - tiltObj.rotation.x) * 0.05
    const fade = 1 - 0.72 * p

    /* ---- Scalars straight into the materials ---- */
    const boot = world.boot
    if (solid.current) {
      const u = solid.current.uniforms
      u.uTime.value = t
      u.uBoot.value = boot
      u.uFade.value = fade
      ;(u.uMouse.value as THREE.Vector2).set(localX, localY)
    }
    if (wire.current) {
      const u = wire.current.uniforms
      u.uTime.value = t
      u.uBoot.value = boot
      u.uFade.value = fade
      ;(u.uMouse.value as THREE.Vector2).set(localX, localY)
    }
    if (halo.current) {
      const u = halo.current.uniforms
      u.uTime.value = t
      u.uBoot.value = boot
      u.uFade.value = fade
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

    /* ---- Gyroscopic hairline rings: accent + slate, counter-rotating ---- */
    const ringFade = THREE.MathUtils.smoothstep(boot, 0.45, 1) * fade
    if (innerRing.current) {
      innerRing.current.rotation.z += dt * 0.12
      innerRing.current.rotation.x = 1.15 + Math.sin(t * 0.3) * 0.12
      innerRing.current.rotation.y += dt * 0.05
      const m = innerRing.current.material as THREE.MeshBasicMaterial
      m.color.setRGB(world.accent.x, world.accent.y, world.accent.z, THREE.SRGBColorSpace)
      m.opacity = 0.6 * ringFade
    }
    if (outerRing.current) {
      outerRing.current.rotation.z -= dt * 0.08
      outerRing.current.rotation.y = -0.4 + Math.cos(t * 0.22) * 0.1
      const m = outerRing.current.material as THREE.MeshBasicMaterial
      m.opacity = 0.34 * ringFade
    }
    if (emberPoints.current) emberPoints.current.rotation.y += dt * 0.045
  })

  /* Explicit GPU cleanup */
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
        {/* Soft ambient halo, blends straight into the page background */}
        <mesh position={[0, 0, -1.4]} renderOrder={0}>
          <circleGeometry args={[2.7, 64]} />
          <shaderMaterial
            ref={halo}
            vertexShader={HALO_VERT}
            fragmentShader={HALO_FRAG}
            uniforms={haloUniforms}
            transparent
            depthWrite={false}
          />
        </mesh>

        {/* Liquid obsidian ferrofluid */}
        <mesh renderOrder={1}>
          <icosahedronGeometry args={[1.12, solidDetail]} />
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
          <icosahedronGeometry args={[1.12, wireDetail]} />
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

        {/* Precision gyroscopic hairline rings */}
        <mesh ref={innerRing} rotation={[1.15, 0, 0]} renderOrder={3}>
          <torusGeometry args={[1.44, 0.0028, 8, 200]} />
          <meshBasicMaterial color="#FF4400" transparent opacity={0} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh ref={outerRing} rotation={[-0.4, 0, 0]} renderOrder={3}>
          <torusGeometry args={[1.7, 0.0022, 8, 220]} />
          <meshBasicMaterial color={WIRE_BLUE} transparent opacity={0} depthWrite={false} toneMapped={false} />
        </mesh>

        {/* Pinpoint stardust */}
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

  // Stop rendering entirely while the hero is off-screen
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
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none' }}
      >
        <Sculpture solidDetail={isMobile ? 40 : 64} wireDetail={isMobile ? 8 : 10} />
      </Canvas>
    </div>
  )
}
