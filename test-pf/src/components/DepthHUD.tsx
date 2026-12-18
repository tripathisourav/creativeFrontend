import { useEffect, useState } from 'react';

interface CosmicLayer {
  id: string;
  label: string;
  threshold: number;
  color: string;
}

const LAYERS: CosmicLayer[] = [
  { id: '01', label: 'CORE', threshold: 0.0, color: '#00D4AA' },
  { id: '02', label: 'PILLARS', threshold: 0.24, color: '#FFD700' },
  { id: '03', label: 'ROSETTE', threshold: 0.5, color: '#FF006E' },
  { id: '04', label: 'STARFIELD', threshold: 0.74, color: '#7B2FBE' },
  { id: '05', label: 'VOID', threshold: 0.92, color: '#F5F7FF' },
];

export function DepthHUD() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const next = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setProgress(next);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  const activeLayer = [...LAYERS]
    .reverse()
    .find((layer) => progress >= layer.threshold - 0.04) ?? LAYERS[0];

  const jumpTo = (threshold: number) => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: Math.max(0, docHeight * threshold),
      behavior: 'smooth',
    });
  };

  return (
    <aside
      aria-label="Cosmic scroll depth"
      className="pointer-events-none fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 md:flex"
    >
      {/* Active layer badge */}
      <div className="flex flex-col items-end gap-0.5 text-right">
        <span
          className="text-[10px] tracking-[0.26em] text-white/45"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          LAYER {activeLayer.id}
        </span>
        <span
          className="text-[11px] font-semibold tracking-[0.22em]"
          style={{
            fontFamily: 'var(--font-mono)',
            color: activeLayer.color,
            textShadow: `0 0 12px ${activeLayer.color}66`,
          }}
        >
          {activeLayer.label}
        </span>
      </div>

      {/* Glowing vertical progress rail + interactive waypoints */}
      <div className="pointer-events-auto relative flex h-44 w-5 items-center justify-center">
        <div className="h-full w-[2px] rounded-full bg-white/10" />
        <div
          className="absolute top-0 w-[2px] rounded-full"
          style={{
            height: `${Math.max(4, progress * 100)}%`,
            background: 'linear-gradient(180deg, #00D4AA 0%, #7B2FBE 50%, #FF006E 100%)',
            boxShadow: '0 0 12px rgba(0, 212, 170, 0.7)',
          }}
        />

        {LAYERS.map((layer) => {
          const isPassed = progress >= layer.threshold - 0.04;
          const isCurrent = activeLayer.id === layer.id;
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => jumpTo(layer.threshold)}
              title={`Jump to ${layer.label}`}
              aria-label={`Jump to layer ${layer.id}: ${layer.label}`}
              className="group absolute left-1/2 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center p-2"
              style={{ top: `${layer.threshold * 100}%` }}
            >
              <span
                className="block rounded-full transition-all duration-300"
                style={{
                  width: isCurrent ? 10 : 6,
                  height: isCurrent ? 10 : 6,
                  backgroundColor: isPassed ? layer.color : 'rgba(255,255,255,0.22)',
                  boxShadow: isCurrent ? `0 0 14px ${layer.color}` : 'none',
                }}
              />
            </button>
          );
        })}
      </div>

      {/* Percentage readout */}
      <span
        className="text-[11px] tracking-[0.18em] text-white/60"
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        {String(Math.round(progress * 100)).padStart(3, '0')}%
      </span>
    </aside>
  );
}

export default DepthHUD;