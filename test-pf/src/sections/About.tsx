/* src/sections/About.tsx - Bio, philosophy and glowing 3D tilt stats */
import { TiltGlowCard } from '@components/TiltGlowCard'
import type { PortfolioStats } from '@data/portfolio'

export function About({ data }: { data: any }) {
  const stats: PortfolioStats = data?.stats || {
    projects: '6+',
    technologies: '30+',
    hackathons: '4',
    commits: '1.2K+',
    commitment: '100%',
  }

  const statCards = [
    { value: stats.projects, label: 'Projects Shipped', color: '#00D4AA' },
    { value: stats.technologies, label: 'Technologies', color: '#FF006E' },
    { value: stats.hackathons, label: 'Hackathons', color: '#FFD700' },
    { value: stats.commits, label: 'Open-Source Commits', color: '#7B2FBE' },
  ]

  return (
    <section
      id="about"
      className="relative py-24 md:py-32 overflow-hidden bg-[#040712]/90"
    >
      {/* Ambient nebula background aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -left-24 h-[460px] w-[460px] -translate-y-1/2 rounded-full blur-[150px] opacity-20"
        style={{
          background:
            'radial-gradient(circle, rgba(123,47,190,0.5) 0%, rgba(0,212,170,0.22) 55%, transparent 100%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
        {/* Section header */}
        <header className="mb-14">
          <p
            className="text-[11px] uppercase tracking-[0.28em] text-[#00D4AA] mb-4"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            About
          </p>
          <h2
            data-reveal
            className="display-font text-3xl md:text-5xl font-bold tracking-tight text-white max-w-3xl"
          >
            Engineer by training,
            <br className="hidden md:block" />
            <span className="text-cathedral">craftsperson by obsession.</span>
          </h2>
        </header>

        {/* Bio grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-12 mb-16">
          <div className="space-y-6">
            <p className="body-font text-base md:text-lg leading-relaxed text-white/80">
              {data?.summary}
            </p>
            <p className="body-font text-base md:text-lg leading-relaxed text-white/60">
              I sit between design and infrastructure: comfortable writing a GLSL fragment
              shader in the morning and a Prisma migration in the afternoon. My work favors
              editorial typography, deliberate motion and performance budgets that are
              enforced, not aspirational.
            </p>
            <p className="body-font text-base md:text-lg leading-relaxed text-white/60">
              Currently open to frontend and creative-engineering roles, plus select
              freelance collaborations.
            </p>
          </div>

          {/* 3D Tilt Philosophy card */}
          <TiltGlowCard maxTilt={5} glowColor="rgba(0, 212, 170, 0.24)">
            <div className="p-8 h-full flex flex-col justify-center">
              <p
                className="text-[11px] uppercase tracking-[0.26em] text-[#FF006E] mb-5"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                Philosophy
              </p>
              <p className="display-font text-xl md:text-2xl font-bold leading-snug tracking-tight text-white">
                Restraint is a feature. Motion is meaning. Performance is respect for the
                user.
              </p>
              <div className="mt-6 flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#00D4AA] shadow-[0_0_12px_#00D4AA] animate-pulse" />
                <span
                  className="text-[11px] uppercase tracking-[0.2em] text-[#D8D4F2]/70"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {stats.commitment} commitment · based in {data?.location || 'India'}
                </span>
              </div>
            </div>
          </TiltGlowCard>
        </div>

        {/* Glowing 3D Tilt Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {statCards.map((stat) => (
            <TiltGlowCard
              key={stat.label}
              maxTilt={7}
              glowColor={`${stat.color}30`}
            >
              <div className="p-6 md:p-8 text-center">
                <p
                  data-stat-value
                  className="display-font text-4xl md:text-5xl font-bold mb-2"
                  style={{
                    color: stat.color,
                    textShadow: `0 0 26px ${stat.color}66`,
                  }}
                >
                  {stat.value}
                </p>
                <p
                  className="text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-white/55"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {stat.label}
                </p>
              </div>
            </TiltGlowCard>
          ))}
        </div>
      </div>
    </section>
  )
}