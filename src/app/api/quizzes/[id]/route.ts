import { NextResponse } from "next/server";
import { dbDeleteQuiz, dbGetQuiz } from "@/lib/server-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Missing quiz id" }, { status: 400 });
  }
  const quiz = await dbGetQuiz(id);
  if (!quiz) {
    return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
  }
  // Never expose ownerToken to callers
  const { ownerToken: _hidden, ...publicQuiz } = quiz;
  void _hidden;
  return NextResponse.json(publicQuiz);
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json({ error: "Missing quiz id" }, { status: 400 });
    }
    const { searchParams } = new URL(request.url);
    const ownerToken = searchParams.get("ownerToken");

    const quiz = await dbGetQuiz(id);
    if (!quiz) {
      return NextResponse.json({ ok: true });
    }

    if (quiz.ownerToken && ownerToken !== quiz.ownerToken) {
      return NextResponse.json(
        { error: "Only the quiz owner can delete this quiz" },
        { status: 403 }
      );
    }

    await dbDeleteQuiz(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete quiz" },
      { status: 500 }
    );
  }
}
