// /* src/components/SpaceTrail.tsx - Cosmic dust & wind trail on pointer movement
//  *
//  * Zero-G micro-particles + velocity-stretched wind ribbons that glide in the
//  * opposite direction of the cursor, plus a radial ember burst on click.
//  * Self-contained: plain 2D canvas, hard-capped at 160 particles, RAF paused
//  * when the tab is hidden, all listeners removed on unmount.
//  * Disabled entirely on touch (pointer: coarse) or prefers-reduced-motion.
//  */
// import { useEffect, useRef } from 'react'

// /* ---------- Tuning constants ---------- */
// const MAX_PARTICLES = 160 // hard cap - oldest are shifted out
// const DAMPING = 0.96 // velocity damping per 60fps frame
// const TURBULENCE = 16 // gentle curl drift acceleration (px/s^2)
// const MAX_LIFE = 1.3 // slowest fade (s); fastest is MIN_LIFE
// const MIN_LIFE = 0.6

// interface Particle {
//   x: number
//   y: number
//   vx: number // px / s
//   vy: number
//   r: number // radius px (0.8 - 2.1)
//   life: number // elapsed s
//   maxLife: number
//   vermilion: boolean // ~25% electric embers, rest warm-white stardust
//   streak: number // 0..1 wind-ribbon strength from spawn velocity
//   seed: number // turbulence phase
// }

// /* Theme-aware palette read live from <html data-theme> */
// function palette() {
//   const light = document.documentElement.getAttribute('data-theme') === 'light'
//   return light
//     ? { r: 124, g: 147, b: 160 } // slate #7C93A0 specks on light surfaces
//     : { r: 234, g: 229, b: 225 } // warm-white #EAE5E1 stardust on dark
// }

// export function SpaceTrail() {
//   const canvasRef = useRef<HTMLCanvasElement>(null)

//   // Touch devices and reduced-motion users get no trail at all (canvas not mounted)
//   const enabled =
//     typeof window !== 'undefined' &&
//     !window.matchMedia('(pointer: coarse)').matches &&
//     !window.matchMedia('(prefers-reduced-motion: reduce)').matches

//   useEffect(() => {
//     if (!enabled) return
//     const canvas = canvasRef.current
//     if (!canvas) return
//     const ctx = canvas.getContext('2d')
//     if (!ctx) return

//     const particles: Particle[] = []
//     let rafId = 0
//     let lastTime = performance.now()
//     let lastX = -1
//     let lastY = -1

//     /* ---------- Canvas sizing (capped DPR) ---------- */
//     const dpr = Math.min(window.devicePixelRatio, 2)
//     const resize = () => {
//       canvas.width = Math.floor(window.innerWidth * dpr)
//       canvas.height = Math.floor(window.innerHeight * dpr)
//       ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
//     }
//     resize()

//     const capParticles = () => {
//       while (particles.length > MAX_PARTICLES) particles.shift()
//     }

//     /* ---------- Spawning ---------- */
//     // 2-4 micro-dust per pointermove; wind blows OPPOSITE the cursor motion,
//     // faster movement => stronger streak opposite the drag direction
//     const spawnDust = (x: number, y: number, dx: number, dy: number, dist: number) => {
//       const count = 2 + (dist > 18 ? 1 : 0) + (dist > 55 ? 1 : 0)
//       const inv = dist > 0.001 ? 1 / dist : 0
//       const nx = dx * inv
//       const ny = dy * inv
//       const wind = Math.min(dist, 60) * 3.2 // px/s, capped so it stays delicate
//       const streak = Math.min(dist / 42, 1)

//       for (let i = 0; i < count; i++) {
//         particles.push({
//           x: x + (Math.random() - 0.5) * 6,
//           y: y + (Math.random() - 0.5) * 6,
//           vx: -nx * wind + (Math.random() - 0.5) * 26,
//           vy: -ny * wind + (Math.random() - 0.5) * 26,
//           r: 0.8 + Math.random() * 1.3,
//           life: 0,
//           maxLife: MIN_LIFE + Math.random() * (MAX_LIFE - MIN_LIFE),
//           vermilion: Math.random() < 0.25,
//           streak,
//           seed: Math.random() * 100,
//         })
//       }
//       capParticles()
//     }

//     // Click burst: subtle radial ring of 10-14 tiny ember sparks
//     const spawnBurst = (x: number, y: number) => {
//       const n = 10 + Math.floor(Math.random() * 5)
//       for (let i = 0; i < n; i++) {
//         const a = (i / n) * Math.PI * 2 + Math.random() * 0.5
//         const sp = 55 + Math.random() * 95
//         particles.push({
//           x,
//           y,
//           vx: Math.cos(a) * sp,
//           vy: Math.sin(a) * sp,
//           r: 0.9 + Math.random() * 1.2,
//           life: 0,
//           maxLife: 0.7 + Math.random() * 0.5,
//           vermilion: Math.random() < 0.7,
//           streak: 0.55,
//           seed: Math.random() * 100,
//         })
//       }
//       capParticles()
//     }

//     /* ---------- Events ---------- */
//     const onMove = (e: PointerEvent) => {
//       const x = e.clientX
//       const y = e.clientY
//       const dx = lastX < 0 ? 0 : x - lastX
//       const dy = lastY < 0 ? 0 : y - lastY
//       lastX = x
//       lastY = y
//       const dist = Math.hypot(dx, dy)
//       if (dist < 0.5 && lastX >= 0) return
//       spawnDust(x, y, dx, dy, dist)
//     }
//     const onDown = (e: PointerEvent) => spawnBurst(e.clientX, e.clientY)

//     /* ---------- Simulation + render ---------- */
//     const step = (dt: number, time: number) => {
//       for (let i = particles.length - 1; i >= 0; i--) {
//         const p = particles[i]
//         p.life += dt
//         if (p.life >= p.maxLife) {
//           particles.splice(i, 1)
//           continue
//         }
//         // Tiny curl/sine turbulence - zero-G drift
//         p.vx += Math.sin(time * 1.6 + p.seed) * TURBULENCE * dt
//         p.vy += Math.cos(time * 1.3 + p.seed * 1.7) * TURBULENCE * dt
//         // Gentle velocity damping (frame-rate independent)
//         const damp = Math.pow(DAMPING, dt * 60)
//         p.vx *= damp
//         p.vy *= damp
//         p.x += p.vx * dt
//         p.y += p.vy * dt
//       }
//     }

//     const draw = () => {
//       ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
//       const { r: cr, g: cg, b: cb } = palette()

//       for (const p of particles) {
//         const t = p.life / p.maxLife
//         // Quick fade-in, long graceful fade-out
//         const fadeIn = Math.min(1, p.life * 9)
//         const alpha = fadeIn * (1 - t) * (1 - t * 0.35)
//         if (alpha <= 0.004) continue

//         // Faint wind ribbon: velocity-stretched trailing line behind the particle
//         if (p.streak > 0.3) {
//           const trailX = p.x - p.vx * 0.09 * p.streak
//           const trailY = p.y - p.vy * 0.09 * p.streak
//           const ribbon = (0.06 + 0.16 * p.streak) * alpha // 0.06 - 0.22 range
//           ctx.strokeStyle = `rgba(255, 68, 0, ${ribbon.toFixed(3)})`
//           ctx.lineWidth = Math.max(0.5, p.r * 0.7)
//           ctx.lineCap = 'round'
//           ctx.beginPath()
//           ctx.moveTo(p.x, p.y)
//           ctx.lineTo(trailX, trailY)
//           ctx.stroke()
//         }

//         if (p.vermilion) {
//           // Electric ember with a subtle radial glow
//           const glowR = p.r * 3.6
//           const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowR)
//           grad.addColorStop(0, `rgba(255, 68, 0, ${(alpha * 0.32).toFixed(3)})`)
//           grad.addColorStop(1, 'rgba(255, 68, 0, 0)')
//           ctx.fillStyle = grad
//           ctx.beginPath()
//           ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2)
//           ctx.fill()
//           ctx.fillStyle = `rgba(255, 68, 0, ${alpha.toFixed(3)})`
//         } else {
//           // Crisp warm-white / slate stardust pinpoint
//           ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${(alpha * 0.92).toFixed(3)})`
//         }
//         ctx.beginPath()
//         ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
//         ctx.fill()
//       }
//     }

//     const loop = (now: number) => {
//       rafId = requestAnimationFrame(loop)
//       let dt = (now - lastTime) / 1000
//       lastTime = now
//       if (dt > 0.05) dt = 0.05 // clamp after tab switches
//       step(dt, now / 1000)
//       draw()
//     }

//     /* Pause RAF entirely while the tab is hidden */
//     const onVisibility = () => {
//       if (document.hidden) {
//         if (rafId) cancelAnimationFrame(rafId)
//         rafId = 0
//       } else if (!rafId) {
//         lastTime = performance.now()
//         rafId = requestAnimationFrame(loop)
//       }
//     }

//     window.addEventListener('resize', resize)
//     window.addEventListener('pointermove', onMove, { passive: true })
//     window.addEventListener('pointerdown', onDown, { passive: true })
//     document.addEventListener('visibilitychange', onVisibility)
//     rafId = requestAnimationFrame(loop)

//     return () => {
//       cancelAnimationFrame(rafId)
//       window.removeEventListener('resize', resize)
//       window.removeEventListener('pointermove', onMove)
//       window.removeEventListener('pointerdown', onDown)
//       document.removeEventListener('visibilitychange', onVisibility)
//     }
//   }, [enabled])

//   if (!enabled) return null

//   return (
//     <canvas
//       ref={canvasRef}
//       className="fixed inset-0 z-[45] pointer-events-none"
//       aria-hidden="true"
//     />
//   )
// }


/* src/components/SpaceTrail.tsx - Orion Nebula stardust & cosmic wind trail */
import { useEffect, useRef } from 'react'

const MAX_PARTICLES = 160
const DAMPING = 0.96
const TURBULENCE = 16
const MAX_LIFE = 1.35
const MIN_LIFE = 0.6

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  life: number
  maxLife: number
  tint: 'white' | 'rose' | 'cyan'
  streak: number
  seed: number
}

function getBaseRgb() {
  const light = document.documentElement.getAttribute('data-theme') === 'light'
  return light
    ? { r: 43, g: 123, b: 185 } // crisp blue on light mode
    : { r: 235, g: 242, b: 247 } // starlight white #EBF2F7 on dark
}

export function SpaceTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const enabled =
    typeof window !== 'undefined' &&
    !window.matchMedia('(pointer: coarse)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (!enabled) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const particles: Particle[] = []
    let rafId = 0
    let lastTime = performance.now()
    let lastX = -1
    let lastY = -1

    const dpr = Math.min(window.devicePixelRatio, 2)
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const capParticles = () => {
      while (particles.length > MAX_PARTICLES) particles.shift()
    }

    const pickTint = (): Particle['tint'] => {
      const r = Math.random()
      if (r < 0.28) return 'cyan'
      if (r < 0.50) return 'rose'
      return 'white'
    }

    const spawnDust = (x: number, y: number, dx: number, dy: number, dist: number) => {
      const count = 2 + (dist > 18 ? 1 : 0) + (dist > 55 ? 1 : 0)
      const inv = dist > 0.001 ? 1 / dist : 0
      const nx = dx * inv
      const ny = dy * inv
      const wind = Math.min(dist, 60) * 3.1
      const streak = Math.min(dist / 42, 1)

      for (let i = 0; i < count; i++) {
        particles.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: -nx * wind + (Math.random() - 0.5) * 24,
          vy: -ny * wind + (Math.random() - 0.5) * 24,
          r: 0.75 + Math.random() * 1.35,
          life: 0,
          maxLife: MIN_LIFE + Math.random() * (MAX_LIFE - MIN_LIFE),
          tint: pickTint(),
          streak,
          seed: Math.random() * 100,
        })
      }
      capParticles()
    }

    const spawnBurst = (x: number, y: number) => {
      const n = 10 + Math.floor(Math.random() * 5)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.5
        const sp = 55 + Math.random() * 95
        particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          r: 0.9 + Math.random() * 1.25,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.5,
          tint: i % 2 === 0 ? 'cyan' : 'rose',
          streak: 0.6,
          seed: Math.random() * 100,
        })
      }
      capParticles()
    }

    const onMove = (e: PointerEvent) => {
      const x = e.clientX
      const y = e.clientY
      const dx = lastX < 0 ? 0 : x - lastX
      const dy = lastY < 0 ? 0 : y - lastY
      lastX = x
      lastY = y
      const dist = Math.hypot(dx, dy)
      if (dist < 0.5) return
      spawnDust(x, y, dx, dy, dist)
    }

    const onDown = (e: PointerEvent) => spawnBurst(e.clientX, e.clientY)

    const step = (dt: number, time: number) => {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.life += dt
        if (p.life >= p.maxLife) {
          particles.splice(i, 1)
          continue
        }
        p.vx += Math.sin(time * 1.5 + p.seed) * TURBULENCE * dt
        p.vy += Math.cos(time * 1.25 + p.seed * 1.7) * TURBULENCE * dt
        const damp = Math.pow(DAMPING, dt * 60)
        p.vx *= damp
        p.vy *= damp
        p.x += p.vx * dt
        p.y += p.vy * dt
      }
    }

    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      const base = getBaseRgb()

      for (const p of particles) {
        const t = p.life / p.maxLife
        const fadeIn = Math.min(1, p.life * 9)
        const alpha = fadeIn * (1 - t) * (1 - t * 0.35)
        if (alpha <= 0.004) continue

        const rgb =
          p.tint === 'rose'
            ? '232, 76, 111'
            : p.tint === 'cyan'
              ? '100, 181, 246'
              : `${base.r}, ${base.g}, ${base.b}`

        if (p.streak > 0.28) {
          const trailX = p.x - p.vx * 0.095 * p.streak
          const trailY = p.y - p.vy * 0.095 * p.streak
          const ribbon = (0.06 + 0.16 * p.streak) * alpha
          ctx.strokeStyle = `rgba(${rgb}, ${ribbon.toFixed(3)})`
          ctx.lineWidth = Math.max(0.5, p.r * 0.65)
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(trailX, trailY)
          ctx.stroke()
        }

        if (p.tint !== 'white') {
          const glowR = p.r * 3.8
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowR)
          grad.addColorStop(0, `rgba(${rgb}, ${(alpha * 0.34).toFixed(3)})`)
          grad.addColorStop(1, `rgba(${rgb}, 0)`)
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2)
          ctx.fill()
        }

        ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.92).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop)
      let dt = (now - lastTime) / 1000
      lastTime = now
      if (dt > 0.05) dt = 0.05
      step(dt, now / 1000)
      draw()
    }

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId)
        rafId = 0
      } else if (!rafId) {
        lastTime = performance.now()
        rafId = requestAnimationFrame(loop)
      }
    }

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    rafId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[45] pointer-events-none"
      aria-hidden="true"
    />
  )
}