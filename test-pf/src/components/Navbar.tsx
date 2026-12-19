/* src/components/Navbar.tsx - Fixed Celestial Cathedral editorial navbar.
   All theme-dependent colors come from semantic tokens (--nav-*, --ink*, …)
   so no per-theme CSS overrides are needed anywhere in this file. */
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
      <nav
        className="fixed top-0 left-0 right-0 z-50 h-16 md:h-20 px-6 md:px-10 flex items-center justify-between border-b bg-[var(--nav-bg)]"
        style={{
          borderBottomColor: 'var(--nav-hairline)',
          backdropFilter: 'blur(var(--nav-blur))',
          WebkitBackdropFilter: 'blur(var(--nav-blur))',
        }}
      >
        {/* Left: Monogram + glowing cyan dot */}
        <a
          href="#home"
          className="display-font text-lg md:text-xl font-bold tracking-[0.25em] uppercase text-[var(--ink)] transition-opacity hover:opacity-85"
        >
          ST
          <span
            className="text-[var(--accent)]"
            style={{ textShadow: '0 0 12px rgba(0, 212, 170, 0.9)' }}
          >
            .
          </span>
        </a>

        {/* Center: Availability pill */}
        <div
          className="hidden md:flex items-center rounded-full border px-4 py-1.5 text-[10px] tracking-[0.22em] uppercase font-mono-hud shadow-[0_0_24px_rgba(0,212,170,0.08)]"
          style={{
            backgroundColor: 'var(--nav-pill-bg)',
            borderColor: 'var(--nav-pill-border)',
            color: 'var(--nav-pill-ink)',
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shadow-[0_0_10px_var(--accent)] animate-pulse mr-2.5" />
          Available for work
        </div>

        {/* Right: Theme toggle + MENU pill */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-300 cursor-pointer hover:text-[var(--accent)] hover:border-[#00D4AA]/50 hover:shadow-[0_0_16px_rgba(0,212,170,0.2)]"
            style={{
              borderColor: 'var(--nav-ctrl-border)',
              backgroundColor: 'var(--wash)',
              color: 'var(--nav-ctrl-ink)',
            }}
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
            className="rounded-full px-5 py-2 text-[11px] font-medium tracking-[0.2em] uppercase border font-mono-hud transition-all duration-300 cursor-pointer hover:border-[#FF006E]/60 hover:text-[var(--accent)] hover:shadow-[0_0_22px_rgba(255,0,110,0.18)]"
            style={{
              borderColor: 'var(--nav-ctrl-border)',
              backgroundColor: 'var(--wash)',
              color: 'var(--nav-ctrl-ink)',
            }}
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
          className="fixed inset-0 z-40 flex flex-col items-center justify-center backdrop-blur-2xl"
          style={{ backgroundColor: 'var(--menu-bg)' }}
        >
          {/* Ambient nebula backdrop aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[520px] w-[520px] rounded-full opacity-35"
            style={{
              filter: 'blur(140px)',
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
                  className="group flex items-baseline gap-4 display-font text-3xl md:text-5xl font-bold tracking-tight text-[var(--ink)]/85 hover:text-[var(--ink)] transition-all duration-300"
                >
                  <span
                    className="text-xs tracking-[0.22em] text-[#00D4AA]/70 group-hover:text-[#FF006E] transition-colors font-mono-hud"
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
            className="relative z-10 mt-12 rounded-full px-7 py-3 text-[11px] font-medium tracking-[0.22em] uppercase border font-mono-hud hover:border-[var(--accent-secondary)]/70 hover:shadow-[0_0_24px_rgba(0,212,170,0.25)] transition-all duration-300 cursor-pointer"
            style={{
              backgroundColor: 'var(--menu-cta-bg)',
              borderColor: 'var(--menu-cta-border)',
              color: 'var(--ink)',
            }}
            aria-label="Close menu"
          >
            Done
          </button>
        </div>
      )}
    </>
  )
}