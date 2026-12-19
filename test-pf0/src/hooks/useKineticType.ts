/* src/hooks/useKineticType.ts - Cursor-proximity kinetic type (one ticker, zero re-renders)
 *
 * Every `[data-kinetic]` letter inside `rootRef` within `radius` px of the pointer
 * gets: a slight scale pulse, a micro-lift, a faint accent tint and a hairline
 * stroke that reads as a weight bump. Everything lerps at 0.12 per frame.
 */
import { useEffect } from 'react'
import type { RefObject } from 'react'
import gsap from 'gsap'

export function useKineticType(rootRef: RefObject<HTMLElement | null>, radius = 240): void {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    const letters = Array.from(root.querySelectorAll<HTMLElement>('[data-kinetic]'))
    const strength = letters.map(() => 0)
    const pointer = { x: -9999, y: -9999 }

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
    }
    const onLeave = () => {
      pointer.x = -9999
      pointer.y = -9999
    }

    const clear = (el: HTMLElement) => {
      el.style.transform = ''
      el.style.color = ''
      el.style.removeProperty('-webkit-text-stroke')
    }

    const tick = () => {
      // The hero is long gone - don't touch the DOM at all
      if (window.scrollY > window.innerHeight * 1.1) return

      for (let i = 0; i < letters.length; i++) {
        const el = letters[i]
        const r = el.getBoundingClientRect()
        const d = Math.hypot(pointer.x - (r.left + r.width / 2), pointer.y - (r.top + r.height / 2))
        const t = Math.max(0, 1 - d / radius)
        const target = t * t * (3 - 2 * t)

        const prev = strength[i]
        let next = prev + (target - prev) * 0.12
        if (next < 0.002 && target === 0) next = 0
        strength[i] = next

        if (next === 0) {
          if (prev !== 0) clear(el)
          continue
        }
        el.style.transform = `translate3d(0, ${(-7 * next).toFixed(2)}px, 0) scale(${(1 + 0.1 * next).toFixed(3)})`
        el.style.color = `color-mix(in srgb, var(--accent) ${Math.round(next * 42)}%, var(--ink-dark))`
        el.style.setProperty('-webkit-text-stroke', `${(0.8 * next).toFixed(2)}px currentColor`)
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      letters.forEach(clear)
    }
  }, [rootRef, radius])
}
