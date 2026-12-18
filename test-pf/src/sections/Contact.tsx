/* src/sections/Contact.tsx - Celestial Cathedral finale CTA, live IST clock & copy feedback */
import { useEffect, useState } from 'react'
import type { SVGProps } from 'react'
import { TiltGlowCard } from '@components/TiltGlowCard'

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

export function Contact({ data }: { data: any }) {
  const [now, setNow] = useState(() => new Date())
  const [copied, setCopied] = useState(false)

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

  const email: string = data?.email || 'hello@example.com'

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = email
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const socials = [
    { label: 'GitHub', href: data?.github, Icon: GithubIcon },
    { label: 'LinkedIn', href: data?.linkedin, Icon: LinkedinIcon },
    { label: 'X', href: data?.twitter, Icon: XIcon },
  ].filter((s) => !!s.href)

  return (
    <section
      id="contact"
      className="relative py-24 md:py-32 overflow-hidden bg-[#020308] border-t border-white/10"
    >
      {/* Ambient nebula glow spheres */}
      <div
        className="pointer-events-none absolute -top-28 right-0 w-[520px] h-[520px] rounded-full opacity-25 blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255,0,110,0.5) 0%, rgba(123,47,190,0.3) 50%, transparent 75%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-0 w-[440px] h-[440px] rounded-full opacity-20 blur-[130px]"
        style={{
          background: 'radial-gradient(circle, rgba(0,212,170,0.45) 0%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
        <p
          className="text-[11px] uppercase tracking-[0.28em] text-[#00D4AA] mb-8"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          Contact
        </p>

        {/* Oversized animated CTA */}
        <h2
          data-reveal
          className="display-font font-bold tracking-tight leading-[1.02] text-white mb-14 max-w-5xl"
          style={{ fontSize: 'clamp(2.4rem, 6vw, 6rem)' }}
        >
          Let's build something{' '}
          <span className="text-cathedral-animated">unforgettable.</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8">
          {/* Email + socials */}
          <TiltGlowCard maxTilt={4} glowColor="rgba(0, 212, 170, 0.24)">
            <div className="p-8 md:p-10 h-full">
              <p
                className="text-[11px] uppercase tracking-[0.22em] text-white/50 mb-3"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                Email
              </p>
              <div className="flex flex-wrap items-center gap-4 mb-10">
                <a
                  href={`mailto:${email}`}
                  className="display-font text-lg md:text-2xl font-bold tracking-tight text-white hover:text-[#00D4AA] transition-colors duration-300 break-all"
                >
                  {email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`rounded-full px-5 py-2 text-[11px] font-medium tracking-[0.2em] uppercase border transition-all duration-300 cursor-pointer ${
                    copied
                      ? 'bg-[#00D4AA] border-[#00D4AA] text-[#020308] shadow-[0_0_24px_rgba(0,212,170,0.5)]'
                      : 'border-white/15 bg-white/[0.04] text-white hover:border-[#00D4AA]/60 hover:text-[#00D4AA]'
                  }`}
                  style={{ fontFamily: 'var(--font-mono)' }}
                  aria-live="polite"
                >
                  {copied ? 'Copied!' : 'Copy Email'}
                </button>
              </div>

              <p
                className="text-[11px] uppercase tracking-[0.22em] text-white/50 mb-4"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                Elsewhere
              </p>
              <div className="flex flex-wrap gap-3">
                {socials.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.03] px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-white/80 hover:border-[#FF006E]/60 hover:text-white hover:shadow-[0_0_22px_rgba(255,0,110,0.2)] transition-all duration-300"
                  >
                    <Icon width={15} height={15} />
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </TiltGlowCard>

          {/* Availability & live IST clock */}
          <TiltGlowCard maxTilt={4} glowColor="rgba(255, 0, 110, 0.22)">
            <div className="p-8 md:p-10 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-6">
                  <span className="w-2 h-2 rounded-full bg-[#00D4AA] shadow-[0_0_12px_#00D4AA] animate-pulse" />
                  <span
                    className="text-[11px] uppercase tracking-[0.22em] text-[#00D4AA]"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    Available for work
                  </span>
                </div>

                <p
                  className="text-[11px] uppercase tracking-[0.22em] text-white/50 mb-2"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  Local time · {data?.location || 'India'} (IST)
                </p>
                <p
                  className="display-font text-4xl md:text-5xl font-bold tracking-tight text-white tabular-nums mb-8"
                  style={{ textShadow: '0 0 28px rgba(0, 212, 170, 0.25)' }}
                  aria-label={`Local time in India: ${localTime}`}
                >
                  {localTime}
                </p>
              </div>

              <div className="pt-6 border-t border-white/10">
                <p className="body-font text-sm leading-relaxed text-white/60">
                  Remote-friendly across timezones. Typical response within 24 hours.
                </p>
              </div>
            </div>
          </TiltGlowCard>
        </div>

        {/* Footer line */}
        <footer className="mt-20 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p
            className="text-[11px] uppercase tracking-[0.22em] text-white/45"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            © {new Date().getFullYear()} {data?.fullName || 'Sourav Tripathi'}
          </p>
          <p
            className="text-[11px] uppercase tracking-[0.22em] text-white/45"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            Designed &amp; built with React, Three.js, GSAP and Tailwind
          </p>
        </footer>
      </div>
    </section>
  )
}