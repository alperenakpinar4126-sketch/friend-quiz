import { NextResponse } from "next/server";
import { dbSaveQuiz } from "@/lib/server-store";
import type { Quiz } from "@/lib/quiz-store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Quiz;
    if (!body?.id || !Array.isArray(body.questions) || body.questions.length === 0) {
      return NextResponse.json({ error: "Invalid quiz payload" }, { status: 400 });
    }
    const saved = await dbSaveQuiz(body);
    return NextResponse.json(saved, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save quiz" }, { status: 500 });
  }
}
