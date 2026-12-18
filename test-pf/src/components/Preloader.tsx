/* src/components/Preloader.tsx - Fast counter 0->100 with clip-path shutter */
import { useEffect, useRef, useState } from 'react'

export function Preloader() {
  const ref = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [shouldUnmount, setShouldUnmount] = useState(false)

  // Count 0 -> 100
  useEffect(() => {
    const duration = 1500 // 1.5s
    const startTime = performance.now()

    const animate = (now: number) => {
      const elapsed = now - startTime
      const p = Math.min(1, elapsed / duration)
      setProgress(Math.round(p * 100))

      if (p < 1) {
        requestAnimationFrame(animate)
      } else {
        // Trigger shutter animation
        setTimeout(() => {
          if (ref.current) {
            ref.current.style.clipPath = 'inset(0 0 100% 0)'
            ref.current.style.transition = 'clip-path 0.8s cubic-bezier(0.22, 1, 0.36, 1)'
          }
          setTimeout(() => setShouldUnmount(true), 800)
        }, 100)
      }
    }

    requestAnimationFrame(animate)
  }, [])

  if (shouldUnmount) return null

  return (
    <div
      ref={ref}
      className="fixed inset-0 z-50 bg-[var(--bg-dark)] flex items-center justify-center overflow-hidden"
      style={{ clipPath: 'inset(0 0 0 0)' }}
    >
      <div className="text-center">
        <div className="display-font text-6xl md:text-8xl font-bold tracking-tight mb-4"
          style={{ color: 'var(--ink-dark)' }}
        >
          {progress}%
        </div>
        <p className="text-[var(--muted-dark)] text-lg max-w-md mx-auto">
          Loading portfolio...
        </p>
      </div>
    </div>
  )
}