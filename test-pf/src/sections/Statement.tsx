/* src/sections/Statement.tsx - Editorial statement with word-by-word contrast reveal */
import { useEffect, useRef } from 'react'

export function Statement({ data }: { data: any }) {
  const ref = useRef<HTMLDivElement>(null)

  const text: string = data?.statement || data?.summary || ''
  // Split on whitespace so words are never concatenated ("CreativeFrontend...")
  const words = text.split(/\s+/).filter(Boolean)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add('is-visible')
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.35 }
    )

    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section id="statement" className="relative py-24 md:py-32 overflow-hidden">
      <div className="max-w-5xl mx-auto px-6 md:px-12">
        {/* Kicker */}
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#FF4400] mb-10">
          Statement
        </p>

        {/* Word-by-word reveal - flex + column gap guarantees spacing between words */}
        <div
          ref={ref}
          className="statement-words flex flex-wrap display-font font-bold tracking-tight text-[var(--ink-dark)]"
          style={{
            fontSize: 'clamp(1.6rem, 3.2vw, 3rem)',
            lineHeight: 1.25,
            columnGap: '0.3em',
            rowGap: '0.15em',
          }}
        >
          {words.map((word, i) => (
            <span
              key={`${word}-${i}`}
              className="reveal-word"
              style={{ transitionDelay: `${i * 45}ms` }}
            >
              {word}
            </span>
          ))}
        </div>

        {/* Quote attribution */}
        <div className="mt-14 pt-8 border-t border-[var(--hairline)] max-w-2xl">
          <blockquote className="body-font italic text-lg md:text-xl leading-relaxed text-[var(--ink-dark)]/70">
            “Every interaction should feel intentional, and every pixel should serve a purpose.”
          </blockquote>
          <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-[var(--muted-dark)]">
            — {data?.fullName || 'Sourav Tripathi'}
          </p>
        </div>
      </div>
    </section>
  )
}