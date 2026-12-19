import { NextResponse } from "next/server";
import { dbGetAttempts, dbGetQuiz, dbUpsertAttempt } from "@/lib/server-store";
import type { Attempt } from "@/lib/quiz-store";

function sanitizeAttempt(
  attempt: Attempt,
  isOwner: boolean,
  viewerAttemptId: string | null
): Attempt {
  const canSeePrivate =
    isOwner || (viewerAttemptId !== null && attempt.id === viewerAttemptId);
  if (canSeePrivate) return attempt;
  const {
    openAnswers: _a,
    ownerScores: _b,
    chosenIndices: _c,
    ...publicPart
  } = attempt;
  void _a;
  void _b;
  void _c;
  return publicPart;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const quizId = searchParams.get("quizId");
  const ownerToken = searchParams.get("ownerToken");
  const viewerAttemptId = searchParams.get("attemptId");

  if (!quizId) {
    return NextResponse.json({ error: "Missing quizId" }, { status: 400 });
  }

  const [quiz, attempts] = await Promise.all([
    quizId === "demo-open" ? Promise.resolve(null) : dbGetQuiz(quizId),
    dbGetAttempts(quizId),
  ]);

  const isOwner =
    quizId === "demo-open" ||
    quizId === "demo" ||
    quizId === "demo-versus" ||
    Boolean(ownerToken && quiz?.ownerToken && ownerToken === quiz.ownerToken);

  const safe = attempts.map((a) => sanitizeAttempt(a, isOwner, viewerAttemptId));
  return NextResponse.json(safe);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Attempt & { ownerToken?: string };
    if (!body?.id || !body.quizId) {
      return NextResponse.json({ error: "Invalid attempt" }, { status: 400 });
    }

    const { ownerToken, ...attemptData } = body;
    const quiz =
      attemptData.quizId === "demo-open"
        ? null
        : await dbGetQuiz(attemptData.quizId);

    const existingAttempts = await dbGetAttempts(attemptData.quizId);
    const existing = existingAttempts.find((a) => a.id === attemptData.id);

    const isOwner =
      attemptData.quizId === "demo-open" ||
      Boolean(ownerToken && quiz?.ownerToken && ownerToken === quiz.ownerToken);

    // Updating/grading an existing attempt strictly requires the owner token
    if (existing) {
      if (!isOwner) {
        return NextResponse.json(
          { error: "Only the quiz owner can grade or edit answers" },
          { status: 403 }
        );
      }
      const saved = await dbUpsertAttempt({
        ...existing,
        ownerScores: attemptData.ownerScores,
        score: attemptData.score,
        status: attemptData.status ?? "graded",
        correctCount: attemptData.correctCount,
      });
      return NextResponse.json(saved, { status: 200 });
    }

    // New open-ended submissions always start as pending with score 0
    if (quiz?.mode === "open") {
      const pendingAttempt: Attempt = {
        ...attemptData,
        score: 0,
        correctCount: 0,
        status: "pending",
        ownerScores: quiz.questions.map(() => 5),
      };
      const saved = await dbUpsertAttempt(pendingAttempt);
      return NextResponse.json(saved, { status: 201 });
    }

    const saved = await dbUpsertAttempt(attemptData);
    return NextResponse.json(saved, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save attempt" },
      { status: 500 }
    );
  }
}
