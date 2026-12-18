/* src/sections/SelectedProjects.tsx - Wide cinematic layered showcase + working drawer */
import { useMemo, useState } from 'react'
import { ProjectDrawer } from '@components/ProjectDrawer'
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
      className="relative py-24 md:py-32 overflow-hidden bg-[var(--surface-1)] border-y border-[var(--hairline)]"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section header */}
        <header className="mb-14">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#FF4400] mb-4">
            Selected Work
          </p>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <h2
              data-reveal
              className="display-font text-3xl md:text-5xl font-bold tracking-tight text-[var(--ink-dark)]"
            >
              Projects that shipped
            </h2>

            {/* Filter tabs - actually filter */}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects by category">
              {TABS.map((tab) => {
                const isActive = tab === activeTab
                return (
                  <button
                    key={tab}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.15em] border transition-all duration-300 ${
                      isActive
                        ? 'bg-[#FF4400] border-[#FF4400] text-white shadow-[0_0_24px_rgba(255,68,0,0.35)]'
                        : 'border-[var(--hairline)] text-[var(--ink-dark)]/70 hover:border-[#FF4400]/60 hover:text-[#FF4400]'
                    }`}
                  >
                    {tab}
                  </button>
                )
              })}
            </div>
          </div>
        </header>

        {/* Cinematic wide cards */}
        <div className="flex flex-col gap-8">
          {filtered.map((project) => (
            <button
              key={project.id}
              onClick={() => setSelected(project)}
              data-project-card
              data-magnetic="true"
              className="group relative w-full text-left overflow-hidden rounded-2xl border border-[var(--hairline)] aspect-[4/3] sm:aspect-[16/9] lg:aspect-[2/1] transition-all duration-500 hover:scale-[1.008] hover:border-[#FF4400]/60 hover:shadow-[0_0_60px_rgba(255,68,0,0.14)] focus-visible:border-[#FF4400]"
              aria-label={`Open case study: ${project.title}`}
            >
              {/* Layer 1: bespoke radial mesh */}
              <div
                className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.04]"
                style={{ background: `${project.mesh}, var(--surface-1)` }}
              />

              {/* Layer 2: technical grid overlay */}
              <div
                className="absolute inset-0 opacity-[0.07]"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
                  backgroundSize: '48px 48px',
                }}
              />

              {/* Layer 3: giant editorial index */}
              <span className="absolute top-4 left-6 display-font text-6xl md:text-8xl font-bold text-[var(--ink-dark)]/10 group-hover:text-[#FF4400]/25 transition-colors duration-500 select-none">
                {project.index}
              </span>

              {/* Content: bottom band */}
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-8 flex items-end justify-between gap-6">
                <div className="min-w-0">
                  {/* Category + year */}
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <span
                      className="rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.2em]"
                      style={{ borderColor: `${project.accent}66`, color: project.accent }}
                    >
                      {project.category}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted-dark)]">
                      {project.year}
                    </span>
                  </div>

                  <h3 className="display-font text-2xl md:text-4xl font-bold tracking-tight text-[var(--ink-dark)] mb-2">
                    {project.title}
                  </h3>

                  <p className="body-font text-sm md:text-base text-[var(--ink-dark)]/65 max-w-xl line-clamp-2 mb-4">
                    {project.summary}
                  </p>

                  {/* Impact metric */}
                  <div className="flex items-baseline gap-2">
                    <span
                      className="display-font text-xl md:text-2xl font-bold"
                      style={{ color: project.accent }}
                    >
                      {project.metric}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted-dark)]">
                      {project.metricLabel}
                    </span>
                  </div>
                </div>

                {/* Layer 4: floating inset technical preview card */}
                <div
                  data-project-inset
                  className="hidden lg:block w-64 shrink-0 rounded-xl border border-[var(--hairline)] bg-black/40 backdrop-blur-md p-4 transition-transform duration-500 group-hover:-translate-y-2"
                >
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted-dark)] mb-3">
                    Technical Preview
                  </p>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {project.stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-[var(--hairline)] px-2 py-0.5 text-[10px] text-[var(--ink-dark)]/75"
                      >
                        {tech}
                      </span>
                    ))}
                    {project.stack.length > 4 && (
                      <span className="rounded-full border border-[var(--hairline)] px-2 py-0.5 text-[10px] text-[var(--muted-dark)]">
                        +{project.stack.length - 4}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.15em] text-[#FF4400]">
                    View case study →
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Empty-filter safeguard (never renders with current data) */}
        {filtered.length === 0 && (
          <p className="text-center text-[var(--muted-dark)] py-16">
            No projects in this category yet.
          </p>
        )}
      </div>

      {/* Case-study drawer */}
      <ProjectDrawer project={selected} onClose={() => setSelected(null)} />
    </section>
  )
}