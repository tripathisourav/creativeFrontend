/* src/components/Hero.tsx - Full-bleed Celestial Cathedral hero with editorial framing */
import { HeroCanvas } from '@three/HeroCanvas'
// import { HeroCanvas } from '@three/HeroCanvas_CELESTIAL_CATHEDRAL'

export function Hero({ data }: { data: any }) {
  const fullName: string = data?.fullName || 'Sourav Tripathi'
  const [firstName = '', ...rest] = fullName.split(' ')
  const lastName = rest.join(' ')

  return (
    <section
      id="home"
      className="relative min-h-[100svh] w-full overflow-hidden flex flex-col justify-between"
    >
      {/* Full-bleed 3D Celestial Cathedral */}
      <div data-hero-canvas className="absolute inset-0 z-0 pointer-events-none">
        <HeroCanvas />
      </div>

      {/* Subtle radial edge vignette so white display type stays razor-crisp */}
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, transparent 32%, rgba(2, 3, 8, 0.56) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Editorial flanking typography */}
      <div
        data-hero-content
        className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-[1fr_minmax(180px,380px)_1fr] items-center gap-8 px-6 md:px-12 py-16"
      >
        {/* Left: stacked display name + live location badge */}
        <div data-hero className="order-2 lg:order-1 text-center lg:text-left hero-text-scrim">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#00D4AA]/30 bg-[#040814]/65 backdrop-blur-md px-3.5 py-1.5 mb-5 shadow-[0_0_24px_rgba(0,212,170,0.12)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00D4AA] shadow-[0_0_10px_#00D4AA] animate-pulse" />
            <span
              className="text-[10px] uppercase tracking-[0.24em] text-[#D8D4F2]/90"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              Based in {data?.location || 'India'}
            </span>
          </div>

          <h1
            className="display-font font-bold tracking-tight leading-[0.94] text-[var(--ink-dark)] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]"
            style={{ fontSize: 'clamp(2.65rem, 5.3vw, 5.75rem)' }}
          >
            <span className="block whitespace-nowrap">{firstName}</span>
            <span className="block whitespace-nowrap">{lastName}</span>
          </h1>
        </div>

        {/* Center open breathing window for the Butterfly Nebula Core */}
        <div className="hidden lg:block order-2 pointer-events-none" aria-hidden="true" />

        {/* Right: stacked role with animated Celestial Cathedral shimmer */}
        <div data-hero className="order-3 text-center lg:text-right hero-text-scrim">
          <div
            className="display-font font-bold tracking-tight leading-[0.97] text-[var(--ink-dark)] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]"
            style={{ fontSize: 'clamp(2.35rem, 4.7vw, 5rem)' }}
          >
            <span className="block whitespace-nowrap">Creative</span>
            <span className="block whitespace-nowrap">Frontend</span>
            <span className="block whitespace-nowrap text-cathedral-animated">
              Developer
            </span>
          </div>

          {/* Subtle interactive cue for the 3D scene */}
          <p
            className="mt-5 text-[10px] uppercase tracking-[0.24em] text-[#D8D4F2]/55"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            Click · Supernova &nbsp;•&nbsp; Hold · Slow-Mo
          </p>
        </div>
      </div>

      {/* Bottom row: horizontal scroll cues */}
      <div
        data-hero
        className="relative z-10 pb-6 px-6 md:px-12 flex items-center justify-between text-[11px] uppercase tracking-[0.22em] text-[var(--muted-dark)]"
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        <span className="opacity-35 hidden sm:inline">00 · Void Entry</span>
        <span className="mx-auto sm:mx-0 opacity-95 flex items-center gap-2.5 text-[#F5F7FF]/85">
          Scroll to Enter
          <span
            className="inline-block w-[2px] h-5 rounded-full animate-bounce"
            style={{
              background: 'linear-gradient(180deg, #00D4AA 0%, #7B2FBE 50%, #FF006E 100%)',
              boxShadow: '0 0 10px rgba(0, 212, 170, 0.7)',
            }}
            aria-hidden="true"
          />
        </span>
        <span className="opacity-35 hidden sm:inline">Scroll Down</span>
      </div>
    </section>
  )
}