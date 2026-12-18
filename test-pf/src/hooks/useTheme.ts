/* src/hooks/useTheme.ts - Theme store with DOM polarity sync */
import { create } from 'zustand'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'

/**
 * Apply polarity to <html> so :root[data-theme='...'] tokens resolve.
 * CSS backgrounds/colors are scoped to html[data-theme], so this attribute
 * MUST exist from the very first paint or the page renders flat white.
 */
function applyTheme(theme: Theme) {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-theme', theme)
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    /* storage unavailable (private mode) - non-fatal */
  }
}

function resolveInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark'
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    /* ignore */
  }
  return 'dark'
}

const initialTheme: Theme = resolveInitialTheme()

interface ThemeState {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

export const useTheme = create<ThemeState>((set, get) => ({
  theme: initialTheme,
  setTheme: (theme: Theme) => {
    set({ theme })
    applyTheme(theme)
  },
  toggleTheme: () => {
    const next: Theme = get().theme === 'dark' ? 'light' : 'dark'
    set({ theme: next })
    applyTheme(next)
  },
}))

/* Guarantee <html data-theme> is set at module import time, before first render,
   even if no component ever calls setTheme. */
if (typeof document !== 'undefined') {
  document.documentElement.setAttribute('data-theme', initialTheme)
}