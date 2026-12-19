import type { GameMode } from "@/data/presets";
import type { BadgeKey } from "@/i18n/messages";

export type ThemeId = "neon" | "sunset" | "mint" | "berry";

export interface ThemePreset {
  id: ThemeId;
  label: string;
  gradient: string;
  cardBorder: string;
  accent: string;
  glow: string;
}

export const THEMES: Record<ThemeId, ThemePreset> = {
  neon: {
    id: "neon",
    label: "Neon",
    gradient: "from-violet-600 via-fuchsia-500 to-cyan-400",
    cardBorder: "border-fuchsia-400/40",
    accent: "bg-fuchsia-500",
    glow: "shadow-fuchsia-500/30",
  },
  sunset: {
    id: "sunset",
    label: "Sunset",
    gradient: "from-orange-500 via-rose-500 to-amber-400",
    cardBorder: "border-orange-400/40",
    accent: "bg-orange-500",
    glow: "shadow-orange-500/30",
  },
  mint: {
    id: "mint",
    label: "Mint",
    gradient: "from-emerald-500 via-teal-400 to-sky-500",
    cardBorder: "border-emerald-400/40",
    accent: "bg-emerald-500",
    glow: "shadow-emerald-500/30",
  },
  berry: {
    id: "berry",
    label: "Berry",
    gradient: "from-indigo-500 via-purple-500 to-pink-500",
    cardBorder: "border-indigo-400/40",
    accent: "bg-indigo-500",
    glow: "shadow-indigo-500/30",
  },
};

export const AVATARS = [
  "😎", "🦊", "🐼", "🐱", "🐶", "🦄", "🐸", "🦁", "🔥", "⚡", "👑", "🚀",
];

export interface QuizQuestion {
  id: string;
  presetId?: string;
  text?: string;
  options?: string[];
  emoji?: string;
  correctIndex: number;
}

export interface Quiz {
  id: string;
  creatorName: string;
  creatorAvatar: string;
  mode: GameMode;
  theme: ThemeId;
  questions: QuizQuestion[];
  createdAt: number;
  ownerToken?: string;
}

export interface Attempt {
  id: string;
  quizId: string;
  playerName: string;
  playerAvatar: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  bestStreak: number;
  createdAt: number;
  status?: "pending" | "graded";
  openAnswers?: string[];
  ownerScores?: number[];
  chosenIndices?: (number | null)[];
}

const QUIZZES_KEY = "quizpop_quizzes_v1";
const ATTEMPTS_KEY = "quizpop_attempts_v1";
const PLAYED_KEY = "quizpop_played_v1";
const OWNER_TOKENS_KEY = "quizpop_owner_tokens_v1";

export function generateOwnerToken(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replace(/-/g, "");
  }
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let out = "";
  for (let i = 0; i < 24; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function getOwnerToken(quizId: string): string | null {
  if (typeof window === "undefined") return null;
  if (quizId === "demo-open") return "demo-owner";
  try {
    const raw = window.localStorage.getItem(OWNER_TOKENS_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, string>;
    return map[quizId] ?? null;
  } catch {
    return null;
  }
}

export function saveOwnerToken(quizId: string, token: string): void {
  if (typeof window === "undefined" || !token) return;
  try {
    const raw = window.localStorage.getItem(OWNER_TOKENS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[quizId] = token;
    window.localStorage.setItem(OWNER_TOKENS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function isDemoQuiz(quizId: string): boolean {
  return quizId === "demo" || quizId === "demo-versus" || quizId === "demo-open";
}

export function getPlayedAttemptId(quizId: string): string | null {
  if (typeof window === "undefined" || isDemoQuiz(quizId)) return null;
  try {
    const raw = window.localStorage.getItem(PLAYED_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, string>;
    return map[quizId] ?? null;
  } catch {
    return null;
  }
}

export function markQuizPlayed(quizId: string, attemptId: string): void {
  if (typeof window === "undefined" || isDemoQuiz(quizId)) return;
  try {
    const raw = window.localStorage.getItem(PLAYED_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[quizId] = attemptId;
    window.localStorage.setItem(PLAYED_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export const DEMO_QUIZ: Quiz = {
  id: "demo",
  creatorName: "Deniz",
  creatorAvatar: "🦊",
  mode: "classic",
  theme: "neon",
  createdAt: 1700000000000,
  questions: [
    { id: "d1", presetId: "c_weekend", correctIndex: 1 },
    { id: "d2", presetId: "c_superpower", correctIndex: 0 },
    { id: "d3", presetId: "c_food", correctIndex: 0 },
    { id: "d4", presetId: "c_travel", correctIndex: 0 },
    { id: "d5", presetId: "c_pet_peeve", correctIndex: 0 },
    { id: "d6", presetId: "c_drink", correctIndex: 1 },
    { id: "d7", presetId: "c_mood", correctIndex: 0 },
    { id: "d8", presetId: "c_genre", correctIndex: 1 },
    { id: "d9", presetId: "c_app", correctIndex: 0 },
    { id: "d10", presetId: "c_gift", correctIndex: 3 },
  ],
};

export const DEMO_VERSUS_QUIZ: Quiz = {
  id: "demo-versus",
  creatorName: "Mina",
  creatorAvatar: "🦄",
  mode: "versus",
  theme: "sunset",
  createdAt: 1700000000001,
  questions: [
    { id: "dv1", presetId: "v_time", correctIndex: 1 },
    { id: "dv2", presetId: "v_pet", correctIndex: 0 },
    { id: "dv3", presetId: "v_season", correctIndex: 0 },
    { id: "dv4", presetId: "v_comm", correctIndex: 1 },
    { id: "dv5", presetId: "v_taste", correctIndex: 0 },
    { id: "dv6", presetId: "v_plan", correctIndex: 1 },
    { id: "dv7", presetId: "v_movie", correctIndex: 0 },
    { id: "dv8", presetId: "v_vibe", correctIndex: 1 },
    { id: "dv9", presetId: "v_money", correctIndex: 0 },
    { id: "dv10", presetId: "v_reply", correctIndex: 0 },
  ],
};

export const DEMO_OPEN_QUIZ: Quiz = {
  id: "demo-open",
  creatorName: "Selin",
  creatorAvatar: "😎",
  mode: "open",
  theme: "berry",
  createdAt: 1700000000002,
  questions: [
    { id: "do1", presetId: "o_first_imp", correctIndex: 0 },
    { id: "do2", presetId: "o_memory", correctIndex: 0 },
    { id: "do3", presetId: "o_superpower", correctIndex: 0 },
    { id: "do4", presetId: "o_habit", correctIndex: 0 },
    { id: "do5", presetId: "o_song", correctIndex: 0 },
    { id: "do6", presetId: "o_food", correctIndex: 0 },
    { id: "do7", presetId: "o_secret", correctIndex: 0 },
    { id: "do8", presetId: "o_trip", correctIndex: 0 },
    { id: "do9", presetId: "o_movie", correctIndex: 0 },
    { id: "do10", presetId: "o_advice", correctIndex: 0 },
  ],
};

export function generateQuizId(): string {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function getSavedQuizzes(): Quiz[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(QUIZZES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Quiz[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveQuiz(quiz: Quiz): void {
  if (typeof window === "undefined") return;
  const list = getSavedQuizzes().filter((q) => q.id !== quiz.id);
  list.unshift(quiz);
  window.localStorage.setItem(QUIZZES_KEY, JSON.stringify(list.slice(0, 20)));
}

export function deleteQuizLocal(id: string): void {
  if (typeof window === "undefined") return;
  try {
    const quizzes = getSavedQuizzes().filter((q) => q.id !== id);
    window.localStorage.setItem(QUIZZES_KEY, JSON.stringify(quizzes));

    const rawAttempts = window.localStorage.getItem(ATTEMPTS_KEY);
    if (rawAttempts) {
      const parsed = JSON.parse(rawAttempts) as Attempt[];
      window.localStorage.setItem(
        ATTEMPTS_KEY,
        JSON.stringify(parsed.filter((a) => a.quizId !== id))
      );
    }

    const rawPlayed = window.localStorage.getItem(PLAYED_KEY);
    if (rawPlayed) {
      const playedMap = JSON.parse(rawPlayed) as Record<string, string>;
      delete playedMap[id];
      window.localStorage.setItem(PLAYED_KEY, JSON.stringify(playedMap));
    }

    const rawTokens = window.localStorage.getItem(OWNER_TOKENS_KEY);
    if (rawTokens) {
      const tokenMap = JSON.parse(rawTokens) as Record<string, string>;
      delete tokenMap[id];
      window.localStorage.setItem(OWNER_TOKENS_KEY, JSON.stringify(tokenMap));
    }
  } catch {
    // ignore storage errors
  }
}

export function getQuizById(id: string): Quiz | null {
  if (id === "demo") return DEMO_QUIZ;
  if (id === "demo-versus") return DEMO_VERSUS_QUIZ;
  if (id === "demo-open") return DEMO_OPEN_QUIZ;
  return getSavedQuizzes().find((q) => q.id === id) ?? null;
}

export function getAttempts(quizId: string): Attempt[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_KEY);
    const parsed = raw ? (JSON.parse(raw) as Attempt[]) : [];
    const filtered = parsed.filter((a) => a.quizId === quizId);
    if (quizId === "demo" && filtered.length === 0) {
      return [
        {
          id: "seed-1",
          quizId: "demo",
          playerName: "Ece",
          playerAvatar: "👑",
          score: 840,
          correctCount: 5,
          totalQuestions: 6,
          bestStreak: 4,
          createdAt: Date.now() - 3600000,
        },
        {
          id: "seed-2",
          quizId: "demo",
          playerName: "Mert",
          playerAvatar: "🔥",
          score: 620,
          correctCount: 4,
          totalQuestions: 6,
          bestStreak: 2,
          createdAt: Date.now() - 7200000,
        },
      ];
    }
    if (quizId === "demo-open" && filtered.length === 0) {
      return [
        {
          id: "seed-open-1",
          quizId: "demo-open",
          playerName: "Kaan",
          playerAvatar: "🚀",
          score: 0,
          correctCount: 0,
          totalQuestions: 10,
          bestStreak: 0,
          status: "pending",
          createdAt: Date.now() - 1800000,
          openAnswers: [
            "Çok enerjik ve biraz gizemli gelmiştin!",
            "Yağmurda otobüsü kaçırıp yarım saat güldüğümüz gün.",
            "En zor anda bile ortamı neşelendirebilmen.",
            "Kahvesi olmadan çalışmayan ama kalbi kocaman biri.",
            "Hareketli ve pozitif bir yaz şarkısı kesin!",
            "Güzel bir sokak lezzetçisi ya da pizza gecesi.",
            "Çok güçlü görünsen de küçük detaylardan mutlu olman.",
            "Tokyo ya da güneyde sakin bir sahil kasabası.",
            "Romantik-komedi karışımı macera filmi!",
            "Kendine daha çok güven ve hayallerini erteleme!",
          ],
          ownerScores: [8, 9, 8, 7, 6, 8, 9, 10, 7, 9],
        },
      ];
    }
    return filtered.sort((a, b) => b.score - a.score);
  } catch {
    return [];
  }
}

export function saveAttempt(attempt: Attempt): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_KEY);
    const parsed = raw ? (JSON.parse(raw) as Attempt[]) : [];
    parsed.push(attempt);
    window.localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(parsed.slice(-200)));
  } catch {
    // ignore storage quota errors
  }
}

export function updateAttemptScores(
  attempt: Attempt,
  ownerScores: number[]
): Attempt {
  const total = ownerScores.reduce((sum, val) => sum + val, 0);
  const updated: Attempt = {
    ...attempt,
    ownerScores,
    score: total,
    status: "graded",
    correctCount: ownerScores.filter((s) => s >= 7).length,
  };
  if (typeof window === "undefined") return updated;
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_KEY);
    const parsed = raw ? (JSON.parse(raw) as Attempt[]) : [];
    const idx = parsed.findIndex((a) => a.id === attempt.id);
    if (idx >= 0) {
      parsed[idx] = updated;
    } else {
      parsed.push(updated);
    }
    window.localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(parsed.slice(-200)));
  } catch {
    // ignore storage quota errors
  }
  return updated;
}

export function encodeQuizPayload(quiz: Quiz): string {
  try {
    const json = JSON.stringify(quiz);
    const bytes = new TextEncoder().encode(json);
    let binary = "";
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  } catch {
    return "";
  }
}

export function decodeQuizPayload(encoded: string): Quiz | null {
  try {
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + "=".repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Quiz;
    if (parsed && parsed.id && Array.isArray(parsed.questions)) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function getBadgeKey(correctCount: number, totalQuestions: number): BadgeKey {
  if (totalQuestions <= 0) return "stranger";
  const pct = (correctCount / totalQuestions) * 100;
  if (pct >= 85) return "soulmate";
  if (pct >= 65) return "bestie";
  if (pct >= 35) return "rising";
  return "stranger";
}

export function getTimeLimit(_mode: GameMode): number {
  void _mode;
  return 0;
}
