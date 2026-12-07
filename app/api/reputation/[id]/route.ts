import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { MIN_RESPONSES, REP, compute } from "@/lib/reputation";

// The owner's view. Rater answers are only scored once there are enough of them
// and the owner has signed up.
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const token = new URL(req.url).searchParams.get("token");
  const run = (await getDB()).runs.find((r) => r.id === id && r.tool === REP.slug);
  if (!run || run.token !== token) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const signedUp = !!run.signedUpAt;
  const n = run.responses.length;
  return NextResponse.json({
    id: run.id, code: run.code, answers: run.answers,
    name: run.name || "", shared: !!run.shared,
    signedUp, email: run.email || null, responses: n,
    result: signedUp && n >= MIN_RESPONSES ? compute(run.answers, run.responses) : null,
  });
}
