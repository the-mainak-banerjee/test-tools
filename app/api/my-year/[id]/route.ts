import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { MIN_FRIENDS, mirrorFor, TOOL } from "@/lib/myYear";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const token = new URL(req.url).searchParams.get("token");
  const db = await getDB();
  const run = db.runs.find((r) => r.id === id && r.tool === TOOL.slug);
  if (!run || run.token !== token) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const all = db.runs.filter((r) => r.tool === TOOL.slug);
  const same = all.filter((r) => r.persona === run.persona).length;
  const signedUp = !!run.signedUpAt;
  const n = run.responses.length;
  return NextResponse.json({
    id: run.id,
    code: run.code,
    answers: run.answers,
    persona: run.persona,
    rarity: { same, total: all.length },
    signedUp,
    email: run.email || null,
    responses: n,
    // Friend answers are only sent once the owner has signed up.
    mirror: signedUp && n >= MIN_FRIENDS ? mirrorFor(run.answers, run.responses) : null,
    friends: signedUp
      ? run.responses.map((r, i) => ({ who: r.showName && r.name ? r.name : `Friend ${i + 1}`, named: !!(r.showName && r.name), answers: r.answers, at: r.createdAt }))
      : [],
  });
}
