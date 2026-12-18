/* src/components/Navbar.tsx - Fixed Celestial Cathedral editorial navbar */
import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Home', href: '#home', index: '01' },
  { label: 'Statement', href: '#statement', index: '02' },
  { label: 'Work', href: '#work', index: '03' },
  { label: 'Skills', href: '#skills', index: '04' },
  { label: 'Experience', href: '#experience', index: '05' },
  { label: 'About', href: '#about', index: '06' },
  { label: 'Contact', href: '#contact', index: '07' },
]

export function Navbar({
  theme,
  setTheme,
}: {
  theme: 'light' | 'dark'
  setTheme: (theme: 'light' | 'dark') => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 md:h-20 px-6 md:px-10 flex items-center justify-between bg-[#020308]/35 backdrop-blur-md border-b border-white/[0.06]">
        {/* Left: Monogram + glowing cyan dot */}
        <a
          href="#home"
          className="display-font text-lg md:text-xl font-bold tracking-[0.25em] uppercase text-white transition-opacity hover:opacity-85"
        >
          ST
          <span
            className="text-[#00D4AA]"
            style={{ textShadow: '0 0 12px rgba(0, 212, 170, 0.9)' }}
          >
            .
          </span>
        </a>

        {/* Center: Availability pill */}
        <div
          className="hidden md:flex items-center rounded-full border border-[#00D4AA]/25 bg-[#040814]/65 backdrop-blur-md px-4 py-1.5 text-[10px] tracking-[0.22em] uppercase text-[#D8D4F2]/85 shadow-[0_0_24px_rgba(0,212,170,0.08)]"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#00D4AA] shadow-[0_0_10px_#00D4AA] animate-pulse mr-2.5" />
          Available for work
        </div>

        {/* Right: Theme toggle + MENU pill */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-9 h-9 rounded-full border border-white/12 bg-white/[0.03] flex items-center justify-center text-white/75 hover:text-[#00D4AA] hover:border-[#00D4AA]/50 hover:shadow-[0_0_16px_rgba(0,212,170,0.2)] transition-all duration-300 cursor-pointer"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? (
              <Sun size={15} strokeWidth={1.75} />
            ) : (
              <Moon size={15} strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-full px-5 py-2 text-[11px] font-medium tracking-[0.2em] uppercase border border-white/15 bg-white/[0.04] text-white hover:border-[#FF006E]/60 hover:text-[#00D4AA] hover:shadow-[0_0_22px_rgba(255,0,110,0.18)] transition-all duration-300 cursor-pointer"
            style={{ fontFamily: 'var(--font-mono)' }}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </nav>

      {/* Fullscreen Celestial Menu Overlay */}
      {menuOpen && (
        <div
          id="menu-overlay"
          className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#020308]/95 backdrop-blur-2xl"
        >
          {/* Ambient nebula backdrop aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[520px] w-[520px] rounded-full blur-[140px] opacity-35"
            style={{
              background:
                'radial-gradient(circle, rgba(0,212,170,0.3) 0%, rgba(123,47,190,0.28) 45%, rgba(255,0,110,0.2) 75%, transparent 100%)',
            }}
          />

          <ul className="relative z-10 flex flex-col items-center gap-4 md:gap-5">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="group flex items-baseline gap-4 display-font text-3xl md:text-5xl font-bold tracking-tight text-white/85 hover:text-white transition-all duration-300"
                >
                  <span
                    className="text-xs tracking-[0.22em] text-[#00D4AA]/70 group-hover:text-[#FF006E] transition-colors"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {link.index}
                  </span>
                  <span className="group-hover:translate-x-1.5 transition-transform duration-300">
                    {link.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="relative z-10 mt-12 rounded-full px-7 py-3 text-[11px] font-medium tracking-[0.22em] uppercase border border-[#00D4AA]/35 bg-[#040814]/80 text-white hover:border-[#FF006E]/70 hover:shadow-[0_0_24px_rgba(0,212,170,0.25)] transition-all duration-300 cursor-pointer"
            style={{ fontFamily: 'var(--font-mono)' }}
            aria-label="Close menu"
          >
            Done
          </button>
        </div>
      )}
    </>
  )
}