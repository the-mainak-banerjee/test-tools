import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { REP } from "@/lib/reputation";

// Set the name on the score card and turn the public card link on.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => null)) as { token?: string; name?: string } | null;
  const ok = await mutate((db) => {
    const run = db.runs.find((r) => r.id === id && r.tool === REP.slug && r.token === body?.token);
    if (!run || !run.signedUpAt) return false;
    run.name = (body?.name || "").trim().slice(0, 40);
    run.shared = true;
    return true;
  });
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
