/* src/components/Navbar.tsx - Fixed editorial navbar (Ref 1 restraint + Ref 3 obsidian) */
import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'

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

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 md:h-20 px-6 md:px-10 flex items-center justify-between bg-transparent backdrop-blur-sm">
        {/* Left: Monogram + vermilion dot (single, never duplicated) */}
        <a
          href="#home"
          className="display-font text-lg md:text-xl font-bold tracking-[0.25em] uppercase text-[var(--ink-dark)]"
        >
          ST<span className="text-[#FF4400]">.</span>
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
            className="w-9 h-9 rounded-full border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-dark)]/70 hover:text-[#FF4400] hover:border-[#FF4400]/50 transition-colors duration-300"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={15} strokeWidth={1.75} /> : <Moon size={15} strokeWidth={1.75} />}
          </button>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-full px-5 py-2 text-xs font-medium tracking-widest uppercase border border-[var(--hairline)] text-[var(--ink-dark)] hover:border-[#FF4400]/60 hover:text-[#FF4400] transition-colors duration-300"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            Menu
          </button>
        </div>
      </nav>

      {/* Fullscreen menu overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col items-center justify-center"
          style={{ backgroundColor: theme === 'dark' ? '#0A0A0A' : '#F1F2EE' }}
          id="menu-overlay"
        >
          <ul className="flex flex-col items-center gap-6 text-3xl md:text-4xl display-font font-bold tracking-tight">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-[var(--ink-dark)] hover:text-[#FF4400] transition-colors duration-300"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <button
            onClick={() => setMenuOpen(false)}
            className="mt-12 rounded-full px-6 py-3 text-xs font-medium tracking-widest uppercase border border-[var(--hairline)] text-[var(--ink-dark)] hover:border-[#FF4400]/60 hover:text-[#FF4400] transition-colors duration-300"
            aria-label="Close menu"
          >
            Done
          </button>
        </div>
      )}
    </>
  )
}