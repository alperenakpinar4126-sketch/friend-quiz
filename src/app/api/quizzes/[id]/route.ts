import { NextResponse } from "next/server";
import { dbGetQuiz } from "@/lib/server-store";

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
