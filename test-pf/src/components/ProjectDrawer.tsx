/* src/components/ProjectDrawer.tsx - Sleek Celestial case-study modal with Esc support */
import { useEffect } from 'react'
import { X } from 'lucide-react'
import type { Project } from '@data/portfolio'

export function ProjectDrawer({
  project,
  onClose,
}: {
  project: Project | null
  onClose: () => void
}) {
  // Esc to close + scroll lock while open
  useEffect(() => {
    if (!project) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [project, onClose])

  if (!project) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end md:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} case study`}
    >
      {/* Deep cosmic backdrop — intentionally theme-agnostic in both modes */}
      <div
        className="absolute inset-0 bg-[#020308]/80 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Frosted glass modal panel */}
      <div
        className="relative w-full md:max-w-3xl max-h-[88vh] overflow-y-auto rounded-t-3xl md:rounded-3xl border border-[var(--hairline)] backdrop-blur-2xl p-6 md:p-10"
        style={{
          backgroundColor: 'var(--dialog-bg)',
          color: 'var(--ink)',
          boxShadow:
            '0 30px 90px rgba(0, 0, 0, 0.7), 0 0 48px rgba(0, 212, 170, 0.12), 0 0 80px rgba(255, 0, 110, 0.08)',
        }}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 z-10 w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 cursor-pointer hover:text-[var(--accent)] hover:border-[#00D4AA]/60 hover:shadow-[0_0_18px_rgba(0,212,170,0.3)]"
          style={{
            borderColor: 'var(--hairline-strong)',
            backgroundColor: 'var(--wash)',
            color: 'var(--ink-soft)',
          }}
          aria-label="Close case study"
        >
          <X size={16} strokeWidth={1.75} />
        </button>

        {/* Mesh banner strip */}
        <div
          className="h-28 md:h-36 rounded-2xl mb-8 overflow-hidden relative border border-[var(--hairline)]"
          style={{ background: `${project.mesh}, #070b16` }}
        >
          <div
            className="absolute inset-0 opacity-[0.09]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(0,212,170,0.75) 1px, transparent 1px), linear-gradient(90deg, rgba(255,0,110,0.75) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, transparent 20%, rgba(2,3,8,0.65) 100%)',
            }}
          />
          <span
            className="absolute bottom-3 left-5 display-font text-5xl md:text-6xl font-bold select-none"
            style={{
              color: 'var(--dialog-banner-ink)',
              textShadow: `0 0 28px ${project.accent}55`,
            }}
          >
            {project.index}
          </span>
        </div>

        {/* Header badges */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span
            className="rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.2em] font-mono-hud"
            style={{
              borderColor: `${project.accent}77`,
              color: project.accent,
            }}
          >
            {project.category}
          </span>
          <span
            className="rounded-full border border-[var(--hairline)] bg-[var(--wash)] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[var(--ink-soft)] font-mono-hud"
          >
            {project.year}
          </span>
          <span
            className="text-[10px] uppercase tracking-[0.2em] text-[var(--ink-faint)] font-mono-hud"
          >
            {project.role}
          </span>
        </div>

        <h3 className="display-font text-2xl md:text-4xl font-bold tracking-tight text-[var(--ink)] mb-4">
          {project.title}
        </h3>

        <p className="body-font text-base md:text-lg leading-relaxed text-[var(--ink-soft)] mb-8">
          {project.summary}
        </p>

        {/* Impact metric callout */}
        <div
          className="flex items-baseline gap-3 rounded-2xl border border-[var(--hairline)] bg-[var(--wash)] px-6 py-4 mb-8"
          style={{ boxShadow: `inset 0 0 36px ${project.accent}10` }}
        >
          <span
            className="display-font text-3xl md:text-4xl font-bold"
            style={{
              color: project.accent,
              textShadow: `0 0 20px ${project.accent}66`,
            }}
          >
            {project.metric}
          </span>
          <span
            className="text-[11px] uppercase tracking-[0.2em] text-[var(--ink-faint)] font-mono-hud"
          >
            {project.metricLabel}
          </span>
        </div>

        {/* Architecture highlights */}
        <h4
          className="text-[11px] uppercase tracking-[0.26em] text-[var(--accent)] mb-4 font-mono-hud"
        >
          Architecture Highlights
        </h4>
        <ul className="space-y-3 mb-8">
          {project.highlights.map((point) => (
            <li
              key={point}
              className="flex items-start gap-3 text-sm md:text-base text-[var(--ink-soft)]"
            >
              <span
                className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0"
                style={{
                  backgroundColor: project.accent,
                  boxShadow: `0 0 10px ${project.accent}`,
                }}
              />
              <span className="body-font leading-relaxed">{point}</span>
            </li>
          ))}
        </ul>

        {/* Tech stack badges */}
        <h4
          className="text-[11px] uppercase tracking-[0.26em] text-[var(--accent-secondary)] mb-4 font-mono-hud"
        >
          Tech Stack
        </h4>
        <div className="flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-[var(--hairline)] bg-[var(--wash)] px-3 py-1.5 text-xs text-[var(--ink-soft)] transition-all duration-300 hover:border-[#00D4AA]/60 hover:text-[var(--accent)] hover:bg-[var(--wash)]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}