/* src/components/ProjectDrawer.tsx - Sleek case-study modal with Esc support */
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
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative w-full md:max-w-3xl max-h-[88vh] overflow-y-auto rounded-t-3xl md:rounded-3xl border border-[var(--hairline)] bg-[var(--surface-2)] p-6 md:p-10">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-10 h-10 rounded-full border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-dark)]/70 hover:text-[#FF4400] hover:border-[#FF4400]/60 transition-colors duration-300"
          aria-label="Close case study"
        >
          <X size={16} strokeWidth={1.75} />
        </button>

        {/* Mesh banner strip */}
        <div
          className="h-28 md:h-36 rounded-2xl mb-8 overflow-hidden relative"
          style={{ background: `${project.mesh}, var(--surface-1)` }}
        >
          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />
          <span className="absolute bottom-4 left-5 display-font text-5xl md:text-6xl font-bold text-[var(--ink-dark)]/15">
            {project.index}
          </span>
        </div>

        {/* Header */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span
            className="rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.2em]"
            style={{ borderColor: `${project.accent}66`, color: project.accent }}
          >
            {project.category}
          </span>
          <span className="rounded-full border border-[var(--hairline)] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[var(--muted-dark)]">
            {project.year}
          </span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted-dark)]">
            {project.role}
          </span>
        </div>

        <h3 className="display-font text-2xl md:text-4xl font-bold tracking-tight text-[var(--ink-dark)] mb-4">
          {project.title}
        </h3>

        <p className="body-font text-base md:text-lg leading-relaxed text-[var(--ink-dark)]/75 mb-8">
          {project.summary}
        </p>

        {/* Impact metric */}
        <div className="flex items-baseline gap-3 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-1)] px-6 py-4 mb-8">
          <span
            className="display-font text-3xl md:text-4xl font-bold"
            style={{ color: project.accent }}
          >
            {project.metric}
          </span>
          <span className="text-[11px] uppercase tracking-[0.2em] text-[var(--muted-dark)]">
            {project.metricLabel}
          </span>
        </div>

        {/* Architecture highlights */}
        <h4 className="text-[11px] uppercase tracking-[0.25em] text-[#FF4400] mb-4">
          Architecture Highlights
        </h4>
        <ul className="space-y-3 mb-8">
          {project.highlights.map((point) => (
            <li key={point} className="flex items-start gap-3 text-sm md:text-base text-[var(--ink-dark)]/80">
              <span
                className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0"
                style={{ backgroundColor: project.accent }}
              />
              <span className="body-font leading-relaxed">{point}</span>
            </li>
          ))}
        </ul>

        {/* Tech stack badges */}
        <h4 className="text-[11px] uppercase tracking-[0.25em] text-[#FF4400] mb-4">
          Tech Stack
        </h4>
        <div className="flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-[var(--hairline)] px-3 py-1.5 text-xs text-[var(--ink-dark)]/80 hover:border-[#FF4400]/60 hover:text-[#FF4400] transition-colors duration-300"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}