/* src/sections/Skills.tsx - 3x2 Celestial Cathedral bento grid + glowing marquee */
import { TiltGlowCard } from '@components/TiltGlowCard'
import { SectionHeader } from '@components/SectionHeader'
import { NebulaGlow } from '@components/NebulaGlow'
import type { PortfolioData, SkillCategory } from '@data/portfolio'

const CARD_ACCENTS = [
  '#00D4AA', // Electric Cyan
  '#FF006E', // Hot Magenta
  '#7B2FBE', // Deep Violet
  '#FFD700', // Gold Rim
  '#38BDF8', // Cosmic Blue
  '#F472B6', // Nebula Rose
]

export function Skills({ data }: { data: PortfolioData }) {
  const categories: SkillCategory[] = data.skillCategories
  const marquee: string[] = data.marquee
  const marqueeLoop = [...marquee, ...marquee]

  return (
    <section id="skills" className="relative py-24 md:py-32 overflow-hidden bg-[var(--bg)]">
      {/* Ambient nebula background aura */}
      <NebulaGlow
        className="top-1/3 right-0 h-[480px] w-[480px] opacity-20"
        gradient="radial-gradient(circle, rgba(255,0,110,0.4) 0%, rgba(123,47,190,0.24) 55%, transparent 100%)"
        blur={150}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
        {/* Section header */}
        <SectionHeader eyebrow="Capabilities">
          <h2 data-reveal className="section-title">
            Skills &amp; <span className="text-cathedral">tech stack</span>
          </h2>
        </SectionHeader>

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
                        className="rounded-full border border-[var(--hairline)] bg-[var(--wash)] px-3 py-1.5 text-xs text-[var(--ink-soft)] cursor-default transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--hairline-strong)] hover:text-[var(--ink)] hover:bg-[var(--wash)]"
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
          className="relative overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--surface-2)] backdrop-blur-md py-5"
          aria-hidden="true"
        >
          {/* Edge fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[var(--surface-2)] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[var(--surface-2)] to-transparent z-10" />

          <div data-marquee-drag className="w-full">
            <div className="marquee-track items-center">
              {marqueeLoop.map((item, i) => {
                const dotColor = i % 3 === 0 ? '#00D4AA' : i % 3 === 1 ? '#FF006E' : '#FFD700'
                return (
                  <span key={`${item}-${i}`} className="flex items-center">
                    <span className="display-font text-sm md:text-base font-bold uppercase tracking-[0.25em] text-[var(--ink-soft)] px-6 whitespace-nowrap">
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