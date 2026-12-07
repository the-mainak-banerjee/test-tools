import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { socialFrom } from "@/lib/social";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await getDB();
  const byTool: Record<string, number> = {};
  db.runs.forEach((r) => { byTool[r.tool] = (byTool[r.tool] || 0) + 1; });
  return NextResponse.json({ byTool, friendAnswers: db.runs.reduce((n, r) => n + r.responses.length, 0), social: socialFrom(db.runs) });
}
