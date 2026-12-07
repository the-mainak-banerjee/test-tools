// Social proof numbers ("people like you already did this"), shown under every test button.
// Counts only appear once there are enough of them. Averages always show: the real average
// once enough results exist, otherwise the baseline below.
import type { Run } from "./db";
import { mirrorFor } from "./myYear";
import { MIN_RESPONSES, compute, selfScore } from "./reputation";

export const PROOF = {
  showCountFrom: 25, // hide "N professionals" until at least this many
  realAverageFrom: 10, // use the real average once this many results exist
  // Baseline averages until real data takes over. TODO: set from a real benchmark before launch.
  baseline: { repScore: 54, repSelf: 58, myYearMatch: 61 },
  // DUMMY counts for the homepage cards until real counts pass showCountFrom. TODO: replace before launch.
  demoCount: { rep: 2140, myYear: 1260 },
};

export type Social = {
  rep: { count: number | null; week: number | null; raters: number | null; avgScore: number; avgSelf: number };
  myYear: { count: number | null; friends: number | null; avgMatch: number };
};

const mean = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);
const shown = (n: number) => (n >= PROOF.showCountFrom ? n : null);
const avg = (xs: number[], base: number) => (xs.length >= PROOF.realAverageFrom ? mean(xs) : base);

export function socialFrom(runs: Run[]): Social {
  const rep = runs.filter((r) => r.tool === "reputation");
  const my = runs.filter((r) => r.tool === "my-year");
  const weekAgo = Date.now() - 7 * 864e5;
  const repDone = rep.filter((r) => r.responses.length >= MIN_RESPONSES);
  const myDone = my.filter((r) => r.responses.length > 0);
  return {
    rep: {
      count: shown(rep.length),
      week: shown(rep.filter((r) => r.createdAt >= weekAgo).length),
      raters: shown(rep.reduce((n, r) => n + r.responses.length, 0)),
      avgScore: avg(repDone.map((r) => compute(r.answers, r.responses).total), PROOF.baseline.repScore),
      avgSelf: avg(rep.map((r) => selfScore(r.answers)), PROOF.baseline.repSelf),
    },
    myYear: {
      count: shown(my.length),
      friends: shown(my.reduce((n, r) => n + r.responses.length, 0)),
      avgMatch: avg(myDone.map((r) => mirrorFor(r.answers, r.responses).match.score), PROOF.baseline.myYearMatch),
    },
  };
}

// 37 → "37", 137 → "130+", 2140 → "2,100+"
export function fmtCount(n: number) {
  if (n < 100) return String(n);
  const step = n < 1000 ? 10 : 100;
  return `${(Math.floor(n / step) * step).toLocaleString("en-IN")}+`;
}
