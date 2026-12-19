/* src/hooks/useMood.ts - Footer "mood" store: one accent colour drives the whole site.
 *
 * Writes three things synchronously, with no React re-render of the hero:
 *   1. CSS custom properties on <html>  (--accent, --accent-rgb, --accent-hot)
 *   2. world.*Target vectors            (the 3D core lerps toward them each frame)
 *   3. localStorage                     (remembered between visits)
 */
import { create } from 'zustand'
import { hexToVec3, world } from '../lib/world'

export type MoodId = 'ember' | 'violet' | 'amber' | 'cyan' | 'teal'

export interface Mood {
  id: MoodId
  label: string
  accent: string
  hot: string
  crimson: string
}

export const MOODS: Mood[] = [
  { id: 'ember', label: 'Ember', accent: '#FF4400', hot: '#FF9A52', crimson: '#A81005' },
  { id: 'violet', label: 'Violet', accent: '#8B5CF6', hot: '#C9B2FF', crimson: '#4C1D95' },
  { id: 'amber', label: 'Amber', accent: '#F59E0B', hot: '#FFD98A', crimson: '#92400E' },
  { id: 'cyan', label: 'Cyan', accent: '#38BDF8', hot: '#B3E9FF', crimson: '#0C4A6E' },
  { id: 'teal', label: 'Teal', accent: '#14B8A6', hot: '#8FF0E3', crimson: '#0F5E56' },
]

const STORAGE_KEY = 'mood'

function applyMood(mood: Mood): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const c = hexToVec3(mood.accent)
  root.style.setProperty('--accent', mood.accent)
  root.style.setProperty('--accent-hot', mood.hot)
  root.style.setProperty(
    '--accent-rgb',
    `${Math.round(c.x * 255)}, ${Math.round(c.y * 255)}, ${Math.round(c.z * 255)}`
  )
  hexToVec3(mood.accent, world.accentTarget)
  hexToVec3(mood.hot, world.hotTarget)
  hexToVec3(mood.crimson, world.crimsonTarget)
}

function resolveInitial(): Mood {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    const found = MOODS.find((m) => m.id === stored)
    if (found) return found
  } catch {
    /* storage unavailable - non-fatal */
  }
  return MOODS[0]
}

interface MoodState {
  mood: Mood
  setMood: (id: MoodId) => void
}

const initial = typeof window === 'undefined' ? MOODS[0] : resolveInitial()

export const useMood = create<MoodState>((set) => ({
  mood: initial,
  setMood: (id: MoodId) => {
    const next = MOODS.find((m) => m.id === id)
    if (!next) return
    applyMood(next) // CSS vars first, so subscribers can read them immediately
    try {
      localStorage.setItem(STORAGE_KEY, id)
    } catch {
      /* ignore */
    }
    set({ mood: next })
  },
}))

/* Make sure the first paint already carries the remembered mood */
applyMood(initial)
// Start the 3D colours AT the target on first load (no ember -> violet flash)
world.accent.copy(world.accentTarget)
world.hot.copy(world.hotTarget)
world.crimson.copy(world.crimsonTarget)
