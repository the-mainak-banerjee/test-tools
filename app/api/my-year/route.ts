import { NextResponse } from "next/server";
import { mutate, newId, type Answers, type Run } from "@/lib/db";
import { personaFor, TOOL } from "@/lib/myYear";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { answers?: Answers } | null;
  const answers = body?.answers;
  if (!answers || typeof answers !== "object" || !answers.name) {
    return NextResponse.json({ error: "Missing answers" }, { status: 400 });
  }
  const run: Run = {
    id: newId(),
    tool: TOOL.slug,
    code: newId(7),
    token: newId(24),
    answers,
    persona: personaFor(answers).id,
    responses: [],
    createdAt: Date.now(),
  };
  await mutate((db) => { db.runs.push(run); });
  return NextResponse.json({ id: run.id, code: run.code, token: run.token });
}
