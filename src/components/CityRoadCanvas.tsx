import { useEffect, useRef } from 'react';
import type { BurstEvent, GameState } from '../types/game';
import {
  CAR_Y_NORM,
  HORIZON_Y_NORM,
  ROAD_BOTTOM_HALF_WIDTH,
  ROAD_TOP_HALF_WIDTH,
  getRoadHalfWidthNorm,
  getRoadYNorm,
} from '../utils/perspective';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

interface SpeedStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
  color: string;
}

interface CityRoadCanvasProps {
  gameState: GameState;
  speedRef: React.MutableRefObject<number>;
  carXRef: React.MutableRefObject<number>;
  burstQueueRef: React.MutableRefObject<BurstEvent[]>;
  comboRef: React.MutableRefObject<number>;
}

const CITY_IMAGE_PATH = '/src/assets/images/neon_city_skyline_1798632666478.jpg';

export function CityRoadCanvas({
  gameState,
  speedRef,
  carXRef,
  burstQueueRef,
  comboRef,
}: CityRoadCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gameStateRef = useRef<GameState>(gameState);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();
    let roadOffset = 0;
    let particles: Particle[] = [];
    let shockwaves: Shockwave[] = [];
    let streaks: SpeedStreak[] = [];

    // Seed ambient neon speed streaks
    for (let i = 0; i < 24; i++) {
      streaks.push({
        x: Math.random(),
        y: Math.random(),
        len: 0.03 + Math.random() * 0.08,
        speed: 0.45 + Math.random() * 0.9,
        alpha: 0.14 + Math.random() * 0.25,
        color: Math.random() > 0.45 ? '#38bdf8' : '#e879f9',
      });
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const spawnBurst = (event: BurstEvent, w: number, h: number) => {
      const px = event.xNorm * w;
      const py = event.yNorm * h;

      if (event.kind === 'collision') {
        shockwaves.push({
          x: px,
          y: py,
          radius: 10,
          maxRadius: Math.min(w, h) * 0.28,
          life: 0,
          maxLife: 0.46,
          color: '#fb7185',
        });
        for (let i = 0; i < 36; i++) {
          const angle = Math.random() * Math.PI * 2;
          const spd = 110 + Math.random() * 380;
          const palette = ['#fb7185', '#f97316', '#fde047', '#ffffff'];
          particles.push({
            x: px,
            y: py,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd - 90,
            life: 0,
            maxLife: 0.4 + Math.random() * 0.45,
            size: 2.5 + Math.random() * 4,
            color: palette[i % palette.length],
            gravity: 520,
          });
        }
      } else if (event.kind === 'clear') {
        shockwaves.push({
          x: px,
          y: py,
          radius: 8,
          maxRadius: 115,
          life: 0,
          maxLife: 0.32,
          color: event.color || '#22d3ee',
        });
        for (let i = 0; i < 24; i++) {
          const angle = Math.random() * Math.PI * 2;
          const spd = 80 + Math.random() * 260;
          const palette = ['#22d3ee', '#34d399', '#f0f9ff', '#c084fc'];
          particles.push({
            x: px,
            y: py,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd - 40,
            life: 0,
            maxLife: 0.32 + Math.random() * 0.3,
            size: 2 + Math.random() * 3.2,
            color: palette[i % palette.length],
            gravity: 160,
          });
        }
      } else {
        for (let i = 0; i < 6; i++) {
          const angle = Math.random() * Math.PI * 2;
          const spd = 45 + Math.random() * 115;
          particles.push({
            x: px,
            y: py,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd - 20,
            life: 0,
            maxLife: 0.22 + Math.random() * 0.14,
            size: 1.5 + Math.random() * 2,
            color: '#67e8f9',
            gravity: 60,
          });
        }
      }
    };

    const drawFrame = (now: number) => {
      const dt = Number.isFinite(now) ? Math.max(0, Math.min((now - lastTime) / 1000, 0.05)) : 0;
      lastTime = now;

      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w <= 0 || h <= 0) {
        animId = requestAnimationFrame(drawFrame);
        return;
      }
      const state = gameStateRef.current;

      // Consume queued bursts
      if (burstQueueRef.current.length > 0) {
        while (burstQueueRef.current.length > 0) {
          const ev = burstQueueRef.current.shift();
          if (ev) spawnBurst(ev, w, h);
        }
      }

      // Compute visual road scroll velocity
      const currentSpeed =
        state === 'PLAYING' ? speedRef.current : state === 'TITLE_MENU' ? 88 : state === 'PAUSED' ? 0 : 18;
      const scrollFactor = Math.max(0, Number.isFinite(currentSpeed) ? currentSpeed : 0) / 120;
      roadOffset = (((roadOffset + dt * scrollFactor * 1.45) % 1) + 1) % 1;

      const horizonY = h * HORIZON_Y_NORM;
      const topHalfW = w * ROAD_TOP_HALF_WIDTH;
      const bottomHalfW = w * ROAD_BOTTOM_HALF_WIDTH;
      const cx = w * 0.5;

      // Clear only the transparent road region & particles
      ctx.clearRect(0, 0, w, h);

      // Soft horizon atmospheric glow blending city image into highway
      const mistGrad = ctx.createLinearGradient(0, horizonY - 90, 0, horizonY + 85);
      mistGrad.addColorStop(0, 'rgba(6, 7, 20, 0)');
      mistGrad.addColorStop(0.45, 'rgba(139, 92, 246, 0.24)');
      mistGrad.addColorStop(0.62, 'rgba(34, 211, 238, 0.18)');
      mistGrad.addColorStop(1, 'rgba(6, 7, 20, 0)');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, horizonY - 90, w, 175);

      // Fill dark nocturnal ground flanks below horizon
      const groundGrad = ctx.createLinearGradient(0, horizonY, 0, h);
      groundGrad.addColorStop(0, '#0a0b1d');
      groundGrad.addColorStop(0.35, '#070815');
      groundGrad.addColorStop(1, '#04050c');
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Subtle glowing city reflection grid on the shoulders
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 8; i++) {
        const depth = Math.pow((i + roadOffset) / 9, 2.15);
        const y = getRoadYNorm(depth) * h;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();

      // Main highway asphalt trapezoid
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - topHalfW, horizonY);
      ctx.lineTo(cx + topHalfW, horizonY);
      ctx.lineTo(cx + bottomHalfW, h);
      ctx.lineTo(cx - bottomHalfW, h);
      ctx.closePath();

      const roadGrad = ctx.createLinearGradient(0, horizonY, 0, h);
      roadGrad.addColorStop(0, '#131631');
      roadGrad.addColorStop(0.28, '#0f1328');
      roadGrad.addColorStop(0.7, '#0a0d1c');
      roadGrad.addColorStop(1, '#060812');
      ctx.fillStyle = roadGrad;
      ctx.fill();

      // Wet-asphalt subtle center sheen reflecting horizon glow
      const sheenGrad = ctx.createLinearGradient(0, horizonY, 0, h);
      sheenGrad.addColorStop(0, 'rgba(216, 180, 254, 0.25)');
      sheenGrad.addColorStop(0.22, 'rgba(56, 189, 248, 0.11)');
      sheenGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.025)');
      sheenGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fill();

      // Clip inside road for crisp horizontal asphalt bands and lane stripes
      ctx.clip();

      // Alternating faint surface bands for strong motion sensation
      const bandCount = 12;
      for (let i = 0; i < bandCount; i++) {
        const p0 = ((i + roadOffset) % bandCount) / bandCount;
        const p1 = Math.min(1, p0 + 0.5 / bandCount);
        const y0 = getRoadYNorm(Math.pow(p0, 2.05)) * h;
        const y1 = getRoadYNorm(Math.pow(p1, 2.05)) * h;
        if (i % 2 === 0) {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.025)';
          ctx.fillRect(0, y0, w, Math.max(1, y1 - y0));
        }
      }

      // 3-lane dashed perspective dividers (2 inner dividers separating 3 lanes)
      const dividerOffsets = [-1 / 3, 1 / 3];
      const dashCount = 9;
      for (const offset of dividerOffsets) {
        for (let i = 0; i < dashCount; i++) {
          const p0 = ((i + roadOffset) % dashCount) / dashCount;
          const p1 = Math.min(1.02, p0 + 0.42 / dashCount);
          const d0 = Math.pow(p0, 2.05);
          const d1 = Math.pow(p1, 2.05);
          const y0 = getRoadYNorm(d0) * h;
          const y1 = getRoadYNorm(d1) * h;
          const hw0 = getRoadHalfWidthNorm(y0 / h) * w;
          const hw1 = getRoadHalfWidthNorm(y1 / h) * w;
          const x0 = cx + offset * hw0;
          const x1 = cx + offset * hw1;

          const alpha = 0.25 + 0.65 * d1;
          ctx.strokeStyle = `rgba(125, 211, 252, ${alpha})`;
          ctx.lineWidth = Math.max(1.2, 1.2 + d1 * 4.5);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      }

      // Car headlight cones projected onto the wet road ahead
      if (state === 'PLAYING' || state === 'TITLE_MENU' || state === 'PAUSED') {
        const carX = carXRef.current * w;
        const carY = CAR_Y_NORM * h;
        const beamGrad = ctx.createLinearGradient(carX, carY - 12, carX, horizonY + 80);
        const comboBoost = Math.min(comboRef.current, 10) * 0.012;
        beamGrad.addColorStop(0, `rgba(186, 230, 253, ${0.26 + comboBoost})`);
        beamGrad.addColorStop(0.55, `rgba(56, 189, 248, ${0.09 + comboBoost * 0.5})`);
        beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = beamGrad;

        ctx.beginPath();
        ctx.moveTo(carX - 48, carY - 6);
        ctx.lineTo(carX + 48, carY - 6);
        ctx.lineTo(carX + 190, horizonY + 75);
        ctx.lineTo(carX - 190, horizonY + 75);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();

      // Glowing neon road edge rails / rumble strips
      const railColors = [
        { side: -1, color: '#22d3ee', glow: 'rgba(34, 211, 238, 0.55)' },
        { side: 1, color: '#f472b6', glow: 'rgba(244, 114, 182, 0.55)' },
      ];
      for (const rail of railColors) {
        ctx.save();
        ctx.strokeStyle = rail.color;
        ctx.shadowColor = rail.glow;
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx + rail.side * topHalfW, horizonY);
        ctx.lineTo(cx + rail.side * bottomHalfW, h);
        ctx.stroke();

        // Subtle inner secondary line
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx + rail.side * (topHalfW - 3), horizonY);
        ctx.lineTo(cx + rail.side * (bottomHalfW - 14), h);
        ctx.stroke();
        ctx.restore();
      }

      // Perspective passing streetlights along both sides of the highway
      const lampCount = 7;
      for (let i = 0; i < lampCount; i++) {
        const p = Math.max(0, (((i + roadOffset * 1.1) % lampCount) + lampCount) % lampCount / lampCount);
        const depth = Math.pow(p, 2.25);
        const yBase = getRoadYNorm(depth) * h;
        const hw = getRoadHalfWidthNorm(yBase / h) * w;
        const scale = 0.14 + depth * 0.95;
        const poleH = 145 * scale;
        const armLen = 36 * scale;
        const alpha = Math.min(1, p * 2.2);

        for (const side of [-1, 1]) {
          const xBase = cx + side * (hw + 22 * scale);
          const xTip = xBase - side * armLen;
          const yTop = yBase - poleH;
          const bulbColor = side === -1 ? '#67e8f9' : '#f0abfc';

          ctx.save();
          ctx.globalAlpha = alpha * 0.85;
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = Math.max(1.2, 4.5 * scale);
          ctx.beginPath();
          ctx.moveTo(xBase, yBase);
          ctx.lineTo(xBase, yTop);
          ctx.lineTo(xTip, yTop + 4 * scale);
          ctx.stroke();

          // Soft lamp halo
          const halo = ctx.createRadialGradient(xTip, yTop + 4 * scale, 0, xTip, yTop + 4 * scale, 22 * scale);
          halo.addColorStop(0, side === -1 ? 'rgba(103, 232, 249, 0.85)' : 'rgba(240, 171, 252, 0.85)');
          halo.addColorStop(0.45, side === -1 ? 'rgba(34, 211, 238, 0.25)' : 'rgba(217, 70, 239, 0.25)');
          halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(xTip, yTop + 4 * scale, 22 * scale, 0, Math.PI * 2);
          ctx.fill();

          // Crisp bulb core
          ctx.fillStyle = bulbColor;
          ctx.beginPath();
          ctx.arc(xTip, yTop + 4 * scale, Math.max(1.2, 3.4 * scale), 0, Math.PI * 2);
          ctx.fill();

          // Faint ground reflection pool
          const pool = ctx.createRadialGradient(xBase - side * 18 * scale, yBase, 0, xBase - side * 18 * scale, yBase, 38 * scale);
          pool.addColorStop(0, side === -1 ? 'rgba(34, 211, 238, 0.14)' : 'rgba(232, 121, 249, 0.14)');
          pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = pool;
          ctx.fillRect(xBase - 46 * scale, yBase - 6 * scale, 92 * scale, 12 * scale);
          ctx.restore();
        }
      }

      // Dynamic velocity streaks along edges when driving fast
      const intensity = Math.max(0, Math.min(1, (currentSpeed - 115) / 170));
      if (intensity > 0.05 && state === 'PLAYING') {
        for (const s of streaks) {
          s.y += dt * s.speed * (0.6 + intensity * 1.4);
          if (s.y > 1.15) {
            s.y = -0.1;
            // Concentrate speed lines on left/right outer shoulders
            s.x = Math.random() > 0.5 ? Math.random() * 0.22 : 0.78 + Math.random() * 0.22;
          }
          const x = s.x * w;
          const y0 = s.y * h;
          const y1 = (s.y + s.len * (0.6 + intensity * 0.8)) * h;
          ctx.save();
          ctx.strokeStyle = s.color;
          ctx.globalAlpha = s.alpha * intensity * 0.75;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x, y0);
          ctx.lineTo(x, y1);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Render shockwave rings
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.life += dt;
        if (sw.life >= sw.maxLife) {
          shockwaves.splice(i, 1);
          continue;
        }
        const t = sw.life / sw.maxLife;
        const r = sw.radius + (sw.maxRadius - sw.radius) * (1 - Math.pow(1 - t, 3));
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.85;
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = Math.max(1.2, 5 * (1 - t));
        ctx.beginPath();
        ctx.ellipse(sw.x, sw.y, r, r * 0.52, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Render particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(drawFrame);
    };

    animId = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [burstQueueRef, carXRef, comboRef, speedRef]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#05060f]">
      {/* Fallback CSS night sky & distant glowing skyline gradient */}
      <div
        className="absolute inset-x-0 top-0"
        style={{
          height: `${HORIZON_Y_NORM * 100 + 8}%`,
          background:
            'radial-gradient(ellipse 70% 55% at 50% 92%, rgba(168, 85, 247, 0.34), rgba(34, 211, 238, 0.16) 45%, rgba(6, 7, 20, 0.98) 80%), linear-gradient(180deg, #050612 0%, #0d0f2b 58%, #1e1640 100%)',
        }}
      />

      {/* Generated high-res neon city skyline anchored cleanly to the highway horizon */}
      <img
        src={CITY_IMAGE_PATH}
        alt=""
        referrerPolicy="no-referrer"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
        className="absolute inset-x-0 w-full object-cover object-[50%_46%] select-none"
        style={{
          top: '-4%',
          height: `${HORIZON_Y_NORM * 100 + 22}%`,
          filter: 'saturate(1.08) contrast(1.05) brightness(0.92)',
          maskImage: 'linear-gradient(to bottom, black 0%, black 72%, transparent 95%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 72%, transparent 95%)',
        }}
      />

      {/* Animated perspective road, lamps, headlights, and FX canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
