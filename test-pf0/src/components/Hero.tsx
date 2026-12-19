/* src/components/Hero.tsx - Ferrofluid portal hero with cursor-proximity kinetic type */
import { useRef } from 'react'
import { HeroCanvas } from '@three/HeroCanvas'
import { ErrorBoundary } from './ErrorBoundary'
import { useKineticType } from '@hooks/useKineticType'

/* One <span> per letter so the cursor can nudge each of them individually */
function Letters({ text }: { text: string }) {
  return (
    <span className="block whitespace-nowrap" aria-hidden="true">
      {Array.from(text).map((char, i) => (
        <span key={`${char}-${i}`} data-kinetic className="inline-block will-change-transform">
          {char}
        </span>
      ))}
    </span>
  )
}

/* Pure-CSS stand-in if WebGL is unavailable: the page never goes blank */
function GlowFallback() {
  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(circle at 50% 50%, rgba(var(--accent-rgb),0.28) 0%, rgba(var(--accent-rgb),0.06) 30%, transparent 55%)',
      }}
    />
  )
}

export function Hero({ data }: { data: any }) {
  const fullName: string = data?.fullName || 'Sourav Tripathi'
  const [firstName = '', ...rest] = fullName.split(' ')
  const lastName = rest.join(' ')
  const nameRef = useRef<HTMLDivElement>(null)

  useKineticType(nameRef, 240)

  return (
    <section
      id="home"
      className="relative min-h-[100svh] w-full overflow-hidden flex flex-col justify-between"
    >
      {/* 3D sculpture - full bleed behind everything, never captures the pointer */}
      <div data-hero-canvas className="absolute inset-0 z-0 pointer-events-none">
        <ErrorBoundary fallback={<GlowFallback />}>
          <HeroCanvas />
        </ErrorBoundary>
      </div>

      {/* Three-column editorial grid */}
      <div
        data-hero-content
        className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-center gap-8 px-6 md:px-12 py-16"
      >
        {/* Left: stacked display name (letters react to the cursor) */}
        <div data-hero ref={nameRef} className="order-2 lg:order-1 text-center lg:text-left">
          <h1
            aria-label={fullName}
            className="display-font font-bold tracking-tight leading-[0.95] text-[var(--ink-dark)]"
            style={{ fontSize: 'clamp(2.5rem, 5vw, 5.5rem)' }}
          >
            <Letters text={firstName} />
            <Letters text={lastName} />
          </h1>
          <p className="mt-5 text-[11px] uppercase tracking-[0.2em] text-[var(--muted-dark)]">
            Based in India
          </p>
        </div>

        {/* Center: thin accent aperture - the 3D sculpture locks onto this circle */}
        <div data-hero className="order-1 lg:order-2 flex items-center justify-center">
          <div
            data-hero-aperture
            className="w-[320px] h-[320px] md:w-[420px] md:h-[420px] xl:w-[480px] xl:h-[480px] rounded-full border border-[rgba(var(--accent-rgb),0.25)] pointer-events-none"
          />
        </div>

        {/* hero canvas big */}
        {/* Center: thin accent aperture - the 3D sculpture locks onto this circle */}
        {/* <div data-hero className="order-1 lg:order-2 flex items-center justify-center">
          <div
            data-hero-aperture
            className="w-[340px] h-[340px] md:w-[460px] md:h-[460px] xl:w-[540px] xl:h-[540px] rounded-full border border-[rgba(var(--accent-rgb),0.22)] pointer-events-none"
          />
        </div> */}

        {/* Right: stacked role - display words never break mid-word */}
        <div data-hero className="order-3 text-center lg:text-right">
          <div
            className="display-font font-bold tracking-tight leading-[0.98] text-[var(--ink-dark)]"
            style={{ fontSize: 'clamp(2.2rem, 4.5vw, 4.8rem)' }}
          >
            <span className="block whitespace-nowrap">Creative</span>
            <span className="block whitespace-nowrap">Frontend</span>
            <span className="block whitespace-nowrap text-[var(--accent)]">Developer</span>
          </div>
        </div>
      </div>

      {/* Scroll cue: one crisp word with two faint echoes breathing outward */}
      <div data-hero className="relative z-10 pb-7 flex justify-center">
        <div className="relative flex items-center text-[11px] uppercase tracking-[0.24em] text-[var(--ink-dark)]">
          <span
            aria-hidden="true"
            className="scroll-echo scroll-echo-l absolute right-full mr-6 text-[var(--muted-dark)]"
          >
            Scroll
          </span>
          <span className="flex items-center gap-3">
            Scroll
            <span className="inline-block w-px h-5 bg-[var(--muted-dark)] animate-bounce" aria-hidden="true" />
          </span>
          <span
            aria-hidden="true"
            className="scroll-echo scroll-echo-r absolute left-full ml-6 text-[var(--muted-dark)]"
          >
            Scroll
          </span>
        </div>
      </div>
    </section>
  )
}
