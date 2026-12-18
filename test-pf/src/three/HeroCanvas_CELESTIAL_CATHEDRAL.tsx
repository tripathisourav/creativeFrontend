/* src/three/HeroCanvas.tsx - CELESTIAL CATHEDRAL
 * 5-Layer Parallax Cosmic Experience
 * L1: Butterfly Core (pulsing, cyan-magenta) | L2: Eagle Pillars | L3: Rosette Gas
 * L4: Star Field (5,500+) | L5: Andromeda Galaxy (background)
 * Post-processing: Bloom + Chromatic Aberration + Vignette + Film Grain
 * Supernova explosions | Gravitational mouse warp | Scroll fly-through
 * Target: 60fps, < 50 draw calls
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three-stdlib'
import { RenderPass } from 'three-stdlib'
import { UnrealBloomPass } from 'three-stdlib'
import { ShaderPass } from 'three-stdlib'

/* ---------- Seeded RNG for art-directed, repeatable nebula sculpture ---------- */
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

/* ---------- Soft Filament Puff Texture ---------- */
function createFilamentTexture(): THREE.CanvasTexture {
  const s = 128
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  g.addColorStop(0.0, 'rgba(255,255,255,0.95)')
  g.addColorStop(0.24, 'rgba(255,255,255,0.52)')
  g.addColorStop(0.55, 'rgba(255,255,255,0.14)')
  g.addColorStop(0.82, 'rgba(255,255,255,0.03)')
  g.addColorStop(1.0, 'rgba(255,255,255,0.0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, s, s)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/* ---------- Butterfly Nebula Core Texture (Bipolar Shape) ---------- */
function createButterflyTexture(): THREE.CanvasTexture {
  const s = 512
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const ctx = c.getContext('2d')!

  // Create bipolar butterfly shape
  const centerX = s / 2
  const centerY = s / 2

  // Upper lobe
  const grad1 = ctx.createRadialGradient(centerX, centerY - 80, 0, centerX, centerY - 80, 180)
  grad1.addColorStop(0, 'rgba(0, 212, 170, 0.9)')   // Electric cyan
  grad1.addColorStop(0.4, 'rgba(0, 180, 200, 0.5)')
  grad1.addColorStop(0.7, 'rgba(123, 47, 190, 0.2)')  // Violet edge
  grad1.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = grad1
  ctx.fillRect(0, 0, s, s)

  // Lower lobe
  const grad2 = ctx.createRadialGradient(centerX, centerY + 80, 0, centerX, centerY + 80, 180)
  grad2.addColorStop(0, 'rgba(255, 0, 110, 0.9)')   // Hot magenta
  grad2.addColorStop(0.4, 'rgba(200, 0, 150, 0.5)')
  grad2.addColorStop(0.7, 'rgba(123, 47, 190, 0.2)')
  grad2.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = grad2
  ctx.fillRect(0, 0, s, s)

  // Central waist (bright white)
  const grad3 = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 60)
  grad3.addColorStop(0, 'rgba(255, 255, 255, 1.0)')
  grad3.addColorStop(0.3, 'rgba(200, 240, 255, 0.8)')
  grad3.addColorStop(0.6, 'rgba(150, 200, 255, 0.3)')
  grad3.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = grad3
  ctx.fillRect(0, 0, s, s)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/* ---------- Andromeda Galaxy Spiral Texture ---------- */
function createGalaxyTexture(): THREE.CanvasTexture {
  const s = 512
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const ctx = c.getContext('2d')!
  const centerX = s / 2
  const centerY = s / 2

  // Draw spiral arms
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < 200; i++) {
      const t = i / 200
      const angle = t * Math.PI * 4 + arm * Math.PI
      const radius = t * 200

      const x = centerX + Math.cos(angle) * radius * 1.3
      const y = centerY + Math.sin(angle) * radius * 0.6

      const brightness = (1 - t) * 0.15
      const size = (1 - t) * 3 + 1

      ctx.beginPath()
      ctx.arc(x, y, size, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(245, 245, 245, ${brightness})`
      ctx.fill()
    }
  }

  // Bright core
  const coreGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 80)
  coreGrad.addColorStop(0, 'rgba(255, 252, 240, 0.9)')
  coreGrad.addColorStop(0.3, 'rgba(240, 230, 200, 0.5)')
  coreGrad.addColorStop(0.6, 'rgba(200, 180, 150, 0.2)')
  coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = coreGrad
  ctx.fillRect(0, 0, s, s)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/* ---------- Supernova Explosion Texture ---------- */
function createSupernovaTexture(): THREE.CanvasTexture {
  const s = 256
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const ctx = c.getContext('2d')!
  const centerX = s / 2
  const centerY = s / 2

  // Radial burst
  for (let i = 0; i < 32; i++) {
    const angle = (i / 32) * Math.PI * 2
    const length = 80 + Math.random() * 40

    const grad = ctx.createLinearGradient(
      centerX, centerY,
      centerX + Math.cos(angle) * length,
      centerY + Math.sin(angle) * length
    )
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.8)')
    grad.addColorStop(0.5, 'rgba(255, 200, 100, 0.4)')
    grad.addColorStop(1, 'rgba(255, 100, 50, 0)')

    ctx.strokeStyle = grad
    ctx.lineWidth = 2 + Math.random() * 2
    ctx.beginPath()
    ctx.moveTo(centerX, centerY)
    ctx.lineTo(centerX + Math.cos(angle) * length, centerY + Math.sin(angle) * length)
    ctx.stroke()
  }

  // Central flash
  const coreGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 60)
  coreGrad.addColorStop(0, 'rgba(255, 255, 255, 1.0)')
  coreGrad.addColorStop(0.3, 'rgba(255, 240, 200, 0.8)')
  coreGrad.addColorStop(0.6, 'rgba(255, 200, 100, 0.3)')
  coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = coreGrad
  ctx.fillRect(0, 0, s, s)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/* ---------- GLSL Shaders ---------- */

// Layer 1: Butterfly Core - Pulsing bipolar nebula
const BUTTERFLY_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  uniform float uPixelRatio;

  attribute float aSize;
  attribute float aAlpha;
  attribute float aSeed;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float t = uTime * 0.3;

    // Pulsing heartbeat
    float pulse = sin(uTime * 2.0) * 0.15 + 1.0;
    p *= pulse;

    // Organic drift
    p.x += sin(t + aSeed * 6.28) * 0.08;
    p.y += cos(t * 0.8 + aSeed * 4.5) * 0.08;

    // Shockwave from supernova
    vec3 fromCenter = normalize(p);
    float dist = length(p);
    float wave = exp(-abs(dist - uPulse * 5.0) * 2.0);
    p += fromCenter * uPulse * wave * 0.5;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp((aSize * uPixelRatio * 280.0) / max(-mv.z, 0.5), 15.0, 250.0);

    vColor = aColor * (1.0 + uPulse * 0.5);
    vAlpha = aAlpha * (0.9 + 0.1 * sin(uTime * 1.5 + aSeed * 10.0));

    gl_Position = projectionMatrix * mv;
  }
`

const BUTTERFLY_FRAG = /* glsl */ `
  uniform sampler2D uSprite;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 tex = texture2D(uSprite, gl_PointCoord);
    float a = tex.a * vAlpha;
    if (a < 0.005) discard;
    gl_FragColor = vec4(vColor, a);
  }
`

// Layer 2: Eagle Pillars - Towering structures with gold rim
const PILLAR_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPixelRatio;

  attribute float aSize;
  attribute float aAlpha;
  attribute float aSeed;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;
  varying vec3 vNormal;

  void main() {
    vec3 p = position;

    // Slow majestic sway
    p.x += sin(uTime * 0.12 + aSeed * 5.0) * 0.05;
    p.y += cos(uTime * 0.1 + aSeed * 3.0) * 0.04;

    // Scroll parallax (slower = closer feel)
    p.z += uScroll * 1.2;
    p.x += uScroll * 0.4;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp((aSize * uPixelRatio * 260.0) / max(-mv.z, 0.5), 20.0, 280.0);

    vColor = aColor;
    vAlpha = aAlpha * (1.0 - smoothstep(0.6, 1.0, uScroll));

    gl_Position = projectionMatrix * mv;
  }
`

const PILLAR_FRAG = /* glsl */ `
  uniform sampler2D uSprite;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 tex = texture2D(uSprite, gl_PointCoord);
    float a = tex.a * vAlpha;
    if (a < 0.008) discard;

    // Gold rim effect at edges
    float rim = smoothstep(0.3, 0.5, length(gl_PointCoord - 0.5));
    vec3 finalColor = mix(vColor, vec3(1.0, 0.84, 0.0), rim * 0.4);

    gl_FragColor = vec4(finalColor, a);
  }
`

// Layer 3: Rosette Gas - Flowing, mouse-reactive clouds
const ROSETTE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uMouse;
  uniform vec2 uMousePos;
  uniform float uPixelRatio;

  attribute float aSize;
  attribute float aAlpha;
  attribute float aSeed;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float t = uTime * 0.15;

    // Flowing motion
    p.x += sin(t * 0.6 + p.y * 0.8 + aSeed * 7.0) * 0.12;
    p.y += cos(t * 0.5 + p.x * 0.6 + aSeed * 5.0) * 0.12;

    // Mouse repel force
    vec2 mouseWorld = uMousePos * 5.0;
    vec2 diff = p.xy - mouseWorld;
    float dist = length(diff);
    if (dist < 2.0 && dist > 0.01) {
      p.xy += normalize(diff) * (2.0 - dist) * 0.15 * uMouse;
    }

    // Scroll parallax
    p.z += uScroll * 0.8;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp((aSize * uPixelRatio * 240.0) / max(-mv.z, 0.5), 18.0, 220.0);

    vColor = aColor;
    vAlpha = aAlpha * (1.0 - smoothstep(0.7, 1.1, uScroll));

    gl_Position = projectionMatrix * mv;
  }
`

const ROSETTE_FRAG = /* glsl */ `
  uniform sampler2D uSprite;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 tex = texture2D(uSprite, gl_PointCoord);
    float a = tex.a * vAlpha;
    if (a < 0.006) discard;
    gl_FragColor = vec4(vColor, a);
  }
`

// Layer 4: Star Field (enhanced from original)
const STAR_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPixelRatio;

  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    float speed = 0.8 + mod(aSeed, 2.4);
    vTwinkle = 0.65 + 0.35 * sin(uTime * speed + aSeed * 21.0);

    vec3 p = position;
    p.z += uScroll * 3.4;
    if (p.z > 5.2) p.z -= 20.0;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (12.5 / max(-mv.z, 0.5)), 1.0, 5.2);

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

// Layer 5: Andromeda Galaxy Background
const GALAXY_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPixelRatio;

  attribute float aSize;
  attribute float aAlpha;
  attribute float aSeed;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;

    // Slow rotation
    float rot = uTime * 0.02;
    mat3 rotMat = mat3(
      cos(rot), 0, sin(rot),
      0, 1, 0,
      -sin(rot), 0, cos(rot)
    );
    p = rotMat * p;

    // Very slow drift
    p.x += sin(uTime * 0.05 + aSeed) * 0.1;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp((aSize * uPixelRatio * 200.0) / max(-mv.z, 0.5), 10.0, 180.0);

    vColor = aColor;
    vAlpha = aAlpha * (1.0 - smoothstep(0.5, 0.9, uScroll) * 0.3);

    gl_Position = projectionMatrix * mv;
  }
`

const GALAXY_FRAG = /* glsl */ `
  uniform sampler2D uSprite;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 tex = texture2D(uSprite, gl_PointCoord);
    float a = tex.a * vAlpha * 0.6; // Dimmer for background
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor, a);
  }
`

// Hero Stars (keep from original, enhanced)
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
    vPulse = 0.88 + 0.12 * sin(uTime * 1.15 + aSeed * 8.5);

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (23.0 / max(-mv.z, 0.7)), 14.0, 128.0);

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
    float halo = exp(-d * 2.8) * 0.68;
    float sx = exp(-abs(p.y) * 26.0) * exp(-abs(p.x) * 2.3);
    float sy = exp(-abs(p.x) * 26.0) * exp(-abs(p.y) * 2.3);
    float spikes = (sx + sy) * 0.62 * vSpikes;
    float intensity = (core + halo + spikes) * vPulse;

    vec3 col = mix(vColor, vec3(1.0), clamp(core * 1.18, 0.0, 1.0));
    gl_FragColor = vec4(col * intensity, clamp(intensity, 0.0, 1.0));
  }
`

// Supernova particles
const SUPERNOVA_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uExplosion;
  uniform float uPixelRatio;

  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;
  attribute vec3 aDirection;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;

    // Explosion expansion
    float t = uExplosion;
    vec3 p = position + aDirection * t * 3.0;

    // Fade out
    vAlpha = 1.0 - smoothstep(0.0, 1.0, t);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp((aSize * uPixelRatio * 150.0) / max(-mv.z, 0.5), 5.0, 80.0);

    gl_Position = projectionMatrix * mv;
  }
`

const SUPERNOVA_FRAG = /* glsl */ `
  uniform sampler2D uSprite;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 tex = texture2D(uSprite, gl_PointCoord);
    float a = tex.a * vAlpha;
    if (a < 0.01) discard;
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

interface Supernova {
  x: number
  y: number
  z: number
  startTime: number
  active: boolean
}

/* ---------- Post-Processing Custom Shaders ---------- */

// Chromatic Aberration Shader
const ChromaticAberrationShader = {
  uniforms: {
    tDiffuse: { value: null },
    uOffset: { value: 0.003 },
    uTime: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uOffset;
    uniform float uTime;
    varying vec2 vUv;

    void main() {
      vec2 uv = vUv;
      vec2 dir = uv - 0.5;
      float dist = length(dir);

      // Animated aberration
      float aberration = uOffset * (1.0 + sin(uTime * 0.5) * 0.3) * dist;

      float r = texture2D(tDiffuse, uv + dir * aberration).r;
      float g = texture2D(tDiffuse, uv).g;
      float b = texture2D(tDiffuse, uv - dir * aberration).b;

      gl_FragColor = vec4(r, g, b, 1.0);
    }
  `,
}

// Vignette + Film Grain Shader
const VignetteGrainShader = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 1.2 },
    uGrain: { value: 0.08 },
    uTime: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    uniform float uGrain;
    uniform float uTime;
    varying vec2 vUv;

    float random(vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
    }

    void main() {
      vec4 color = texture2D(tDiffuse, vUv);

      // Vignette
      vec2 uv = vUv - 0.5;
      float vignette = 1.0 - dot(uv, uv) * uVignette;
      color.rgb *= smoothstep(0.0, 1.0, vignette);

      // Film grain
      float grain = random(vUv * (uTime + 1.0)) * uGrain;
      color.rgb += grain - uGrain * 0.5;

      gl_FragColor = color;
    }
  `,
}

/* ---------- Post-Processing Setup Component ---------- */
function PostProcessing({ scrollSmooth }: { scrollSmooth: React.MutableRefObject<number> }) {
  const { gl, scene, camera, size } = useThree()
  const composerRef = useRef<EffectComposer | null>(null)
  const aberrationPassRef = useRef<ShaderPass | null>(null)
  const vignettePassRef = useRef<ShaderPass | null>(null)

  useEffect(() => {
    const composer = new EffectComposer(gl)

    // Render pass
    const renderPass = new RenderPass(scene, camera)
    composer.addPass(renderPass)

    // Bloom pass
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      1.2,  // strength
      0.4,  // radius
      0.6   // threshold
    )
    composer.addPass(bloomPass)

    // Chromatic aberration
    const aberrationPass = new ShaderPass(ChromaticAberrationShader)
    composer.addPass(aberrationPass)
    aberrationPassRef.current = aberrationPass

    // Vignette + grain
    const vignettePass = new ShaderPass(VignetteGrainShader)
    composer.addPass(vignettePass)
    vignettePassRef.current = vignettePass

    composerRef.current = composer

    return () => {
      composer.dispose()
    }
  }, [gl, scene, camera, size])

  useFrame((state) => {
    if (composerRef.current) {
      composerRef.current.render()
    }
    if (aberrationPassRef.current) {
      aberrationPassRef.current.uniforms.uTime.value = state.clock.elapsedTime
      // Increase aberration with scroll (warp effect)
      aberrationPassRef.current.uniforms.uOffset.value = 0.002 + scrollSmooth.current * 0.004
    }
    if (vignettePassRef.current) {
      vignettePassRef.current.uniforms.uTime.value = state.clock.elapsedTime
    }
  })

  return null
}

/* ---------- Supernova Explosion System ---------- */
interface Supernova {
  x: number
  y: number
  z: number
  startTime: number
  active: boolean
}

function SupernovaSystem({ 
  supernovae, 
  spriteTex 
}: { 
  supernovae: React.MutableRefObject<Supernova[]>
  spriteTex: THREE.CanvasTexture 
}) {
  const pointsRef = useRef<THREE.Points>(null!)
  const maxSupernovae = 3
  const particlesPerSupernova = 80

  const { geometry, uniforms } = useMemo(() => {
    const totalParticles = maxSupernovae * particlesPerSupernova

    const positions = new Float32Array(totalParticles * 3)
    const directions = new Float32Array(totalParticles * 3)
    const sizes = new Float32Array(totalParticles)
    const seeds = new Float32Array(totalParticles)
    const colors = new Float32Array(totalParticles * 3)

    const rng = mulberry32(7777)

    for (let i = 0; i < totalParticles; i++) {
      // Random direction on sphere
      const theta = rng() * Math.PI * 2
      const phi = Math.acos(2 * rng() - 1)

      directions[i * 3] = Math.sin(phi) * Math.cos(theta)
      directions[i * 3 + 1] = Math.sin(phi) * Math.sin(theta)
      directions[i * 3 + 2] = Math.cos(phi)

      sizes[i] = 0.5 + rng() * 1.5
      seeds[i] = rng()

      // Color: white → gold → red
      const t = rng()
      if (t < 0.3) {
        colors[i * 3] = 1.0
        colors[i * 3 + 1] = 1.0
        colors[i * 3 + 2] = 1.0
      } else if (t < 0.7) {
        colors[i * 3] = 1.0
        colors[i * 3 + 1] = 0.8
        colors[i * 3 + 2] = 0.4
      } else {
        colors[i * 3] = 1.0
        colors[i * 3 + 1] = 0.4
        colors[i * 3 + 2] = 0.2
      }
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aDirection', new THREE.BufferAttribute(directions, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))

    const uni = {
      uTime: { value: 0 },
      uExplosion: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
      uSprite: { value: spriteTex },
    }

    return { geometry: geo, uniforms: uni }
  }, [spriteTex])

  useFrame((state) => {
    if (!pointsRef.current) return

    const time = state.clock.elapsedTime
    uniforms.uTime.value = time

    // Find active supernova
    const active = supernovae.current.find(s => s.active)
    if (active) {
      const elapsed = time - active.startTime
      if (elapsed > 1.5) {
        active.active = false
        uniforms.uExplosion.value = 0
      } else {
        uniforms.uExplosion.value = elapsed / 1.5

        // Update positions to supernova location
        const posAttr = pointsRef.current.geometry.getAttribute('position') as THREE.BufferAttribute
        const arr = posAttr.array as Float32Array
        for (let i = 0; i < arr.length; i += 3) {
          arr[i] = active.x
          arr[i + 1] = active.y
          arr[i + 2] = active.z
        }
        posAttr.needsUpdate = true
      }
    }
  })

  return (
    <points ref={pointsRef} geometry={geometry}>
      <shaderMaterial
        vertexShader={SUPERNOVA_VERT}
        fragmentShader={SUPERNOVA_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

/* ---------- Main Celestial Cathedral Component ---------- */
function CelestialCathedral() {
  const rigRef = useRef<THREE.Group>(null!)
  const coreRef = useRef<THREE.Sprite>(null!)
  const galaxyRef = useRef<THREE.Group>(null!)

  const pointerTarget = useRef({ x: 0, y: 0 })
  const pointerSmooth = useRef({ x: 0, y: 0 })
  const scrollTarget = useRef(0)
  const scrollSmooth = useRef(0)
  const pulseRef = useRef(0)

  const supernovaeRef = useRef<Supernova[]>([
    { x: 0, y: 0, z: -2, startTime: 0, active: false },
    { x: 0, y: 0, z: -2, startTime: 0, active: false },
    { x: 0, y: 0, z: -2, startTime: 0, active: false },
  ])

  const spriteTex = useMemo(() => createFilamentTexture(), [])
  const butterflyTex = useMemo(() => createButterflyTexture(), [])
  const galaxyTex = useMemo(() => createGalaxyTexture(), [])
  const supernovaTex = useMemo(() => createSupernovaTexture(), [])

  // Shared uniforms
  const butterflyUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uPulse: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
    uSprite: { value: butterflyTex },
  }), [butterflyTex])

  const pillarUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
    uSprite: { value: spriteTex },
  }), [spriteTex])

  const rosetteUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uMouse: { value: 0 },
    uMousePos: { value: new THREE.Vector2(0, 0) },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
    uSprite: { value: spriteTex },
  }), [spriteTex])

  const starUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
  }), [])

  const galaxyUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
    uSprite: { value: galaxyTex },
  }), [galaxyTex])

  const heroStarUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
  }), [])

  /* ---------- Layer 1: Butterfly Core Geometry ---------- */
  const butterflyGeo = useMemo(() => {
    const rng = mulberry32(1111)
    const count = 800
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const alphas = new Float32Array(count)
    const seeds = new Float32Array(count)
    const colors = new Float32Array(count * 3)

    const cCyan = new THREE.Color('#00D4AA')
    const cMagenta = new THREE.Color('#FF006E')
    const cViolet = new THREE.Color('#7B2FBE')
    const cWhite = new THREE.Color('#FFFFFF')
    const tmp = new THREE.Color()

    for (let i = 0; i < count; i++) {
      // Bipolar distribution
      const lobe = rng() < 0.5 ? 1 : -1
      const r = Math.pow(rng(), 0.7) * 1.2
      const theta = rng() * Math.PI * 2
      const phi = Math.acos(2 * rng() - 1)

      // Elongated along Y axis (butterfly shape)
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 0.8
      positions[i * 3 + 1] = lobe * (0.3 + r * Math.cos(phi) * 0.9)
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) * 0.6 - 0.5

      sizes[i] = 0.6 + rng() * 1.4
      alphas[i] = 0.08 + rng() * 0.12
      seeds[i] = rng()

      // Color by lobe and radius
      if (lobe > 0) {
        tmp.copy(cCyan).lerp(cWhite, Math.pow(rng(), 2) * 0.5)
      } else {
        tmp.copy(cMagenta).lerp(cViolet, rng() * 0.5)
      }

      colors[i * 3] = tmp.r
      colors[i * 3 + 1] = tmp.g
      colors[i * 3 + 2] = tmp.b
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    return g
  }, [])

  /* ---------- Layer 2: Eagle Pillars Geometry ---------- */
  const pillarGeo = useMemo(() => {
    const rng = mulberry32(2222)
    const count = 400
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const alphas = new Float32Array(count)
    const seeds = new Float32Array(count)
    const colors = new Float32Array(count * 3)

    const cRust = new THREE.Color('#D2691E')
    const cTeal = new THREE.Color('#008B8B')
    const cGold = new THREE.Color('#FFD700')
    const cDark = new THREE.Color('#1a0f0a')
    const tmp = new THREE.Color()

    for (let i = 0; i < count; i++) {
      if (i < 250) {
        // Main pillars - vertical towers
        const pillarIndex = Math.floor(rng() * 3)
        const baseX = [-1.5, 0, 1.3][pillarIndex]
        const height = rng() * 2.5
        const spread = 0.3 + rng() * 0.4

        positions[i * 3] = baseX + (rng() - 0.5) * spread
        positions[i * 3 + 1] = -1 + height
        positions[i * 3 + 2] = (rng() - 0.5) * 0.8 - 0.3

        sizes[i] = 0.8 + rng() * 1.2
        alphas[i] = 0.1 + rng() * 0.15

        tmp.copy(cRust).lerp(cTeal, rng()).lerp(cGold, Math.pow(rng(), 3) * 0.4)
      } else {
        // Dark crown at top
        const a = rng() * Math.PI
        const r = 1.5 + rng() * 0.8
        positions[i * 3] = Math.cos(a) * r
        positions[i * 3 + 1] = Math.sin(a) * r * 0.5 + 1.2
        positions[i * 3 + 2] = (rng() - 0.5) * 0.5

        sizes[i] = 1.0 + rng() * 1.3
        alphas[i] = 0.15 + rng() * 0.2
        tmp.copy(cDark)
      }

      seeds[i] = rng()
      colors[i * 3] = tmp.r
      colors[i * 3 + 1] = tmp.g
      colors[i * 3 + 2] = tmp.b
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    return g
  }, [])

  /* ---------- Layer 3: Rosette Gas Geometry ---------- */
  const rosetteGeo = useMemo(() => {
    const rng = mulberry32(3333)
    const count = 1200
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const alphas = new Float32Array(count)
    const seeds = new Float32Array(count)
    const colors = new Float32Array(count * 3)

    const cRose = new THREE.Color('#C41E3A')
    const cNavy = new THREE.Color('#191970')
    const cSilver = new THREE.Color('#C0C0C0')
    const cDeep = new THREE.Color('#0a0a2e')
    const tmp = new THREE.Color()

    for (let i = 0; i < count; i++) {
      // Rose petal distribution
      const petal = Math.floor(rng() * 5)
      const petalAngle = (petal / 5) * Math.PI * 2
      const r = Math.pow(rng(), 0.6) * 2.5
      const angle = petalAngle + (rng() - 0.5) * 0.8

      positions[i * 3] = Math.cos(angle) * r * 1.3
      positions[i * 3 + 1] = Math.sin(angle) * r * 0.9
      positions[i * 3 + 2] = -1.5 + (rng() - 0.5) * 1.5

      sizes[i] = 1.0 + rng() * 1.8
      alphas[i] = 0.05 + rng() * 0.08
      seeds[i] = rng()

      const t = rng()
      tmp.copy(cRose).lerp(cNavy, t).lerp(cSilver, Math.pow(rng(), 2) * 0.3)
      if (r > 2.0) tmp.lerp(cDeep, 0.5)

      colors[i * 3] = tmp.r
      colors[i * 3 + 1] = tmp.g
      colors[i * 3 + 2] = tmp.b
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    return g
  }, [])

  /* ---------- Layer 4: Star Field (Enhanced) ---------- */
  const starGeo = useMemo(() => {
    const rng = mulberry32(4444)
    const count = 5500
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const seeds = new Float32Array(count)
    const colors = new Float32Array(count * 3)

    const pal = [
      new THREE.Color('#FFFFFF'),
      new THREE.Color('#9DD4FF'),
      new THREE.Color('#5AA9FF'),
      new THREE.Color('#FFE2A8'),
      new THREE.Color('#FFBA75'),
      new THREE.Color('#D0A8FF'),
      new THREE.Color('#FFA5C2'),
      new THREE.Color('#00D4AA'), // New: cyan
      new THREE.Color('#FF006E'), // New: magenta
    ]

    for (let i = 0; i < count; i++) {
      const inside = i < count * 0.3
      if (inside) {
        positions[i * 3] = (rng() - 0.5) * 5.5
        positions[i * 3 + 1] = (rng() - 0.5) * 4.5
        positions[i * 3 + 2] = -2 + rng() * 3.5
        sizes[i] = rng() < 0.25 ? 2.2 + rng() * 2.0 : 1.0 + rng() * 1.5
      } else {
        positions[i * 3] = (rng() - 0.5) * 24
        positions[i * 3 + 1] = (rng() - 0.5) * 16
        positions[i * 3 + 2] = -16 + rng() * 22
        sizes[i] = rng() < 0.1 ? 2.0 + rng() * 1.8 : 0.7 + rng() * 1.3
      }
      seeds[i] = rng() * 100
      const c = pal[Math.floor(rng() * pal.length)]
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

  /* ---------- Layer 5: Andromeda Galaxy Geometry ---------- */
  const galaxyGeo = useMemo(() => {
    const rng = mulberry32(5555)
    const count = 800
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const alphas = new Float32Array(count)
    const seeds = new Float32Array(count)
    const colors = new Float32Array(count * 3)

    const cCore = new THREE.Color('#F5F5F5')
    const cDust = new THREE.Color('#8B7355')
    const cArm = new THREE.Color('#E8E8E8')
    const tmp = new THREE.Color()

    for (let i = 0; i < count; i++) {
      if (i < 200) {
        // Bright core
        const r = Math.pow(rng(), 2) * 0.8
        const theta = rng() * Math.PI * 2
        positions[i * 3] = Math.cos(theta) * r * 1.2
        positions[i * 3 + 1] = Math.sin(theta) * r * 0.5
        positions[i * 3 + 2] = (rng() - 0.5) * 0.3

        sizes[i] = 1.5 + rng() * 2.0
        alphas[i] = 0.15 + rng() * 0.1
        tmp.copy(cCore)
      } else {
        // Spiral arms
        const arm = rng() < 0.5 ? 0 : Math.PI
        const t = rng()
        const angle = t * Math.PI * 3 + arm
        const radius = 0.5 + t * 2.5

        positions[i * 3] = Math.cos(angle) * radius * 1.4
        positions[i * 3 + 1] = Math.sin(angle) * radius * 0.5
        positions[i * 3 + 2] = (rng() - 0.5) * 0.4 - t * 0.2

        sizes[i] = 0.8 + rng() * 1.5
        alphas[i] = 0.08 + rng() * 0.08
        tmp.copy(cArm).lerp(cDust, rng() * 0.5)
      }

      seeds[i] = rng()
      colors[i * 3] = tmp.r
      colors[i * 3 + 1] = tmp.g
      colors[i * 3 + 2] = tmp.b
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    return g
  }, [])

  /* ---------- Hero Stars (Enhanced with new colors) ---------- */
  const heroStarGeo = useMemo(() => {
    const rng = mulberry32(6666)
    const defs: Array<[number, number, number, number, string, number]> = [
      // Original landmark stars
      [2.12, 1.82, 0.72, 20.5, '#76C9FF', 1.0],
      [2.28, 1.72, 0.68, 7.6, '#EAF6FF', 0.2],
      [0.08, -0.78, -0.1, 13.5, '#F5FCFF', 0.85],
      [0.24, -0.68, -0.05, 8.2, '#AEE8FF', 0.3],
      [-0.18, -1.78, -0.2, 8.6, '#FFD2E0', 0.45],
      [-0.45, 0.24, 0.08, 10.2, '#7AC8FF', 0.72],
      [1.48, -0.28, 0.42, 9.8, '#5DA8FF', 0.65],
      [-2.18, 1.02, -0.4, 8.0, '#FFD499', 0.5],
      [2.62, -1.12, -0.2, 7.8, '#FFAEC6', 0.45],
      [-1.42, -1.25, 0.5, 7.4, '#B5E2FF', 0.45],
      // New: Butterfly core stars
      [0, 0.5, -0.3, 11.0, '#00D4AA', 0.9],
      [0, -0.5, -0.3, 11.0, '#FF006E', 0.9],
      [0, 0, -0.2, 14.0, '#FFFFFF', 1.0],
    ]

    // Add jewel stars with new palette
    const jewelColors = ['#00D4AA', '#FF006E', '#7B2FBE', '#FFD700', '#FFDB58', '#8AD2EC']
    for (let i = 0; i < 30; i++) {
      defs.push([
        (rng() - 0.5) * 7.5,
        (rng() - 0.5) * 5.0,
        -1 + rng() * 2.2,
        4.8 + rng() * 4.2,
        jewelColors[Math.floor(rng() * jewelColors.length)],
        0.15 + rng() * 0.3,
      ])
    }

    const positions = new Float32Array(defs.length * 3)
    const sizes = new Float32Array(defs.length)
    const seeds = new Float32Array(defs.length)
    const spikes = new Float32Array(defs.length)
    const colors = new Float32Array(defs.length * 3)
    const tmp = new THREE.Color()

    defs.forEach(([x, y, z, size, hex, sp], i) => {
      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z
      sizes[i] = size
      seeds[i] = i * 3.7 + 1.1
      spikes[i] = sp
      tmp.set(hex)
      colors[i * 3] = tmp.r
      colors[i * 3 + 1] = tmp.g
      colors[i * 3 + 2] = tmp.b
    })

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    g.setAttribute('aSpikes', new THREE.BufferAttribute(spikes, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    return g
  }, [])

  /* ---------- Event Handlers ---------- */
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerTarget.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointerTarget.current.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    const onScroll = () => {
      const h = Math.max(window.innerHeight, 1)
      scrollTarget.current = Math.min(1, Math.max(0, window.scrollY / h))
    }
    const onClick = (e: MouseEvent) => {
      // Trigger supernova at click position
      const inactive = supernovaeRef.current.find(s => !s.active)
      if (inactive) {
        // Convert screen to world coordinates
        const ndcX = (e.clientX / window.innerWidth) * 2 - 1
        const ndcY = -(e.clientY / window.innerHeight) * 2 + 1
        inactive.x = ndcX * 3
        inactive.y = ndcY * 2
        inactive.z = -1
        inactive.startTime = Date.now() / 1000
        inactive.active = true
      }
      pulseRef.current = 1.0
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointerdown', onClick, { passive: true })
    onScroll()

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointerdown', onClick)
    }
  }, [])

  /* ---------- Animation Loop ---------- */
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime

    // Smooth interpolation
    pointerSmooth.current.x += (pointerTarget.current.x - pointerSmooth.current.x) * 0.055
    pointerSmooth.current.y += (pointerTarget.current.y - pointerSmooth.current.y) * 0.055
    scrollSmooth.current += (scrollTarget.current - scrollSmooth.current) * 0.08
    pulseRef.current = Math.max(0, pulseRef.current - dt * 0.8)

    const px = pointerSmooth.current.x
    const py = pointerSmooth.current.y
    const s = scrollSmooth.current

    // Update all uniforms
    butterflyUniforms.uTime.value = t
    butterflyUniforms.uPulse.value = pulseRef.current
    pillarUniforms.uTime.value = t
    pillarUniforms.uScroll.value = s
    rosetteUniforms.uTime.value = t
    rosetteUniforms.uScroll.value = s
    rosetteUniforms.uMouse.value = 1.0
    rosetteUniforms.uMousePos.value.set(px, py)
    starUniforms.uTime.value = t
    starUniforms.uScroll.value = s
    galaxyUniforms.uTime.value = t
    galaxyUniforms.uScroll.value = s
    heroStarUniforms.uTime.value = t

    // Enhanced camera path (deeper fly-through)
    const targetX = px * 1.4 + Math.sin(t * 0.12) * 0.2
    const targetY = py * 0.9 + Math.cos(t * 0.1) * 0.15
    const targetZ = 6.5 - s * 4.5 // Deeper range: 6.5 → 2.0
    state.camera.position.x += (targetX - state.camera.position.x) * 0.08
    state.camera.position.y += (targetY - state.camera.position.y) * 0.08
    state.camera.position.z += (targetZ - state.camera.position.z) * 0.08
    state.camera.lookAt(px * 0.15, -0.1 + py * 0.1, -0.8)

    // Rig rotation with scroll
    if (rigRef.current) {
      rigRef.current.rotation.y = px * 0.28 + s * 0.8 + Math.sin(t * 0.11) * 0.08
      rigRef.current.rotation.x = -py * 0.18 + s * 0.22 + Math.cos(t * 0.09) * 0.05
    }

    // Butterfly core pulsing
    if (coreRef.current) {
      const breathe = Math.sin(t * 1.2) * 0.15 + 1.0
      const sc = 2.8 * breathe + pulseRef.current * 0.8
      coreRef.current.scale.set(sc, sc * 1.2, 1) // Elongated Y for butterfly
    }

    // Galaxy slow rotation
    if (galaxyRef.current) {
      galaxyRef.current.rotation.z += dt * 0.02
    }
  })

  /* ---------- Cleanup ---------- */
  useEffect(() => {
    return () => {
      spriteTex.dispose()
      butterflyTex.dispose()
      galaxyTex.dispose()
      supernovaTex.dispose()
      butterflyGeo.dispose()
      pillarGeo.dispose()
      rosetteGeo.dispose()
      starGeo.dispose()
      galaxyGeo.dispose()
      heroStarGeo.dispose()
    }
  }, [spriteTex, butterflyTex, galaxyTex, supernovaTex, butterflyGeo, pillarGeo, rosetteGeo, starGeo, galaxyGeo, heroStarGeo])

  /* ---------- Render: 5 Layers + Effects ---------- */
  return (
    <>
      <PostProcessing scrollSmooth={scrollSmooth} />

      <group ref={rigRef}>
        {/* LAYER 5: Andromeda Galaxy (Background) */}
        <group ref={galaxyRef} position={[3, 1.5, -8]} rotation={[0.3, 0, -0.2]}>
          <points geometry={galaxyGeo}>
            <shaderMaterial
              vertexShader={GALAXY_VERT}
              fragmentShader={GALAXY_FRAG}
              uniforms={galaxyUniforms}
              transparent
              depthWrite={false}
              toneMapped={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
        </group>

        {/* LAYER 4: Star Field */}
        <points geometry={starGeo}>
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

        {/* LAYER 3: Rosette Gas Field */}
        <points geometry={rosetteGeo}>
          <shaderMaterial
            vertexShader={ROSETTE_VERT}
            fragmentShader={ROSETTE_FRAG}
            uniforms={rosetteUniforms}
            transparent
            depthWrite={false}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
          />
        </points>

        {/* LAYER 2: Eagle Pillars */}
        <points geometry={pillarGeo}>
          <shaderMaterial
            vertexShader={PILLAR_VERT}
            fragmentShader={PILLAR_FRAG}
            uniforms={pillarUniforms}
            transparent
            depthWrite={false}
            toneMapped={false}
          />
        </points>

        {/* LAYER 1: Butterfly Core */}
        <group position={[0, 0, -0.5]}>
          {/* Central glow sprite */}
          <sprite ref={coreRef} position={[0, 0, 0]} scale={[2.8, 3.4, 1]}>
            <spriteMaterial
              map={butterflyTex}
              transparent
              opacity={0.9}
              depthWrite={false}
              toneMapped={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>

          {/* Butterfly particle system */}
          <points geometry={butterflyGeo}>
            <shaderMaterial
              vertexShader={BUTTERFLY_VERT}
              fragmentShader={BUTTERFLY_FRAG}
              uniforms={butterflyUniforms}
              transparent
              depthWrite={false}
              toneMapped={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
        </group>

        {/* Hero Stars */}
        <points geometry={heroStarGeo}>
          <shaderMaterial
            vertexShader={HERO_STAR_VERT}
            fragmentShader={HERO_STAR_FRAG}
            uniforms={heroStarUniforms}
            transparent
            depthWrite={false}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
          />
        </points>

        {/* Supernova Explosions */}
        <SupernovaSystem supernovae={supernovaeRef} spriteTex={supernovaTex} />
      </group>
    </>
  )
}

/* ---------- Loading Screen Component ---------- */
function LoadingScreen({ progress }: { progress: number }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020308]">
      <div className="text-center">
        <div className="mb-4 text-2xl font-bold text-white tracking-wider">
          CELESTIAL CATHEDRAL
        </div>
        <div className="w-64 h-1 bg-gray-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-cyan-400 via-magenta-500 to-violet-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2 text-sm text-gray-400">
          {progress < 100 ? `Loading universe... ${progress}%` : 'Entering the cosmos'}
        </div>
      </div>
    </div>
  )
}

/* ---------- Main Export with Loading ---------- */
export function HeroCanvas() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => setVisible(entries[0]?.isIntersecting ?? true),
      { threshold: 0.01 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Simulate loading progress
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval)
          setTimeout(() => setLoaded(true), 500)
          return 100
        }
        return p + Math.random() * 15
      })
    }, 200)
    return () => clearInterval(interval)
  }, [])

  return (
    <div ref={wrapperRef} className="w-full h-full relative">
      {!loaded && <LoadingScreen progress={Math.min(100, Math.floor(progress))} />}

      <Canvas
        className="w-full h-full"
        frameloop={visible ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6.5], fov: 55 }}
        gl={{ 
          antialias: false, 
          alpha: true, 
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        style={{ pointerEvents: 'none' }}
        onCreated={() => setProgress(100)}
      >
        <CelestialCathedral />
      </Canvas>
    </div>
  )
}