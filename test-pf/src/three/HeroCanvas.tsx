/* src/three/HeroCanvas.tsx - Living ferrofluid core: obsidian sphere + fresnel rim + gyro rings + ember halo */
import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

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
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }
`

/* ---------- Ferrofluid sphere shaders ---------- */
const FERRO_VERT = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;
  varying float vDisp;

  ${SIMPLEX_NOISE}

  // Layered trig + simplex wave field, plus a pointer-proximity ripple
  float waveField(vec3 p, float t) {
    float n = 0.0;
    // Broader, slower waves (~45% lower frequency) - sleek liquid, not bumpy
    n += snoise(p * 0.74 + vec3(0.0, 0.0, t * 0.22)) * 0.55;
    n += snoise(p * 1.48 - vec3(t * 0.16, t * 0.10, 0.0)) * 0.28;
    n += sin(p.y * 2.8 + t * 0.9) * sin(p.x * 2.2 - t * 0.7) * 0.07;

    // pointer proximity ripple: liquid reacts near the cursor
    vec2 m = uMouse * 1.5;
    float prox = smoothstep(1.5, 0.15, length(p.xy - m));
    n += prox * 0.14 * sin(t * 2.6 + p.z * 2.8);
    return n;
  }

  void main() {
    float t = uTime;
    vec3 n = normalize(normal);
    float d0 = waveField(position, t) * 0.12;

    // Finite-difference normal recomputation on the displaced surface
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
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const FERRO_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;
  varying float vDisp;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewDir);

    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.4);
    float fresHot = pow(1.0 - max(dot(N, V), 0.0), 6.0);

    vec3 obsidian = vec3(0.024, 0.024, 0.031);  // #060608 - deep clean obsidian, no muddy brown
    vec3 vermilion = vec3(1.0, 0.267, 0.0);     // #FF4400
    vec3 amber = vec3(1.0, 0.604, 0.322);       // #FF9A52

    // Key light for shape readability
    vec3 L1 = normalize(vec3(0.6, 0.8, 0.5));
    float diff = max(dot(N, L1), 0.0);
    vec3 col = obsidian * (0.55 + 0.45 * diff);

    // Fresnel rim: vermilion -> hot amber edge highlight
    col = mix(col, vermilion, fres * 0.85);
    col = mix(col, amber, fresHot * 0.9);

    // Specular highlight drifting with the pointer
    vec3 L2 = normalize(vec3(uMouse.x * 1.4 + 0.2, uMouse.y * 1.4 + 0.4, 0.9));
    vec3 H = normalize(L2 + V);
    float spec = pow(max(dot(N, H), 0.0), 64.0);
    col += amber * spec * 0.55;

    // Crest glow where the surface bulges toward the viewer - tight + faint, no tan blotches
    float crest = smoothstep(0.05, 0.12, vDisp);
    col += vermilion * crest * 0.18;

    // Delicate iridescence at grazing angles - cinematic, never plasticky
    float irid = sin(fres * 12.0 + uTime * 0.4) * 0.5 + 0.5;
    col += vec3(0.05, 0.02, 0.08) * irid * fres;

    // Film grain
    float grain = hash(vWorldPos.xy * 320.0 + fract(uTime) * 91.0) - 0.5;
    col += grain * 0.035;

    gl_FragColor = vec4(col, 1.0);
  }
`

/* ---------- Soft ambient halo behind the sphere ---------- */
const HALO_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const HALO_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float d = length(p) * 2.0;
    float breathe = 0.95 + 0.05 * sin(uTime * 0.7);
    float dd = clamp(d / breathe, 0.0, 1.0);
    float alpha = pow(1.0 - smoothstep(0.0, 1.0, dd), 2.2) * 0.32;
    vec3 col = mix(vec3(1.0, 0.267, 0.0), vec3(0.8, 0.122, 0.0), dd);
    gl_FragColor = vec4(col, alpha);
  }
`

/* ---------- Orbiting ember particles ---------- */
const EMBER_VERT = /* glsl */ `
  uniform float uTime;
  attribute float aSeed;
  attribute float aSize;
  attribute float aMix;

  varying float vMix;
  varying float vTwinkle;

  void main() {
    vMix = aMix;
    vTwinkle = 0.55 + 0.45 * sin(uTime * (0.8 + aSeed * 0.02) + aSeed * 12.9);

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    // Delicate pinpoints: crisp stardust, never giant fuzzy circles
    float size = aSize * (7.0 / -mv.z);
    gl_PointSize = clamp(size, 1.2, 4.8);
    gl_Position = projectionMatrix * mv;
  }
`

const EMBER_FRAG = /* glsl */ `
  varying float vMix;
  varying float vTwinkle;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    // Tight falloff, alpha range 0.22 - 0.62 - faint twinkle, not bokeh
    float alpha = smoothstep(0.5, 0.2, d) * (0.22 + vTwinkle * 0.4);
    vec3 col = mix(vec3(0.918, 0.898, 0.882), vec3(1.0, 0.267, 0.0), vMix);
    vec3 ember = mix(col, vec3(1.0), vTwinkle * 0.15);
    gl_FragColor = vec4(ember, alpha);
  }
`

function FerrofluidScene() {
  const tiltRef = useRef<THREE.Group>(null!)
  const innerRingRef = useRef<THREE.Mesh>(null!)
  const outerRingRef = useRef<THREE.Mesh>(null!)
  const embersRef = useRef<THREE.Points>(null!)

  // Pointer tracking: target (window listener) + smoothly lerped (per frame)
  const pointerTarget = useRef({ x: 0, y: 0 })
  const pointerSmooth = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerTarget.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointerTarget.current.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  const ferroUniforms = useMemo(
    () => ({ uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(0, 0) } }),
    []
  )
  const haloUniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
  const emberUniforms = useMemo(() => ({ uTime: { value: 0 } }), [])

  // 450 embers in a tilted elliptical shell, radius 1.45 - 2.25
  const emberGeometry = useMemo(() => {
    const count = 450
    const positions = new Float32Array(count * 3)
    const seeds = new Float32Array(count)
    const sizes = new Float32Array(count)
    const mixes = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const r = 1.45 + Math.random() * 0.8
      const theta = Math.random() * Math.PI * 2
      const lift = (Math.random() - 0.5) * 0.5 * (r / 2.25)
      positions[i * 3] = Math.cos(theta) * r
      positions[i * 3 + 1] = lift
      positions[i * 3 + 2] = Math.sin(theta) * r
      seeds[i] = Math.random() * 100
      sizes[i] = 1.2 + Math.random() * 2.6
      // 30% vermilion embers, 70% warm ivory
      mixes[i] = Math.random() < 0.3 ? 0.65 + Math.random() * 0.35 : Math.random() * 0.25
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aMix', new THREE.BufferAttribute(mixes, 1))
    return g
  }, [])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime

    ferroUniforms.uTime.value = t
    haloUniforms.uTime.value = t
    emberUniforms.uTime.value = t

    // Smooth pointer lerp every frame
    pointerSmooth.current.x += (pointerTarget.current.x - pointerSmooth.current.x) * 0.06
    pointerSmooth.current.y += (pointerTarget.current.y - pointerSmooth.current.y) * 0.06
    ferroUniforms.uMouse.value.set(pointerSmooth.current.x, pointerSmooth.current.y)

    // Gentle sphere/rig tilt following the pointer
    if (tiltRef.current) {
      tiltRef.current.rotation.y += (pointerSmooth.current.x * 0.35 - tiltRef.current.rotation.y) * 0.05
      tiltRef.current.rotation.x += (-pointerSmooth.current.y * 0.25 - tiltRef.current.rotation.x) * 0.05
    }

    // Inner ring: gentle tilt drift, slow spin
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z += delta * 0.12
      innerRingRef.current.rotation.x = 1.15 + Math.sin(t * 0.3) * 0.12
      innerRingRef.current.rotation.y += delta * 0.05
    }

    // Outer ring: counter-rotating hairline
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= delta * 0.08
      outerRingRef.current.rotation.y = -0.4 + Math.cos(t * 0.22) * 0.1
    }

    // Slow orbital drift of the ember halo
    if (embersRef.current) {
      embersRef.current.rotation.y += delta * 0.045
    }
  })

  // Explicit GPU cleanup for every geometry and material on unmount
  useEffect(() => {
    const group = tiltRef.current
    return () => {
      if (!group) return
      group.traverse((obj) => {
        const anyObj = obj as unknown as {
          geometry?: THREE.BufferGeometry
          material?: THREE.Material | THREE.Material[]
        }
        anyObj.geometry?.dispose()
        const mat = anyObj.material
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
        else mat?.dispose()
      })
      emberGeometry.dispose()
    }
  }, [emberGeometry])

  return (
    <group ref={tiltRef} position={[0, 0.22, 0]}>
      {/* Soft ambient radial glow halo - blends into #0A0A0A, no hard sticker */}
      <mesh position={[0, 0, -1.4]}>
        <circleGeometry args={[2.7, 64]} />
        <shaderMaterial
          vertexShader={HALO_VERT}
          fragmentShader={HALO_FRAG}
          uniforms={haloUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Sculpted ferrofluid sphere */}
      <mesh>
        <icosahedronGeometry args={[1.12, 64]} />
        <shaderMaterial
          vertexShader={FERRO_VERT}
          fragmentShader={FERRO_FRAG}
          uniforms={ferroUniforms}
        />
      </mesh>

      {/* Ultra-crisp gyroscopic hairline rings - safely inside the viewport frustum */}
      <mesh ref={innerRingRef} rotation={[1.15, 0, 0]}>
        <torusGeometry args={[1.42, 0.003, 8, 160]} />
        <meshBasicMaterial color="#FF4400" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      <mesh ref={outerRingRef} rotation={[-0.4, 0, 0]}>
        <torusGeometry args={[1.68, 0.0025, 8, 180]} />
        <meshBasicMaterial color="#7C93A0" transparent opacity={0.22} depthWrite={false} />
      </mesh>

      {/* Orbiting ember particle halo */}
      <points
        ref={embersRef}
        geometry={emberGeometry}
        rotation={[0.42, 0, 0.16]}
      >
        <shaderMaterial
          vertexShader={EMBER_VERT}
          fragmentShader={EMBER_FRAG}
          uniforms={emberUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  )
}

export function HeroCanvas() {
  return (
    <Canvas
      className="w-full h-full"
      dpr={[1, 2]}
      camera={{ position: [0, 0, 5.2], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
      style={{ pointerEvents: 'none' }}
    >
      <FerrofluidScene />
    </Canvas>
  )
}