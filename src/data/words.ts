import type { Difficulty, DifficultyConfig, Language } from '../types/game';

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: {
    id: 'easy',
    label: 'Easy',
    summary: 'Relaxed pace · short words',
    baseSpeedKmh: 90,
    maxSpeedKmh: 195,
    baseApproachRate: 0.115,
    maxApproachRate: 0.22,
    baseSpawnMs: 2600,
    minSpawnMs: 1450,
    maxActiveWords: 3,
    scoreMultiplier: 1,
    rampPerWord: 0.0045,
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    summary: 'Balanced pace · everyday words',
    baseSpeedKmh: 120,
    maxSpeedKmh: 260,
    baseApproachRate: 0.15,
    maxApproachRate: 0.295,
    baseSpawnMs: 2150,
    minSpawnMs: 1050,
    maxActiveWords: 4,
    scoreMultiplier: 1.5,
    rampPerWord: 0.006,
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    summary: 'High velocity · longer words',
    baseSpeedKmh: 155,
    maxSpeedKmh: 330,
    baseApproachRate: 0.195,
    maxApproachRate: 0.37,
    baseSpawnMs: 1750,
    minSpawnMs: 800,
    maxActiveWords: 5,
    scoreMultiplier: 2.25,
    rampPerWord: 0.0075,
  },
};

export const LANGUAGE_LABELS: Record<Language, { label: string; native: string }> = {
  en: { label: 'English', native: 'English' },
  uz: { label: 'Uzbek', native: "O'zbek" },
};

const ENGLISH_WORDS: Record<Difficulty, string[]> = {
  easy: [
    'car', 'road', 'fast', 'neon', 'city', 'race', 'lamp', 'star', 'moon', 'wind',
    'fire', 'gold', 'dash', 'turn', 'lane', 'grip', 'glow', 'blue', 'cool', 'heat',
    'zone', 'beam', 'time', 'spin', 'zoom', 'ride', 'dark', 'rain', 'wave', 'beat',
    'gear', 'tire', 'fuel', 'horn', 'park', 'exit', 'stop', 'line', 'grid', 'flow',
    'jump', 'rush', 'snap', 'lock', 'code', 'keys', 'type', 'play', 'move', 'next',
    'open', 'wide', 'high', 'deep', 'edge', 'gate', 'sign', 'mile', 'loop', 'pure',
  ],
  medium: [
    'street', 'turbo', 'nitro', 'drift', 'engine', 'lights', 'bridge', 'tunnel', 'shadow', 'signal',
    'driver', 'sprint', 'rocket', 'spark', 'chrome', 'mirror', 'shield', 'planet', 'mirror', 'corner',
    'finish', 'boost', 'cruise', 'brake', 'clutch', 'wheels', 'bumper', 'sensor', 'vector', 'motion',
    'cobalt', 'silver', 'velvet', 'aurora', 'sunset', 'beacon', 'energy', 'pulse', 'stream', 'orbit',
    'flight', 'speedy', 'window', 'target', 'screen', 'future', 'launch', 'charge', 'switch', 'master',
    'impact', 'rhythm', 'strike', 'bypass', 'hazard', 'sector', 'bridge', 'beacon', 'skyway', 'arcade',
  ],
  hard: [
    'headlight', 'highway', 'midnight', 'velocity', 'overdrive', 'skyline', 'dashboard', 'accelerate',
    'adrenaline', 'momentum', 'trajectory', 'lightning', 'afterburner', 'checkpoint', 'intersection',
    'turbocharge', 'transmission', 'horsepower', 'reflection', 'atmosphere', 'suspension', 'windshield',
    'crossroad', 'streetlamp', 'navigation', 'instrument', 'speedometer', 'combustion', 'aerodynamic',
    'nightfall', 'electric', 'synthwave', 'precision', 'reaction', 'champion', 'overtake', 'slipstream',
    'blueprint', 'frequency', 'generator', 'horizon', 'labyrinth', 'magnitude', 'panorama', 'resonance',
    'simulator', 'threshold', 'vibration', 'wildfire', 'kilometer', 'supercar', 'asphalt', 'district',
  ],
};

// Modern Uzbek Latin alphabet using standard ASCII apostrophe (') so every keyboard types smoothly.
// Curly apostrophes are also normalized in the matcher.
const UZBEK_WORDS: Record<Difficulty, string[]> = {
  easy: [
    'kun', 'tun', 'suv', 'gul', 'uy', 'joy', 'non', 'osh', 'til', 'koz',
    'bosh', 'qol', 'oyoq', 'qor', 'yoz', 'kuz', 'bahor', 'sham', 'tosh', 'qum',
    'ot', 'it', 'qush', 'bola', 'ona', 'ota', 'aka', 'opa', 'uka', 'dost',
    'uy', 'kuch', 'nur', 'tosh', 'baxt', 'dars', 'kitob', 'qalam', 'stol', 'eshik',
    "yo'l", "so'z", "ko'z", "qo'l", "do'st", "to'p", "bo'z", "ko'l", 'rang', 'vaqt',
    'ish', 'ilm', 'fan', 'saf', 'zavq', 'sir', 'jon', 'xat', 'narx', 'tuz',
  ],
  medium: [
    'mashina', 'shahar', 'chiroq', 'yulduz', 'osmon', 'daryo', 'bulut', 'tezlik', 'bayram', 'orzu',
    'savol', 'javob', 'maktab', 'talaba', 'olma', 'anor', 'shaftoli', 'daraxt', 'gulzor', 'bogbon',
    'musiqa', 'ovoz', 'raqam', 'ekran', 'tugma', 'oyna', 'devor', 'poyga', 'hayot', 'umid',
    'harakat', 'qadam', 'manzil', 'bekat', 'kocha', 'sahifa', 'xotira', 'tarmoq', 'yordam', 'fikr',
    "ko'prik", "bo'ron", "qo'shni", "to'lqin", "g'alaba", "o'yin", "o'quv", "bo'lim", "ko'cha", "qo'shiq",
    'sinov', 'natija', 'quvvat', 'yurak', 'sabr', 'ishonch', 'mehr', 'shafaq', 'kema', 'samolyot',
  ],
  hard: [
    "o'qituvchi", "o'zbekiston", "mamlakat", "muvaffaqiyat", "tajriba", "texnologiya", "kelajak",
    "tezlanish", "yo'nalish", "chorraha", "transport", "avtomobil", "kompyuter", "dasturchi",
    "axborot", "muhandis", "akademiya", "toshkent", "samarqand", "buxoro", "xiva", "farghona",
    "mustaqil", "harorat", "yorug'lik", "qorong'u", "tushuncha", "imkoniyat", "vaziyat", "sharoit",
    "yaxshilik", "chiroyli", "muharrir", "tadqiqot", "musobaqa", "chempion", "tayyorgarlik",
    "ko'rinish", "boshqaruv", "elektron", "energiya", "xavfsizlik", "intizom", "taraqqiyot",
    "farovonlik", "madaniyat", "san'at", "maqsad", "kashfiyot", "masofa", "to'xtash", "qayta",
  ],
};

// Clean unique lists (remove accidental duplicates like 'mirror', 'bridge', 'beacon', 'koz', 'uy', 'kocha')
function uniqueClean(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of list) {
    const word = raw.trim().toLowerCase();
    if (!word || seen.has(word)) continue;
    seen.add(word);
    out.push(word);
  }
  return out;
}

export const WORD_BANK: Record<Language, Record<Difficulty, string[]>> = {
  en: {
    easy: uniqueClean(ENGLISH_WORDS.easy),
    medium: uniqueClean(ENGLISH_WORDS.medium),
    hard: uniqueClean(ENGLISH_WORDS.hard),
  },
  uz: {
    easy: uniqueClean(UZBEK_WORDS.easy),
    medium: uniqueClean(UZBEK_WORDS.medium),
    hard: uniqueClean(UZBEK_WORDS.hard.map((w) => (w === 'farghona' ? "farg'ona" : w))),
  },
};

/**
 * Normalize Uzbek apostrophe variations and case so typing regular ASCII ' matches
 * curly quotes and modifier apostrophes across all keyboards.
 */
export function normalizeChar(ch: string): string {
  if (ch === '’' || ch === '‘' || ch === 'ʻ' || ch === 'ʼ' || ch === '`') {
    return "'";
  }
  return ch.toLowerCase();
}

export function pickNextWord(
  language: Language,
  difficulty: Difficulty,
  activeTexts: Set<string>,
  recentWords: string[]
): string {
  const pool = WORD_BANK[language][difficulty];
  const recentSet = new Set(recentWords);
  // Avoid matching first letter collisions when active set is small so targeting stays crisp
  const activeFirstLetters = new Set<string>();
  activeTexts.forEach((w) => {
    if (w.length > 0) activeFirstLetters.add(normalizeChar(w[0]));
  });

  const strictCandidates = pool.filter(
    (w) => !activeTexts.has(w) && !recentSet.has(w) && !activeFirstLetters.has(normalizeChar(w[0]))
  );
  if (strictCandidates.length > 0) {
    return strictCandidates[Math.floor(Math.random() * strictCandidates.length)];
  }

  const looseCandidates = pool.filter((w) => !activeTexts.has(w) && !recentSet.has(w));
  if (looseCandidates.length > 0) {
    return looseCandidates[Math.floor(Math.random() * looseCandidates.length)];
  }

  const fallback = pool.filter((w) => !activeTexts.has(w));
  return fallback[Math.floor(Math.random() * fallback.length)] ?? pool[0];
}
