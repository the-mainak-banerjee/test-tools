import { NextResponse } from "next/server";
import { getDB, mutate, newId, type Answers } from "@/lib/db";
import { REP } from "@/lib/reputation";

// Rater link: who they're rating, and where answers go. Raters are always anonymous.
export async function GET(_req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  const run = (await getDB()).runs.find((r) => r.code === code && r.tool === REP.slug);
  if (!run) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ name: (run.name || "").split(/\s+/)[0] || "" });
}

export async function POST(req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  const body = (await req.json().catch(() => null)) as { answers?: Answers } | null;
  if (!body?.answers) return NextResponse.json({ error: "Missing answers" }, { status: 400 });
  const ok = await mutate((db) => {
    const run = db.runs.find((r) => r.code === code && r.tool === REP.slug);
    if (!run) return false;
    run.responses.push({ id: newId(), answers: body.answers!, showName: false, createdAt: Date.now() });
    return true;
  });
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
