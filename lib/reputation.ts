// The Reputation Test: questions, scoring and copy.
// Ported from the original artifact. Promotes the Personal Branding Cohort.
import type { Answers, FriendResponse } from "./db";
import type { Question } from "./myYear";

export const REP = {
  slug: "reputation",
  name: "The Reputation Test",
  short: "Your title is not your reputation. Find out what people say about you when you're not in the room.",
  minutes: 3,
};

export const MIN_RESPONSES = 3;

// Personal Branding Cohort, from the SIP website. URL is a placeholder until the domain is set.
export const COHORT = {
  name: "Personal Branding Cohort",
  url: "https://tsiproject.com/personal-branding-cohort",
  line: "Eight weeks to build a personal brand that works while you work.",
  starts: "Saturday 6 February 2027",
  schedule: "8 live Saturdays + 2 bonus sessions · 8–10 PM IST · online",
  seats: "70 seats. Every applicant has a short interview.",
};

const s = (a: Answers, k: string) => (typeof a[k] === "string" ? (a[k] as string).trim() : "");
const num = (a: Answers, k: string) => { const v = s(a, k); return v === "" ? null : Number(v); };

// ---------- questions ----------
export const S3_OPTS = ["Not at all likely", "Maybe", "Very likely"];
export const S4_OPTS = [
  "No one, my work stays inside my job",
  "A few, through word of mouth",
  "Some, because I share my work now and then",
  "Many, because I share my work regularly",
];

export const S8_OPTS = ["More than ten", "Three to ten", "Once or twice", "Never"];

export const SELF_Q: Question[] = [
  { k: "s1", type: "text", q: "What do you want to be known for?", sub: "In one line.", ph: "The one thing...", max: 120 },
  { k: "s2", type: "text", q: "What would a colleague say about your work when you're not in the room?", sub: "Not what you hope they'd say. What they'd actually say. A word or short phrase.", ph: "They would say...", max: 80 },
  { k: "s3", type: "choice", q: "If a great opportunity opened tomorrow in your field, how likely is it someone thinks of your name without you asking?", opts: S3_OPTS },
  { k: "s4", type: "choice", q: "Outside your company, how many people know your work well enough to bring you an opportunity?", opts: S4_OPTS },
  { k: "s8", type: "choice", q: "In the last 12 months, how many times did you publish, present or teach anything to people outside your organisation?", sub: "Count talks, posts, articles, workshops, podcasts.", opts: S8_OPTS },
  { k: "s5", type: "slider", q: "If AI could do your tasks tomorrow, would people still choose you?", sub: "Your honest guess.", lo: "They'd pick AI", hi: "They'd still pick me" },
  { k: "s6", type: "slider", q: "How clear is your reputation to others?", sub: "Your honest guess.", lo: "Not clear at all", hi: "Very clear" },
  { k: "s7", type: "text", q: "What do you quietly fear people think?", sub: "When your name comes up. Optional. Only you will see this.", ph: "I'm afraid they think...", optional: true, max: 120 },
  { k: "name", type: "text", q: "Last one: what's your first name?", sub: "So the people you ask know whose reputation they're rating.", ph: "Your first name", max: 40 },
];

export const R2_OPTS = ["First", "One of a few", "Probably not", "Not sure"];
export const R3_OPTS = ["Very", "Somewhat", "Not really"];
export const R4_OPTS = ["Yes without hesitation", "Yes with some", "Not sure"];

export function raterQ(name: string): Question[] {
  return [
    { k: "r1", type: "text", q: `What is ${name} known for?`, sub: "In a word or short phrase.", ph: "Known for...", max: 60 },
    { k: "r2", type: "choice", q: `Would ${name} be the first name you thought of?`, sub: "If you needed someone in their field.", opts: R2_OPTS },
    { k: "r3", type: "choice", q: `Do you know what ${name} is actually good at?`, sub: "How confident are you?", opts: R3_OPTS },
    { k: "r4", type: "choice", q: `Would you put your name behind ${name}?`, sub: "Recommend them to someone important to you.", opts: R4_OPTS },
    { k: "r5", type: "choice", q: `Which fits ${name} best?`, sub: "Pick one.", opts: ["A specialist", "A generalist", "A connector", "A leader", "A doer", "Not sure yet"] },
    { k: "r6", type: "text", q: `What could ${name} be known for but is not yet?`, sub: "One thing. Optional.", ph: "They could own...", optional: true, max: 80 },
  ];
}

export const TYPES = {
  landmark: { name: "The Landmark", line: "People know exactly what you stand for, and so do you. That is rare. Now the work is to defend it and scale it.", me: "People know exactly what I stand for, and so do I. That is rare. Now the work is to defend it and scale it." },
  mirage: { name: "The Mirage", line: "You believe you are known for something. The people around you cannot agree on what. You hear your own reputation louder than the world does.", me: "I believe I'm known for something. The people around me can't agree on what. I hear my own reputation louder than the world does." },
  gem: { name: "The Hidden Gem", line: "Others see you more clearly than you see yourself. You already have a reputation. You just have not claimed it out loud.", me: "Others see me more clearly than I see myself. I already have a reputation. I just haven't claimed it out loud." },
  stranger: { name: "The Familiar Stranger", line: "People recognise your name and cannot say what you do. Seen often, remembered for nothing specific.", me: "People recognise my name and can't say what I do. Seen often, remembered for nothing specific." },
  title: { name: "The Title", line: "Neither you nor the people around you have a clear answer. Your title has been standing in for a reputation you have not built yet.", me: "Neither I nor the people around me have a clear answer. My title has been standing in for a reputation I haven't built yet." },
} as const;
export type TypeKey = keyof typeof TYPES;

export const firstName = (a: Answers) => s(a, "name").split(/\s+/)[0] || "this person";

// ---------- scoring (same maths as the original) ----------
const M3: Record<string, number> = { "Not at all likely": 0, Maybe: 50, "Very likely": 100 };

export function selfParts(a: Answers) {
  const i4 = S4_OPTS.indexOf(s(a, "s4"));
  const i8 = S8_OPTS.indexOf(s(a, "s8"));
  const parts: { label: string; desc: string; v: number | null }[] = [
    { label: "Clarity", desc: "How clear you think your reputation is", v: num(a, "s6") },
    { label: "Opportunity", desc: "How likely people think of you first", v: M3[s(a, "s3")] ?? null },
    { label: "Reach", desc: "How far your work travels outside your job", v: i4 >= 0 ? Math.round((i4 * 100) / 3) : null },
    { label: "Proof", desc: "How often your work shows up in public", v: i8 >= 0 ? Math.round(((3 - i8) * 100) / 3) : null },
    { label: "AI-proof", desc: "Whether people would still pick you over AI", v: num(a, "s5") },
  ];
  return parts.filter((p) => p.v !== null) as { label: string; desc: string; v: number }[];
}

export function selfScore(a: Answers) {
  const p = selfParts(a);
  return p.length ? Math.round(p.reduce((t, x) => t + x.v, 0) / p.length) : 50;
}

// The same verdict in the first person, for the self card people post.
export function selfVerdictMe(score: number) {
  if (score >= 75) return "I believe my reputation is strong.";
  if (score >= 50) return "I think people know me, but not clearly.";
  if (score >= 25) return "I suspect my reputation is thin.";
  return "I think almost no one knows what I do.";
}

export function selfVerdict(score: number) {
  if (score >= 75) return "You believe your reputation is strong. Now find out if the people around you agree.";
  if (score >= 50) return "You think people know you, but not clearly. The responses will show what's missing.";
  if (score >= 25) return "You suspect your reputation is thin. You may be right, or harder on yourself than people are.";
  return "You think almost no one knows what you do. The people you invite may surprise you.";
}

const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
function avgScale(rows: Answers[], key: string, map: Record<string, number>) {
  let t = 0, n = 0;
  rows.forEach((r) => { const v = s(r, key); if (v in map) { t += map[v]; n++; } });
  return n ? Math.round(t / n) : 0;
}

function tally(rows: Answers[], key: string) {
  const o: Record<string, number> = {};
  rows.forEach((r) => { const v = s(r, key); if (v) o[v] = (o[v] || 0) + 1; });
  return o;
}

export type RepResult = {
  n: number; words: string[]; word: string; topC: number;
  clarity: number; visibility: number; distinct: number; trust: number;
  type: TypeKey; people: number; you: number; total: number; gap: string; gapMine: string;
  could: string[];
  // Raw counts behind each signal, so the dashboard can say why a number is what it is.
  nTop: number; nTotal: number;
  dist: { r2: Record<string, number>; r3: Record<string, number>; r4: Record<string, number>; r5: Record<string, number> };
  wordCounts: [string, number][];
};

export function compute(self: Answers, responses: FriendResponse[]): RepResult {
  const rows = responses.map((r) => r.answers);
  // Group answers that differ only in case or punctuation ("Execution" = "execution").
  const normMap: Record<string, number> = {}, label: Record<string, string> = {};
  let nTotal = 0;
  rows.forEach((r) => {
    const w = s(r, "r1"); const v = norm(w);
    if (v) { normMap[v] = (normMap[v] || 0) + 1; nTotal++; if (!label[v]) label[v] = w; }
  });
  let top = "", topC = 0;
  for (const k in normMap) if (normMap[k] > topC) { topC = normMap[k]; top = label[k]; }
  const nTop = topC;
  const clarity = nTotal ? Math.round((100 * nTop) / nTotal) : 0;
  const visibility = avgScale(rows, "r3", { Very: 100, Somewhat: 55, "Not really": 0 });
  const distinct = avgScale(rows, "r2", { First: 100, "One of a few": 60, "Probably not": 20, "Not sure": 0 });
  const trust = avgScale(rows, "r4", { "Yes without hesitation": 100, "Yes with some": 60, "Not sure": 15 });
  const selfClarity = num(self, "s6") ?? 50;
  const type: TypeKey = visibility < 40 ? "title" : clarity >= 60 ? (selfClarity >= 60 ? "landmark" : "gem") : (selfClarity >= 60 ? "mirage" : "stranger");
  const people = Math.round((clarity + visibility + distinct + trust) / 4);
  const you = selfScore(self);
  const total = Math.round(0.75 * people + 0.25 * (100 - Math.abs(you - people)));
  const d = you - people;
  const gap = d > 15 ? `You rate yourself ${d} points higher than people do.` : d < -15 ? `People rate you ${-d} points higher than you do.` : "You see yourself almost exactly the way people do.";
  const gapMine = d > 15 ? `I rate myself ${d} points higher than people do.` : d < -15 ? `People rate me ${-d} points higher than I do.` : "I see myself almost exactly the way people do.";
  return {
    n: rows.length,
    words: rows.map((r) => s(r, "r1").slice(0, 60)).filter(Boolean),
    word: top || "nothing specific", topC,
    clarity, visibility, distinct, trust, type, people, you, total, gap, gapMine,
    could: rows.map((r) => s(r, "r6").slice(0, 80)).filter(Boolean),
    nTop, nTotal,
    dist: { r2: tally(rows, "r2"), r3: tally(rows, "r3"), r4: tally(rows, "r4"), r5: tally(rows, "r5") },
    wordCounts: Object.entries(normMap).sort((x, y) => y[1] - x[1]).slice(0, 12).map(([k, c]) => [label[k].slice(0, 60), c] as [string, number]),
  };
}

export function aiLine(a: Answers) {
  const v = num(a, "s5");
  if (v === null) return "";
  if (v >= 70) return "You believe people would still pick you over AI. That trust is your edge. Keep it visible.";
  if (v >= 40) return "You're not sure people would pick you over AI. Skills can be copied. A clear reputation can't.";
  return "You think people might pick AI over you. Skills can be copied. A clear reputation can't. That is what to build.";
}

// What the public card shows (no rater details)
export type PublicCard = { name: string; total: number; you: number; people: number; expected: string; word: string; words: string[]; type: string; n: number };
export function publicCard(name: string, self: Answers, R: RepResult): PublicCard {
  return { name, total: R.total, you: R.you, people: R.people, expected: s(self, "s2").slice(0, 80), word: R.word, words: R.words, type: TYPES[R.type].name, n: R.n };
}
