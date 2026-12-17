// The Reputation Test: questions, scoring and copy.
// Self questions follow the "App Screens" design (9 questions, 4 scores out of 25).
// Friend questions ask about the same four scores, so "me vs them" compares like for like.
import type { Answers, FriendResponse } from "./db";
import { NONE, type Question } from "./myYear";

export const REP = {
  slug: "reputation",
  name: "The Reputation Test",
  short: "Your title is not your reputation. Find out what people say about you when you're not in the room.",
  minutes: 4,
};

export const MIN_RESPONSES = 3;

// Personal Branding Cohort, from the SIP website. URL is a placeholder until the domain is set.
const s = (a: Answers, k: string) => (typeof a[k] === "string" ? (a[k] as string).trim() : "");

// ---------- questions ----------
// Every choice runs from the weakest answer to the strongest: the score is its position.
export const Q1_OPTS = ["Nothing at all", "Only my LinkedIn profile", "My profile and my company page", "Work in my own name: written, spoken or published"];
export const Q2_OPTS = ["Under 5", "5–20", "20–100", "100+"];
export const Q3_OPTS = ["Never", "More than two years ago", "Somewhere in the last year", "In the last month"];
export const Q4_OPTS = ["0", "1–5", "5–20", "20+"];
export const Q5_OPTS = ["Nobody", "One or two", "A handful", "Regularly, most months"];
export const Q7_OPTS = ["Nobody", "One or two, and I would be surprised", "Five or more", "I would not need to look"];
export const Q8_OPTS = ["Nobody", "My close circle", "A few people in my industry", "People I have never met"];

// Easy, then moderate, then hard. The three hard ones turn the screen dark, weigh more and can't be skipped.
export const SELF_Q: Question[] = [
  { k: "q1", level: "Easy", type: "choice", q: "Someone hears your name in a meeting and searches for you that evening. What do they find?", opts: Q1_OPTS, foot: "Answer honestly. Nobody sees this." },
  { k: "q2", level: "Easy", type: "choice", q: "How many people outside your current company could correctly explain what you do?", opts: Q2_OPTS, optSub: ["Fewer than five, if I am honest", "A handful of ex colleagues and clients", "A real circle in my industry", "People I have never met know my work"], foot: "Count only the ones you are sure of." },
  { k: "q3", level: "Easy", type: "choice", q: "When did you last share something you know publicly, with your name on it?", sub: "A post, a talk, an article, a comment with substance in it. Company marketing does not count.", opts: Q3_OPTS, foot: "The easy section ends here." },
  { k: "q4", level: "Moderate", type: "choice", q: "How many people would say you helped their career, and would name you as the reason?", sub: "Helping is not the question. Being remembered as the one who helped is.", opts: Q4_OPTS, optSub: ["None that I know of", "A few, and I could name them", "A steady number over the years", "More than I can count"] },
  { k: "q5", level: "Moderate", type: "choice", q: "In the last 12 months, how many people reached out because of something you said or wrote?", sub: "Not because they needed something from the company you work for. Because of you.", opts: Q5_OPTS, note: "This question separates your reputation from your employer's. Many senior people score zero here and have never noticed." },
  { k: "q6", level: "Moderate", type: "text", q: "Remove your designation from your introduction. Write what is left.", sub: "One line. Not your role, not your company. What you are known for doing.", ph: "I am the person people call when...", max: 140, minWords: 4, note: "Most people have never written this sentence. If it takes you more than a minute, the title was doing the work.", foot: "3 questions left" },
  { k: "q7", level: "Counts 3x", weight: 3, type: "choice", q: "You lose your job today. How many people call you within 30 days, without you asking anyone?", opts: Q7_OPTS, foot: "This one cannot be skipped. It is the closest thing to a real measurement of reputation in the whole test." },
  { k: "q8", level: "Counts 2x", weight: 2, type: "fields", q: "You know something worth paying for. Name it.", fields: [{ k: "q8", label: "The thing you know", ph: "Fixing supply chains nobody else can read", max: 100 }], then: { k: "q8w", label: "Who outside your company knows that you know it?", opts: Q8_OPTS }, foot: "Most people fill the box easily, then answer the question under it with nobody. That is an asset sitting unclaimed." },
  { k: "q9", level: "Last one · 2x", weight: 2, type: "fields", q: "You have helped people quietly for years. Two names.", fields: [
    { k: "q9a", label: "Someone whose career changed because of you", ph: "First name is enough", max: 30, none: "I can't name one" },
    { k: "q9b", label: "Someone else who knows you did it", ph: "First name is enough", max: 30, none: "Nobody knows" },
  ], note: "If the first box fills easily and the second one stays empty, quiet work has built goodwill in one person and a reputation nowhere." },
  { k: "name", wrapUp: true, level: "Done", type: "text", q: "Your score is ready. What's your first name?", sub: "So the people you ask know whose reputation they're rating. Your answers are never shown to them.", ph: "Your first name", max: 40 },
];

// Friend questions: one per score, weakest answer first, so the score is its position.
export const F_FIND = ["Nothing", "Once or twice", "A few times", "Regularly"];
export const F_REACH = ["No", "Roughly", "Yes, clearly"];
export const F_CONTRIB = ["Not that I know of", "I've heard they help people", "Yes, someone I know", "Yes, me"];
export const F_STAND = ["No", "Probably not", "Probably", "Yes, within a week"];

export function raterQ(name: string): Question[] {
  return [
    { k: "f2", type: "choice", q: `In the last year, have you seen anything ${name} wrote, shared or spoke about?`, sub: "A post, a talk, an article. Not their company's.", opts: F_FIND },
    { k: "f3", type: "choice", q: `Could you explain what ${name} does to someone who has never met them?`, sub: "Without naming their title or company.", opts: F_REACH },
    { k: "f1", type: "text", q: `What is ${name} known for, without using their job title?`, sub: "In a word or short phrase.", ph: "Known for...", max: 60 },
    { k: "f4", type: "choice", q: `Has ${name} helped your career, or the career of someone you know?`, opts: F_CONTRIB },
    { k: "f5", type: "choice", q: `If ${name} lost their job today, would you call them about work within 30 days?`, sub: "Without them asking.", opts: F_STAND },
    { k: "f6", type: "text", q: `What could ${name} be known for, but isn't yet?`, sub: "One thing. Optional.", ph: "They could own...", optional: true, max: 80 },
  ];
}

// Which friend question feeds which of the four scores.
export const FRIEND_Q: Record<PartKey, { k: string; opts: string[] }> = {
  find: { k: "f2", opts: F_FIND },
  reach: { k: "f3", opts: F_REACH },
  contrib: { k: "f4", opts: F_CONTRIB },
  standing: { k: "f5", opts: F_STAND },
};

export const TYPES = {
  landmark: { name: "The Landmark", line: "People know exactly what you stand for, and so do you. That is rare. Now the work is to defend it and scale it.", me: "People know exactly what I stand for, and so do I. That is rare. Now the work is to defend it and scale it." },
  mirage: { name: "The Mirage", line: "You believe you are known for something. The people around you cannot agree on what. You hear your own reputation louder than the world does.", me: "I believe I'm known for something. The people around me can't agree on what. I hear my own reputation louder than the world does." },
  gem: { name: "The Hidden Gem", line: "Others see you more clearly than you see yourself. You already have a reputation. You just have not claimed it out loud.", me: "Others see me more clearly than I see myself. I already have a reputation. I just haven't claimed it out loud." },
  stranger: { name: "The Familiar Stranger", line: "People recognise your name and cannot say what you do. Seen often, remembered for nothing specific.", me: "People recognise my name and can't say what I do. Seen often, remembered for nothing specific." },
  title: { name: "The Title", line: "Neither you nor the people around you have a clear answer. Your title has been standing in for a reputation you have not built yet.", me: "Neither I nor the people around me have a clear answer. My title has been standing in for a reputation I haven't built yet." },
} as const;
export type TypeKey = keyof typeof TYPES;

export const firstName = (a: Answers) => s(a, "name").split(/\s+/)[0] || "this person";

// ---------- self score: four parts of 25 ----------
export type PartKey = "find" | "reach" | "contrib" | "standing";
export type SelfItem = { q: string; a: string; v: number; w: number }; // one answer: 0-100, and how much it counts
export type SelfPart = { key: PartKey; label: string; line: string; pts: number; v: number; items: SelfItem[] };
export const PART_MAX = 25;

const step = (opts: string[], v: string) => { const i = opts.indexOf(v); return i < 0 ? null : (i * 100) / (opts.length - 1); };

const LINES: Record<PartKey, [string, string, string]> = {
  find: ["Nothing in your own name a stranger can find.", "A stranger finds a profile, not your work.", "A stranger can find your work in your own name."],
  reach: ["Your network knows the company, not you.", "A small circle outside work knows what you do.", "People well outside your company know what you do."],
  contrib: ["You have helped people. Almost none of them can name you as the reason.", "Some people would name you as the reason.", "People name you as the reason, and others know it."],
  standing: ["If the job went, the phone would stay quiet.", "If the job went, a few people would call.", "If the job went, you would not need to look."],
};

export function selfParts(a: Answers): SelfPart[] {
  const item = (q: string, ans: string, v: number | null, w = 1): SelfItem | null => (v === null ? null : { q, a: ans, v, w });
  const a1 = s(a, "q9a"), b1 = s(a, "q9b");
  const named = a1 && a1 !== NONE, seen = b1 && b1 !== NONE;
  // Helped someone and others know: full. Helped someone, nobody knows: 40. Can't name anyone: 0.
  const v9 = !a1 ? null : !named ? 0 : seen ? 100 : 40;
  const defs: [PartKey, string, (SelfItem | null)[]][] = [
    ["find", "Findability", [
      item("What a stranger finds when they search you", s(a, "q1"), step(Q1_OPTS, s(a, "q1"))),
      item("Last time you shared something publicly", s(a, "q3"), step(Q3_OPTS, s(a, "q3"))),
    ]],
    ["reach", "Reach beyond employer", [
      item("People outside who can explain what you do", s(a, "q2"), step(Q2_OPTS, s(a, "q2"))),
      item("People who reached out because of you", s(a, "q5"), step(Q5_OPTS, s(a, "q5"))),
      item("Who knows the thing you know", s(a, "q8w"), step(Q8_OPTS, s(a, "q8w")), 2),
    ]],
    ["contrib", "Contribution", [
      item("People who'd name you as the reason", s(a, "q4"), step(Q4_OPTS, s(a, "q4"))),
      item("Quiet help, and who knows about it", !named ? "Can't name one yet" : seen ? "Someone else knows" : "Nobody knows", v9, 2),
    ]],
    ["standing", "Standing", [
      item("Calls within 30 days if you lost your job", s(a, "q7"), step(Q7_OPTS, s(a, "q7")), 3),
    ]],
  ];
  return defs.flatMap(([key, label, raw]) => {
    const items = raw.filter((x): x is SelfItem => !!x);
    if (!items.length) return [];
    const avg = items.reduce((t, x) => t + x.v * x.w, 0) / items.reduce((t, x) => t + x.w, 0);
    const pts = Math.round((avg * PART_MAX) / 100);
    return [{ key, label, line: LINES[key][avg >= 70 ? 2 : avg >= 40 ? 1 : 0], pts, v: pts * 4, items }];
  });
}

export function selfScore(a: Answers) {
  return selfParts(a).reduce((t, p) => t + p.pts, 0);
}

// How they describe themselves without the title.
export const ownWords = (a: Answers) => s(a, "q6");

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
  clarity: number;                    // how many people used the same word, in %
  parts: Record<PartKey, number>;     // what people said for each of the four scores, 0-100
  type: TypeKey; people: number; you: number; total: number; gap: string; gapMine: string;
  could: string[];
  // Raw counts behind each number, so the dashboard can say why a number is what it is.
  nTop: number; nTotal: number;
  dist: Record<string, Record<string, number>>;
  wordCounts: [string, number][];
};

export function compute(self: Answers, responses: FriendResponse[]): RepResult {
  const rows = responses.map((r) => r.answers);
  // Group answers that differ only in case or punctuation ("Execution" = "execution").
  const normMap: Record<string, number> = {}, label: Record<string, string> = {};
  let nTotal = 0;
  rows.forEach((r) => {
    const w = s(r, "f1"); const v = norm(w);
    if (v) { normMap[v] = (normMap[v] || 0) + 1; nTotal++; if (!label[v]) label[v] = w; }
  });
  let top = "", topC = 0;
  for (const k in normMap) if (normMap[k] > topC) { topC = normMap[k]; top = label[k]; }
  const nTop = topC;
  const clarity = nTotal ? Math.round((100 * nTop) / nTotal) : 0;
  const steps = (o: string[]) => Object.fromEntries(o.map((x, i) => [x, Math.round((i * 100) / (o.length - 1))]));
  const parts: Record<PartKey, number> = {
    find: avgScale(rows, "f2", steps(F_FIND)),
    reach: avgScale(rows, "f3", steps(F_REACH)),
    contrib: avgScale(rows, "f4", steps(F_CONTRIB)),
    standing: avgScale(rows, "f5", steps(F_STAND)),
  };
  // Does this person believe people know what they do? Decides between Landmark/Mirage and Hidden Gem/Stranger.
  const sure = (selfParts(self).find((p) => p.key === "reach")?.v ?? 0) >= 50;
  const people = Math.round((parts.find + parts.reach + parts.contrib + parts.standing) / 4);
  const type: TypeKey = people < 35 ? "title" : clarity >= 50 ? (sure ? "landmark" : "gem") : (sure ? "mirage" : "stranger");
  const you = selfScore(self);
  const total = Math.round(0.75 * people + 0.25 * (100 - Math.abs(you - people)));
  const d = you - people;
  const gap = d > 15 ? `You rate yourself ${d} points higher than people do.` : d < -15 ? `People rate you ${-d} points higher than you do.` : "You see yourself almost exactly the way people do.";
  const gapMine = d > 15 ? `I rate myself ${d} points higher than people do.` : d < -15 ? `People rate me ${-d} points higher than I do.` : "I see myself almost exactly the way people do.";
  return {
    n: rows.length,
    words: rows.map((r) => s(r, "f1").slice(0, 60)).filter(Boolean),
    word: top || "nothing specific", topC,
    clarity, parts, type, people, you, total, gap, gapMine,
    could: rows.map((r) => s(r, "f6").slice(0, 80)).filter(Boolean),
    nTop, nTotal,
    dist: Object.fromEntries(Object.values(FRIEND_Q).map((f) => [f.k, tally(rows, f.k)])),
    wordCounts: Object.entries(normMap).sort((x, y) => y[1] - x[1]).slice(0, 12).map(([k, c]) => [label[k].slice(0, 60), c] as [string, number]),
  };
}

const clip = (x: string, n: number) => (x.length > n ? x.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : x);

// What the public card shows (no rater details)
export type PublicCard = { name: string; total: number; you: number; people: number; expected: string; word: string; words: string[]; type: string; n: number };
export function publicCard(name: string, self: Answers, R: RepResult): PublicCard {
  return { name, total: R.total, you: R.you, people: R.people, expected: clip(ownWords(self), 80), word: R.word, words: R.words, type: TYPES[R.type].name, n: R.n };
}
