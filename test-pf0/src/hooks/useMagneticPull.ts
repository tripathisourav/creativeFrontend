/* src/hooks/useMagneticPull.ts - Subtle magnetic pull toward the pointer (desktop only) */
import { useEffect } from 'react'
import type { RefObject } from 'react'
import gsap from 'gsap'

export function useMagneticPull<T extends HTMLElement>(ref: RefObject<T | null>, max = 12): void {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' })

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      const reach = Math.max(r.width, r.height) * 0.9
      if (Math.hypot(dx, dy) > reach) {
        xTo(0)
        yTo(0)
        return
      }
      xTo(gsap.utils.clamp(-max, max, dx * 0.3))
      yTo(gsap.utils.clamp(-max, max, dy * 0.3))
    }
    const reset = () => {
      xTo(0)
      yTo(0)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', reset)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('mouseleave', reset)
      gsap.set(el, { x: 0, y: 0 })
    }
  }, [ref, max])
}
