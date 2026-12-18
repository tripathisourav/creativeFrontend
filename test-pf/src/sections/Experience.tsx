/* src/sections/Experience.tsx - Work + hackathons dual timeline with education strip */
import type { EducationEntry, ExperienceEntry, Hackathon } from '@data/portfolio'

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
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#FF4400] mb-4">
            Journey
          </p>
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
            <h3 className="text-[11px] uppercase tracking-[0.25em] text-[var(--muted-dark)] mb-8">
              Work
            </h3>
            <div className="relative pl-8 space-y-10">
              {/* Scroll-drawn hairline accent track */}
              <span
                data-timeline-track
                className="absolute left-0 top-0 bottom-0 w-px bg-[#FF4400]/40 origin-top"
                aria-hidden="true"
              />
              {experience.map((entry) => (
                <div key={`${entry.company}-${entry.period}`} className="relative">
                  {/* Track dot */}
                  <span className="absolute -left-[37px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#FF4400] shadow-[0_0_12px_rgba(255,68,0,0.6)]" />

                  {/* Year badge */}
                  <span className="inline-block rounded-full border border-[var(--hairline)] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[var(--muted-dark)] mb-3">
                    {entry.period}
                  </span>

                  <h4 className="display-font text-lg md:text-xl font-bold tracking-tight text-[var(--ink-dark)]">
                    {entry.role}
                  </h4>
                  <p className="text-sm text-[#FF4400] mb-4">{entry.company}</p>

                  <ul className="space-y-2">
                    {entry.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm text-[var(--ink-dark)]/70"
                      >
                        <span className="w-1 h-1 rounded-full bg-[var(--muted-dark)] mt-2 flex-shrink-0" />
                        <span className="body-font leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Right rail: hackathons & achievements */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.25em] text-[var(--muted-dark)] mb-8">
              Hackathons &amp; Wins
            </h3>
            <div className="relative pl-8 space-y-10">
              {/* Scroll-drawn hairline accent track */}
              <span
                data-timeline-track
                className="absolute left-0 top-0 bottom-0 w-px bg-[#FF4400]/40 origin-top"
                aria-hidden="true"
              />
              {hackathons.map((entry) => (
                <div key={`${entry.name}-${entry.date}`} className="relative">
                  {/* Track dot */}
                  <span className="absolute -left-[37px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#22C55E] shadow-[0_0_12px_rgba(34,197,94,0.5)]" />

                  {/* Year badge */}
                  <span className="inline-block rounded-full border border-[var(--hairline)] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[var(--muted-dark)] mb-3">
                    {entry.date}
                  </span>

                  <h4 className="display-font text-lg md:text-xl font-bold tracking-tight text-[var(--ink-dark)]">
                    {entry.name}
                  </h4>
                  <p className="text-sm text-[#22C55E] mb-3">{entry.event}</p>
                  <p className="body-font text-sm leading-relaxed text-[var(--ink-dark)]/70">
                    {entry.detail}
                  </p>
                </div>
              ))}
            </div>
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
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF4400] mb-3">
                  Education · {entry.period}
                </p>
                <h4 className="display-font text-base font-bold tracking-tight text-[var(--ink-dark)] mb-1">
                  {entry.degree}
                </h4>
                <p className="text-sm text-[var(--muted-dark)] mb-3">{entry.institution}</p>
                <p className="body-font text-sm leading-relaxed text-[var(--ink-dark)]/70">
                  {entry.detail}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}