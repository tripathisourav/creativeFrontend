/* src/components/ProjectDrawer.tsx - Case-study modal: Esc, focus handling, Lenis-safe scroll lock */
import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { lockScroll } from '../lib/scrollLock'
import { getProjectPoster } from '../utils/projectPosters'
import type { Project } from '@data/portfolio'

export function ProjectDrawer({
  project,
  onClose,
}: {
  project: Project | null
  onClose: () => void
}) {
  const closeRef = useRef<HTMLButtonElement>(null)

  // Esc to close + scroll lock + focus in/out
  useEffect(() => {
    if (!project) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const unlock = lockScroll()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    closeRef.current?.focus({ preventScroll: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      unlock()
      previouslyFocused?.focus?.({ preventScroll: true })
    }
  }, [project, onClose])

  if (!project) return null

  // Cached by the card grid already - returns instantly
  const poster = getProjectPoster(project.id, project.accent)

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end md:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} case study`}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      {/* Panel - data-lenis-prevent lets this panel scroll natively under Lenis */}
      <div
        data-lenis-prevent
        className="relative w-full md:max-w-3xl max-h-[88vh] overflow-y-auto overscroll-contain rounded-t-3xl md:rounded-3xl border border-[var(--hairline)] bg-[var(--surface-2)] p-6 md:p-10"
      >
        {/* Close */}
        <button
          ref={closeRef}
          onClick={onClose}
          className="absolute top-5 right-5 z-10 w-10 h-10 rounded-full border border-white/20 bg-black/40 backdrop-blur-sm flex items-center justify-center text-[#EAE5E1] hover:text-[var(--accent)] hover:border-[rgba(var(--accent-rgb),0.6)] transition-colors duration-300"
          aria-label="Close case study"
        >
          <X size={16} strokeWidth={1.75} />
        </button>

        {/* Poster banner strip */}
        <div
          className="h-32 md:h-44 rounded-2xl mb-8 overflow-hidden relative bg-[#0A0A0A]"
          style={poster ? undefined : { background: `${project.mesh}, var(--surface-1)` }}
        >
          {poster && (
            <img
              src={poster}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: '70% 42%' }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" aria-hidden="true" />
          <span className="absolute bottom-3 left-5 display-font text-5xl md:text-6xl font-bold text-[#EAE5E1]/30">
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
          <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted-dark)]">{project.role}</span>
        </div>

        <h3 className="display-font text-2xl md:text-4xl font-bold tracking-tight text-[var(--ink-dark)] mb-4">
          {project.title}
        </h3>

        <p className="body-font text-base md:text-lg leading-relaxed text-[var(--ink-dark)]/75 mb-8">
          {project.summary}
        </p>

        {/* Impact metric */}
        <div className="flex items-baseline gap-3 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-1)] px-6 py-4 mb-8">
          <span className="display-font text-3xl md:text-4xl font-bold" style={{ color: project.accent }}>
            {project.metric}
          </span>
          <span className="text-[11px] uppercase tracking-[0.2em] text-[var(--muted-dark)]">
            {project.metricLabel}
          </span>
        </div>

        {/* Architecture highlights */}
        <h4 className="text-[11px] uppercase tracking-[0.25em] text-[var(--accent)] mb-4">Architecture Highlights</h4>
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
        <h4 className="text-[11px] uppercase tracking-[0.25em] text-[var(--accent)] mb-4">Tech Stack</h4>
        <div className="flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-[var(--hairline)] px-3 py-1.5 text-xs text-[var(--ink-dark)]/80 hover:border-[rgba(var(--accent-rgb),0.6)] hover:text-[var(--accent)] transition-colors duration-300"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
