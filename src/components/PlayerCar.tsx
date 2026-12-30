import { CAR_Y_NORM } from '../utils/perspective';

interface PlayerCarProps {
  /** Normalized horizontal center of the car (0..1) */
  xNorm: number;
  /** Subtle steering tilt angle in degrees (-10..10) */
  tiltDeg: number;
  /** Current combo streak boosts exhaust flame brightness */
  combo: number;
  /** Whether the car just suffered a collision hit */
  isDamaged: boolean;
  /** Whether the car is actively driving */
  isMoving: boolean;
}

export function PlayerCar({ xNorm, tiltDeg, combo, isDamaged, isMoving }: PlayerCarProps) {
  const nitroActive = combo >= 4;

  return (
    <div
      className="pointer-events-none absolute z-20 will-change-transform"
      style={{
        left: `${xNorm * 100}%`,
        top: `${CAR_Y_NORM * 100}%`,
        transform: `translate(-50%, -50%) rotate(${tiltDeg}deg)`,
        transition: 'left 170ms cubic-bezier(0.22, 1, 0.36, 1), transform 170ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div className={isMoving ? 'animate-car-idle' : ''}>
        {/* Ground contact shadow & neon underglow */}
        <div
          className="absolute left-1/2 top-[76%] -translate-x-1/2 rounded-full blur-xl transition-colors duration-200"
          style={{
            width: '150px',
            height: '32px',
            background: isDamaged
              ? 'radial-gradient(ellipse, rgba(251,113,133,0.75) 0%, rgba(251,113,133,0) 75%)'
              : nitroActive
                ? 'radial-gradient(ellipse, rgba(56,189,248,0.68) 0%, rgba(168,85,247,0.35) 45%, rgba(0,0,0,0) 75%)'
                : 'radial-gradient(ellipse, rgba(56,189,248,0.42) 0%, rgba(0,0,0,0) 72%)',
          }}
        />

        {/* Dual exhaust flames */}
        {isMoving && (
          <div className="pointer-events-none absolute left-1/2 top-[79%] flex -translate-x-1/2 gap-[34px]">
            <div
              className="animate-exhaust-flicker rounded-b-full"
              style={{
                width: nitroActive ? '12px' : '9px',
                height: nitroActive ? '34px' : '20px',
                background: nitroActive
                  ? 'linear-gradient(180deg, #e0f2fe 0%, #38bdf8 40%, #a855f7 82%, transparent 100%)'
                  : 'linear-gradient(180deg, #fef08a 0%, #fb923c 48%, rgba(244,63,94,0.6) 82%, transparent 100%)',
                filter: 'blur(1px)',
              }}
            />
            <div
              className="animate-exhaust-flicker rounded-b-full"
              style={{
                width: nitroActive ? '12px' : '9px',
                height: nitroActive ? '34px' : '20px',
                background: nitroActive
                  ? 'linear-gradient(180deg, #e0f2fe 0%, #38bdf8 40%, #a855f7 82%, transparent 100%)'
                  : 'linear-gradient(180deg, #fef08a 0%, #fb923c 48%, rgba(244,63,94,0.6) 82%, transparent 100%)',
                filter: 'blur(1px)',
                animationDelay: '45ms',
              }}
            />
          </div>
        )}

        {/* Rear-view sleek neon sports car SVG */}
        <svg
          viewBox="0 0 180 96"
          className="relative block h-[68px] w-[128px] sm:h-[80px] sm:w-[152px] drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="carBodyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isDamaged ? '#7f1d1d' : '#1e293b'} />
              <stop offset="48%" stopColor={isDamaged ? '#450a0a' : '#0f172a'} />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
            <linearGradient id="carRoofGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="rearGlassGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.45" />
              <stop offset="45%" stopColor="#0f172a" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#c084fc" stopOpacity="0.32" />
            </linearGradient>
            <linearGradient id="tailStripGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ff1e56" />
              <stop offset="18%" stopColor="#fb7185" />
              <stop offset="50%" stopColor="#f43f5e" />
              <stop offset="82%" stopColor="#fb7185" />
              <stop offset="100%" stopColor="#ff1e56" />
            </linearGradient>
            <filter id="tailGlow" x="-25%" y="-120%" width="150%" height="340%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Left & Right Rear Tires */}
          <rect x="14" y="54" width="24" height="32" rx="6" fill="#05070e" />
          <rect x="142" y="54" width="24" height="32" rx="6" fill="#05070e" />

          {/* Lower Widebody Chassis */}
          <path
            d="M22 44 C26 30, 38 22, 52 20 L128 20 C142 22, 154 30, 158 44 L164 62 C164 72, 156 76, 144 76 L36 76 C24 76, 16 72, 16 62 Z"
            fill="url(#carBodyGrad)"
            stroke={isDamaged ? '#fb7185' : '#38bdf8'}
            strokeOpacity={isDamaged ? 0.85 : 0.4}
            strokeWidth="1.4"
          />

          {/* Cabin Greenhouse / Roof */}
          <path
            d="M46 28 C52 12, 62 7, 90 7 C118 7, 128 12, 134 28 Z"
            fill="url(#carRoofGrad)"
            stroke="rgba(148,163,184,0.35)"
            strokeWidth="1"
          />

          {/* Rear Windshield reflecting neon skyline */}
          <path
            d="M52 28 C57 16, 66 12, 90 12 C114 12, 123 16, 128 28 Z"
            fill="url(#rearGlassGrad)"
          />
          {/* Subtle glass reflection streaks */}
          <path d="M68 14 L58 26" stroke="rgba(186,230,253,0.4)" strokeWidth="2" strokeLinecap="round" />
          <path d="M77 14 L69 24" stroke="rgba(186,230,253,0.22)" strokeWidth="1.5" strokeLinecap="round" />

          {/* Side Mirrors */}
          <path d="M35 28 L44 26 L44 32 L34 33 Z" fill="#1e293b" stroke="rgba(56,189,248,0.4)" strokeWidth="0.8" />
          <path d="M145 28 L136 26 L136 32 L146 33 Z" fill="#1e293b" stroke="rgba(56,189,248,0.4)" strokeWidth="0.8" />

          {/* Rear Spoiler Wing */}
          <path
            d="M28 34 L152 34 L158 39 L22 39 Z"
            fill="#0f172a"
            stroke={nitroActive ? '#38bdf8' : 'rgba(148,163,184,0.45)'}
            strokeWidth="1.2"
          />
          <rect x="44" y="38" width="5" height="7" fill="#0f172a" />
          <rect x="131" y="38" width="5" height="7" fill="#0f172a" />

          {/* Glowing Rear Taillight Bar */}
          <g filter="url(#tailGlow)">
            <rect x="24" y="47" width="38" height="7" rx="3" fill="url(#tailStripGrad)" />
            <rect x="118" y="47" width="38" height="7" rx="3" fill="url(#tailStripGrad)" />
            <rect x="64" y="49" width="52" height="3.2" rx="1.5" fill="#fb7185" opacity="0.92" />
          </g>

          {/* White center specular edge inside taillights */}
          <rect x="28" y="49" width="26" height="2" rx="1" fill="#ffe4e6" opacity="0.85" />
          <rect x="126" y="49" width="26" height="2" rx="1" fill="#ffe4e6" opacity="0.85" />

          {/* Center Plate Recess */}
          <rect
            x="71"
            y="57"
            width="38"
            height="12"
            rx="2.5"
            fill="#060913"
            stroke="rgba(56,189,248,0.5)"
            strokeWidth="0.9"
          />
          <text
            x="90"
            y="66"
            textAnchor="middle"
            fontSize="6.8"
            fontFamily="var(--font-mono)"
            fontWeight="700"
            fill="#7dd3fc"
            letterSpacing="0.8"
          >
            TYPE-R
          </text>

          {/* Rear Diffuser & Exhaust Tips */}
          <path d="M40 72 L140 72 L144 79 L36 79 Z" fill="#030712" />
          <rect x="62" y="72" width="12" height="6" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="0.7" />
          <rect x="106" y="72" width="12" height="6" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="0.7" />
          {/* Diffuser fins */}
          <line x1="82" y1="73" x2="82" y2="79" stroke="#1e293b" strokeWidth="2" />
          <line x1="90" y1="73" x2="90" y2="79" stroke="#1e293b" strokeWidth="2" />
          <line x1="98" y1="73" x2="98" y2="79" stroke="#1e293b" strokeWidth="2" />
        </svg>
      </div>
    </div>
  );
}
