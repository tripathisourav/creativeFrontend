/* src/components/Navbar.tsx - Fixed editorial navbar + circular clip-path menu */
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Moon, Sun } from 'lucide-react'
import { lockScroll } from '../lib/scrollLock'
import { useMagneticPull } from '@hooks/useMagneticPull'

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Statement', href: '#statement' },
  { label: 'Work', href: '#work' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
]

export function Navbar({
  theme,
  setTheme,
}: {
  theme: 'light' | 'dark'
  setTheme: (theme: 'light' | 'dark') => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const menuBtnRef = useRef<HTMLButtonElement>(null)
  const hasOpened = useRef(false)

  useMagneticPull(menuBtnRef, 8)

  useEffect(() => {
    const overlay = overlayRef.current
    const btn = menuBtnRef.current
    if (!overlay || !btn) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const links = overlay.querySelectorAll<HTMLElement>('[data-menu-link]')
    const r = btn.getBoundingClientRect()
    const ox = r.left + r.width / 2
    const oy = r.top + r.height / 2
    const maxR = Math.hypot(Math.max(ox, window.innerWidth - ox), Math.max(oy, window.innerHeight - oy)) + 12
    const closed = `circle(0px at ${ox}px ${oy}px)`
    const open = `circle(${maxR}px at ${ox}px ${oy}px)`

    if (menuOpen) {
      hasOpened.current = true
      const unlock = lockScroll()
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setMenuOpen(false)
          btn.focus()
        }
      }
      window.addEventListener('keydown', onKey)

      gsap.killTweensOf([overlay, ...Array.from(links)])
      overlay.style.visibility = 'visible'
      gsap.fromTo(overlay, { clipPath: closed }, { clipPath: open, duration: reduced ? 0 : 0.75, ease: 'power4.inOut' })
      gsap.fromTo(
        links,
        { yPercent: 115 },
        { yPercent: 0, duration: reduced ? 0 : 0.9, ease: 'power4.out', stagger: 0.06, delay: reduced ? 0 : 0.3 }
      )
      const focusTimer = window.setTimeout(() => links[0]?.focus({ preventScroll: true }), reduced ? 0 : 450)

      return () => {
        unlock()
        window.removeEventListener('keydown', onKey)
        window.clearTimeout(focusTimer)
      }
    }

    if (hasOpened.current) {
      gsap.killTweensOf([overlay, ...Array.from(links)])
      gsap.to(overlay, {
        clipPath: closed,
        duration: reduced ? 0 : 0.6,
        ease: 'power4.inOut',
        onComplete: () => {
          overlay.style.visibility = 'hidden'
        },
      })
    }
  }, [menuOpen])

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 md:h-20 px-6 md:px-10 flex items-center justify-between bg-transparent backdrop-blur-sm">
        {/* Left: Monogram + accent dot */}
        <a
          href="#home"
          className="display-font text-lg md:text-xl font-bold tracking-[0.25em] uppercase text-[var(--ink-dark)]"
        >
          ST<span className="text-[var(--accent)]">.</span>
        </a>

        {/* Center: Availability pill */}
        <div className="hidden md:flex items-center rounded-full border border-[var(--hairline)] px-4 py-1.5 text-[11px] tracking-[0.2em] uppercase text-[var(--ink-dark)]/80">
          <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse mr-2.5" />
          Available for work
        </div>

        {/* Right: Theme polarity toggle + MENU pill */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-9 h-9 rounded-full border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-dark)]/70 hover:text-[var(--accent)] hover:border-[rgba(var(--accent-rgb),0.5)] transition-colors duration-300"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={15} strokeWidth={1.75} /> : <Moon size={15} strokeWidth={1.75} />}
          </button>

          <button
            ref={menuBtnRef}
            onClick={() => setMenuOpen((v) => !v)}
            className="min-w-[88px] rounded-full px-5 py-2 text-xs font-medium tracking-widest uppercase border border-[var(--hairline)] text-[var(--ink-dark)] hover:border-[rgba(var(--accent-rgb),0.6)] hover:text-[var(--accent)] transition-colors duration-300"
            aria-expanded={menuOpen}
            aria-controls="menu-overlay"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </nav>

      {/* Fullscreen menu: always mounted so the clip-path can animate both ways */}
      <div
        ref={overlayRef}
        id="menu-overlay"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        inert={!menuOpen}
        className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[var(--bg-dark)]"
        style={{ visibility: 'hidden', clipPath: 'circle(0px at 100% 0%)' }}
      >
        <ul className="flex flex-col items-center gap-1 md:gap-2 display-font font-bold tracking-tight">
          {NAV_LINKS.map((link) => (
            <li key={link.href} className="overflow-hidden pb-[0.12em]">
              <a
                data-menu-link
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="block text-[clamp(2.2rem,7vw,5rem)] leading-[1.05] text-[var(--ink-dark)] hover:text-[var(--accent)] focus-visible:text-[var(--accent)] outline-none transition-colors duration-300"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="absolute bottom-8 text-[11px] uppercase tracking-[0.24em] text-[var(--muted-dark)]">
          Press Esc to close
        </p>
      </div>
    </>
  )
}
