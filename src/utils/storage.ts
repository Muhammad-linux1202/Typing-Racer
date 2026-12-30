import type { Difficulty, HighScoreMap, Language } from '../types/game';

const SCORES_KEY = 'typing_racer_high_scores_v1';
const MUTED_KEY = 'typing_racer_muted_v1';
const PREFS_KEY = 'typing_racer_prefs_v1';

export function getScoreKey(difficulty: Difficulty, language: Language): string {
  return `${language}_${difficulty}`;
}

export function loadHighScores(): HighScoreMap {
  try {
    const raw = window.localStorage.getItem(SCORES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as HighScoreMap;
    }
    return {};
  } catch {
    return {};
  }
}

export function saveHighScore(
  difficulty: Difficulty,
  language: Language,
  score: number
): { scores: HighScoreMap; isNewRecord: boolean } {
  const scores = loadHighScores();
  const key = getScoreKey(difficulty, language);
  const currentBest = scores[key] ?? 0;
  const isNewRecord = score > currentBest;
  if (isNewRecord) {
    scores[key] = score;
    try {
      window.localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
    } catch {
      // Ignore storage quota errors
    }
  }
  return { scores, isNewRecord };
}

export function loadMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(MUTED_KEY, String(muted));
  } catch {
    // Ignore storage errors
  }
}

export function loadPreferences(): { difficulty: Difficulty; language: Language } {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return { difficulty: 'medium', language: 'en' };
    const parsed = JSON.parse(raw) as Partial<{ difficulty: Difficulty; language: Language }>;
    const difficulty: Difficulty =
      parsed.difficulty === 'easy' || parsed.difficulty === 'medium' || parsed.difficulty === 'hard'
        ? parsed.difficulty
        : 'medium';
    const language: Language = parsed.language === 'uz' || parsed.language === 'en' ? parsed.language : 'en';
    return { difficulty, language };
  } catch {
    return { difficulty: 'medium', language: 'en' };
  }
}

export function savePreferences(difficulty: Difficulty, language: Language): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify({ difficulty, language }));
  } catch {
    // Ignore storage errors
  }
}
