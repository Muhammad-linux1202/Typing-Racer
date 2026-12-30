import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard } from 'lucide-react';
import { CityRoadCanvas } from './components/CityRoadCanvas';
import { OverlayModal } from './components/OverlayModal';
import { PlayerCar } from './components/PlayerCar';
import { TopHud } from './components/TopHud';
import { WordGate } from './components/WordGate';
import { DIFFICULTY_CONFIGS, normalizeChar, pickNextWord } from './data/words';
import type {
  ActiveWord,
  BurstEvent,
  Difficulty,
  FloatingPopup,
  GameState,
  GameStats,
  HighScoreMap,
  Language,
  LaserPulse,
} from './types/game';
import { arcadeAudio } from './utils/audio';
import { CAR_Y_NORM, getCarLaneXNorm, projectWordPosition } from './utils/perspective';
import {
  getScoreKey,
  loadHighScores,
  loadMuted,
  loadPreferences,
  saveHighScore,
  saveMuted,
  savePreferences,
} from './utils/storage';

const MAX_LIVES = 3;
const INITIAL_STATS: GameStats = {
  wordsCleared: 0,
  keystrokes: 0,
  correctKeystrokes: 0,
  maxCombo: 0,
  maxSpeedKmh: 0,
  isNewRecord: false,
};

export function App() {
  const initialPrefs = useMemo(() => loadPreferences(), []);
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>(initialPrefs.difficulty);
  const [language, setLanguage] = useState<Language>(initialPrefs.language);
  const [muted, setMuted] = useState<boolean>(() => {
    const m = loadMuted();
    arcadeAudio.setMuted(m);
    return m;
  });

  const [highScores, setHighScores] = useState<HighScoreMap>(() => loadHighScores());
  const [score, setScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(MAX_LIVES);
  const [combo, setCombo] = useState<number>(0);
  const [speedKmh, setSpeedKmh] = useState<number>(DIFFICULTY_CONFIGS[initialPrefs.difficulty].baseSpeedKmh);
  const [words, setWords] = useState<ActiveWord[]>([]);
  const [targetId, setTargetId] = useState<number | null>(null);
  const [carLane, setCarLane] = useState<0 | 1 | 2>(1);
  const [carTiltDeg, setCarTiltDeg] = useState<number>(0);
  const [isDamaged, setIsDamaged] = useState<boolean>(false);
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [lasers, setLasers] = useState<LaserPulse[]>([]);
  const [stats, setStats] = useState<GameStats>(INITIAL_STATS);
  const [nowTs, setNowTs] = useState<number>(() => performance.now());

  // Live refs read at 60fps by animation loop and canvas without stale closures
  const gameStateRef = useRef<GameState>(gameState);
  const difficultyRef = useRef<Difficulty>(difficulty);
  const languageRef = useRef<Language>(language);
  const wordsRef = useRef<ActiveWord[]>([]);
  const targetIdRef = useRef<number | null>(null);
  const scoreRef = useRef<number>(0);
  const livesRef = useRef<number>(MAX_LIVES);
  const comboRef = useRef<number>(0);
  const speedRef = useRef<number>(DIFFICULTY_CONFIGS[initialPrefs.difficulty].baseSpeedKmh);
  const approachRateRef = useRef<number>(DIFFICULTY_CONFIGS[initialPrefs.difficulty].baseApproachRate);
  const carLaneRef = useRef<0 | 1 | 2>(1);
  const carXRef = useRef<number>(getCarLaneXNorm(1));
  const statsRef = useRef<GameStats>(INITIAL_STATS);
  const recentWordsRef = useRef<string[]>([]);
  const nextWordIdRef = useRef<number>(1);
  const nextFxIdRef = useRef<number>(1);
  const spawnTimerMsRef = useRef<number>(0);
  const burstQueueRef = useRef<BurstEvent[]>([]);
  const damageTimeoutRef = useRef<number | null>(null);
  const tiltTimeoutRef = useRef<number | null>(null);
  const mobileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    difficultyRef.current = difficulty;
  }, [difficulty]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    comboRef.current = combo;
  }, [combo]);

  const currentHighScore = highScores[getScoreKey(difficulty, language)] ?? 0;

  const steerCarToLane = useCallback((lane: 0 | 1 | 2) => {
    const prev = carLaneRef.current;
    if (prev !== lane) {
      const tilt = lane > prev ? 6.5 : -6.5;
      setCarTiltDeg(tilt);
      if (tiltTimeoutRef.current) window.clearTimeout(tiltTimeoutRef.current);
      tiltTimeoutRef.current = window.setTimeout(() => setCarTiltDeg(0), 190);
    }
    carLaneRef.current = lane;
    setCarLane(lane);
  }, []);

  const addPopup = useCallback(
    (text: string, xPercent: number, yPercent: number, variant: FloatingPopup['variant'], subtext?: string) => {
      const id = nextFxIdRef.current++;
      const createdAt = performance.now();
      setPopups((prev) => [...prev.slice(-7), { id, text, subtext, xPercent, yPercent, variant, createdAt }]);
    },
    []
  );

  const spawnWord = useCallback(() => {
    const config = DIFFICULTY_CONFIGS[difficultyRef.current];
    const active = wordsRef.current.filter((w) => w.status === 'active');
    if (active.length >= config.maxActiveWords) return;

    const activeTexts = new Set(active.map((w) => w.text));
    const text = pickNextWord(languageRef.current, difficultyRef.current, activeTexts, recentWordsRef.current);

    // Choose a lane least crowded near the horizon
    const laneScores: [number, number, number] = [0, 0, 0];
    for (const w of active) {
      if (w.progress < 0.45) {
        laneScores[w.lane] += 2 - w.progress;
      } else {
        laneScores[w.lane] += 0.3;
      }
    }
    const minLoad = Math.min(...laneScores);
    const candidateLanes = ([0, 1, 2] as const).filter((l) => laneScores[l] <= minLoad + 0.35);
    const lane = candidateLanes[Math.floor(Math.random() * candidateLanes.length)];

    recentWordsRef.current = [...recentWordsRef.current.slice(-14), text];

    const newWord: ActiveWord = {
      id: nextWordIdRef.current++,
      text,
      typed: '',
      lane,
      progress: 0.02,
      speedFactor: 0.92 + Math.random() * 0.16,
      status: 'active',
    };

    wordsRef.current = [...wordsRef.current, newWord];
    setWords(wordsRef.current);
  }, []);

  const triggerGameOver = useCallback(() => {
    gameStateRef.current = 'GAME_OVER';
    setGameState('GAME_OVER');
    arcadeAudio.playGameOver();

    const result = saveHighScore(difficultyRef.current, languageRef.current, scoreRef.current);
    setHighScores(result.scores);
    const finalStats: GameStats = { ...statsRef.current, isNewRecord: result.isNewRecord };
    statsRef.current = finalStats;
    setStats(finalStats);
  }, []);

  const startGame = useCallback(() => {
    arcadeAudio.unlock();
    arcadeAudio.playStart();

    const cfg = DIFFICULTY_CONFIGS[difficultyRef.current];
    wordsRef.current = [];
    targetIdRef.current = null;
    scoreRef.current = 0;
    livesRef.current = MAX_LIVES;
    comboRef.current = 0;
    speedRef.current = cfg.baseSpeedKmh;
    approachRateRef.current = cfg.baseApproachRate;
    recentWordsRef.current = [];
    spawnTimerMsRef.current = 350;
    burstQueueRef.current = [];
    carLaneRef.current = 1;
    carXRef.current = getCarLaneXNorm(1);

    const freshStats: GameStats = {
      ...INITIAL_STATS,
      maxSpeedKmh: cfg.baseSpeedKmh,
    };
    statsRef.current = freshStats;

    setWords([]);
    setTargetId(null);
    setScore(0);
    setLives(MAX_LIVES);
    setCombo(0);
    setSpeedKmh(cfg.baseSpeedKmh);
    setStats(freshStats);
    setPopups([]);
    setLasers([]);
    setIsDamaged(false);
    setCarLane(1);
    setCarTiltDeg(0);
    setGameState('PLAYING');
    gameStateRef.current = 'PLAYING';

    // Immediately spawn an opening word in center or flanking lane so action begins fast
    window.setTimeout(() => {
      if (gameStateRef.current === 'PLAYING') spawnWord();
    }, 120);
  }, [spawnWord]);

  const togglePause = useCallback(() => {
    if (gameStateRef.current === 'PLAYING') {
      gameStateRef.current = 'PAUSED';
      setGameState('PAUSED');
    } else if (gameStateRef.current === 'PAUSED') {
      arcadeAudio.unlock();
      gameStateRef.current = 'PLAYING';
      setGameState('PLAYING');
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      arcadeAudio.setMuted(next);
      saveMuted(next);
      if (!next) arcadeAudio.unlock();
      return next;
    });
  }, []);

  const handleSelectDifficulty = useCallback(
    (d: Difficulty) => {
      setDifficulty(d);
      difficultyRef.current = d;
      savePreferences(d, languageRef.current);
      if (gameStateRef.current !== 'PLAYING') {
        speedRef.current = DIFFICULTY_CONFIGS[d].baseSpeedKmh;
        setSpeedKmh(DIFFICULTY_CONFIGS[d].baseSpeedKmh);
      }
    },
    []
  );

  const handleSelectLanguage = useCallback(
    (l: Language) => {
      setLanguage(l);
      languageRef.current = l;
      savePreferences(difficultyRef.current, l);
    },
    []
  );

  const handleCharacterInput = useCallback(
    (rawChar: string) => {
      if (gameStateRef.current !== 'PLAYING') return;
      arcadeAudio.unlock();
      const ch = normalizeChar(rawChar);
      if (!ch || ch.length !== 1) return;

      const active = wordsRef.current.filter((w) => w.status === 'active');
      if (active.length === 0) return;

      statsRef.current = {
        ...statsRef.current,
        keystrokes: statsRef.current.keystrokes + 1,
      };

      // Locate locked target word if it is still active
      let target =
        targetIdRef.current !== null ? active.find((w) => w.id === targetIdRef.current) : undefined;

      // If no target locked, pick closest active word matching this first character
      if (!target) {
        const matches = active
          .filter((w) => normalizeChar(w.text[0]) === ch)
          .sort((a, b) => b.progress - a.progress);

        if (matches.length > 0) {
          target = matches[0];
          targetIdRef.current = target.id;
          setTargetId(target.id);
        } else {
          // Wrong starting character
          arcadeAudio.playError();
          comboRef.current = 0;
          setCombo(0);
          return;
        }
      }

      const expectedChar = normalizeChar(target.text[target.typed.length]);
      if (ch !== expectedChar) {
        // Wrong keystroke on locked target
        arcadeAudio.playError();
        comboRef.current = 0;
        setCombo(0);
        const now = performance.now();
        wordsRef.current = wordsRef.current.map((w) =>
          w.id === target!.id ? { ...w, errorAt: now } : w
        );
        setWords(wordsRef.current);
        return;
      }

      // Valid keystroke!
      statsRef.current = {
        ...statsRef.current,
        correctKeystrokes: statsRef.current.correctKeystrokes + 1,
      };
      steerCarToLane(target.lane);

      const pos = projectWordPosition(target.lane, target.progress);
      const sourceX = getCarLaneXNorm(target.lane);
      const laserId = nextFxIdRef.current++;
      setLasers((prev) => [
        ...prev.slice(-4),
        {
          id: laserId,
          sourceX: sourceX * 100,
          sourceY: (CAR_Y_NORM - 0.04) * 100,
          targetX: pos.xNorm * 100,
          targetY: pos.yNorm * 100,
          createdAt: performance.now(),
        },
      ]);

      const nextTyped = target.typed + target.text[target.typed.length];

      if (nextTyped.length >= target.text.length) {
        // Word completed!
        const nextCombo = comboRef.current + 1;
        comboRef.current = nextCombo;
        setCombo(nextCombo);

        const cfg = DIFFICULTY_CONFIGS[difficultyRef.current];
        const comboMultiplier = 1 + Math.min(nextCombo - 1, 10) * 0.15;
        const speedBonus = 1 + (speedRef.current - cfg.baseSpeedKmh) / 280;
        const earned = Math.round(
          target.text.length * 14 * cfg.scoreMultiplier * comboMultiplier * speedBonus
        );

        scoreRef.current += earned;
        setScore(scoreRef.current);

        // Increase speed and approach rate smoothly
        const nextWordsCleared = statsRef.current.wordsCleared + 1;
        const newApproach = Math.min(
          cfg.maxApproachRate,
          cfg.baseApproachRate + nextWordsCleared * cfg.rampPerWord
        );
        const progressRatio =
          (newApproach - cfg.baseApproachRate) / Math.max(0.01, cfg.maxApproachRate - cfg.baseApproachRate);
        const newSpeed = Math.round(
          cfg.baseSpeedKmh + progressRatio * (cfg.maxSpeedKmh - cfg.baseSpeedKmh)
        );
        approachRateRef.current = newApproach;
        speedRef.current = newSpeed;
        setSpeedKmh(newSpeed);

        statsRef.current = {
          ...statsRef.current,
          wordsCleared: nextWordsCleared,
          maxCombo: Math.max(statsRef.current.maxCombo, nextCombo),
          maxSpeedKmh: Math.max(statsRef.current.maxSpeedKmh, newSpeed),
        };
        setStats(statsRef.current);

        arcadeAudio.playWordClear(nextCombo);
        burstQueueRef.current.push({
          id: nextFxIdRef.current++,
          xNorm: pos.xNorm,
          yNorm: pos.yNorm,
          kind: 'clear',
          color: nextCombo >= 5 ? '#34d399' : '#22d3ee',
        });

        addPopup(
          `+${earned}`,
          pos.xNorm * 100,
          pos.yNorm * 100 - 2,
          nextCombo >= 3 ? 'combo' : 'score',
          nextCombo >= 3 ? `${nextCombo}x streak` : undefined
        );

        const resolvedAt = performance.now();
        wordsRef.current = wordsRef.current.map((w) =>
          w.id === target!.id ? { ...w, typed: nextTyped, status: 'cleared', resolvedAt } : w
        );
        targetIdRef.current = null;
        setTargetId(null);
        setWords(wordsRef.current);
      } else {
        arcadeAudio.playKeyTick(comboRef.current);
        burstQueueRef.current.push({
          id: nextFxIdRef.current++,
          xNorm: pos.xNorm,
          yNorm: pos.yNorm,
          kind: 'spark',
        });
        wordsRef.current = wordsRef.current.map((w) =>
          w.id === target!.id ? { ...w, typed: nextTyped } : w
        );
        setWords(wordsRef.current);
      }
    },
    [addPopup, steerCarToLane]
  );

  // Global keyboard listener — type straight into the game with zero clicking required
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Escape') {
        if (gameStateRef.current === 'PLAYING' || gameStateRef.current === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
        return;
      }

      if (e.key === 'Enter') {
        if (gameStateRef.current === 'TITLE_MENU' || gameStateRef.current === 'GAME_OVER') {
          e.preventDefault();
          startGame();
        } else if (gameStateRef.current === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
        return;
      }

      if (gameStateRef.current !== 'PLAYING') return;

      if (e.key === 'Backspace') {
        e.preventDefault();
        if (targetIdRef.current === null) return;
        const target = wordsRef.current.find(
          (w) => w.id === targetIdRef.current && w.status === 'active'
        );
        if (!target) return;
        const shrunk = target.typed.slice(0, -1);
        wordsRef.current = wordsRef.current.map((w) =>
          w.id === target.id ? { ...w, typed: shrunk } : w
        );
        if (shrunk.length === 0) {
          targetIdRef.current = null;
          setTargetId(null);
        }
        setWords(wordsRef.current);
        return;
      }

      // Accept letters, apostrophes (for Uzbek o', g'), and hyphens
      if (e.key.length === 1 && /[\p{L}'’‘ʻʼ`-]/u.test(e.key)) {
        e.preventDefault();
        handleCharacterInput(e.key);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCharacterInput, startGame, togglePause]);

  // Main 60fps simulation loop
  useEffect(() => {
    let animId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Number.isFinite(now) ? Math.max(0, Math.min((now - last) / 1000, 0.05)) : 0;
      last = now;
      setNowTs(now);

      // Smoothly ease car horizontal position ref for canvas headlights
      const desiredX = getCarLaneXNorm(carLaneRef.current);
      carXRef.current += (desiredX - carXRef.current) * Math.min(1, dt * 14);

      if (gameStateRef.current === 'PLAYING') {
        const cfg = DIFFICULTY_CONFIGS[difficultyRef.current];

        // Spawn pacing tightens as speed rises
        const speedRatio =
          (speedRef.current - cfg.baseSpeedKmh) / Math.max(1, cfg.maxSpeedKmh - cfg.baseSpeedKmh);
        const currentSpawnMs = cfg.baseSpawnMs - speedRatio * (cfg.baseSpawnMs - cfg.minSpawnMs);

        spawnTimerMsRef.current -= dt * 1000;
        if (spawnTimerMsRef.current <= 0) {
          spawnWord();
          spawnTimerMsRef.current = currentSpawnMs;
        }

        let lostLives = 0;
        let changed = false;
        const nextWords: ActiveWord[] = [];

        for (const w of wordsRef.current) {
          if (w.status === 'cleared' || w.status === 'hit') {
            if (now - (w.resolvedAt ?? now) < 320) {
              nextWords.push(w);
            } else {
              changed = true;
            }
            continue;
          }

          const nextProgress = w.progress + approachRateRef.current * w.speedFactor * dt;
          if (nextProgress >= 1) {
            lostLives += 1;
            changed = true;
            const pos = projectWordPosition(w.lane, 1);

            if (targetIdRef.current === w.id) {
              targetIdRef.current = null;
              setTargetId(null);
            }

            burstQueueRef.current.push({
              id: nextFxIdRef.current++,
              xNorm: pos.xNorm,
              yNorm: pos.yNorm,
              kind: 'collision',
            });
            addPopup('-1 Life', pos.xNorm * 100, pos.yNorm * 100 - 4, 'damage', w.text);

            nextWords.push({ ...w, progress: 1, status: 'hit', resolvedAt: now });
          } else {
            changed = true;
            nextWords.push({ ...w, progress: nextProgress });
          }
        }

        if (changed) {
          wordsRef.current = nextWords;
          setWords(nextWords);
        }

        if (lostLives > 0) {
          arcadeAudio.playCollision();
          comboRef.current = 0;
          setCombo(0);
          setIsDamaged(true);
          setIsShaking(false);
          requestAnimationFrame(() => setIsShaking(true));
          if (damageTimeoutRef.current) window.clearTimeout(damageTimeoutRef.current);
          damageTimeoutRef.current = window.setTimeout(() => {
            setIsDamaged(false);
            setIsShaking(false);
          }, 450);

          const remaining = Math.max(0, livesRef.current - lostLives);
          livesRef.current = remaining;
          setLives(remaining);

          if (remaining <= 0) {
            triggerGameOver();
          }
        }
      }

      // Prune expired popups & laser pulses
      setPopups((prev) => (prev.length === 0 ? prev : prev.filter((p) => now - p.createdAt < 780)));
      setLasers((prev) => (prev.length === 0 ? prev : prev.filter((l) => now - l.createdAt < 170)));

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [addPopup, spawnWord, triggerGameOver]);

  // Clean up timeouts on unmount
  useEffect(() => {
    return () => {
      if (damageTimeoutRef.current) window.clearTimeout(damageTimeoutRef.current);
      if (tiltTimeoutRef.current) window.clearTimeout(tiltTimeoutRef.current);
    };
  }, []);

  const targetedWord = useMemo(
    () => words.find((w) => w.id === targetId && w.status === 'active') ?? null,
    [words, targetId]
  );

  const carXNorm = getCarLaneXNorm(carLane);

  const handleMobileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val) {
      for (const ch of val) {
        if (/[\p{L}'’‘ʻʼ`-]/u.test(ch)) {
          handleCharacterInput(ch);
        }
      }
      e.target.value = '';
    }
  };

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#05060f] select-none">
      {/* Screen shake wrapper for collisions */}
      <div className={`relative h-full w-full ${isShaking ? 'animate-shake-screen' : ''}`}>
        {/* Background neon city skyline + 60fps animated perspective road & FX */}
        <CityRoadCanvas
          gameState={gameState}
          speedRef={speedRef}
          carXRef={carXRef}
          burstQueueRef={burstQueueRef}
          comboRef={comboRef}
        />

        {/* Laser tracer lines on keystrokes */}
        <svg className="pointer-events-none absolute inset-0 z-20 h-full w-full" aria-hidden="true">
          {lasers.map((laser) => (
            <line
              key={laser.id}
              x1={`${laser.sourceX}%`}
              y1={`${laser.sourceY}%`}
              x2={`${laser.targetX}%`}
              y2={`${laser.targetY}%`}
              stroke="#67e8f9"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="animate-laser-fade"
            />
          ))}
        </svg>

        {/* Approaching word gates */}
        {words.map((word) => (
          <WordGate
            key={word.id}
            word={word}
            isTargeted={word.id === targetId}
            now={nowTs}
          />
        ))}

        {/* Floating score / streak / damage popups */}
        {popups.map((p) => (
          <div
            key={p.id}
            className="pointer-events-none absolute z-30 animate-float-up text-center will-change-transform"
            style={{
              left: `${p.xPercent}%`,
              top: `${p.yPercent}%`,
            }}
          >
            <div
              className={`font-display text-2xl font-extrabold tracking-wide drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)] ${
                p.variant === 'damage'
                  ? 'text-rose-400'
                  : p.variant === 'combo'
                    ? 'text-emerald-300'
                    : 'text-cyan-200'
              }`}
            >
              {p.text}
            </div>
            {p.subtext && (
              <div className="font-mono text-xs font-semibold text-white/85 drop-shadow">
                {p.subtext}
              </div>
            )}
          </div>
        ))}

        {/* Player sports car anchored at the bottom of the highway */}
        <PlayerCar
          xNorm={carXNorm}
          tiltDeg={carTiltDeg}
          combo={combo}
          isDamaged={isDamaged}
          isMoving={gameState === 'PLAYING' || gameState === 'TITLE_MENU'}
        />

        {/* Collision red flash vignette */}
        {isDamaged && (
          <div
            className="pointer-events-none fixed inset-0 z-30 animate-impact-flash"
            style={{
              background:
                'radial-gradient(circle at center, rgba(244,63,94,0.12) 0%, rgba(225,29,72,0.52) 100%)',
            }}
          />
        )}
      </div>

      {/* Top HUD bar */}
      <TopHud
        gameState={gameState}
        score={score}
        highScore={currentHighScore}
        speedKmh={speedKmh}
        lives={lives}
        maxLives={MAX_LIVES}
        combo={combo}
        muted={muted}
        onStart={startGame}
        onTogglePause={togglePause}
        onRestart={startGame}
        onToggleMute={handleToggleMute}
      />

      {/* Quiet bottom live typing bar (also opens touch keyboard on mobile/tablet) */}
      {gameState === 'PLAYING' && (
        <div className="pointer-events-auto fixed inset-x-0 bottom-3 z-30 flex justify-center px-4">
          <button
            type="button"
            onClick={() => mobileInputRef.current?.focus()}
            className="flex items-center gap-2.5 rounded-full border border-white/15 bg-[#060a18]/78 px-4 py-1.5 backdrop-blur-md transition-colors hover:border-cyan-400/50 cursor-text"
            aria-label="Focus keyboard input"
          >
            <Keyboard className="h-3.5 w-3.5 text-cyan-300/80" />
            {targetedWord ? (
              <span className="font-mono text-sm font-semibold tracking-wide">
                <span className="text-emerald-300">{targetedWord.typed}</span>
                <span className="text-slate-400">{targetedWord.text.slice(targetedWord.typed.length)}</span>
              </span>
            ) : (
              <span className="text-xs font-medium text-slate-300">
                {language === 'uz' ? "So'zni yozing..." : 'Type any approaching word...'}
              </span>
            )}
          </button>

          {/* Invisible mobile input bridge */}
          <input
            ref={mobileInputRef}
            type="text"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            onChange={handleMobileInputChange}
            className="sr-only"
            aria-label="Type approaching word"
          />
        </div>
      )}

      {/* Title, Paused, and Game Over overlays */}
      <OverlayModal
        gameState={gameState}
        difficulty={difficulty}
        language={language}
        highScore={currentHighScore}
        score={score}
        stats={stats}
        onSelectDifficulty={handleSelectDifficulty}
        onSelectLanguage={handleSelectLanguage}
        onStart={startGame}
        onResume={togglePause}
        onRestart={startGame}
        onBackToMenu={() => {
          wordsRef.current = [];
          targetIdRef.current = null;
          carLaneRef.current = 1;
          setWords([]);
          setTargetId(null);
          setPopups([]);
          setLasers([]);
          setCombo(0);
          comboRef.current = 0;
          setCarLane(1);
          setCarTiltDeg(0);
          const baseSpeed = DIFFICULTY_CONFIGS[difficultyRef.current].baseSpeedKmh;
          speedRef.current = baseSpeed;
          setSpeedKmh(baseSpeed);
          gameStateRef.current = 'TITLE_MENU';
          setGameState('TITLE_MENU');
        }}
      />
    </div>
  );
}

export default App;
