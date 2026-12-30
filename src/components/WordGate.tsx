import type { ActiveWord } from '../types/game';
import { projectWordPosition } from '../utils/perspective';

interface WordGateProps {
  word: ActiveWord;
  isTargeted: boolean;
  now: number;
}

export function WordGate({ word, isTargeted, now }: WordGateProps) {
  const { xNorm, yNorm, scale } = projectWordPosition(word.lane, word.progress);
  const typedLen = word.typed.length;
  const typedPart = word.text.slice(0, typedLen);
  const nextChar = word.text.slice(typedLen, typedLen + 1);
  const restPart = word.text.slice(typedLen + 1);

  const isDanger = word.status === 'active' && word.progress >= 0.72;
  const isWarning = word.status === 'active' && word.progress >= 0.54 && !isDanger;
  const isErrored = Boolean(word.errorAt && now - word.errorAt < 180);

  if (word.status === 'cleared') {
    return (
      <div
        className="pointer-events-none absolute z-30 animate-word-pop will-change-transform"
        style={{
          left: `${xNorm * 100}%`,
          top: `${yNorm * 100}%`,
        }}
      >
        <div
          className="whitespace-nowrap rounded-lg border border-cyan-300/90 bg-cyan-500/30 px-4 py-1.5 font-mono text-lg font-bold tracking-wide text-cyan-100 shadow-[0_0_28px_rgba(34,211,238,0.8)]"
          style={{ transform: `scale(${Math.max(0.75, scale)})` }}
        >
          {word.text}
        </div>
      </div>
    );
  }

  if (word.status === 'hit') {
    return (
      <div
        className="pointer-events-none absolute z-30 animate-word-pop will-change-transform"
        style={{
          left: `${xNorm * 100}%`,
          top: `${yNorm * 100}%`,
        }}
      >
        <div
          className="whitespace-nowrap rounded-lg border border-rose-400 bg-rose-600/50 px-4 py-1.5 font-mono text-lg font-bold tracking-wide text-rose-100 shadow-[0_0_32px_rgba(244,63,94,0.85)]"
          style={{ transform: `scale(${Math.max(0.85, scale)})` }}
        >
          {word.text}
        </div>
      </div>
    );
  }

  const borderStyle = isErrored
    ? 'border-rose-400 shadow-[0_0_24px_rgba(251,113,133,0.75)]'
    : isTargeted
      ? 'border-cyan-300 shadow-[0_0_26px_rgba(34,211,238,0.65)]'
      : isDanger
        ? 'border-rose-400/90 shadow-[0_0_22px_rgba(244,63,94,0.55)]'
        : isWarning
          ? 'border-amber-300/80 shadow-[0_0_16px_rgba(251,191,36,0.38)]'
          : 'border-slate-500/70 shadow-[0_6px_18px_rgba(0,0,0,0.6)]';

  const bgStyle = isTargeted
    ? 'bg-[#081529]/92'
    : isDanger
      ? 'bg-[#210b15]/92'
      : 'bg-[#090d1f]/88';

  const zIndex = Math.round(10 + word.progress * 18) + (isTargeted ? 6 : 0);

  return (
    <div
      className="pointer-events-none absolute will-change-transform"
      style={{
        left: `${xNorm * 100}%`,
        top: `${yNorm * 100}%`,
        zIndex,
        transform: `translate(-50%, -50%) scale(${scale}) ${isErrored ? 'translateX(5px)' : ''}`,
      }}
    >
      <div
        className={`relative whitespace-nowrap rounded-lg border px-3.5 py-1.5 backdrop-blur-sm transition-colors duration-100 ${borderStyle} ${bgStyle} ${
          isDanger ? 'animate-danger-pulse' : ''
        }`}
      >
        <span className="font-mono text-[19px] font-bold tracking-wide select-none sm:text-[21px]">
          {typedPart && <span className="text-emerald-300 drop-shadow-[0_0_8px_rgba(52,211,153,0.7)]">{typedPart}</span>}
          {nextChar && (
            <span
              className={
                isTargeted
                  ? 'text-cyan-100 underline decoration-cyan-300 decoration-2 underline-offset-4'
                  : isDanger
                    ? 'text-rose-100'
                    : 'text-white'
              }
            >
              {nextChar}
            </span>
          )}
          {restPart && <span className="text-slate-200/95">{restPart}</span>}
        </span>

        {/* Thin bottom progress bar under targeted word */}
        {isTargeted && (
          <div className="absolute inset-x-1.5 bottom-0.5 h-[2px] overflow-hidden rounded-full bg-slate-700/70">
            <div
              className="h-full bg-emerald-300 transition-[width] duration-75"
              style={{ width: `${(typedLen / Math.max(1, word.text.length)) * 100}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
