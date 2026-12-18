import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  hue: string;
  twinklePhase: number;
  isStar: boolean;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

const PALETTE = [
  '0, 212, 170',   // Electric Cyan
  '255, 0, 110',   // Hot Magenta
  '123, 47, 190',  // Deep Violet
  '255, 215, 0',   // Gold Rim
  '245, 247, 255', // Pure Starlight
];

const MAX_PARTICLES = 180;
const MAX_TRAIL_POINTS = 30;

export function SpaceTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || isCoarsePointer) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles: Particle[] = [];
    const shockwaves: Shockwave[] = [];
    const trail: TrailPoint[] = [];

    let lastX = -999;
    let lastY = -999;
    let rafId = 0;
    let isRunning = true;
    let frameCount = 0;

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const spawnBurst = (x: number, y: number, count: number, speedScale: number) => {
      for (let i = 0; i < count; i++) {
        if (particles.length >= MAX_PARTICLES) {
          particles.shift();
        }
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = (0.7 + Math.random() * 2.8) * speedScale;
        const isStar = Math.random() > 0.72;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: isStar ? 1.8 + Math.random() * 2.2 : 0.9 + Math.random() * 1.9,
          alpha: 0.78 + Math.random() * 0.22,
          decay: 0.012 + Math.random() * 0.016,
          hue: PALETTE[Math.floor(Math.random() * PALETTE.length)],
          twinklePhase: Math.random() * Math.PI * 2,
          isStar,
        });
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;

      if (lastX > -500) {
        const dx = x - lastX;
        const dy = y - lastY;
        const speed = Math.hypot(dx, dy);

        trail.push({ x, y, age: 0 });
        if (trail.length > MAX_TRAIL_POINTS) {
          trail.shift();
        }

        const emitCount = Math.min(3, Math.max(1, Math.floor(speed / 15)));
        for (let i = 0; i < emitCount; i++) {
          if (particles.length >= MAX_PARTICLES) {
            particles.shift();
          }
          const isStar = Math.random() > 0.78;
          particles.push({
            x: x + (Math.random() - 0.5) * 8,
            y: y + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 0.9 - dx * 0.02,
            vy: (Math.random() - 0.5) * 0.9 - dy * 0.02,
            size: isStar ? 1.6 + Math.random() * 1.8 : 0.8 + Math.random() * 1.5,
            alpha: Math.min(0.95, 0.42 + speed * 0.012),
            decay: 0.016 + Math.random() * 0.018,
            hue: PALETTE[Math.floor(Math.random() * PALETTE.length)],
            twinklePhase: Math.random() * Math.PI * 2,
            isStar,
          });
        }
      }

      lastX = x;
      lastY = y;
    };

    const handleClick = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      spawnBurst(x, y, 24, 1.4);
      shockwaves.push({
        x,
        y,
        radius: 6,
        maxRadius: 108,
        alpha: 0.72,
        color: Math.random() > 0.5 ? '0, 212, 170' : '255, 0, 110',
      });
    };

    const handleVisibility = () => {
      isRunning = !document.hidden;
      if (isRunning && !rafId) {
        rafId = requestAnimationFrame(render);
      }
    };

    const drawStar = (x: number, y: number, r: number, rgb: string, a: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = `rgba(${rgb}, ${a})`;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(-r * 2.2, 0);
      ctx.lineTo(r * 2.2, 0);
      ctx.moveTo(0, -r * 2.2);
      ctx.lineTo(0, r * 2.2);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, a * 1.25)})`;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawGlowingRibbon = () => {
      if (trail.length < 3) return;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let i = 1; i < trail.length - 1; i++) {
        const p0 = trail[i - 1];
        const p1 = trail[i];
        const p2 = trail[i + 1];

        const mid1X = (p0.x + p1.x) * 0.5;
        const mid1Y = (p0.y + p1.y) * 0.5;
        const mid2X = (p1.x + p2.x) * 0.5;
        const mid2Y = (p1.y + p2.y) * 0.5;

        const life = Math.max(0, 1 - p1.age / MAX_TRAIL_POINTS);
        if (life <= 0) continue;
        const taper = Math.pow(life, 1.35);

        const grad = ctx.createLinearGradient(mid1X, mid1Y, mid2X, mid2Y);
        grad.addColorStop(0, `rgba(0, 212, 170, ${taper * 0.24})`);
        grad.addColorStop(0.5, `rgba(123, 47, 190, ${taper * 0.28})`);
        grad.addColorStop(1, `rgba(255, 0, 110, ${taper * 0.34})`);

        // Pass 1: Wide soft outer glow aura
        ctx.strokeStyle = `rgba(123, 47, 190, ${taper * 0.14})`;
        ctx.lineWidth = Math.max(1.5, taper * 22);
        ctx.beginPath();
        ctx.moveTo(mid1X, mid1Y);
        ctx.quadraticCurveTo(p1.x, p1.y, mid2X, mid2Y);
        ctx.stroke();

        // Pass 2: Rich cyan -> violet -> magenta plasma beam
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(1.2, taper * 9.5);
        ctx.beginPath();
        ctx.moveTo(mid1X, mid1Y);
        ctx.quadraticCurveTo(p1.x, p1.y, mid2X, mid2Y);
        ctx.stroke();

        // Pass 3: White-hot starlight core for razor glow
        ctx.strokeStyle = `rgba(245, 250, 255, ${taper * 0.55})`;
        ctx.lineWidth = Math.max(0.6, taper * 2.8);
        ctx.beginPath();
        ctx.moveTo(mid1X, mid1Y);
        ctx.quadraticCurveTo(p1.x, p1.y, mid2X, mid2Y);
        ctx.stroke();
      }
    };

    const render = () => {
      if (!isRunning) {
        rafId = 0;
        return;
      }

      frameCount++;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      // 1. Multi-layer glowing plasma ribbon
      drawGlowingRibbon();

      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].age += 1.05;
        if (trail[i].age >= MAX_TRAIL_POINTS) {
          trail.splice(i, 1);
        }
      }

      // 2. Supernova shockwave rings
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += (sw.maxRadius - sw.radius) * 0.085 + 0.8;
        sw.alpha *= 0.92;

        // Outer soft ring
        ctx.strokeStyle = `rgba(${sw.color}, ${sw.alpha * 0.35})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Crisp inner ring
        ctx.strokeStyle = `rgba(${sw.color}, ${sw.alpha})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (sw.alpha < 0.02 || sw.radius >= sw.maxRadius) {
          shockwaves.splice(i, 1);
        }
      }

      // 3. Cosmic dust & diffraction star sparks
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.965;
        p.vy *= 0.965;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) {
          particles.splice(i, 1);
          continue;
        }

        const twinkle = 0.72 + Math.sin(frameCount * 0.16 + p.twinklePhase) * 0.28;
        const finalAlpha = Math.max(0, p.alpha * twinkle);

        if (p.isStar) {
          drawStar(p.x, p.y, p.size, p.hue, finalAlpha);
        } else {
          ctx.fillStyle = `rgba(${p.hue}, ${finalAlpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalCompositeOperation = 'source-over';
      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleClick, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    rafId = requestAnimationFrame(render);

    return () => {
      isRunning = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleClick);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}

export default SpaceTrail;