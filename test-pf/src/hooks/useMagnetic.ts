import { useEffect } from 'react'

/**
 * Magnetic cursor effect - desktop only.
 * Appends a fixed vermilion dot to <body> and lerps it toward the pointer,
 * expanding over interactive elements (a, button, [data-magnetic="true"]).
 * Automatically disabled on touch devices or reduced-motion preference.
 * Styles come from the .magnetic-cursor class in index.css.
 */
export function useMagneticCursor(): void {
  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (isTouch || reducedMotion) return

    const cursor = document.createElement('div')
    cursor.id = 'claude-magnetic-cursor'
    cursor.className = 'magnetic-cursor'
    cursor.setAttribute('role', 'presentation')
    // Center the dot on the pointer coordinates
    cursor.style.transform = 'translate(-50%, -50%)'
    document.body.appendChild(cursor)

    let targetX = window.innerWidth / 2
    let targetY = window.innerHeight / 2
    let x = targetX
    let y = targetY
    let rafId = 0

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX
      targetY = e.clientY
      const el = document.elementFromPoint(e.clientX, e.clientY)
      const interactive = !!el?.closest('a, button, [data-magnetic="true"]')
      cursor.classList.toggle('expanded', interactive)
    }

    const animate = () => {
      // Lerp toward the pointer for the magnetic trailing feel
      x += (targetX - x) * 0.15
      y += (targetY - y) * 0.15
      cursor.style.left = `${x}px`
      cursor.style.top = `${y}px`
      rafId = requestAnimationFrame(animate)
    }
    rafId = requestAnimationFrame(animate)

    window.addEventListener('mousemove', onMove, { passive: true })

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMove)
      cursor.remove()
    }
  }, [])
}