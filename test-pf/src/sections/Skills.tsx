/* src/sections/Skills.tsx - 3x2 Celestial Cathedral bento grid + glowing marquee */
import { TiltGlowCard } from '@components/TiltGlowCard'
import type { SkillCategory } from '@data/portfolio'

const CARD_ACCENTS = [
  '#00D4AA', // Electric Cyan
  '#FF006E', // Hot Magenta
  '#7B2FBE', // Deep Violet
  '#FFD700', // Gold Rim
  '#38BDF8', // Cosmic Blue
  '#F472B6', // Nebula Rose
]

export function Skills({ data }: { data: any }) {
  const categories: SkillCategory[] = data?.skillCategories || []
  const marquee: string[] = data?.marquee || []
  const marqueeLoop = [...marquee, ...marquee]

  return (
    <section
      id="skills"
      className="relative py-24 md:py-32 overflow-hidden bg-[#020308]"
    >
      {/* Ambient nebula background aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 right-0 h-[480px] w-[480px] rounded-full blur-[150px] opacity-20"
        style={{
          background:
            'radial-gradient(circle, rgba(255,0,110,0.4) 0%, rgba(123,47,190,0.24) 55%, transparent 100%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
        {/* Section header */}
        <header className="mb-14">
          <p
            className="text-[11px] uppercase tracking-[0.28em] text-[#00D4AA] mb-4"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            Capabilities
          </p>
          <h2
            data-reveal
            className="display-font text-3xl md:text-5xl font-bold tracking-tight text-white"
          >
            Skills &amp; <span className="text-cathedral">tech stack</span>
          </h2>
        </header>

        {/* 3x2 3D Tilt Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
          {categories.map((category, idx) => {
            const accent = CARD_ACCENTS[idx % CARD_ACCENTS.length]
            return (
              <TiltGlowCard
                key={category.title}
                maxTilt={7}
                glowColor={`${accent}30`}
                className="h-full"
              >
                <div data-skill-card className="h-full p-6">
                  {/* Glowing category header */}
                  <div className="flex items-center justify-between mb-5">
                    <h3
                      className="display-font text-sm font-bold uppercase tracking-[0.2em]"
                      style={{
                        color: accent,
                        textShadow: `0 0 18px ${accent}66`,
                      }}
                    >
                      {category.title}
                    </h3>
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: accent,
                        boxShadow: `0 0 12px ${accent}`,
                      }}
                      aria-hidden="true"
                    />
                  </div>

                  {/* Interactive hover pills */}
                  <div className="flex flex-wrap gap-2">
                    {category.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-white/80 cursor-default transition-all duration-300 hover:-translate-y-0.5 hover:border-white/35 hover:text-white hover:bg-white/[0.08]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </TiltGlowCard>
            )
          })}
        </div>

        {/* Infinite glowing tech marquee strip */}
        <div
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#070b18]/75 backdrop-blur-md py-5"
          aria-hidden="true"
        >
          {/* Edge fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#070b18] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#070b18] to-transparent z-10" />

          <div data-marquee-drag className="w-full">
            <div className="marquee-track items-center">
              {marqueeLoop.map((item, i) => {
                const dotColor = i % 3 === 0 ? '#00D4AA' : i % 3 === 1 ? '#FF006E' : '#FFD700'
                return (
                  <span key={`${item}-${i}`} className="flex items-center">
                    <span className="display-font text-sm md:text-base font-bold uppercase tracking-[0.25em] text-white/75 px-6 whitespace-nowrap">
                      {item}
                    </span>
                    <span
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{
                        backgroundColor: dotColor,
                        boxShadow: `0 0 10px ${dotColor}`,
                      }}
                    />
                  </span>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}