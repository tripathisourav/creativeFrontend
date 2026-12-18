import { type MouseEvent, type ReactNode, useRef, useState } from 'react';

interface TiltGlowCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glowColor?: string;
}

export function TiltGlowCard({
  children,
  className = '',
  maxTilt = 8,
  glowColor = 'rgba(0, 212, 170, 0.22)',
}: TiltGlowCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg)');
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotY = (px - 0.5) * maxTilt * 2;
    const rotX = (0.5 - py) * maxTilt * 2;

    setTransform(
      `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`
    );
    setSpot({ x: px * 100, y: py * 100, active: true });
  };

  const handleMouseLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    setSpot((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`cosmic-card relative overflow-hidden rounded-2xl ${className}`}
      style={{
        transform,
        transformStyle: 'preserve-3d',
        transition: spot.active
          ? 'transform 0.08s ease-out, border-color 0.3s ease, box-shadow 0.3s ease'
          : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease, box-shadow 0.3s ease',
      }}
    >
      {/* Dynamic cursor-tracking spotlight aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${spot.x}% ${spot.y}%, ${glowColor} 0%, rgba(255, 0, 110, 0.12) 38%, transparent 70%)`,
        }}
      />

      {/* Crisp content layer */}
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}

export default TiltGlowCard;