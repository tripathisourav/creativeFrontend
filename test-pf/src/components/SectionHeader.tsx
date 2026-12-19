/* src/components/SectionHeader.tsx - Standard eyebrow + revealed heading.
   Used across SelectedProjects, Skills, Experience, About and Contact so the
   header markup (mono eyebrow, reveal data-attr, gradient-accent heading)
   lives in exactly one place. */
import type { ReactNode } from 'react'

interface SectionHeaderProps {
  eyebrow: string;
  /** Extra classes for the <header> (e.g. "mb-8" instead of the default "mb-14") */
  headerClassName?: string;
  /** Extra classes for the eyebrow <p> (e.g. darker spacing). */
  eyebrowClassName?: string;
  /** The heading content (an <h2 data-reveal class="section-title">…</h2>). */
  children: ReactNode;
}

export function SectionHeader({
  eyebrow,
  headerClassName = 'mb-14',
  eyebrowClassName = '',
  children,
}: SectionHeaderProps) {
  return (
    <header className={`relative z-10 ${headerClassName}`}>
      <p className={`section-eyebrow ${eyebrowClassName || 'mb-4'}`}>{eyebrow}</p>
      {children}
    </header>
  )
}

export default SectionHeader;