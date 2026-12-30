import { Heart, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { GameState } from '../types/game';

interface TopHudProps {
  gameState: GameState;
  score: number;
  highScore: number;
  speedKmh: number;
  lives: number;
  maxLives: number;
  combo: number;
  muted: boolean;
  onStart: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onToggleMute: () => void;
}

export function TopHud({
  gameState,
  score,
  highScore,
  speedKmh,
  lives,
  maxLives,
  combo,
  muted,
  onStart,
  onTogglePause,
  onRestart,
  onToggleMute,
}: TopHudProps) {
  return (
    <header className="relative z-40 flex h-14 w-full items-center justify-between gap-3 border-b border-white/10 bg-[#050712]/78 px-3.5 backdrop-blur-md sm:h-16 sm:gap-6 sm:px-6">
      {/* Brand Wordmark */}
      <div className="flex items-center shrink-0">
        <span className="font-display text-xl font-extrabold tracking-wide text-white whitespace-nowrap sm:text-2xl">
          Typing <span className="text-cyan-400">Racer</span>
        </span>
      </div>

      {/* Center Unboxed Tabular Metrics */}
      <div className="flex items-center gap-3 overflow-x-auto sm:gap-6">
        <div className="flex flex-col items-start sm:flex-row sm:items-baseline sm:gap-1.5">
          <span className="text-[10px] font-medium tracking-wider text-slate-400 uppercase sm:text-xs">
            Score
          </span>
          <span className="font-mono text-sm font-bold text-white tabular-nums sm:text-lg">
            {score.toLocaleString()}
          </span>
          {combo >= 2 && gameState === 'PLAYING' && (
            <span className="hidden font-mono text-xs font-semibold text-cyan-300 tabular-nums md:inline">
              {combo}x
            </span>
          )}
        </div>

        <span aria-hidden="true" className="hidden h-5 w-px bg-white/12 sm:block" />

        <div className="hidden flex-col items-start sm:flex sm:flex-row sm:items-baseline sm:gap-1.5">
          <span className="text-[10px] font-medium tracking-wider text-slate-400 uppercase sm:text-xs">
            Best
          </span>
          <span className="font-mono text-sm font-semibold text-amber-300 tabular-nums sm:text-base">
            {highScore.toLocaleString()}
          </span>
        </div>

        <span aria-hidden="true" className="h-4 w-px bg-white/12 sm:h-5" />

        <div className="flex flex-col items-start sm:flex-row sm:items-baseline sm:gap-1.5">
          <span className="text-[10px] font-medium tracking-wider text-slate-400 uppercase sm:text-xs">
            Speed
          </span>
          <span className="font-mono text-sm font-bold text-cyan-300 tabular-nums sm:text-base">
            {Math.round(speedKmh)} <span className="text-[10px] font-medium text-slate-400 sm:text-xs">km/h</span>
          </span>
        </div>

        <span aria-hidden="true" className="h-4 w-px bg-white/12 sm:h-5" />

        <div
          className="flex items-center gap-1.5 shrink-0"
          aria-label={`Lives: ${lives} of ${maxLives}`}
        >
          <div className="flex items-center gap-1">
            {Array.from({ length: maxLives }).map((_, idx) => {
              const active = idx < lives;
              return (
                <Heart
                  key={idx}
                  className={`h-4 w-4 transition-all duration-150 sm:h-[18px] sm:w-[18px] ${
                    active
                      ? 'fill-rose-500 text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.65)]'
                      : 'fill-transparent text-slate-600'
                  }`}
                />
              );
            })}
          </div>
          <span className="font-mono text-xs font-semibold text-slate-300 tabular-nums sm:text-sm">
            {lives}/{maxLives}
          </span>
        </div>
      </div>

      {/* Right Functional Action Controls */}
      <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
        {gameState === 'TITLE_MENU' || gameState === 'GAME_OVER' ? (
          <button
            type="button"
            onClick={onStart}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-cyan-400 px-3.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap shrink-0 sm:px-4 sm:text-sm cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{gameState === 'GAME_OVER' ? 'Play Again' : 'Start'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={gameState === 'PAUSED' ? 'Resume game' : 'Pause game'}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-3 text-xs font-medium text-white transition-colors hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap shrink-0 sm:text-sm cursor-pointer"
          >
            {gameState === 'PAUSED' ? (
              <>
                <Play className="h-3.5 w-3.5 fill-current text-cyan-300" />
                <span className="hidden sm:inline">Resume</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5 text-cyan-300" />
                <span className="hidden sm:inline">Pause</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onRestart}
          title="Restart"
          aria-label="Restart game"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/8 text-slate-200 transition-colors hover:bg-white/14 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          title={muted ? 'Unmute sound' : 'Mute sound'}
          aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/8 text-slate-200 transition-colors hover:bg-white/14 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 shrink-0 cursor-pointer"
        >
          {muted ? <VolumeX className="h-4 w-4 text-rose-300" /> : <Volume2 className="h-4 w-4 text-cyan-300" />}
        </button>
      </div>
    </header>
  );
}
