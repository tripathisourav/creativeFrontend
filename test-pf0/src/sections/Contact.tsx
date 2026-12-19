/* src/sections/Contact.tsx - Oversized CTA, scramble-text copy button, live IST clock,
 * social pills and the footer Mood Switch that re-tints the whole site in real time */
import { useEffect, useRef, useState } from 'react'
import type { SVGProps } from 'react'
import gsap from 'gsap'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { MOODS, useMood } from '@hooks/useMood'
import { useMagneticPull } from '@hooks/useMagneticPull'

gsap.registerPlugin(ScrambleTextPlugin)

/* Brand marks inline: lucide-react v1 removed brand icons (Github/Linkedin/Twitter) */
function GithubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.04 11.04 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.02 2.79-.02 3.17 0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

function LinkedinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0Z" />
    </svg>
  )
}

function XIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
    </svg>
  )
}

/* Isolated so the 1 Hz tick never re-renders the rest of the section */
function LocalClock({ location }: { location: string }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const localTime = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(now)

  return (
    <>
      <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--muted-dark)] mb-2">
        Local time · {location} (IST)
      </p>
      <p
        className="display-font text-4xl md:text-5xl font-bold tracking-tight text-[var(--ink-dark)] tabular-nums mb-8"
        aria-label={`Local time in India: ${localTime}`}
      >
        {localTime}
      </p>
    </>
  )
}

/* Minimal pill row: pick a mood and the 3D core, trail, progress bar and accents follow */
function MoodSwitch() {
  const mood = useMood((s) => s.mood)
  const setMood = useMood((s) => s.setMood)

  return (
    <div className="flex items-center gap-3" role="group" aria-label="Site mood">
      <span className="hidden sm:inline text-[11px] uppercase tracking-[0.2em] text-[var(--muted-dark)]">Mood</span>
      <div className="flex items-center gap-1 rounded-full border border-[var(--hairline)] p-1">
        {MOODS.map((m) => {
          const active = m.id === mood.id
          return (
            <button
              key={m.id}
              onClick={() => setMood(m.id)}
              aria-pressed={active}
              aria-label={`${m.label} mood`}
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] uppercase tracking-[0.15em] transition-colors duration-300 ${
                active
                  ? 'bg-[var(--ink-dark)] text-[var(--bg-dark)]'
                  : 'text-[var(--ink-dark)]/65 hover:text-[var(--ink-dark)]'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: m.accent, boxShadow: active ? `0 0 10px ${m.accent}` : 'none' }}
                aria-hidden="true"
              />
              <span className={active ? '' : 'hidden md:inline'}>{m.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function Contact({ data }: { data: any }) {
  const [copied, setCopied] = useState(false)
  const copyBtnRef = useRef<HTMLButtonElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const resetTimer = useRef(0)

  const email: string = data?.email || 'hello@example.com'

  useMagneticPull(copyBtnRef, 12)

  useEffect(() => () => window.clearTimeout(resetTimer.current), [])

  /* Character-scramble the button label. The label's React children never change,
     so React will not fight GSAP over the text node. */
  const scrambleLabel = (text: string) => {
    const el = labelRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = text
      return
    }
    gsap.to(el, {
      duration: 0.7,
      scrambleText: { text, chars: 'upperAndLowerCase', speed: 0.55, revealDelay: 0.1 },
      overwrite: true,
    })
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email)
    } catch {
      // Clipboard API unavailable (insecure context) - legacy fallback
      const ta = document.createElement('textarea')
      ta.value = email
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setCopied(true)
    scrambleLabel('Copied!')
    window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => {
      setCopied(false)
      scrambleLabel('Copy Email')
    }, 2000)
  }

  const socials = [
    { label: 'GitHub', href: data?.github, Icon: GithubIcon },
    { label: 'LinkedIn', href: data?.linkedin, Icon: LinkedinIcon },
    { label: 'X', href: data?.twitter, Icon: XIcon },
  ].filter((s) => !!s.href)

  return (
    <section
      id="contact"
      className="relative py-24 md:py-32 overflow-hidden bg-[var(--surface-1)] border-t border-[var(--hairline)]"
    >
      {/* Ambient accent glow (follows the active mood) */}
      <div
        className="pointer-events-none absolute -top-32 right-0 w-[480px] h-[480px] rounded-full opacity-10 blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-6 md:px-12">
        <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--accent)] mb-8">Contact</p>

        {/* Oversized CTA */}
        <h2
          data-reveal
          className="display-font font-bold tracking-tight leading-[1.02] text-[var(--ink-dark)] mb-14 max-w-5xl"
          style={{ fontSize: 'clamp(2.4rem, 6vw, 6rem)' }}
        >
          Let's build something <span className="text-[var(--accent)]">unforgettable.</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8">
          {/* Email + socials */}
          <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-2)] p-8 md:p-10">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--muted-dark)] mb-3">Email</p>
            <div className="flex flex-wrap items-center gap-4 mb-10">
              <a
                href={`mailto:${email}`}
                className="display-font text-lg md:text-2xl font-bold tracking-tight text-[var(--ink-dark)] hover:text-[var(--accent)] transition-colors duration-300 break-all"
              >
                {email}
              </a>
              <button
                ref={copyBtnRef}
                onClick={handleCopyEmail}
                data-magnetic="true"
                className={`min-w-[132px] rounded-full px-5 py-2 text-xs font-medium tracking-widest uppercase border transition-colors duration-300 ${
                  copied
                    ? 'bg-[#22C55E] border-[#22C55E] text-black'
                    : 'border-[var(--hairline)] text-[var(--ink-dark)] hover:border-[rgba(var(--accent-rgb),0.6)] hover:text-[var(--accent)]'
                }`}
              >
                <span ref={labelRef}>Copy Email</span>
              </button>
              <span role="status" className="sr-only">
                {copied ? 'Email address copied to clipboard' : ''}
              </span>
            </div>

            <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--muted-dark)] mb-4">Elsewhere</p>
            <div className="flex flex-wrap gap-3">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 rounded-full border border-[var(--hairline)] px-5 py-2.5 text-xs uppercase tracking-[0.15em] text-[var(--ink-dark)]/80 hover:border-[rgba(var(--accent-rgb),0.6)] hover:text-[var(--accent)] transition-colors duration-300"
                >
                  <Icon width={15} height={15} />
                  {label}
                </a>
              ))}
            </div>
          </div>

          {/* Availability & live clock card */}
          <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-2)] p-8 md:p-10 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-6">
                <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#22C55E]">Available for work</span>
              </div>
              <LocalClock location={data?.location || 'India'} />
            </div>

            <div className="pt-6 border-t border-[var(--hairline)]">
              <p className="body-font text-sm leading-relaxed text-[var(--ink-dark)]/60">
                Remote-friendly across timezones. Typical response within 24 hours.
              </p>
            </div>
          </div>
        </div>

        {/* Footer line + mood switch */}
        <footer className="mt-20 pt-8 border-t border-[var(--hairline)] flex flex-col lg:flex-row items-center justify-between gap-6">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--muted-dark)]">
            © {new Date().getFullYear()} {data?.fullName || 'Sourav Tripathi'}
          </p>
          <MoodSwitch />
          <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--muted-dark)] text-center">
            Designed &amp; built with React, Three.js, GSAP and Tailwind
          </p>
        </footer>
      </div>
    </section>
  )
}
