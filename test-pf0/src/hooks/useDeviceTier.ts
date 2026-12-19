import { useEffect, useState } from 'react'

export interface DeviceTier {
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
  reducedMotion: boolean
  dpr: number
}

export function useDeviceTier(): DeviceTier {
  const [dpr, setDpr] = useState(1)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    // Set DPR
    const d = Math.min(window.devicePixelRatio, 2)
    setDpr(d <= 1 ? 1 : d >= 2 ? 2 : d)

    // Set reduced motion
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)

    const handleChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches)
    }
    mq.addEventListener('change', handleChange)

    return () => mq.removeEventListener('change', handleChange)
  }, [])

  const width = window.innerWidth
  const isMobile = width < 768
  const isTablet = width >= 768 && width < 1440
  const isDesktop = width >= 1440

  return {
    isMobile,
    isTablet,
    isDesktop,
    reducedMotion,
    dpr,
  }
}