import { NextResponse } from "next/server";
import { getDB, mutate, newId, type Answers } from "@/lib/db";
import { firstName, TOOL } from "@/lib/myYear";

export async function GET(_req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  const run = (await getDB()).runs.find((r) => r.code === code && r.tool === TOOL.slug);
  if (!run) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ name: firstName(run.answers), fullName: String(run.answers.name || "") });
}

export async function POST(req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  const body = (await req.json().catch(() => null)) as { answers?: Answers; showName?: boolean; name?: string } | null;
  if (!body?.answers) return NextResponse.json({ error: "Missing answers" }, { status: 400 });
  const name = (body.name || "").trim().slice(0, 40);
  const ok = await mutate((db) => {
    const run = db.runs.find((r) => r.code === code && r.tool === TOOL.slug);
    if (!run) return false;
    run.responses.push({ id: newId(), answers: body.answers!, showName: !!body.showName && !!name, name: body.showName ? name : undefined, createdAt: Date.now() });
    return true;
  });
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
