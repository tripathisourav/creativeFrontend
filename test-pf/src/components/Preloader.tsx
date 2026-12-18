import { useEffect, useState } from 'react';

interface PreloaderProps {
  onComplete?: () => void;
}

const STAGE_LABELS = [
  'IGNITING CORE',
  'ALIGNING PILLARS',
  'WEAVING NEBULA',
  'ENTERING CATHEDRAL',
];

export function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const durationMs = 1550;
    const start = performance.now();
    let rafId = 0;
    let exitTimer = 0;
    let doneTimer = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / durationMs);
      // Ease-out cubic so it feels fast and snappy
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        exitTimer = window.setTimeout(() => {
          setIsExiting(true);
          onComplete?.();
          doneTimer = window.setTimeout(() => {
            setIsDone(true);
          }, 750);
        }, 180);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  if (isDone) return null;

  const stageIndex = Math.min(
    STAGE_LABELS.length - 1,
    Math.floor((progress / 100) * STAGE_LABELS.length)
  );

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#020308]"
      style={{
        clipPath: isExiting ? 'circle(0% at 50% 50%)' : 'circle(150% at 50% 50%)',
        opacity: isExiting ? 0 : 1,
        transition:
          'clip-path 0.72s cubic-bezier(0.76, 0, 0.24, 1), opacity 0.6s ease',
        pointerEvents: isExiting ? 'none' : 'auto',
      }}
    >
      {/* Ambient core glow */}
      <div
        className="pointer-events-none absolute h-[420px] w-[420px] rounded-full blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(0,212,170,0.22) 0%, rgba(123,47,190,0.16) 45%, rgba(255,0,110,0.12) 70%, transparent 100%)',
        }}
      />

      {/* Orbital Ring System */}
      <div className="relative flex h-44 w-44 items-center justify-center">
        {/* Outer cyan dashed ring */}
        <div
          className="animate-orbital-spin absolute inset-0 rounded-full border border-dashed border-[#00D4AA]/40"
          style={{
            boxShadow: '0 0 32px rgba(0, 212, 170, 0.14)',
          }}
        />

        {/* Middle magenta partial arc */}
        <div
          className="animate-orbital-spin-reverse absolute inset-4 rounded-full border-2 border-transparent"
          style={{
            borderTopColor: '#FF006E',
            borderRightColor: 'rgba(123, 47, 190, 0.6)',
            boxShadow: '0 0 24px rgba(255, 0, 110, 0.2)',
          }}
        />

        {/* Inner gold hairline ring */}
        <div
          className="absolute inset-8 rounded-full border border-[#FFD700]/30"
          style={{
            transform: `scale(${0.86 + (progress / 100) * 0.22})`,
            transition: 'transform 0.12s linear',
          }}
        />

        {/* Center pulsing star + percentage */}
        <div className="relative flex flex-col items-center justify-center">
          <div
            className="animate-core-pulse absolute h-12 w-12 rounded-full blur-xl"
            style={{
              background:
                'radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(0,212,170,0.6) 50%, transparent 100%)',
            }}
          />
          <span
            className="relative font-mono text-2xl font-semibold tracking-wider text-white"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            {String(progress).padStart(2, '0')}
            <span className="text-[#00D4AA]">%</span>
          </span>
        </div>
      </div>

      {/* Stage Status & Progress Bar */}
      <div className="mt-10 flex w-60 flex-col items-center gap-3">
        <span
          className="text-[11px] font-medium tracking-[0.28em] text-[#D8D4F2]/80"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {STAGE_LABELS[stageIndex]}
        </span>

        <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #00D4AA 0%, #7B2FBE 50%, #FF006E 100%)',
              boxShadow: '0 0 12px rgba(0, 212, 170, 0.7)',
              transition: 'width 0.08s linear',
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default Preloader;