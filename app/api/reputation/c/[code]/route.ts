import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { MIN_RESPONSES, REP, compute, publicCard } from "@/lib/reputation";

// Public score card. Only works once the owner has made it shareable.
export async function GET(_req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  const run = (await getDB()).runs.find((r) => r.code === code && r.tool === REP.slug);
  if (!run || !run.shared || run.responses.length < MIN_RESPONSES) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(publicCard(run.name || "", run.answers, compute(run.answers, run.responses)));
}
