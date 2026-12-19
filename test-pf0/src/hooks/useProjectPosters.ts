/* src/hooks/useProjectPosters.ts - Lazily paints the procedural covers and hands them to React */
import { useEffect, useState } from 'react'
import { preloadProjectPosters } from '../utils/projectPosters'
import type { Project } from '@data/portfolio'

export function useProjectPosters(projects: Project[]): Record<string, string> {
  const [posters, setPosters] = useState<Record<string, string>>({})

  useEffect(() => {
    const cancel = preloadProjectPosters(
      projects.map((p) => ({ id: p.id, accent: p.accent })),
      (id, url) => setPosters((prev) => (prev[id] === url ? prev : { ...prev, [id]: url }))
    )
    return cancel
  }, [projects])

  return posters
}
