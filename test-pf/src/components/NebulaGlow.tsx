/* src/components/NebulaGlow.tsx - Reusable ambient nebula aura.
   Dedupes the repeated blurred radial-gradient divs used at the edges of
   every section. Positioning/size come via className; the gradient is the
   only piece that actually differs between sections. */
interface NebulaGlowProps {
  /** Sizing + position utilities, e.g. "absolute -top-40 right-0 h-[520px] w-[960px]" */
  className?: string;
  /** Radial gradient stops, e.g. "radial-gradient(ellipse at center, rgba(123,47,190,0.45) 0%, transparent 100%)" */
  gradient: string;
  /** Blur radius in px (defaults to 130px like the original auras). */
  blur?: number;
}

export function NebulaGlow({
  className = '',
  gradient,
  blur = 130,
}: NebulaGlowProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full ${className}`}
      style={{
        background: gradient,
        filter: `blur(${blur}px)`,
      }}
    />
  );
}

export default NebulaGlow;