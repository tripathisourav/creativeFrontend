/* src/sections/Experience.tsx - Dual Celestial Timeline with education strip */
import { TiltGlowCard } from '@components/TiltGlowCard'
import { SectionHeader } from '@components/SectionHeader'
import { NebulaGlow } from '@components/NebulaGlow'
import type { EducationEntry, ExperienceEntry, Hackathon, PortfolioData } from '@data/portfolio'

export function Experience({ data }: { data: PortfolioData }) {
  const experience: ExperienceEntry[] = data.experience
  const hackathons: Hackathon[] = data.hackathons
  const education: EducationEntry[] = data.education

  return (
    <section
      id="experience"
      className="relative py-24 md:py-32 overflow-hidden bg-[var(--surface-1)] border-y border-[var(--hairline)]"
    >
      {/* Ambient background glow */}
      <NebulaGlow
        className="bottom-0 left-1/4 h-[440px] w-[640px] opacity-20"
        gradient="radial-gradient(ellipse at center, rgba(0,212,170,0.32) 0%, rgba(123,47,190,0.22) 60%, transparent 100%)"
        blur={150}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
        {/* Section header */}
        <SectionHeader eyebrow="Journey">
          <h2 data-reveal className="section-title">
            Experience &amp; <span className="text-cathedral-warm">hackathons</span>
          </h2>
        </SectionHeader>

        {/* Dual timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Left rail: work experience */}
          <div>
            <h3
              className="text-[11px] uppercase tracking-[0.25em] text-[#00D4AA]/80 mb-8 font-mono-hud"
            >
              Work
            </h3>
            <div className="relative pl-8 space-y-10">
              <span
                data-timeline-track
                className="absolute left-0 top-0 bottom-0 w-[2px] origin-top rounded-full"
                style={{
                  background:
                    'linear-gradient(180deg, #00D4AA 0%, #7B2FBE 65%, rgba(0,212,170,0.12) 100%)',
                  boxShadow: '0 0 12px rgba(0, 212, 170, 0.35)',
                }}
                aria-hidden="true"
              />
              {experience.map((entry) => (
                <div key={`${entry.company}-${entry.period}`} className="relative">
                  <span
                    className="absolute -left-[37px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#00D4AA]"
                    style={{ boxShadow: '0 0 14px #00D4AA' }}
                  />

                  <span
                    className="inline-block rounded-full border border-[#00D4AA]/25 bg-[#00D4AA]/[0.06] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[var(--ink-soft)] mb-3 font-mono-hud"
                  >
                    {entry.period}
                  </span>

                  <h4 className="display-font text-lg md:text-xl font-bold tracking-tight text-[var(--ink)]">
                    {entry.role}
                  </h4>
                  <p className="text-sm text-[#00D4AA] mb-4">{entry.company}</p>

                  <ul className="space-y-2">
                    {entry.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm text-[var(--ink-soft)]"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00D4AA]/60 mt-2 flex-shrink-0" />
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
            <h3
              className="text-[11px] uppercase tracking-[0.25em] text-[#FFD700]/85 mb-8 font-mono-hud"
            >
              Hackathons &amp; Wins
            </h3>
            <div className="relative pl-8 space-y-10">
              <span
                data-timeline-track
                className="absolute left-0 top-0 bottom-0 w-[2px] origin-top rounded-full"
                style={{
                  background:
                    'linear-gradient(180deg, #FFD700 0%, #FF006E 65%, rgba(255,0,110,0.12) 100%)',
                  boxShadow: '0 0 12px rgba(255, 215, 0, 0.35)',
                }}
                aria-hidden="true"
              />
              {hackathons.map((entry) => (
                <div key={`${entry.name}-${entry.date}`} className="relative">
                  <span
                    className="absolute -left-[37px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#FFD700]"
                    style={{ boxShadow: '0 0 14px #FFD700' }}
                  />

                  <span
                    className="inline-block rounded-full border border-[#FFD700]/25 bg-[#FFD700]/[0.06] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[var(--ink-soft)] mb-3 font-mono-hud"
                  >
                    {entry.date}
                  </span>

                  <h4 className="display-font text-lg md:text-xl font-bold tracking-tight text-[var(--ink)]">
                    {entry.name}
                  </h4>
                  <p className="text-sm text-[#FF006E] mb-3">{entry.event}</p>
                  <p className="body-font text-sm leading-relaxed text-[var(--ink-soft)]">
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
              <TiltGlowCard
                key={entry.degree}
                maxTilt={5}
                glowColor="rgba(123, 47, 190, 0.28)"
              >
                <div className="p-6">
                  <p
                    className="text-[10px] uppercase tracking-[0.22em] text-[#00D4AA] mb-3 font-mono-hud"
                  >
                    Education · {entry.period}
                  </p>
                  <h4 className="display-font text-base font-bold tracking-tight text-[var(--ink)] mb-1">
                    {entry.degree}
                  </h4>
                  <p className="text-sm text-[var(--ink-soft)] mb-3">{entry.institution}</p>
                  <p className="body-font text-sm leading-relaxed text-[var(--ink-soft)]">
                    {entry.detail}
                  </p>
                </div>
              </TiltGlowCard>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}