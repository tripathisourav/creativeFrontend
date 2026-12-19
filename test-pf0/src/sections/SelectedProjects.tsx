/* src/sections/SelectedProjects.tsx - Cinematic project cards with procedural artwork,
 * pointer-tracked RGB fringe and parallax inset previews + working case-study drawer */
import { useMemo, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { ProjectDrawer } from '@components/ProjectDrawer'
import { useProjectPosters } from '@hooks/useProjectPosters'
import type { Project } from '@data/portfolio'

const TABS = ['All', '3D / Creative', 'Full-Stack', 'AI / ML', 'DevOps'] as const
type Tab = (typeof TABS)[number]

/* Where the zoomed "technical preview" inset looks inside each poster (percent) */
const INSET_FOCUS: Record<string, [number, number]> = {
  aether: [70, 42],
  nexus: [62, 30],
  syncboard: [62, 40],
  pulsecloud: [66, 44],
  fintrack: [64, 50],
  visionpulse: [70, 44],
}

export function SelectedProjects({ data }: { data: any }) {
  const [activeTab, setActiveTab] = useState<Tab>('All')
  const [selected, setSelected] = useState<Project | null>(null)

  const projects: Project[] = useMemo(() => data?.projects || [], [data])
  const posters = useProjectPosters(projects)

  const filtered = useMemo(
    () => (activeTab === 'All' ? projects : projects.filter((p) => p.category === activeTab)),
    [projects, activeTab]
  )

  /* Pointer position -> CSS vars. No React state: it updates at pointer rate for free. */
  const handleMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    el.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
  }
  const handleLeave = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.setProperty('--mx', '0')
    e.currentTarget.style.setProperty('--my', '0')
  }

  return (
    <section
      id="work"
      className="relative py-24 md:py-32 overflow-hidden bg-[var(--surface-1)] border-y border-[var(--hairline)]"
    >
      {/* Per-channel filters used by the chromatic-fringe layers */}
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <defs>
          <filter id="chan-red" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
          </filter>
          <filter id="chan-blue" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" />
          </filter>
        </defs>
      </svg>

      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section header */}
        <header className="mb-14">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--accent)] mb-4">Selected Work</p>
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
                        ? 'bg-[var(--accent)] border-[var(--accent)] text-white shadow-[0_0_24px_rgba(var(--accent-rgb),0.35)]'
                        : 'border-[var(--hairline)] text-[var(--ink-dark)]/70 hover:border-[rgba(var(--accent-rgb),0.6)] hover:text-[var(--accent)]'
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
          {filtered.map((project) => {
            const poster = posters[project.id]
            const [fx, fy] = INSET_FOCUS[project.id] ?? [64, 42]
            return (
              <button
                key={project.id}
                onClick={() => setSelected(project)}
                onPointerMove={handleMove}
                onPointerLeave={handleLeave}
                data-project-card
                data-magnetic="true"
                style={{ ['--mx' as string]: 0, ['--my' as string]: 0 }}
                className="group relative w-full text-left overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[#0A0A0A] aspect-[4/3] sm:aspect-[16/9] lg:aspect-[2/1] transition-[border-color,box-shadow,transform] duration-500 hover:scale-[1.008] hover:border-[rgba(var(--accent-rgb),0.6)] hover:shadow-[0_0_60px_rgba(var(--accent-rgb),0.14)] focus-visible:border-[var(--accent)]"
                aria-label={`Open case study: ${project.title}`}
              >
                {/* Layer 1: instant radial mesh (visible until the poster is painted) */}
                <div
                  className="absolute inset-0"
                  style={{ background: `${project.mesh}, #0A0A0A` }}
                  aria-hidden="true"
                />

                {/* Layer 2: procedural poster + two chromatic-fringe copies */}
                {poster && (
                  <div
                    className="poster-in absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    aria-hidden="true"
                  >
                    <img
                      src={poster}
                      alt=""
                      draggable={false}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <img
                      src={poster}
                      alt=""
                      draggable={false}
                      className="fringe fringe-r absolute inset-0 h-full w-full object-cover"
                      style={{ filter: 'url(#chan-red)' }}
                    />
                    <img
                      src={poster}
                      alt=""
                      draggable={false}
                      className="fringe fringe-b absolute inset-0 h-full w-full object-cover"
                      style={{ filter: 'url(#chan-blue)' }}
                    />
                  </div>
                )}

                {/* Layer 3: contrast scrim so type is always readable */}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                  aria-hidden="true"
                />

                {/* Layer 4: giant editorial index */}
                <span className="absolute top-4 left-6 display-font text-6xl md:text-8xl font-bold text-[#EAE5E1]/10 group-hover:text-[rgba(var(--accent-rgb),0.3)] transition-colors duration-500 select-none">
                  {project.index}
                </span>

                {/* Content: bottom band (always light-on-dark, whatever the theme) */}
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-8 flex items-end justify-between gap-6">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <span
                        className="rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.2em] bg-black/30 backdrop-blur-sm"
                        style={{ borderColor: `${project.accent}66`, color: project.accent }}
                      >
                        {project.category}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#EAE5E1]/60">
                        {project.year}
                      </span>
                    </div>

                    <h3 className="display-font text-2xl md:text-4xl font-bold tracking-tight text-[#F4EFEB] mb-2">
                      {project.title}
                    </h3>

                    <p className="body-font text-sm md:text-base text-[#EAE5E1]/70 max-w-xl line-clamp-2 mb-4">
                      {project.summary}
                    </p>

                    <div className="flex items-baseline gap-2">
                      <span className="display-font text-xl md:text-2xl font-bold" style={{ color: project.accent }}>
                        {project.metric}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#EAE5E1]/55">
                        {project.metricLabel}
                      </span>
                    </div>
                  </div>

                  {/* Layer 5: floating inset preview - GSAP scroll parallax outside, pointer parallax inside */}
                  <div data-project-inset className="hidden lg:block w-64 shrink-0">
                    <div className="inset-follow rounded-xl border border-white/15 bg-black/45 backdrop-blur-md p-3 transition-colors duration-500 group-hover:border-[rgba(var(--accent-rgb),0.5)]">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#EAE5E1]/55 mb-2">
                        Technical Preview
                      </p>
                      <div
                        className="relative h-20 w-full overflow-hidden rounded-md mb-3 border border-white/10"
                        style={{
                          backgroundColor: '#0A0A0A',
                          backgroundImage: poster ? `url(${poster})` : project.mesh,
                          backgroundSize: poster ? '330% auto' : 'cover',
                          backgroundPosition: poster ? `${fx}% ${fy}%` : 'center',
                        }}
                        aria-hidden="true"
                      />
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {project.stack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-white/15 px-2 py-0.5 text-[10px] text-[#EAE5E1]/80"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.stack.length > 4 && (
                          <span className="rounded-full border border-white/15 px-2 py-0.5 text-[10px] text-[#EAE5E1]/55">
                            +{project.stack.length - 4}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] uppercase tracking-[0.15em] text-[var(--accent)]">
                        View case study →
                      </p>
                    </div>
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Empty-filter safeguard (never renders with current data) */}
        {filtered.length === 0 && (
          <p className="text-center text-[var(--muted-dark)] py-16">No projects in this category yet.</p>
        )}
      </div>

      {/* Case-study drawer */}
      <ProjectDrawer project={selected} onClose={() => setSelected(null)} />
    </section>
  )
}
