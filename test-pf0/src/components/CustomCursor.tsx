/* src/components/CustomCursor.tsx - Desktop-only dot + lagging ring, "View" disc over project cards */
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

type CursorMode = 'idle' | 'link' | 'view'

function cursorAllowed(): boolean {
  return (
    window.matchMedia('(pointer: fine)').matches &&
    window.matchMedia('(hover: hover)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function CustomCursor() {
  const [enabled] = useState(() => typeof window !== 'undefined' && cursorAllowed())
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!enabled) return
    const dot = dotRef.current
    const ring = ringRef.current
    const label = labelRef.current
    if (!dot || !ring || !label) return

    const root = document.documentElement
    root.classList.add('has-custom-cursor')

    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, x: -100, y: -100, opacity: 0 })
    const dotX = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power3.out' })
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power3.out' })
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3.out' })
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3.out' })

    let visible = false
    let mode: CursorMode = 'idle'

    const setMode = (next: CursorMode) => {
      if (next === mode) return
      mode = next
      if (next === 'view') {
        gsap.to(ring, { width: 68, height: 68, backgroundColor: '#ffffff', borderColor: 'rgba(255,255,255,0)', duration: 0.45, ease: 'power3.out' })
        gsap.to(label, { opacity: 1, scale: 1, duration: 0.3, delay: 0.05 })
        gsap.to(dot, { scale: 0, duration: 0.25 })
      } else if (next === 'link') {
        gsap.to(ring, { width: 52, height: 52, backgroundColor: 'rgba(255,255,255,0)', borderColor: 'rgba(255,255,255,1)', duration: 0.4, ease: 'power3.out' })
        gsap.to(label, { opacity: 0, scale: 0.6, duration: 0.2 })
        gsap.to(dot, { scale: 1, duration: 0.25 })
      } else {
        gsap.to(ring, { width: 34, height: 34, backgroundColor: 'rgba(255,255,255,0)', borderColor: 'rgba(255,255,255,0.85)', duration: 0.4, ease: 'power3.out' })
        gsap.to(label, { opacity: 0, scale: 0.6, duration: 0.2 })
        gsap.to(dot, { scale: 1, duration: 0.25 })
      }
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      if (!visible) {
        visible = true
        gsap.set([dot, ring], { x: e.clientX, y: e.clientY })
        gsap.to([dot, ring], { opacity: 1, duration: 0.3 })
      }
      dotX(e.clientX)
      dotY(e.clientY)
      ringX(e.clientX)
      ringY(e.clientY)
    }
    const onOver = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null
      if (!target) return
      if (target.closest('[data-project-card]')) setMode('view')
      else if (target.closest('a, button, [role="button"], [data-magnetic]')) setMode('link')
      else setMode('idle')
    }
    const onLeave = () => {
      visible = false
      gsap.to([dot, ring], { opacity: 0, duration: 0.25 })
    }
    const onDown = () => gsap.to(ring, { scale: 0.88, duration: 0.15 })
    const onUp = () => gsap.to(ring, { scale: 1, duration: 0.3, ease: 'back.out(2)' })

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver, { passive: true })
    document.addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('pointerup', onUp, { passive: true })
    root.addEventListener('mouseleave', onLeave)

    return () => {
      root.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerup', onUp)
      root.removeEventListener('mouseleave', onLeave)
      gsap.killTweensOf([dot, ring, label])
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] h-0 w-0"
      style={{ mixBlendMode: 'difference' }}
    >
      <div ref={dotRef} className="absolute left-0 top-0 h-2 w-2 rounded-full bg-white" />
      <div
        ref={ringRef}
        className="absolute left-0 top-0 flex items-center justify-center rounded-full border"
        style={{ width: 34, height: 34, borderColor: 'rgba(255,255,255,0.85)' }}
      >
        <span
          ref={labelRef}
          className="text-[11px] font-semibold uppercase tracking-[0.12em] text-black opacity-0"
        >
          View
        </span>
      </div>
    </div>
  )
}
