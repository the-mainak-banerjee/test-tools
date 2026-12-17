import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { REP } from "@/lib/reputation";
import { followUpEmail } from "@/lib/repEmail";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => null)) as { token?: string; email?: string; consent?: boolean } | null;
  const email = (body?.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });
  const ok = await mutate((db) => {
    const run = db.runs.find((r) => r.id === id && r.tool === REP.slug && r.token === body?.token);
    if (!run) return false;
    run.email = email; run.consent = !!body?.consent; run.signedUpAt = Date.now();
    run.followUp = followUpEmail(run.answers);
    return true;
  });
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
