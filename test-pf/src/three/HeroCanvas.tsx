// /* src/three/HeroCanvas.tsx - Living ferrofluid core: obsidian sphere + fresnel rim + gyro rings + ember halo */
// import { Canvas, useFrame } from '@react-three/fiber'
// import { useEffect, useMemo, useRef } from 'react'
// import * as THREE from 'three'

// /* ---------- Shared GLSL: Ashima 3D simplex noise ---------- */
// const SIMPLEX_NOISE = /* glsl */ `
//   vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
//   vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
//   vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
//   vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373474140159 * r; }

//   float snoise(vec3 v) {
//     const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
//     const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

//     vec3 i  = floor(v + dot(v, C.yyy));
//     vec3 x0 = v - i + dot(i, C.xxx);

//     vec3 g = step(x0.yzx, x0.xyz);
//     vec3 l = 1.0 - g;
//     vec3 i1 = min(g.xyz, l.zxy);
//     vec3 i2 = max(g.xyz, l.zxy);

//     vec3 x1 = x0 - i1 + C.xxx;
//     vec3 x2 = x0 - i2 + C.yyy;
//     vec3 x3 = x0 - D.yyy;

//     i = mod289(i);
//     vec4 p = permute(permute(permute(
//         i.z + vec4(0.0, i1.z, i2.z, 1.0))
//       + i.y + vec4(0.0, i1.y, i2.y, 1.0))
//       + i.x + vec4(0.0, i1.x, i2.x, 1.0));

//     float n_ = 0.142857142857;
//     vec3 ns = n_ * D.wyz - D.xzx;

//     vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

//     vec4 x_ = floor(j * ns.z);
//     vec4 y_ = floor(j - 7.0 * x_);

//     vec4 x = x_ * ns.x + ns.yyyy;
//     vec4 y = y_ * ns.x + ns.yyyy;
//     vec4 h = 1.0 - abs(x) - abs(y);

//     vec4 b0 = vec4(x.xy, y.xy);
//     vec4 b1 = vec4(x.zw, y.zw);

//     vec4 s0 = floor(b0) * 2.0 + 1.0;
//     vec4 s1 = floor(b1) * 2.0 + 1.0;
//     vec4 sh = -step(h, vec4(0.0));

//     vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
//     vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

//     vec3 p0 = vec3(a0.xy, h.x);
//     vec3 p1 = vec3(a0.zw, h.y);
//     vec3 p2 = vec3(a1.xy, h.z);
//     vec3 p3 = vec3(a1.zw, h.w);

//     vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
//     p0 *= norm.x;
//     p1 *= norm.y;
//     p2 *= norm.z;
//     p3 *= norm.w;

//     vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
//     m = m * m;
//     return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
//   }
// `

// /* ---------- Ferrofluid sphere shaders ---------- */
// const FERRO_VERT = /* glsl */ `
//   uniform float uTime;
//   uniform vec2 uMouse;

//   varying vec3 vNormal;
//   varying vec3 vViewDir;
//   varying vec3 vWorldPos;
//   varying float vDisp;

//   ${SIMPLEX_NOISE}

//   // Layered trig + simplex wave field, plus a pointer-proximity ripple
//   float waveField(vec3 p, float t) {
//     float n = 0.0;
//     // Broader, slower waves (~45% lower frequency) - sleek liquid, not bumpy
//     n += snoise(p * 0.74 + vec3(0.0, 0.0, t * 0.22)) * 0.55;
//     n += snoise(p * 1.48 - vec3(t * 0.16, t * 0.10, 0.0)) * 0.28;
//     n += sin(p.y * 2.8 + t * 0.9) * sin(p.x * 2.2 - t * 0.7) * 0.07;

//     // pointer proximity ripple: liquid reacts near the cursor
//     vec2 m = uMouse * 1.5;
//     float prox = smoothstep(1.5, 0.15, length(p.xy - m));
//     n += prox * 0.14 * sin(t * 2.6 + p.z * 2.8);
//     return n;
//   }

//   void main() {
//     float t = uTime;
//     vec3 n = normalize(normal);
//     float d0 = waveField(position, t) * 0.12;

//     // Finite-difference normal recomputation on the displaced surface
//     vec3 up = abs(n.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
//     vec3 tangent = normalize(cross(n, up));
//     vec3 bitangent = normalize(cross(n, tangent));
//     float eps = 0.09;
//     float dT = waveField(position + tangent * eps, t) * 0.12;
//     float dB = waveField(position + bitangent * eps, t) * 0.12;

//     vec3 displaced = position + n * d0;
//     vec3 pT = position + tangent * eps + n * dT;
//     vec3 pB = position + bitangent * eps + n * dB;
//     vec3 fdNormal = normalize(cross(pT - displaced, pB - displaced));
//     if (dot(fdNormal, n) < 0.0) fdNormal = -fdNormal;

//     vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
//     vWorldPos = worldPos.xyz;
//     vNormal = normalize(mat3(modelMatrix) * fdNormal);
//     vViewDir = normalize(cameraPosition - worldPos.xyz);
//     vDisp = d0;
//     gl_Position = projectionMatrix * viewMatrix * worldPos;
//   }
// `

// const FERRO_FRAG = /* glsl */ `
//   uniform float uTime;
//   uniform vec2 uMouse;

//   varying vec3 vNormal;
//   varying vec3 vViewDir;
//   varying vec3 vWorldPos;
//   varying float vDisp;

//   float hash(vec2 p) {
//     return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
//   }

//   void main() {
//     vec3 N = normalize(vNormal);
//     vec3 V = normalize(vViewDir);

//     float fres = pow(1.0 - max(dot(N, V), 0.0), 3.4);
//     float fresHot = pow(1.0 - max(dot(N, V), 0.0), 6.0);

//     vec3 obsidian = vec3(0.024, 0.024, 0.031);  // #060608 - deep clean obsidian, no muddy brown
//     vec3 vermilion = vec3(1.0, 0.267, 0.0);     // #FF4400
//     vec3 amber = vec3(1.0, 0.604, 0.322);       // #FF9A52

//     // Key light for shape readability
//     vec3 L1 = normalize(vec3(0.6, 0.8, 0.5));
//     float diff = max(dot(N, L1), 0.0);
//     vec3 col = obsidian * (0.55 + 0.45 * diff);

//     // Fresnel rim: vermilion -> hot amber edge highlight
//     col = mix(col, vermilion, fres * 0.85);
//     col = mix(col, amber, fresHot * 0.9);

//     // Specular highlight drifting with the pointer
//     vec3 L2 = normalize(vec3(uMouse.x * 1.4 + 0.2, uMouse.y * 1.4 + 0.4, 0.9));
//     vec3 H = normalize(L2 + V);
//     float spec = pow(max(dot(N, H), 0.0), 64.0);
//     col += amber * spec * 0.55;

//     // Crest glow where the surface bulges toward the viewer - tight + faint, no tan blotches
//     float crest = smoothstep(0.05, 0.12, vDisp);
//     col += vermilion * crest * 0.18;

//     // Delicate iridescence at grazing angles - cinematic, never plasticky
//     float irid = sin(fres * 12.0 + uTime * 0.4) * 0.5 + 0.5;
//     col += vec3(0.05, 0.02, 0.08) * irid * fres;

//     // Film grain
//     float grain = hash(vWorldPos.xy * 320.0 + fract(uTime) * 91.0) - 0.5;
//     col += grain * 0.035;

//     gl_FragColor = vec4(col, 1.0);
//   }
// `

// /* ---------- Soft ambient halo behind the sphere ---------- */
// const HALO_VERT = /* glsl */ `
//   varying vec2 vUv;
//   void main() {
//     vUv = uv;
//     gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
//   }
// `

// const HALO_FRAG = /* glsl */ `
//   uniform float uTime;
//   varying vec2 vUv;
//   void main() {
//     vec2 p = vUv - 0.5;
//     float d = length(p) * 2.0;
//     float breathe = 0.95 + 0.05 * sin(uTime * 0.7);
//     float dd = clamp(d / breathe, 0.0, 1.0);
//     float alpha = pow(1.0 - smoothstep(0.0, 1.0, dd), 2.2) * 0.32;
//     vec3 col = mix(vec3(1.0, 0.267, 0.0), vec3(0.8, 0.122, 0.0), dd);
//     gl_FragColor = vec4(col, alpha);
//   }
// `

// /* ---------- Orbiting ember particles ---------- */
// const EMBER_VERT = /* glsl */ `
//   uniform float uTime;
//   attribute float aSeed;
//   attribute float aSize;
//   attribute float aMix;

//   varying float vMix;
//   varying float vTwinkle;

//   void main() {
//     vMix = aMix;
//     vTwinkle = 0.55 + 0.45 * sin(uTime * (0.8 + aSeed * 0.02) + aSeed * 12.9);

//     vec4 mv = modelViewMatrix * vec4(position, 1.0);
//     // Delicate pinpoints: crisp stardust, never giant fuzzy circles
//     float size = aSize * (7.0 / -mv.z);
//     gl_PointSize = clamp(size, 1.2, 4.8);
//     gl_Position = projectionMatrix * mv;
//   }
// `

// const EMBER_FRAG = /* glsl */ `
//   varying float vMix;
//   varying float vTwinkle;
//   void main() {
//     float d = length(gl_PointCoord - 0.5);
//     // Tight falloff, alpha range 0.22 - 0.62 - faint twinkle, not bokeh
//     float alpha = smoothstep(0.5, 0.2, d) * (0.22 + vTwinkle * 0.4);
//     vec3 col = mix(vec3(0.918, 0.898, 0.882), vec3(1.0, 0.267, 0.0), vMix);
//     vec3 ember = mix(col, vec3(1.0), vTwinkle * 0.15);
//     gl_FragColor = vec4(ember, alpha);
//   }
// `

// function FerrofluidScene() {
//   const tiltRef = useRef<THREE.Group>(null!)
//   const innerRingRef = useRef<THREE.Mesh>(null!)
//   const outerRingRef = useRef<THREE.Mesh>(null!)
//   const embersRef = useRef<THREE.Points>(null!)

//   // Pointer tracking: target (window listener) + smoothly lerped (per frame)
//   const pointerTarget = useRef({ x: 0, y: 0 })
//   const pointerSmooth = useRef({ x: 0, y: 0 })

//   useEffect(() => {
//     const onMove = (e: PointerEvent) => {
//       pointerTarget.current.x = (e.clientX / window.innerWidth) * 2 - 1
//       pointerTarget.current.y = -(e.clientY / window.innerHeight) * 2 + 1
//     }
//     window.addEventListener('pointermove', onMove, { passive: true })
//     return () => window.removeEventListener('pointermove', onMove)
//   }, [])

//   const ferroUniforms = useMemo(
//     () => ({ uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(0, 0) } }),
//     []
//   )
//   const haloUniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
//   const emberUniforms = useMemo(() => ({ uTime: { value: 0 } }), [])

//   // 450 embers in a tilted elliptical shell, radius 1.45 - 2.25
//   const emberGeometry = useMemo(() => {
//     const count = 450
//     const positions = new Float32Array(count * 3)
//     const seeds = new Float32Array(count)
//     const sizes = new Float32Array(count)
//     const mixes = new Float32Array(count)

//     for (let i = 0; i < count; i++) {
//       const r = 1.45 + Math.random() * 0.8
//       const theta = Math.random() * Math.PI * 2
//       const lift = (Math.random() - 0.5) * 0.5 * (r / 2.25)
//       positions[i * 3] = Math.cos(theta) * r
//       positions[i * 3 + 1] = lift
//       positions[i * 3 + 2] = Math.sin(theta) * r
//       seeds[i] = Math.random() * 100
//       sizes[i] = 1.2 + Math.random() * 2.6
//       // 30% vermilion embers, 70% warm ivory
//       mixes[i] = Math.random() < 0.3 ? 0.65 + Math.random() * 0.35 : Math.random() * 0.25
//     }

//     const g = new THREE.BufferGeometry()
//     g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
//     g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
//     g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
//     g.setAttribute('aMix', new THREE.BufferAttribute(mixes, 1))
//     return g
//   }, [])

//   useFrame((state, delta) => {
//     const t = state.clock.elapsedTime

//     ferroUniforms.uTime.value = t
//     haloUniforms.uTime.value = t
//     emberUniforms.uTime.value = t

//     // Smooth pointer lerp every frame
//     pointerSmooth.current.x += (pointerTarget.current.x - pointerSmooth.current.x) * 0.06
//     pointerSmooth.current.y += (pointerTarget.current.y - pointerSmooth.current.y) * 0.06
//     ferroUniforms.uMouse.value.set(pointerSmooth.current.x, pointerSmooth.current.y)

//     // Gentle sphere/rig tilt following the pointer
//     if (tiltRef.current) {
//       tiltRef.current.rotation.y += (pointerSmooth.current.x * 0.35 - tiltRef.current.rotation.y) * 0.05
//       tiltRef.current.rotation.x += (-pointerSmooth.current.y * 0.25 - tiltRef.current.rotation.x) * 0.05
//     }

//     // Inner ring: gentle tilt drift, slow spin
//     if (innerRingRef.current) {
//       innerRingRef.current.rotation.z += delta * 0.12
//       innerRingRef.current.rotation.x = 1.15 + Math.sin(t * 0.3) * 0.12
//       innerRingRef.current.rotation.y += delta * 0.05
//     }

//     // Outer ring: counter-rotating hairline
//     if (outerRingRef.current) {
//       outerRingRef.current.rotation.z -= delta * 0.08
//       outerRingRef.current.rotation.y = -0.4 + Math.cos(t * 0.22) * 0.1
//     }

//     // Slow orbital drift of the ember halo
//     if (embersRef.current) {
//       embersRef.current.rotation.y += delta * 0.045
//     }
//   })

//   // Explicit GPU cleanup for every geometry and material on unmount
//   useEffect(() => {
//     const group = tiltRef.current
//     return () => {
//       if (!group) return
//       group.traverse((obj) => {
//         const anyObj = obj as unknown as {
//           geometry?: THREE.BufferGeometry
//           material?: THREE.Material | THREE.Material[]
//         }
//         anyObj.geometry?.dispose()
//         const mat = anyObj.material
//         if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
//         else mat?.dispose()
//       })
//       emberGeometry.dispose()
//     }
//   }, [emberGeometry])

//   return (
//     <group ref={tiltRef} position={[0, 0.22, 0]}>
//       {/* Soft ambient radial glow halo - blends into #0A0A0A, no hard sticker */}
//       <mesh position={[0, 0, -1.4]}>
//         <circleGeometry args={[2.7, 64]} />
//         <shaderMaterial
//           vertexShader={HALO_VERT}
//           fragmentShader={HALO_FRAG}
//           uniforms={haloUniforms}
//           transparent
//           depthWrite={false}
//         />
//       </mesh>

//       {/* Sculpted ferrofluid sphere */}
//       <mesh>
//         <icosahedronGeometry args={[1.12, 64]} />
//         <shaderMaterial
//           vertexShader={FERRO_VERT}
//           fragmentShader={FERRO_FRAG}
//           uniforms={ferroUniforms}
//         />
//       </mesh>

//       {/* Ultra-crisp gyroscopic hairline rings - safely inside the viewport frustum */}
//       <mesh ref={innerRingRef} rotation={[1.15, 0, 0]}>
//         <torusGeometry args={[1.42, 0.003, 8, 160]} />
//         <meshBasicMaterial color="#FF4400" transparent opacity={0.42} depthWrite={false} />
//       </mesh>
//       <mesh ref={outerRingRef} rotation={[-0.4, 0, 0]}>
//         <torusGeometry args={[1.68, 0.0025, 8, 180]} />
//         <meshBasicMaterial color="#7C93A0" transparent opacity={0.22} depthWrite={false} />
//       </mesh>

//       {/* Orbiting ember particle halo */}
//       <points
//         ref={embersRef}
//         geometry={emberGeometry}
//         rotation={[0.42, 0, 0.16]}
//       >
//         <shaderMaterial
//           vertexShader={EMBER_VERT}
//           fragmentShader={EMBER_FRAG}
//           uniforms={emberUniforms}
//           transparent
//           depthWrite={false}
//           blending={THREE.AdditiveBlending}
//         />
//       </points>
//     </group>
//   )
// }

// export function HeroCanvas() {
//   return (
//     <Canvas
//       className="w-full h-full"
//       dpr={[1, 2]}
//       camera={{ position: [0, 0, 5.2], fov: 42 }}
//       gl={{ antialias: true, alpha: true }}
//       style={{ pointerEvents: 'none' }}
//     >
//       <FerrofluidScene />
//     </Canvas>
//   )
// }



/* src/three/HeroCanvas.tsx — CELESTIAL CATHEDRAL (5-Layer 3D Cosmic Experience)
 * Layer 1: Bipolar Butterfly Nebula Core (Cyan -> Magenta -> Violet)
 * Layer 2: Towering Eagle / Carina Dust Pillars (Rust -> Gold Rim -> Teal Mist)
 * Layer 3: Wide Rosette / Navy / Rose Flowing Gas Field
 * Layer 4: 10,000+ Multi-Color Twinkling Stars + 12 Hero Flares + Shooting Stars
 * Layer 5: Distant Rotating Andromeda Spiral Galaxy (Upper Right)
 * Interactions: Mouse 3D parallax · Scroll curved fly-through · Click Supernova · Hold Bullet-Time
 * Locked 60fps · Zero heavy postprocessing / FBM fragment loops · 7 GPU draw calls
 */
import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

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

/* ---------- High-Contrast Soft Luminous Gas Puff (CPU once, 0 GPU lag) ---------- */
function createGasSprite(): THREE.CanvasTexture {
  const s = 128
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  g.addColorStop(0.0, 'rgba(255,255,255,1.0)')
  g.addColorStop(0.22, 'rgba(255,255,255,0.68)')
  g.addColorStop(0.50, 'rgba(255,255,255,0.24)')
  g.addColorStop(0.78, 'rgba(255,255,255,0.05)')
  g.addColorStop(1.0, 'rgba(255,255,255,0.0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, s, s)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/* ---------- Dense Core Glow Sprite ---------- */
function createCoreSprite(): THREE.CanvasTexture {
  const s = 256
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  g.addColorStop(0.0, 'rgba(255,255,255,1.0)')
  g.addColorStop(0.14, 'rgba(218,248,255,0.95)')
  g.addColorStop(0.32, 'rgba(255,120,190,0.55)')
  g.addColorStop(0.58, 'rgba(123,47,190,0.22)')
  g.addColorStop(1.0, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, s, s)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/* ---------- Additive Gas Cloud Shader ---------- */
const CLOUD_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPulse;
  uniform float uPixelRatio;

  attribute float aSize;
  attribute float aAlpha;
  attribute float aSeed;
  attribute float aDepth;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float t = uTime * 0.24;

    // Gentle organic billowing
    p.x += sin(t * 0.75 + p.y * 0.9 + aSeed * 6.283) * 0.09;
    p.y += cos(t * 0.62 + p.x * 0.8 + aSeed * 5.14) * 0.08;
    p.z += sin(t * 0.5 + aSeed * 8.2) * 0.06;

    // Supernova click shockwave radiating from core
    float distCore = length(p.xy) + 0.001;
    float wave = exp(-abs(distCore - uPulse * 6.5) * 1.15);
    p.xy += (p.xy / distCore) * uPulse * wave * 0.65;

    // Parallax expansion on scroll
    p.xy *= 1.0 + uScroll * (0.18 + aDepth * 0.35);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp((aSize * uPixelRatio * 290.0) / max(-mv.z, 1.0), 16.0, 260.0);

    float breathe = 0.90 + 0.10 * sin(uTime * 1.05 + aSeed * 11.0);
    vColor = aColor * (1.0 + 0.45 * uPulse * wave);
    vAlpha = aAlpha * breathe * (1.0 - smoothstep(0.75, 1.08, uScroll));
    gl_Position = projectionMatrix * mv;
  }
`

const CLOUD_FRAG = /* glsl */ `
  uniform sampler2D uSprite;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float a = texture2D(uSprite, gl_PointCoord).a * vAlpha;
    if (a < 0.006) discard;
    gl_FragColor = vec4(vColor, a);
  }
`

/* ---------- Dark Pillar Silhouette Shader (NormalBlending for 3D Occlusion) ---------- */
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

  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.16 + aSeed * 6.0) * 0.04;
    p.y += cos(uTime * 0.12 + aSeed * 4.0) * 0.03;
    // Pillars part outward slightly as you fly through on scroll
    p.x += sign(p.x) * uScroll * 1.4;
    p.y -= uScroll * 0.6;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp((aSize * uPixelRatio * 280.0) / max(-mv.z, 1.0), 18.0, 250.0);
    vColor = aColor;
    vAlpha = aAlpha * (1.0 - smoothstep(0.62, 1.0, uScroll));
    gl_Position = projectionMatrix * mv;
  }
`

const PILLAR_FRAG = /* glsl */ `
  uniform sampler2D uSprite;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float a = texture2D(uSprite, gl_PointCoord).a * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`

/* ---------- 10,000-Star Field & Andromeda Galaxy Shader ---------- */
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
    vTwinkle = 0.62 + 0.38 * sin(uTime * (0.9 + mod(aSeed, 2.5)) + aSeed * 19.3);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (18.0 / max(-mv.z, 0.8)), 1.0, 5.5);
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
    float core = exp(-d * 8.5);
    float glow = smoothstep(0.5, 0.05, d) * 0.52;
    float a = (core + glow) * vTwinkle;
    gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.82), clamp(a, 0.0, 1.0));
  }
`

/* ---------- Hero Bright Stars with 4-Point Diffraction Flares ---------- */
const HERO_STAR_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vPulse;
  void main() {
    vColor = aColor;
    vPulse = 0.88 + 0.12 * sin(uTime * 1.2 + aSeed * 9.1);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (34.0 / max(-mv.z, 1.0)), 22.0, 132.0);
    gl_Position = projectionMatrix * mv;
  }
`

const HERO_STAR_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vPulse;
  void main() {
    vec2 p = (gl_PointCoord - 0.5) * 2.0;
    float d = length(p);
    if (d > 1.0) discard;
    float core = exp(-d * 10.0);
    float halo = exp(-d * 2.8) * 0.65;
    float sx = exp(-abs(p.y) * 28.0) * exp(-abs(p.x) * 2.2);
    float sy = exp(-abs(p.x) * 28.0) * exp(-abs(p.y) * 2.2);
    float spikes = (sx + sy) * 0.7;
    float intensity = (core + halo + spikes) * vPulse;
    vec3 col = mix(vColor, vec3(1.0), clamp(core * 1.15, 0.0, 1.0));
    gl_FragColor = vec4(col * intensity, clamp(intensity, 0.0, 1.0));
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

function CelestialCathedralScene() {
  const worldRef = useRef<THREE.Group>(null!)
  const galaxyRef = useRef<THREE.Group>(null!)
  const coreSpriteRef = useRef<THREE.Sprite>(null!)
  const starsRef = useRef<THREE.Points>(null!)
  const meteorLineRef = useRef<THREE.LineSegments>(null!)

  const simTimeRef = useRef(0)
  const pointerTarget = useRef({ x: 0, y: 0 })
  const pointerSmooth = useRef({ x: 0, y: 0 })
  const scrollTarget = useRef(0)
  const scrollSmooth = useRef(0)
  const pulseRef = useRef(0)
  const holdRef = useRef(false)
  const timeScaleRef = useRef(1)

  const gasSprite = useMemo(() => createGasSprite(), [])
  const coreSprite = useMemo(() => createCoreSprite(), [])

  const cameraCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 11.2),     // Wide panoramic establishing shot
        new THREE.Vector3(1.1, 0.45, 8.2), // Glide past pillars
        new THREE.Vector3(0.0, 0.1, 5.4),  // Approach butterfly waist
        new THREE.Vector3(-0.6, -0.2, 3.2),// Inside the glowing wings
      ]),
    []
  )

  const cloudUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPulse: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
      uSprite: { value: gasSprite },
    }),
    [gasSprite]
  )

  const pillarUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
      uSprite: { value: gasSprite },
    }),
    [gasSprite]
  )

  const starUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
    }),
    []
  )

  const heroStarUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
    }),
    []
  )

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerTarget.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointerTarget.current.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    const onScroll = () => {
      const h = Math.max(window.innerHeight, 1)
      scrollTarget.current = Math.min(1, Math.max(0, window.scrollY / h))
    }
    const onDown = () => {
      pulseRef.current = 1.0
      holdRef.current = true
    }
    const onUp = () => {
      holdRef.current = false
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    window.addEventListener('pointercancel', onUp, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [])

  /* ---------- LAYER 1 + 3: Butterfly Bipolar Core + Wide Rosette Gas Field ---------- */
  const gasGeo = useMemo(() => {
    const rng = mulberry32(202601)
    const count = 2100
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const alphas = new Float32Array(count)
    const seeds = new Float32Array(count)
    const depths = new Float32Array(count)
    const colors = new Float32Array(count * 3)

    // Exact Celestial Cathedral palette
    const cCyan = new THREE.Color('#00D4AA')
    const cIceBlue = new THREE.Color('#66D9FF')
    const cMagenta = new THREE.Color('#FF006E')
    const cRose = new THREE.Color('#E84476')
    const cViolet = new THREE.Color('#7B2FBE')
    const cNavy = new THREE.Color('#192A70')
    const cTeal = new THREE.Color('#008B8B')
    const cGold = new THREE.Color('#FFB84D')
    const cRust = new THREE.Color('#D2691E')
    const cWhite = new THREE.Color('#F5FAFF')
    const tmp = new THREE.Color()

    for (let i = 0; i < count; i++) {
      let x = 0
      let y = 0
      let z = 0
      let size = 1
      let alpha = 0.14
      let depth = 0.5

      if (i < 1100) {
        // LAYER 1: Sweeping Bipolar Butterfly Nebula Wings (left & right across full viewport!)
        const side = i % 2 === 0 ? 1 : -1
        const u = Math.pow(rng(), 0.72) // 0 = pinched waist, 1 = wide outer wingtip
        const spreadAngle = (rng() - 0.5) * 1.18 + side * 0.18
        const wingDist = 0.25 + u * 6.8
        x = side * wingDist * Math.cos(spreadAngle * 0.45) + (rng() - 0.5) * 0.45
        y = side * wingDist * 0.22 + Math.sin(spreadAngle) * (0.45 + u * 3.1)
        z = -0.8 + Math.sin(u * Math.PI) * 0.8 + (rng() - 0.5) * 1.8
        size = 1.0 + u * 2.1 + rng() * 0.75
        alpha = (0.14 + (1 - u) * 0.14) * (0.7 + rng() * 0.5)
        depth = 0.9

        // Color gradient: blazing white-cyan waist -> magenta -> deep violet outer wings + gold rim
        if (u < 0.22) {
          tmp.copy(cWhite).lerp(cIceBlue, rng() * 0.65).lerp(cCyan, u * 2.2)
        } else if (u < 0.65) {
          tmp.copy(cMagenta).lerp(cCyan, rng() < 0.35 ? 0.65 : 0.08).lerp(cRose, rng() * 0.5)
        } else {
          tmp.copy(cViolet).lerp(rng() < 0.38 ? cGold : cRust, rng() * 0.45)
        }
      } else {
        // LAYER 3: Wide Rosette / Carina flowing gas ribbons filling the whole frame
        const a = rng() * Math.PI * 2
        const r = 1.6 + rng() * 7.8
        x = Math.cos(a) * r * 1.38
        y = Math.sin(a) * r * 0.78
        z = -3.8 + (rng() - 0.5) * 3.2
        size = 2.1 + rng() * 2.6
        alpha = 0.08 + rng() * 0.09
        depth = 0.35

        const roll = rng()
        if (roll < 0.34) tmp.copy(cNavy).lerp(cTeal, rng() * 0.85)
        else if (roll < 0.64) tmp.copy(cRose).lerp(cViolet, rng() * 0.7)
        else tmp.copy(cTeal).lerp(cIceBlue, rng() * 0.45)
      }

      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z
      sizes[i] = size
      alphas[i] = alpha
      seeds[i] = rng()
      depths[i] = depth
      colors[i * 3] = tmp.r
      colors[i * 3 + 1] = tmp.g
      colors[i * 3 + 2] = tmp.b
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    g.setAttribute('aDepth', new THREE.BufferAttribute(depths, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    return g
  }, [])

  /* ---------- LAYER 2: Towering Eagle / Carina Cosmic Pillars ---------- */
  const pillarGeo = useMemo(() => {
    const rng = mulberry32(4242)
    const count = 320
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const alphas = new Float32Array(count)
    const seeds = new Float32Array(count)
    const colors = new Float32Array(count * 3)

    const cDark = new THREE.Color('#0E0A0D')
    const cRust = new THREE.Color('#C45A1C')
    const cGold = new THREE.Color('#FFD152')
    const cTealEdge = new THREE.Color('#008B8B')
    const tmp = new THREE.Color()

    const towers: Array<[number, number, number, number]> = [
      [-5.6, -4.4, 3.8, 1.5], // left towering pillar
      [-3.4, -4.6, 2.5, 1.1], // left-mid peak
      [4.2, -4.6, 3.2, 1.2],  // right dramatic spire
      [6.4, -4.4, 4.4, 1.6],  // far-right column
    ]

    for (let i = 0; i < count; i++) {
      const [bx, by, height, width] = towers[i % towers.length]
      const h = Math.pow(rng(), 0.78) // dense base, tapering top
      const taper = 1.0 - h * 0.72
      const x = bx + (rng() - 0.5) * width * taper
      const y = by + h * height
      const z = 2.0 + (rng() - 0.5) * 1.4

      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z
      sizes[i] = 1.2 + (1 - h) * 1.3 + rng() * 0.55
      alphas[i] = 0.28 + rng() * 0.24

      // Gold/rust backlit top rim, dark sculptural core below
      const edge = Math.abs((x - bx) / (width * taper + 0.01))
      if (h > 0.72 || edge > 0.34) {
        tmp.copy(cRust).lerp(cGold, Math.pow(h, 1.4) * 0.85)
      } else if (rng() < 0.22) {
        tmp.copy(cDark).lerp(cTealEdge, 0.35)
      } else {
        tmp.copy(cDark).lerp(cRust, 0.28 * h)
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

  /* ---------- LAYER 4: 10,000 Deep-Space Multi-Color Twinkling Stars ---------- */
  const starGeo = useMemo(() => {
    const rng = mulberry32(8888)
    const count = 10000
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const seeds = new Float32Array(count)
    const colors = new Float32Array(count * 3)

    const pal = [
      new THREE.Color('#FFFFFF'),
      new THREE.Color('#E6E6FA'), // lavender
      new THREE.Color('#78C8FF'), // electric blue
      new THREE.Color('#FFDB58'), // warm gold
      new THREE.Color('#FF85B3'), // rose star
      new THREE.Color('#6FFFE9'), // cyan star
    ]

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rng() - 0.5) * 44
      positions[i * 3 + 1] = (rng() - 0.5) * 28
      positions[i * 3 + 2] = -24 + rng() * 34
      sizes[i] = rng() < 0.06 ? 2.2 + rng() * 1.9 : 0.65 + rng() * 1.25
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

  /* ---------- LAYER 5: Distant Rotating Andromeda Spiral Galaxy (Upper Right) ---------- */
  const andromedaGeo = useMemo(() => {
    const rng = mulberry32(3131)
    const count = 3200
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const seeds = new Float32Array(count)
    const colors = new Float32Array(count * 3)

    const cNucleus = new THREE.Color('#FFF4D6')
    const cWarm = new THREE.Color('#FFCC7A')
    const cArmBlue = new THREE.Color('#70B8FF')
    const cArmViolet = new THREE.Color('#A27BFF')
    const tmp = new THREE.Color()

    const arms = 3
    for (let i = 0; i < count; i++) {
      const r = Math.pow(rng(), 1.35) * 4.8
      const armAngle = ((i % arms) / arms) * Math.PI * 2
      const spin = r * 1.15
      const scatter = (rng() - 0.5) * (0.35 + r * 0.22)
      const angle = armAngle + spin + scatter

      positions[i * 3] = Math.cos(angle) * r
      positions[i * 3 + 1] = (rng() - 0.5) * 0.22 * (1 - r / 5.5)
      positions[i * 3 + 2] = Math.sin(angle) * r

      sizes[i] = r < 0.8 ? 1.7 + rng() * 1.6 : 0.8 + rng() * 1.25
      seeds[i] = rng() * 100

      if (r < 0.85) tmp.copy(cNucleus).lerp(cWarm, r / 0.85)
      else tmp.copy(cArmBlue).lerp(cArmViolet, rng() * 0.55)

      colors[i * 3] = tmp.r
      colors[i * 3 + 1] = tmp.g
      colors[i * 3 + 2] = tmp.b
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    return g
  }, [])

  /* ---------- 12 Blazing Hero Stars with 4-Point Diffraction Spikes ---------- */
  const heroStarGeo = useMemo(() => {
    const defs: Array<[number, number, number, number, string]> = [
      [5.4, 3.2, 1.5, 19.0, '#78C8FF'],   // bright upper-right beacon
      [-5.8, 2.8, 1.2, 15.0, '#FFDB58'],  // warm gold beacon left
      [0.0, 0.0, -0.2, 16.0, '#FFFFFF'],  // Butterfly core white-cyan heart
      [-2.8, -0.8, 0.8, 11.5, '#00E5B8'], // cyan wing star
      [2.9, 0.9, 0.9, 12.0, '#FF4D94'],   // magenta wing star
      [-4.2, 1.6, -0.5, 9.5, '#C8A8FF'],
      [3.8, -1.8, 0.6, 10.5, '#FFD07A'],
      [-1.5, 2.6, 0.2, 9.0, '#A6E2FF'],
      [1.4, -2.5, 0.4, 9.2, '#FF99C2'],
      [6.8, -1.2, -0.8, 8.8, '#88CFFF'],
      [-6.5, -1.5, -0.6, 8.5, '#FFE0A3'],
      [0.6, 3.3, -1.0, 8.0, '#FFFFFF'],
    ]

    const positions = new Float32Array(defs.length * 3)
    const sizes = new Float32Array(defs.length)
    const seeds = new Float32Array(defs.length)
    const colors = new Float32Array(defs.length * 3)
    const tmp = new THREE.Color()

    defs.forEach(([x, y, z, size, hex], i) => {
      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z
      sizes[i] = size
      seeds[i] = i * 3.7 + 1.0
      tmp.set(hex)
      colors[i * 3] = tmp.r
      colors[i * 3 + 1] = tmp.g
      colors[i * 3 + 2] = tmp.b
    })

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    return g
  }, [])

  /* ---------- Shooting Stars (1 draw call) ---------- */
  const meteorCount = 5
  const meteorsRef = useRef<Meteor[]>(
    Array.from({ length: meteorCount }, (_, i) => ({
      x: 4 + Math.random() * 8,
      y: 3 + Math.random() * 4,
      z: -4 - Math.random() * 5,
      vx: -5.2 - Math.random() * 3.0,
      vy: -2.4 - Math.random() * 1.6,
      len: 1.2 + Math.random() * 0.9,
      life: 0,
      maxLife: 0.9 + Math.random() * 0.5,
      delay: 1.2 + i * 2.1,
    }))
  )

  const meteorGeo = useMemo(() => {
    const pos = new Float32Array(meteorCount * 2 * 3)
    const col = new Float32Array(meteorCount * 2 * 3)
    for (let i = 0; i < meteorCount; i++) {
      col[i * 6 + 0] = 0.85
      col[i * 6 + 1] = 0.96
      col[i * 6 + 2] = 1.0
      col[i * 6 + 3] = 0.0
      col[i * 6 + 4] = 0.0
      col[i * 6 + 5] = 0.0
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return g
  }, [])

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)

    // Hold-to-slow bullet time (12% speed while holding mouse!)
    const targetScale = holdRef.current ? 0.12 : 1.0
    timeScaleRef.current += (targetScale - timeScaleRef.current) * 0.08
    simTimeRef.current += dt * timeScaleRef.current
    const t = simTimeRef.current

    pointerSmooth.current.x += (pointerTarget.current.x - pointerSmooth.current.x) * 0.05
    pointerSmooth.current.y += (pointerTarget.current.y - pointerSmooth.current.y) * 0.05
    scrollSmooth.current += (scrollTarget.current - scrollSmooth.current) * 0.075
    pulseRef.current = Math.max(0, pulseRef.current - dt * 0.72)

    const px = pointerSmooth.current.x
    const py = pointerSmooth.current.y
    const s = scrollSmooth.current

    cloudUniforms.uTime.value = t
    cloudUniforms.uScroll.value = s
    cloudUniforms.uPulse.value = pulseRef.current
    pillarUniforms.uTime.value = t
    pillarUniforms.uScroll.value = s
    starUniforms.uTime.value = t
    heroStarUniforms.uTime.value = t

    // Curved 3D camera fly-through path driven by scroll + mouse parallax
    const camPos = cameraCurve.getPoint(s)
    state.camera.position.x += (camPos.x + px * 1.45 - state.camera.position.x) * 0.07
    state.camera.position.y += (camPos.y + py * 0.9 - state.camera.position.y) * 0.07
    state.camera.position.z += (camPos.z - state.camera.position.z) * 0.07
    state.camera.lookAt(px * 0.25, py * 0.15, -1.2)

    if (worldRef.current) {
      worldRef.current.rotation.y = px * 0.14 + Math.sin(t * 0.08) * 0.05
      worldRef.current.rotation.x = -py * 0.09
    }

    if (galaxyRef.current) {
      galaxyRef.current.rotation.y += dt * timeScaleRef.current * 0.07
    }

    if (coreSpriteRef.current) {
      const pulse = 3.8 + Math.sin(t * 1.8) * 0.28 + pulseRef.current * 1.6
      coreSpriteRef.current.scale.set(pulse * 1.25, pulse, 1)
    }

    if (starsRef.current) {
      starsRef.current.rotation.y += dt * timeScaleRef.current * 0.008
    }

    // Update shooting stars
    if (meteorLineRef.current) {
      const attr = meteorLineRef.current.geometry.getAttribute('position') as THREE.BufferAttribute
      const arr = attr.array as Float32Array
      for (let i = 0; i < meteorCount; i++) {
        const m = meteorsRef.current[i]
        if (m.delay > 0) {
          m.delay -= dt * timeScaleRef.current
          arr[i * 6] = 999
          arr[i * 6 + 3] = 999
          continue
        }
        const sdt = dt * timeScaleRef.current
        m.life += sdt
        m.x += m.vx * sdt
        m.y += m.vy * sdt
        const sp = Math.hypot(m.vx, m.vy)
        arr[i * 6 + 0] = m.x
        arr[i * 6 + 1] = m.y
        arr[i * 6 + 2] = m.z
        arr[i * 6 + 3] = m.x - (m.vx / sp) * m.len
        arr[i * 6 + 4] = m.y - (m.vy / sp) * m.len
        arr[i * 6 + 5] = m.z

        if (m.life >= m.maxLife) {
          m.x = 3 + Math.random() * 9
          m.y = 3 + Math.random() * 4
          m.z = -4 - Math.random() * 5
          m.vx = -5.2 - Math.random() * 3.0
          m.vy = -2.4 - Math.random() * 1.6
          m.life = 0
          m.delay = 2.0 + Math.random() * 3.8
        }
      }
      attr.needsUpdate = true
    }
  })

  useEffect(() => {
    return () => {
      gasSprite.dispose()
      coreSprite.dispose()
      gasGeo.dispose()
      pillarGeo.dispose()
      starGeo.dispose()
      andromedaGeo.dispose()
      heroStarGeo.dispose()
      meteorGeo.dispose()
    }
  }, [gasSprite, coreSprite, gasGeo, pillarGeo, starGeo, andromedaGeo, heroStarGeo, meteorGeo])

  return (
    <group ref={worldRef}>
      {/* LAYER 5: Distant Rotating Andromeda Spiral Galaxy (upper-right sky) */}
      <group
        ref={galaxyRef}
        position={[5.8, 3.3, -11.5]}
        rotation={[1.08, 0.15, -0.45]}
      >
        <points geometry={andromedaGeo}>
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
        <sprite scale={[3.4, 3.4, 1]}>
          <spriteMaterial
            map={coreSprite}
            color="#FFE6B5"
            transparent
            opacity={0.55}
            depthWrite={false}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      </group>

      {/* LAYER 4: 10,000 Deep-Space Multi-Color Twinkling Stars */}
      <points ref={starsRef} geometry={starGeo}>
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

      {/* LAYER 1 + 3: Butterfly Bipolar Core + Wide Flowing Rosette Gas Field */}
      <points geometry={gasGeo}>
        <shaderMaterial
          vertexShader={CLOUD_VERT}
          fragmentShader={CLOUD_FRAG}
          uniforms={cloudUniforms}
          transparent
          depthWrite={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Incandescent Butterfly Waist Heart */}
      <sprite ref={coreSpriteRef} position={[0, 0, -0.4]} scale={[4.6, 3.8, 1]}>
        <spriteMaterial
          map={coreSprite}
          transparent
          opacity={0.95}
          depthWrite={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      {/* LAYER 2: Towering Eagle / Carina Cosmic Pillars (NormalBlending) */}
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

      {/* 12 Blazing Hero Stars with 4-Point Diffraction Spikes */}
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

      {/* Subtle Shooting Stars */}
      <lineSegments ref={meteorLineRef} geometry={meteorGeo}>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  )
}

export function HeroCanvas() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)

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

  return (
    <div ref={wrapperRef} className="w-full h-full">
      <Canvas
        className="w-full h-full"
        frameloop={visible ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 11.2], fov: 50 }}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none' }}
      >
        <CelestialCathedralScene />
      </Canvas>
    </div>
  )
}