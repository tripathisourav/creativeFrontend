/* src/sections/Statement.tsx - Editorial statement with word-by-word contrast reveal */
import { useEffect, useRef } from 'react'

export function Statement({ data }: { data: any }) {
  const ref = useRef<HTMLDivElement>(null)

  const text: string = data?.statement || data?.summary || ''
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
      { threshold: 0.3 }
    )

    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section
      id="statement"
      className="relative py-24 md:py-36 overflow-hidden bg-[#020308]"
    >
      {/* Ambient nebula mist */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[780px] rounded-full blur-[130px] opacity-20"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(123,47,190,0.45) 0%, rgba(0,212,170,0.22) 55%, transparent 100%)',
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-6 md:px-12">
        {/* Kicker */}
        <p
          className="text-[11px] uppercase tracking-[0.28em] text-[#00D4AA] mb-10"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          Statement
        </p>

        {/* Word-by-word reveal */}
        <div
          ref={ref}
          className="statement-words flex flex-wrap display-font font-bold tracking-tight text-white"
          style={{
            fontSize: 'clamp(1.65rem, 3.3vw, 3.1rem)',
            lineHeight: 1.24,
            columnGap: '0.3em',
            rowGap: '0.16em',
          }}
        >
          {words.map((word, i) => (
            <span
              key={`${word}-${i}`}
              className="reveal-word"
              style={{ transitionDelay: `${i * 42}ms` }}
            >
              {word}
            </span>
          ))}
        </div>

        {/* Quote attribution with glowing gradient rail */}
        <div className="mt-14 pt-8 border-t border-white/10 max-w-2xl">
          <div className="relative pl-6">
            <span
              aria-hidden="true"
              className="absolute left-0 top-1 bottom-1 w-[2px] rounded-full"
              style={{
                background: 'linear-gradient(180deg, #00D4AA 0%, #7B2FBE 50%, #FF006E 100%)',
                boxShadow: '0 0 12px rgba(0, 212, 170, 0.5)',
              }}
            />
            <blockquote className="body-font italic text-lg md:text-xl leading-relaxed text-[#D8D4F2]/80">
              “Every interaction should feel intentional, and every pixel should serve a purpose.”
            </blockquote>
            <p
              className="mt-4 text-[11px] uppercase tracking-[0.24em] text-[#8A9BB8]"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              — {data?.fullName || 'Sourav Tripathi'}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}