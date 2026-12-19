import { promises as fs } from "fs";
import path from "path";
import type { Attempt, Quiz } from "./quiz-store";

interface DbShape {
  quizzes: Record<string, Quiz>;
  attempts: Attempt[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "db.json");

let cache: DbShape | null = null;

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

function supabaseHeaders(key: string): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: key,
    "Content-Type": "application/json",
    Prefer: "resolution=merge-duplicates,return=representation",
  };
  // Legacy JWT anon/service_role keys also use Bearer Authorization;
  // new sb_publishable_ / sb_secret_ keys authenticate via apikey header.
  if (!key.startsWith("sb_")) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

async function readDb(): Promise<DbShape> {
  if (cache) return cache;
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<DbShape>;
    cache = {
      quizzes: parsed.quizzes && typeof parsed.quizzes === "object" ? parsed.quizzes : {},
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
    };
  } catch {
    cache = { quizzes: {}, attempts: [] };
  }
  return cache;
}

async function writeDb(db: DbShape): Promise<void> {
  cache = db;
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), "utf8");
}

interface QuizRow {
  id: string;
  creator_name: string;
  creator_avatar: string;
  mode: Quiz["mode"];
  theme: Quiz["theme"];
  questions: Quiz["questions"];
  owner_token?: string | null;
  created_at: number;
}

interface AttemptRow {
  id: string;
  quiz_id: string;
  player_name: string;
  player_avatar: string;
  score: number;
  correct_count: number;
  total_questions: number;
  best_streak: number;
  status?: "pending" | "graded";
  open_answers?: string[];
  owner_scores?: number[];
  created_at: number;
}

export async function dbSaveQuiz(quiz: Quiz): Promise<Quiz> {
  const sb = getSupabaseConfig();
  if (sb) {
    const row: QuizRow = {
      id: quiz.id,
      creator_name: quiz.creatorName,
      creator_avatar: quiz.creatorAvatar,
      mode: quiz.mode,
      theme: quiz.theme,
      questions: quiz.questions,
      owner_token: quiz.ownerToken ?? null,
      created_at: quiz.createdAt,
    };
    const res = await fetch(`${sb.url}/rest/v1/quizzes`, {
      method: "POST",
      headers: supabaseHeaders(sb.key),
      body: JSON.stringify(row),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Supabase insert quizzes failed (${res.status}): ${text}`);
    }
    return quiz;
  }

  const db = await readDb();
  db.quizzes[quiz.id] = quiz;
  await writeDb(db);
  return quiz;
}

export async function dbGetQuiz(id: string): Promise<Quiz | null> {
  const sb = getSupabaseConfig();
  if (sb) {
    const res = await fetch(
      `${sb.url}/rest/v1/quizzes?id=eq.${encodeURIComponent(id)}&select=*`,
      { headers: supabaseHeaders(sb.key), cache: "no-store" }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as QuizRow[];
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      creatorName: row.creator_name,
      creatorAvatar: row.creator_avatar,
      mode: row.mode,
      theme: row.theme,
      questions: row.questions,
      ownerToken: row.owner_token ?? undefined,
      createdAt: Number(row.created_at),
    };
  }

  const db = await readDb();
  return db.quizzes[id] ?? null;
}

export async function dbDeleteQuiz(id: string): Promise<void> {
  const sb = getSupabaseConfig();
  if (sb) {
    const res = await fetch(
      `${sb.url}/rest/v1/quizzes?id=eq.${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: supabaseHeaders(sb.key),
      }
    );
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Supabase delete quiz failed (${res.status}): ${text}`);
    }
    return;
  }

  const db = await readDb();
  delete db.quizzes[id];
  db.attempts = db.attempts.filter((a) => a.quizId !== id);
  await writeDb(db);
}

export async function dbGetAttempts(quizId: string): Promise<Attempt[]> {
  const sb = getSupabaseConfig();
  if (sb) {
    const res = await fetch(
      `${sb.url}/rest/v1/attempts?quiz_id=eq.${encodeURIComponent(quizId)}&order=score.desc&select=*`,
      { headers: supabaseHeaders(sb.key), cache: "no-store" }
    );
    if (!res.ok) return [];
    const rows = (await res.json()) as AttemptRow[];
    return rows.map((r) => ({
      id: r.id,
      quizId: r.quiz_id,
      playerName: r.player_name,
      playerAvatar: r.player_avatar,
      score: r.score,
      correctCount: r.correct_count,
      totalQuestions: r.total_questions,
      bestStreak: r.best_streak,
      status: r.status,
      openAnswers: r.open_answers,
      ownerScores: r.owner_scores,
      chosenIndices: Array.isArray(r.open_answers)
        ? r.open_answers.map((v) =>
            typeof v === "string" && v.startsWith("idx:")
              ? v === "idx:null"
                ? null
                : Number(v.slice(4))
              : null
          )
        : undefined,
      createdAt: Number(r.created_at),
    }));
  }

  const db = await readDb();
  return db.attempts
    .filter((a) => a.quizId === quizId)
    .sort((a, b) => b.score - a.score);
}

export async function dbUpsertAttempt(attempt: Attempt): Promise<Attempt> {
  const sb = getSupabaseConfig();
  if (sb) {
    const row: AttemptRow = {
      id: attempt.id,
      quiz_id: attempt.quizId,
      player_name: attempt.playerName,
      player_avatar: attempt.playerAvatar,
      score: attempt.score,
      correct_count: attempt.correctCount,
      total_questions: attempt.totalQuestions,
      best_streak: attempt.bestStreak,
      status: attempt.status ?? "graded",
      open_answers:
        attempt.openAnswers ??
        (attempt.chosenIndices
          ? attempt.chosenIndices.map((idx) =>
              idx === null ? "idx:null" : `idx:${idx}`
            )
          : undefined),
      owner_scores: attempt.ownerScores,
      created_at: attempt.createdAt,
    };
    const res = await fetch(`${sb.url}/rest/v1/attempts`, {
      method: "POST",
      headers: supabaseHeaders(sb.key),
      body: JSON.stringify(row),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Supabase insert attempts failed (${res.status}): ${text}`);
    }
    return attempt;
  }

  const db = await readDb();
  const idx = db.attempts.findIndex((a) => a.id === attempt.id);
  if (idx >= 0) {
    db.attempts[idx] = attempt;
  } else {
    db.attempts.push(attempt);
  }
  if (db.attempts.length > 1000) {
    db.attempts = db.attempts.slice(-1000);
  }
  await writeDb(db);
  return attempt;
}
