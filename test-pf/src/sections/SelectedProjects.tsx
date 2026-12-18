/* src/sections/SelectedProjects.tsx - Celestial Cathedral 3D tilt showcase + working drawer */
import { useMemo, useState } from 'react'
import { ProjectDrawer } from '@components/ProjectDrawer'
import { TiltGlowCard } from '@components/TiltGlowCard'
import type { Project } from '@data/portfolio'

const TABS = ['All', '3D / Creative', 'Full-Stack', 'AI / ML', 'DevOps'] as const
type Tab = (typeof TABS)[number]

export function SelectedProjects({ data }: { data: any }) {
  const [activeTab, setActiveTab] = useState<Tab>('All')
  const [selected, setSelected] = useState<Project | null>(null)

  const projects: Project[] = data?.projects || []

  const filtered = useMemo(
    () =>
      activeTab === 'All'
        ? projects
        : projects.filter((p) => p.category === activeTab),
    [projects, activeTab]
  )

  return (
    <section
      id="work"
      className="relative py-24 md:py-32 overflow-hidden bg-[#040712]/90 border-y border-white/10"
    >
      {/* Subtle ambient nebula glow behind the section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[520px] w-[960px] rounded-full blur-[140px] opacity-30"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,212,170,0.28) 0%, rgba(123,47,190,0.22) 45%, rgba(255,0,110,0.16) 75%, transparent 100%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
        {/* Section header */}
        <header className="mb-14">
          <p
            className="text-[11px] uppercase tracking-[0.28em] text-[#00D4AA] mb-4"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            Selected Work
          </p>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <h2
              data-reveal
              className="display-font text-3xl md:text-5xl font-bold tracking-tight text-white"
            >
              Projects that{' '}
              <span className="text-cathedral">shipped</span>
            </h2>

            {/* Glowing filter tabs */}
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Filter projects by category"
            >
              {TABS.map((tab) => {
                const isActive = tab === activeTab
                return (
                  <button
                    key={tab}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.15em] border transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'border-transparent text-white font-medium shadow-[0_0_24px_rgba(0,212,170,0.35),0_0_38px_rgba(255,0,110,0.2)]'
                        : 'border-white/10 bg-white/[0.03] text-white/65 hover:border-[#00D4AA]/55 hover:text-[#00D4AA]'
                    }`}
                    style={
                      isActive
                        ? {
                            background:
                              'linear-gradient(115deg, #00D4AA 0%, #7B2FBE 52%, #FF006E 100%)',
                          }
                        : undefined
                    }
                  >
                    {tab}
                  </button>
                )
              })}
            </div>
          </div>
        </header>

        {/* 3D Holographic Tilt Project Cards */}
        <div className="flex flex-col gap-9">
          {filtered.map((project) => (
            <TiltGlowCard
              key={project.id}
              maxTilt={5.5}
              glowColor={`${project.accent || '#00D4AA'}38`}
              className="w-full"
            >
              <button
                type="button"
                onClick={() => setSelected(project)}
                data-project-card
                data-magnetic="true"
                className="group relative block w-full text-left overflow-hidden rounded-2xl aspect-[4/3] sm:aspect-[16/9] lg:aspect-[2/1] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4AA]"
                aria-label={`Open case study: ${project.title}`}
              >
                {/* Layer 1: bespoke radial mesh */}
                <div
                  className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.045]"
                  style={{ background: `${project.mesh}, #070b16` }}
                />

                {/* Layer 2: dark readability scrim on bottom */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(2,3,8,0.12) 0%, rgba(2,3,8,0.38) 55%, rgba(2,3,8,0.86) 100%)',
                  }}
                />

                {/* Layer 3: technical blueprint grid overlay */}
                <div
                  className="absolute inset-0 opacity-[0.06] transition-opacity duration-500 group-hover:opacity-[0.11]"
                  style={{
                    backgroundImage:
                      'linear-gradient(rgba(0,212,170,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,0,110,0.7) 1px, transparent 1px)',
                    backgroundSize: '48px 48px',
                  }}
                />

                {/* Layer 4: giant glowing editorial index */}
                <span
                  className="absolute top-4 left-6 display-font text-6xl md:text-8xl font-bold text-white/10 transition-all duration-500 group-hover:text-[#00D4AA]/30 group-hover:translate-x-1 select-none"
                  style={{ textShadow: '0 0 36px rgba(0,212,170,0.15)' }}
                >
                  {project.index}
                </span>

                {/* Content: bottom band */}
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-8 flex items-end justify-between gap-6">
                  <div className="min-w-0">
                    {/* Category + year */}
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <span
                        className="rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.2em] backdrop-blur-md bg-black/30"
                        style={{
                          borderColor: `${project.accent}77`,
                          color: project.accent,
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        {project.category}
                      </span>
                      <span
                        className="text-[10px] uppercase tracking-[0.22em] text-white/50"
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {project.year}
                      </span>
                    </div>

                    <h3 className="display-font text-2xl md:text-4xl font-bold tracking-tight text-white mb-2 transition-colors duration-300 group-hover:text-[#EAFBF7]">
                      {project.title}
                    </h3>

                    <p className="body-font text-sm md:text-base text-white/65 max-w-xl line-clamp-2 mb-4">
                      {project.summary}
                    </p>

                    {/* Impact metric */}
                    <div className="flex items-baseline gap-2.5">
                      <span
                        className="display-font text-xl md:text-2xl font-bold"
                        style={{
                          color: project.accent,
                          textShadow: `0 0 18px ${project.accent}66`,
                        }}
                      >
                        {project.metric}
                      </span>
                      <span
                        className="text-[10px] uppercase tracking-[0.2em] text-white/50"
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {project.metricLabel}
                      </span>
                    </div>
                  </div>

                  {/* Layer 5: floating glassmorphic technical preview card */}
                  <div
                    data-project-inset
                    className="hidden lg:block w-64 shrink-0 rounded-xl border border-white/15 bg-[#040814]/65 backdrop-blur-xl p-4 shadow-[0_12px_40px_rgba(0,0,0,0.45)] transition-all duration-500 group-hover:-translate-y-2 group-hover:border-[#00D4AA]/45"
                  >
                    <p
                      className="text-[10px] uppercase tracking-[0.22em] text-white/45 mb-3"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      Technical Preview
                    </p>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {project.stack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 text-[10px] text-white/80"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.stack.length > 4 && (
                        <span className="rounded-full border border-[#FFD700]/30 px-2 py-0.5 text-[10px] text-[#FFD700]/85">
                          +{project.stack.length - 4}
                        </span>
                      )}
                    </div>
                    <p
                      className="text-[10px] uppercase tracking-[0.18em] text-[#00D4AA] flex items-center gap-1.5"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      View case study
                      <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                        →
                      </span>
                    </p>
                  </div>
                </div>
              </button>
            </TiltGlowCard>
          ))}
        </div>

        {/* Empty-filter safeguard */}
        {filtered.length === 0 && (
          <p className="text-center text-white/50 py-16">
            No projects in this category yet.
          </p>
        )}
      </div>

      {/* Case-study drawer */}
      <ProjectDrawer project={selected} onClose={() => setSelected(null)} />
    </section>
  )
}