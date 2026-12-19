/* src/sections/About.tsx - Bio, philosophy and real animated stats */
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
    { value: stats.projects, label: 'Projects Shipped' },
    { value: stats.technologies, label: 'Technologies' },
    { value: stats.hackathons, label: 'Hackathons' },
    { value: stats.commits, label: 'Open-Source Commits' },
  ]

  return (
    <section id="about" className="relative py-24 md:py-32 overflow-hidden bg-[var(--surface-2)]">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section header */}
        <header className="mb-14">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#FF4400] mb-4">
            About
          </p>
          <h2
            data-reveal
            className="display-font text-3xl md:text-5xl font-bold tracking-tight text-[var(--ink-dark)] max-w-3xl"
          >
            Engineer by training,
            <br className="hidden md:block" />
            craftsperson by obsession.
          </h2>
        </header>

        {/* Bio grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-12 mb-16">
          <div className="space-y-6">
            <p className="body-font text-base md:text-lg leading-relaxed text-[var(--ink-dark)]/80">
              {data?.summary}
            </p>
            <p className="body-font text-base md:text-lg leading-relaxed text-[var(--ink-dark)]/60">
              I sit between design and infrastructure: comfortable writing a GLSL fragment
              shader in the morning and a Prisma migration in the afternoon. My work favors
              editorial typography, deliberate motion and performance budgets that are
              enforced, not aspirational.
            </p>
            <p className="body-font text-base md:text-lg leading-relaxed text-[var(--ink-dark)]/60">
              Currently open to frontend and creative-engineering roles, plus select
              freelance collaborations.
            </p>
          </div>

          {/* Philosophy card */}
          <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-1)] p-8 flex flex-col justify-center">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#FF4400] mb-5">
              Philosophy
            </p>
            <p className="display-font text-xl md:text-2xl font-bold leading-snug tracking-tight text-[var(--ink-dark)]">
              Restraint is a feature. Motion is meaning. Performance is respect for the
              user.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
              <span className="text-[11px] uppercase tracking-[0.2em] text-[var(--muted-dark)]">
                {stats.commitment} commitment · based in {data?.location || 'India'}
              </span>
            </div>
          </div>
        </div>

        {/* Real stats - no zeros, no placeholders */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {statCards.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-1)] p-6 md:p-8 text-center transition-colors duration-300 hover:border-[#FF4400]/40"
            >
              <p
                data-stat-value
                className="display-font text-4xl md:text-5xl font-bold text-[#FF4400] mb-2"
                style={{ textShadow: '0 0 24px rgba(255,68,0,0.35)' }}
              >
                {stat.value}
              </p>
              <p className="text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-[var(--muted-dark)]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}