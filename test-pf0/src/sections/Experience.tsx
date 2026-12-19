/* src/sections/Experience.tsx - Work + hackathons dual timeline with a scroll-drawn organic SVG path */
import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import type { EducationEntry, ExperienceEntry, Hackathon } from '@data/portfolio'

/**
 * A rail whose S-curved SVG path is rebuilt from the real dot positions, so it
 * always threads through every dot - at any width, after fonts load, on resize.
 * The path is drawn on scroll by ScrollTrigger (strokeDashoffset 1 -> 0, see
 * usePortfolioAnimations) and each dot lights up as the scroll head passes it.
 */
function TimelineRail({ children }: { children: ReactNode }) {
  const railRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<SVGPathElement>(null)
  const drawRef = useRef<SVGPathElement>(null)

  useEffect(() => {
    const rail = railRef.current
    const track = trackRef.current
    const draw = drawRef.current
    if (!rail || !track || !draw) return

    const build = () => {
      const box = rail.getBoundingClientRect()
      const h = rail.offsetHeight
      const ys = Array.from(rail.querySelectorAll<HTMLElement>('[data-timeline-dot]')).map((d) => {
        const r = d.getBoundingClientRect()
        return r.top - box.top + r.height / 2
      })
      const x = 12 // svg is 24px wide, centred on the dot column
      let d = `M ${x} 0`
      let prev = 0
      ys.forEach((y, i) => {
        const side = i % 2 === 0 ? 1 : -1
        const dy = y - prev
        d += ` C ${x + side * 11} ${prev + dy * 0.35}, ${x - side * 11} ${prev + dy * 0.7}, ${x} ${y}`
        prev = y
      })
      d += ` C ${x + 9} ${prev + (h - prev) * 0.5}, ${x - 9} ${prev + (h - prev) * 0.8}, ${x} ${h}`
      track.setAttribute('d', d)
      draw.setAttribute('d', d)
    }

    build()
    const ro = new ResizeObserver(build)
    ro.observe(rail)
    document.fonts?.ready.then(build)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={railRef} data-timeline-rail className="relative pl-8 space-y-10">
      <svg
        className="pointer-events-none absolute inset-y-0 -left-3 w-6 overflow-visible"
        aria-hidden="true"
        focusable="false"
      >
        {/* faint full-length track + the path that draws itself */}
        <path ref={trackRef} fill="none" stroke="rgba(var(--accent-rgb),0.14)" strokeWidth="1" />
        <path
          ref={drawRef}
          data-timeline-path
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.5"
          strokeLinecap="round"
          pathLength={1}
          style={{ strokeDasharray: 1, strokeDashoffset: 0 }}
        />
      </svg>
      {children}
    </div>
  )
}

export function Experience({ data }: { data: any }) {
  const experience: ExperienceEntry[] = data?.experience || []
  const hackathons: Hackathon[] = data?.hackathons || []
  const education: EducationEntry[] = data?.education || []

  return (
    <section
      id="experience"
      className="relative py-24 md:py-32 overflow-hidden bg-[var(--surface-1)] border-y border-[var(--hairline)]"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section header */}
        <header className="mb-14">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--accent)] mb-4">Journey</p>
          <h2
            data-reveal
            className="display-font text-3xl md:text-5xl font-bold tracking-tight text-[var(--ink-dark)]"
          >
            Experience &amp; hackathons
          </h2>
        </header>

        {/* Dual timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Left rail: work experience */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.25em] text-[var(--muted-dark)] mb-8">Work</h3>
            <TimelineRail>
              {experience.map((entry) => (
                <div key={`${entry.company}-${entry.period}`} className="relative">
                  <span
                    data-timeline-dot
                    className="tl-dot absolute -left-[37px] top-1.5 w-2.5 h-2.5 rounded-full bg-[var(--accent)] shadow-[0_0_12px_rgba(var(--accent-rgb),0.6)]"
                  />

                  <span className="inline-block rounded-full border border-[var(--hairline)] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[var(--muted-dark)] mb-3">
                    {entry.period}
                  </span>

                  <h4 className="display-font text-lg md:text-xl font-bold tracking-tight text-[var(--ink-dark)]">
                    {entry.role}
                  </h4>
                  <p className="text-sm text-[var(--accent)] mb-4">{entry.company}</p>

                  <ul className="space-y-2">
                    {entry.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm text-[var(--ink-dark)]/70">
                        <span className="w-1 h-1 rounded-full bg-[var(--muted-dark)] mt-2 flex-shrink-0" />
                        <span className="body-font leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </TimelineRail>
          </div>

          {/* Right rail: hackathons & achievements */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.25em] text-[var(--muted-dark)] mb-8">
              Hackathons &amp; Wins
            </h3>
            <TimelineRail>
              {hackathons.map((entry) => (
                <div key={`${entry.name}-${entry.date}`} className="relative">
                  <span
                    data-timeline-dot
                    className="tl-dot absolute -left-[37px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#22C55E] shadow-[0_0_12px_rgba(34,197,94,0.5)]"
                  />

                  <span className="inline-block rounded-full border border-[var(--hairline)] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[var(--muted-dark)] mb-3">
                    {entry.date}
                  </span>

                  <h4 className="display-font text-lg md:text-xl font-bold tracking-tight text-[var(--ink-dark)]">
                    {entry.name}
                  </h4>
                  <p className="text-sm text-[#22C55E] mb-3">{entry.event}</p>
                  <p className="body-font text-sm leading-relaxed text-[var(--ink-dark)]/70">{entry.detail}</p>
                </div>
              ))}
            </TimelineRail>
          </div>
        </div>

        {/* Education strip */}
        {education.length > 0 && (
          <div className="mt-16 pt-10 border-t border-[var(--hairline)] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {education.map((entry) => (
              <div
                key={entry.degree}
                className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-2)] p-6"
              >
                <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--accent)] mb-3">
                  Education · {entry.period}
                </p>
                <h4 className="display-font text-base font-bold tracking-tight text-[var(--ink-dark)] mb-1">
                  {entry.degree}
                </h4>
                <p className="text-sm text-[var(--muted-dark)] mb-3">{entry.institution}</p>
                <p className="body-font text-sm leading-relaxed text-[var(--ink-dark)]/70">{entry.detail}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
