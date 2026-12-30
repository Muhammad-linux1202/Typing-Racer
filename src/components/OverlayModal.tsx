import { Home, Play, RotateCcw, Trophy } from 'lucide-react';
import { DIFFICULTY_CONFIGS, LANGUAGE_LABELS } from '../data/words';
import type { Difficulty, GameState, GameStats, Language } from '../types/game';

interface OverlayModalProps {
  gameState: GameState;
  difficulty: Difficulty;
  language: Language;
  highScore: number;
  score: number;
  stats: GameStats;
  onSelectDifficulty: (d: Difficulty) => void;
  onSelectLanguage: (l: Language) => void;
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  onBackToMenu: () => void;
}

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];
const LANGUAGES: Language[] = ['en', 'uz'];

export function OverlayModal({
  gameState,
  difficulty,
  language,
  highScore,
  score,
  stats,
  onSelectDifficulty,
  onSelectLanguage,
  onStart,
  onResume,
  onRestart,
  onBackToMenu,
}: OverlayModalProps) {
  if (gameState === 'PLAYING') return null;

  if (gameState === 'PAUSED') {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#04060f]/60 p-4 backdrop-blur-[3px]">
        <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#090d1f]/92 p-7 text-center shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
          <h2 className="font-display text-4xl font-extrabold tracking-wide text-white">Paused</h2>
          <p className="mt-1.5 text-sm text-slate-300">
            Score {score.toLocaleString()} · {DIFFICULTY_CONFIGS[difficulty].label} · {LANGUAGE_LABELS[language].native}
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onResume}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 text-sm font-bold text-slate-950 transition-colors hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              Resume Game
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/8 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/14 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Restart
            </button>
            <button
              type="button"
              onClick={onBackToMenu}
              className="inline-flex h-10 w-full items-center justify-center rounded-xl text-sm font-medium text-slate-300 transition-colors hover:text-white cursor-pointer"
            >
              Change Difficulty or Language
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'GAME_OVER') {
    const accuracy =
      stats.keystrokes > 0 ? Math.round((stats.correctKeystrokes / stats.keystrokes) * 100) : 0;

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#04060f]/68 p-4 backdrop-blur-[4px]">
        <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#090d1f]/94 p-6 text-center shadow-[0_24px_70px_rgba(0,0,0,0.85)] sm:p-8">
          <div className="text-xs font-semibold tracking-wider text-rose-300 uppercase">
            {stats.isNewRecord ? 'New High Score' : 'Game Over'}
          </div>
          <h2 className="mt-1 font-display text-5xl font-extrabold tracking-wide text-white tabular-nums">
            {score.toLocaleString()}
          </h2>
          <div className="mt-1.5 flex items-center justify-center gap-2 text-xs text-slate-300">
            <Trophy className="h-3.5 w-3.5 text-amber-300" />
            <span>
              Best for {DIFFICULTY_CONFIGS[difficulty].label} ({LANGUAGE_LABELS[language].native}):{' '}
              <strong className="font-mono text-amber-200 tabular-nums">{highScore.toLocaleString()}</strong>
            </span>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-white/10 py-5 text-left sm:grid-cols-4 sm:gap-x-4 sm:text-center">
            <div>
              <div className="text-[11px] font-medium text-slate-400 uppercase">Words</div>
              <div className="mt-0.5 font-mono text-xl font-bold text-white tabular-nums">
                {stats.wordsCleared}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-400 uppercase">Accuracy</div>
              <div className="mt-0.5 font-mono text-xl font-bold text-emerald-300 tabular-nums">
                {accuracy}%
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-400 uppercase">Max Streak</div>
              <div className="mt-0.5 font-mono text-xl font-bold text-cyan-300 tabular-nums">
                {stats.maxCombo}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-400 uppercase">Top Speed</div>
              <div className="mt-0.5 font-mono text-xl font-bold text-white tabular-nums">
                {Math.round(stats.maxSpeedKmh)}
                <span className="ml-0.5 text-[10px] font-normal text-slate-400">km/h</span>
              </div>
            </div>
          </div>

          {/* Quick mode selectors */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex rounded-lg bg-white/6 p-1">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onSelectDifficulty(d)}
                  className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    difficulty === d
                      ? 'bg-cyan-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {DIFFICULTY_CONFIGS[d].label}
                </button>
              ))}
            </div>
            <div className="flex rounded-lg bg-white/6 p-1">
              {LANGUAGES.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => onSelectLanguage(l)}
                  className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    language === l
                      ? 'bg-cyan-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {LANGUAGE_LABELS[l].native}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 text-base font-bold text-slate-950 shadow-[0_0_28px_rgba(34,211,238,0.4)] transition-all hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              Play Again
            </button>
            <button
              type="button"
              onClick={onBackToMenu}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/8 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 cursor-pointer"
            >
              <Home className="h-4 w-4 text-cyan-300" />
              Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  // TITLE_MENU
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 pt-20 pb-8">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#070b1a]/82 p-6 text-center shadow-[0_24px_70px_rgba(0,0,0,0.72)] backdrop-blur-md sm:p-8">
        <h1 className="font-display text-5xl font-extrabold tracking-wide text-white text-balance sm:text-6xl">
          Typing <span className="text-cyan-400">Racer</span>
        </h1>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-300">
          Type each approaching word before it reaches your car. You have 3 lives as traffic speeds up.
        </p>

        {/* Difficulty Selector */}
        <div className="mt-6 text-left">
          <div className="mb-1.5 flex items-baseline justify-between">
            <span className="text-xs font-semibold text-slate-300">Difficulty</span>
            <span className="text-xs text-slate-400">{DIFFICULTY_CONFIGS[difficulty].summary}</span>
          </div>
          <div className="flex gap-1 rounded-xl bg-white/6 p-1">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onSelectDifficulty(d)}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors whitespace-nowrap sm:text-sm cursor-pointer ${
                  difficulty === d
                    ? 'bg-cyan-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:bg-white/6 hover:text-white'
                }`}
              >
                {DIFFICULTY_CONFIGS[d].label}
              </button>
            ))}
          </div>
        </div>

        {/* Language Selector */}
        <div className="mt-4 text-left">
          <div className="mb-1.5 flex items-baseline justify-between">
            <span className="text-xs font-semibold text-slate-300">Word List</span>
            <span className="text-xs text-slate-400">
              {language === 'uz' ? "O'zbek lotin alifbosi" : 'Standard English'}
            </span>
          </div>
          <div className="flex gap-1 rounded-xl bg-white/6 p-1">
            {LANGUAGES.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => onSelectLanguage(l)}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors whitespace-nowrap sm:text-sm cursor-pointer ${
                  language === l
                    ? 'bg-cyan-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:bg-white/6 hover:text-white'
                }`}
              >
                {LANGUAGE_LABELS[l].native}
              </button>
            ))}
          </div>
        </div>

        {/* Best score strip for selected mode */}
        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-300">
          <Trophy className="h-3.5 w-3.5 text-amber-300" />
          <span>
            High Score: <strong className="font-mono text-amber-200 tabular-nums">{highScore.toLocaleString()}</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 text-base font-bold text-slate-950 shadow-[0_0_28px_rgba(34,211,238,0.42)] transition-all hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 cursor-pointer"
        >
          <Play className="h-4 w-4 fill-current" />
          Start Game
        </button>

        <div className="mt-4 text-xs text-slate-400">
          Type directly on your keyboard · Press Esc to pause
        </div>
      </div>
    </div>
  );
}
