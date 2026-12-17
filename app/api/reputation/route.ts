import { NextResponse } from "next/server";
import { mutate, newId, type Answers, type Run } from "@/lib/db";
import { REP } from "@/lib/reputation";

// Create a Reputation Test run from the self answers.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { answers?: Answers } | null;
  const answers = body?.answers;
  if (!answers || typeof answers !== "object" || !answers.q1 || !answers.q7) {
    return NextResponse.json({ error: "Missing answers" }, { status: 400 });
  }
  const run: Run = {
    id: newId(), tool: REP.slug, code: newId(7), token: newId(24),
    answers, persona: "", responses: [], createdAt: Date.now(),
    name: String(answers.name || "").trim().slice(0, 40),
  };
  await mutate((db) => { db.runs.push(run); });
  return NextResponse.json({ id: run.id, code: run.code, token: run.token });
}
