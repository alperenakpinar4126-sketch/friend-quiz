import { NextResponse } from "next/server";
import { dbGetAttempts, dbUpsertAttempt } from "@/lib/server-store";
import type { Attempt } from "@/lib/quiz-store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const quizId = searchParams.get("quizId");
  if (!quizId) {
    return NextResponse.json({ error: "Missing quizId" }, { status: 400 });
  }
  const attempts = await dbGetAttempts(quizId);
  return NextResponse.json(attempts);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Attempt;
    if (!body?.id || !body.quizId) {
      return NextResponse.json({ error: "Invalid attempt" }, { status: 400 });
    }
    const saved = await dbUpsertAttempt(body);
    return NextResponse.json(saved, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save attempt" }, { status: 500 });
  }
}
