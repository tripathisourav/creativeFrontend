/* src/components/Hero.tsx - Museum-grade hero: ferrofluid portal + editorial restraint */
import { HeroCanvas } from '@three/HeroCanvas'

export function Hero({ data }: { data: any }) {
  const fullName: string = data?.fullName || 'Sourav Tripathi'
  const [firstName = '', ...rest] = fullName.split(' ')
  const lastName = rest.join(' ')

  return (
    <section
      id="home"
      className="relative min-h-[100svh] w-full overflow-hidden flex flex-col justify-between"
    >
      {/* 3D ferrofluid canvas - full bleed behind everything, never captures pointer */}
      <div data-hero-canvas className="absolute inset-0 z-0 pointer-events-none">
        <HeroCanvas />
      </div>

      {/* Three-column editorial grid */}
      <div
        data-hero-content
        className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-center gap-8 px-6 md:px-12 py-16"
      >
        {/* Left: stacked display name */}
        <div data-hero className="order-2 lg:order-1 text-center lg:text-left">
          <h1
            className="display-font font-bold tracking-tight leading-[0.95] text-[var(--ink-dark)]"
            style={{ fontSize: 'clamp(2.5rem, 5vw, 5.5rem)' }}
          >
            <span className="block">{firstName}</span>
            <span className="block">{lastName}</span>
          </h1>
          <p className="mt-5 text-[11px] uppercase tracking-[0.2em] text-[var(--muted-dark)]">
            Based in India
          </p>
        </div>

        {/* Center: vermilion aperture framing the ferrofluid core */}
        <div data-hero className="order-1 lg:order-2 flex items-center justify-center">
          <div className="w-[340px] h-[340px] md:w-[440px] md:h-[440px] rounded-full border border-[#FF4400]/25 pointer-events-none" />
        </div>

        {/* Right: stacked role */}
        <div data-hero className="order-3 text-center lg:text-right">
          <div
            className="display-font font-bold tracking-tight leading-[0.98] text-[var(--ink-dark)]"
            style={{ fontSize: 'clamp(2.2rem, 4.5vw, 4.8rem)' }}
          >
            <span className="block whitespace-nowrap">Creative</span>
            <span className="block whitespace-nowrap">Frontend</span>
            <span className="block whitespace-nowrap text-[#FF4400]">Developer</span>
          </div>
        </div>
      </div>

      {/* Bottom row: three horizontal scroll cues - never stacked */}
      <div
        data-hero
        className="relative z-10 pb-6 px-6 md:px-12 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[var(--muted-dark)]"
      >
        <span className="opacity-25">Scroll Down</span>
        <span className="opacity-90 flex items-center gap-2">
          Scroll Down
          <span className="inline-block w-px h-5 bg-[var(--muted-dark)] animate-bounce" aria-hidden="true" />
        </span>
        <span className="opacity-25">Scroll Down</span>
      </div>
    </section>
  )
}