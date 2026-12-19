/* src/components/Preloader.tsx - Obsidian intro: wire-blue ring draws itself, 0 -> 100,
 * then a circular wipe opens from the centre and fires the wireframe-to-ember boot sweep. */
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { BOOT_EVENT, world } from '../lib/world'
import { lockScroll } from '../lib/scrollLock'

const COUNT_SECONDS = 1.4

export function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<SVGCircleElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    // Reduced motion: no intro at all - everything is already in its final state
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      world.boot = 1
      window.dispatchEvent(new Event(BOOT_EVENT))
      setDone(true)
      return
    }

    const root = rootRef.current
    const ring = ringRef.current
    const count = countRef.current
    if (!root || !ring || !count) return

    const unlock = lockScroll()
    const counter = { value: 0 }

    const ctx = gsap.context(() => {
      gsap.set(ring, { strokeDasharray: 1, strokeDashoffset: 1 })
      gsap.set(root, { '--r': '0%' })

      const tl = gsap.timeline()

      // 1) Ring draws itself while the counter runs 0 -> 100
      tl.to(ring, { strokeDashoffset: 0, duration: COUNT_SECONDS, ease: 'power2.inOut' }, 0)
      tl.to(
        counter,
        {
          value: 100,
          duration: COUNT_SECONDS,
          ease: 'power2.inOut',
          onUpdate: () => {
            count.textContent = String(Math.round(counter.value))
          },
        },
        0
      )

      // 2) Content fades, the circular wipe opens from the centre, the boot sweep fires
      tl.add(() => {
        window.dispatchEvent(new Event(BOOT_EVENT))
        gsap.to(world, { boot: 1, duration: 2.2, delay: 0.1, ease: 'power2.inOut' })
        root.style.pointerEvents = 'none'
      }, COUNT_SECONDS + 0.12)
      tl.to('[data-preloader-content]', { opacity: 0, scale: 1.04, duration: 0.35, ease: 'power2.in' }, COUNT_SECONDS + 0.1)
      tl.to(root, { '--r': '110%', duration: 0.9, ease: 'power4.inOut' }, COUNT_SECONDS + 0.12)
      tl.add(() => {
        unlock()
        setDone(true)
      })
    }, rootRef)

    return () => {
      ctx.revert()
      unlock()
    }
  }, [])

  if (done) return null

  const mask = 'radial-gradient(circle at 50% 50%, transparent var(--r), #000 calc(var(--r) + 0.4%))'

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Loading portfolio"
      className="fixed inset-0 z-[200] overflow-hidden text-[#EAE5E1]"
      style={{ backgroundColor: '#0A0A0A', WebkitMaskImage: mask, maskImage: mask }}
    >
      <div data-preloader-content className="absolute inset-0">
        {/* Thin wire-blue ring that draws itself */}
        <svg
          className="absolute left-1/2 top-1/2 h-[min(56vmin,420px)] w-[min(56vmin,420px)] -translate-x-1/2 -translate-y-1/2"
          viewBox="0 0 100 100"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="50" cy="50" r="49" stroke="rgba(143,182,204,0.14)" strokeWidth="0.35" />
          <circle
            ref={ringRef}
            cx="50"
            cy="50"
            r="49"
            pathLength={1}
            stroke="#8FB6CC"
            strokeWidth="0.45"
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
          />
        </svg>

        <span className="absolute left-6 top-6 md:left-10 md:top-8 display-font text-lg md:text-xl font-bold tracking-[0.25em] uppercase">
          ST<span className="text-[#FF4400]">.</span>
        </span>

        {/* Bold counter, bottom-right */}
        <div className="absolute bottom-6 right-6 md:bottom-10 md:right-12 flex items-end gap-3 leading-none">
          <span className="mb-3 text-[11px] uppercase tracking-[0.24em] text-[#EAE5E1]/55">0 → 100</span>
          <span
            ref={countRef}
            className="display-font font-bold tabular-nums tracking-tight"
            style={{ fontSize: 'clamp(5rem, 16vw, 13rem)' }}
          >
            0
          </span>
        </div>
      </div>
    </div>
  )
}
