/* src/sections/Skills.tsx - Balanced 3x2 bento grid + infinite tech marquee */
import type { SkillCategory } from '@data/portfolio'

export function Skills({ data }: { data: any }) {
  const categories: SkillCategory[] = data?.skillCategories || []
  const marquee: string[] = data?.marquee || []

  // Duplicate the list so the -50% translate loops seamlessly
  const marqueeLoop = [...marquee, ...marquee]

  return (
    <section id="skills" className="relative py-24 md:py-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section header */}
        <header className="mb-14">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#FF4400] mb-4">
            Capabilities
          </p>
          <h2
            data-reveal
            className="display-font text-3xl md:text-5xl font-bold tracking-tight text-[var(--ink-dark)]"
          >
            Skills &amp; tech stack
          </h2>
        </header>

        {/* 3x2 bento grid - six balanced categories, zero orphans */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
          {categories.map((category) => (
            <div
              key={category.title}
              data-skill-card
              className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-1)] p-6 transition-colors duration-300 hover:border-[#FF4400]/40"
            >
              {/* Glowing vermilion category header */}
              <h3
                className="display-font text-sm font-bold uppercase tracking-[0.2em] text-[#FF4400] mb-5"
                style={{ textShadow: '0 0 18px rgba(255,68,0,0.45)' }}
              >
                {category.title}
              </h3>

              {/* Interactive hover pills */}
              <div className="flex flex-wrap gap-2">
                {category.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-[var(--hairline)] px-3 py-1.5 text-xs text-[var(--ink-dark)]/80 cursor-default transition-all duration-300 hover:border-[#FF4400]/70 hover:text-[#FF4400] hover:-translate-y-0.5"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Infinite tech marquee strip */}
        <div
          className="relative overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--surface-2)] py-5"
          aria-hidden="true"
        >
          {/* Edge fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[var(--surface-2)] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[var(--surface-2)] to-transparent z-10" />

          {/* Draggable wrapper - GSAP Draggable grabs this, CSS marquee animates the inner track */}
          <div data-marquee-drag className="w-full">
            <div className="marquee-track items-center">
              {marqueeLoop.map((item, i) => (
                <span key={`${item}-${i}`} className="flex items-center">
                  <span className="display-font text-sm md:text-base font-bold uppercase tracking-[0.25em] text-[var(--ink-dark)]/70 px-6 whitespace-nowrap">
                    {item}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF4400]/60 flex-shrink-0" />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}