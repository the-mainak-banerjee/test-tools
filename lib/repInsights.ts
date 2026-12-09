// The Reputation Test dashboards: why each number is what it is, what it means, and how to move it.
// Pure functions over the answers and the computed result, so both dashboards stay in sync.
import type { Answers } from "./db";
import { R2_OPTS, R3_OPTS, R4_OPTS, S3_OPTS, S4_OPTS, S8_OPTS, type RepResult } from "./reputation";

const s = (a: Answers, k: string) => (typeof a[k] === "string" ? (a[k] as string).trim() : "");
const num = (a: Answers, k: string) => { const v = s(a, k); return v === "" ? null : Number(v); };

export type Tier = "strong" | "mid" | "gap";
export const tierOf = (v: number): Tier => (v >= 70 ? "strong" : v >= 40 ? "mid" : "gap");
export const TIER_LABEL: Record<Tier, string> = { strong: "Strength", mid: "Room to grow", gap: "Biggest gap" };

// ---------- overall bands ----------
export const BANDS = [
  { from: 0, to: 24, name: "Invisible", line: "Outside your team, almost no one could say what you do." },
  { from: 25, to: 49, name: "Thin", line: "A few people know your work. Most opportunities never reach you." },
  { from: 50, to: 74, name: "Known, but blurry", line: "People know you, but not for one clear thing. Blurry gets skipped." },
  { from: 75, to: 100, name: "Strong", line: "People can name what you do and come to you for it." },
];
export const bandOf = (v: number) => BANDS.find((b) => v >= b.from && v <= b.to) ?? BANDS[0];

// ---------- self signals ----------
export type SelfSignal = {
  key: string; label: string; asks: string; v: number; tier: Tier;
  said: string;      // what they answered
  why: string;       // how the answer became the number
  head: string;      // the problem in a few words
  problem: string;   // what this number means for them
  fix: string;       // one concrete action
};

type Copy = Record<Tier, { head: string; problem: string; fix: string }>;

const CLARITY: Copy = {
  strong: { head: "You feel clearly known", problem: "You believe people can say what you do in one line. The risk is assuming it without checking.", fix: "Write your one line down now. When answers come in, check people use the same words." },
  mid: { head: "Known for an area, not one thing", problem: "People likely know your area, but not the one thing you're best at. \"Good at marketing\" doesn't get you called.", fix: "Finish this line and put it in your LinkedIn headline: \"I help [who] with [one problem].\"" },
  gap: { head: "Even you aren’t sure what you’re known for", problem: "If you aren't sure what you're known for, the people around you aren't either. Vague gets forgotten.", fix: "Pick one problem you've solved three or more times. Use it to introduce yourself for the next month." },
};
const OPPORTUNITY: Copy = {
  strong: { head: "Opportunities find you", problem: "You expect opportunities to find you. That only lasts while new people keep hearing your name.", fix: "Tell two people outside your team what kind of work you want next." },
  mid: { head: "On the list, not at the top", problem: "You're on the list, but not at the top. Work goes to the first name people think of, and that isn't reliably you.", fix: "Tell 5 people this month the exact opportunity you want. People can't refer what they don't know you want." },
  gap: { head: "Work goes to easier names", problem: "Opportunities in your field go to someone else by default. Not because they're better. Because they're easier to name.", fix: "List 10 people who hear about opportunities first. Have one useful conversation with two of them a week." },
};
const REACH: Copy = {
  strong: { head: "Your work travels", problem: "Your work travels beyond your company. That network protects you if your job changes.", fix: "Make it a system, not luck: one public post a week about what you're working on." },
  mid: { head: "Word of mouth only", problem: "Your reputation travels by word of mouth. It moves slowly and stops when those people move on.", fix: "Share one piece of your work a week outside your company: a lesson, a result, a before-and-after." },
  gap: { head: "Your reputation stays inside your job", problem: "If you left your company tomorrow, most of what people know about your work would stay behind.", fix: "Pick 10 people outside your company. Reconnect with one a week and tell them what you're working on." },
};
const PROOF: Copy = {
  strong: { head: "Lots of public proof", problem: "You show your work in public often. The risk is spreading it across too many topics.", fix: "Check your last 10 posts or talks. Do they all point to the same thing? Cut what doesn't." },
  mid: { head: "Not enough public proof yet", problem: "You've shown your work in public, but not often enough for people to connect it to your name.", fix: "One public piece a week for 8 weeks. Small is fine: one lesson from this week's work." },
  gap: { head: "No public proof of your work", problem: "There is no public evidence of your work. People can only vouch for what they've seen.", fix: "Write one post this week about a problem you solved at work. That's proof number one." },
};
const AIPROOF: Copy = {
  strong: { head: "People pick you, not just your output", problem: "You believe people choose you, not just your output. That's judgement and trust, the parts AI can't copy.", fix: "Make it visible: share how you decide, not just what you delivered." },
  mid: { head: "Partly replaceable by AI", problem: "Part of your value sits in tasks AI is getting good at. Trust in your judgement is what protects you.", fix: "Note 3 calls only you would have made at work this month. Those are what to talk about." },
  gap: { head: "Your tasks feel replaceable", problem: "You think your tasks could be replaced. Tasks can be. A reputation for judgement in one area is much harder to replace.", fix: "Move from doing the task to owning the outcome, and let people see you own it." },
};

export function selfSignals(a: Answers): SelfSignal[] {
  const out: SelfSignal[] = [];
  const add = (key: string, label: string, asks: string, v: number | null, said: string, why: string, copy: Copy) => {
    if (v === null || Number.isNaN(v)) return;
    const tier = tierOf(v);
    out.push({ key, label, asks, v, tier, said, why, ...copy[tier] });
  };
  const s6 = num(a, "s6");
  add("clarity", "Clarity", "How clear is your reputation to others?", s6, `${s6 ?? 0} on the slider`, "Your own slider answer, used as it is.", CLARITY);

  const s3 = s(a, "s3"); const i3 = S3_OPTS.indexOf(s3);
  add("opportunity", "Opportunity", "Would someone think of you first for a great opportunity?", i3 >= 0 ? i3 * 50 : null, s3, `"${s3}" scores ${i3 * 50}. "${S3_OPTS[2]}" scores 100.`, OPPORTUNITY);

  const s4 = s(a, "s4"); const i4 = S4_OPTS.indexOf(s4); const v4 = Math.round((i4 * 100) / 3);
  add("reach", "Reach", "How many people outside your company know your work?", i4 >= 0 ? v4 : null, s4, `This answer is step ${i4 + 1} of 4, so it scores ${v4}. "Many" scores 100.`, REACH);

  const s8 = s(a, "s8"); const i8 = S8_OPTS.indexOf(s8); const v8 = Math.round(((3 - i8) * 100) / 3);
  add("proof", "Proof", "How often did you publish, present or teach outside work?", i8 >= 0 ? v8 : null, `${s8} in 12 months`, `"${s8}" scores ${v8}. "More than ten" scores 100.`, PROOF);

  const s5 = num(a, "s5");
  add("ai", "AI-proof", "Would people still choose you if AI could do your tasks?", s5, `${s5 ?? 0} on the slider`, "Your own slider answer, used as it is.", AIPROOF);
  return out;
}

// What would move the score most, and what it takes to reach the next band.
export function scoreMath(sig: SelfSignal[]) {
  const n = sig.length || 1;
  const score = Math.round(sig.reduce((t, x) => t + x.v, 0) / n);
  const sorted = [...sig].sort((x, y) => x.v - y.v);
  const weakest = sorted[0];
  const strongest = sorted[sorted.length - 1];
  const lift = weakest ? Math.max(0, Math.round((70 - weakest.v) / n)) : 0;
  const band = bandOf(score);
  const next = BANDS.find((b) => b.from > score);
  return { score, n, weakest, strongest, lift, band, next, toNext: next ? next.from - score : 0, sorted };
}

// ---------- want vs expected ----------
const STOP = new Set("a an the and or of for to in on at with my me i im i'm is are be as by that this it they their them people person someone who what work good great very really just about".split(" "));
const words = (x: string) => x.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
export function overlap(x: string, y: string) {
  const A = new Set(words(x));
  return words(y).some((w) => A.has(w) || [...A].some((a) => a.startsWith(w.slice(0, 5)) || w.startsWith(a.slice(0, 5))));
}

// ---------- you vs them ----------
export type Pair = { key: string; label: string; me: string; them: string; you: number; people: number; d: number; kind: "blind" | "hidden" | "aligned"; read: string };

export function pairs(sig: SelfSignal[], R: RepResult): Pair[] {
  const by = (k: string) => sig.find((x) => x.key === k)?.v;
  const defs: [string, string, string, string, number | undefined, number][] = [
    ["clarity", "Clarity", "How clear I think I am", "How much people agree on what I do", by("clarity"), R.clarity],
    ["distinct", "First name called", "How likely I think I'm called first", "How often I'm their first name", by("opportunity"), R.distinct],
    ["visibility", "Known for my skill", "How much of my work is public", "How well they know what I'm good at", by("proof"), R.visibility],
    ["trust", "Trust", "How sure I am they'd still pick me", "Whether they'd stake their name on me", by("ai"), R.trust],
  ];
  return defs.filter((d) => d[4] !== undefined).map(([key, label, me, them, you, people]) => {
    const d = (you as number) - people;
    const kind = d >= 10 ? "blind" : d <= -10 ? "hidden" : "aligned";
    const read = kind === "blind"
      ? `You rate this ${d} points higher than people do. This is a blind spot: you feel it, they don't see it yet.`
      : kind === "hidden"
        ? `People rate this ${-d} points higher than you do. A hidden strength you aren't using.`
        : "You and people see this about the same.";
    return { key, label, me, them, you: you as number, people, d, kind, read };
  });
}

// ---------- their four signals ----------
export type TheirSignal = { key: string; label: string; asks: string; v: number; tier: Tier; dist: [string, number][]; why: string; head: string; problem: string; fix: string };

const SHORT: Record<string, string> = { "Yes without hesitation": "No hesitation", "Yes with some": "With some" };
const order = (opts: string[], d: Record<string, number>) => opts.map((o) => [SHORT[o] ?? o, d[o] || 0] as [string, number]);

export function theirSignals(R: RepResult, name: string): TheirSignal[] {
  const n = R.n;
  const C: Copy = {
    strong: { head: "People agree on your word", problem: `Most people describe you the same way. That's rare, and it's what makes you easy to recommend.`, fix: `Use their word in your headline and intro. Say "${R.word}" before people have to.` },
    mid: { head: "Several versions of you", problem: "People see a few different versions of you. Each one is weaker than one clear version.", fix: "Pick the one word you want to own and repeat it everywhere for 8 weeks: headline, posts, intros." },
    gap: { head: "Your reputation is scattered", problem: "Almost everyone used a different word. Your reputation is scattered, so nobody repeats the same thing about you.", fix: "Choose one thing to be known for. Every post and intro for the next 2 months points to it." },
  };
  const V: Copy = {
    strong: { head: "They know your strengths", problem: "People know what you're good at. That's what makes them able to refer you.", fix: "Give them something to share: one clear result a month they can point to." },
    mid: { head: "They half-know your strengths", problem: "People have a rough idea of your strengths, but they couldn't explain it to someone else.", fix: "After your next win, tell people what you did and how. One short post or message is enough." },
    gap: { head: "Your work is out of sight", problem: "People don't really know what you're good at. Your work happens where they can't see it.", fix: "Show one piece of work a week: before and after, the problem and how you solved it." },
  };
  const D: Copy = {
    strong: { head: "You’re the first name", problem: "You're the first name people think of. Protect it by staying specific.", fix: "Say no to work that blurs what you're known for." },
    mid: { head: "One name among a few", problem: "You're one of a few names. When people pick, it's a coin toss between you and others.", fix: "Find the angle no one else in your circle owns, and talk about that angle only." },
    gap: { head: "Someone else gets called first", problem: "When people need someone like you, they think of someone else first.", fix: "Be specific. \"Product manager\" is a crowd. \"The PM who fixes onboarding\" is a name." },
  };
  const T: Copy = {
    strong: { head: "They’d stake their name on you", problem: "People would put their name behind you. That's the strongest signal in the whole test.", fix: "Ask two of them for a written recommendation while it's fresh." },
    mid: { head: "They’d recommend you, with doubts", problem: "People would recommend you, with some hesitation. Usually that's because they haven't seen enough of your work.", fix: "Close the hesitation with proof: share results, not just activity." },
    gap: { head: "They’re unsure about recommending you", problem: "People aren't sure they'd recommend you. Often it's not your work, it's that they don't know it well.", fix: "Start with the people who answered. Show them one thing you're proud of, in detail." },
  };
  const mk = (key: string, label: string, asks: string, v: number, dist: [string, number][], why: string, copy: Copy): TheirSignal => ({ key, label, asks, v, tier: tierOf(v), dist, why, ...copy[tierOf(v)] });
  return [
    mk("clarity", "Clarity", `What is ${name} known for?`, R.clarity, R.wordCounts, `${R.nTop} of ${R.nTotal} people used the same word. That's ${R.clarity}%.`, C),
    mk("visibility", "Visibility", `Do you know what ${name} is good at?`, R.visibility, order(R3_OPTS, R.dist.r3), `"Very" scores 100, "Somewhat" 55, "Not really" 0. Average of ${n} answers.`, V),
    mk("distinct", "Distinctiveness", `Would ${name} be the first name you thought of?`, R.distinct, order(R2_OPTS, R.dist.r2), `"First" scores 100, "One of a few" 60, "Probably not" 20. Average of ${n} answers.`, D),
    mk("trust", "Trust", `Would you put your name behind ${name}?`, R.trust, order(R4_OPTS, R.dist.r4), `"Without hesitation" scores 100, "With some" 60, "Not sure" 15. Average of ${n} answers.`, T),
  ];
}

// The three things to do first, weakest first, blind spots before everything else.
export function priorities(R: RepResult, sig: SelfSignal[], name: string) {
  const ts = theirSignals(R, name).sort((x, y) => x.v - y.v);
  const blind = pairs(sig, R).filter((p) => p.kind === "blind").sort((x, y) => y.d - x.d);
  const out: { title: string; body: string }[] = [];
  const used = new Set<string>();
  if (blind[0]) {
    const t = ts.find((x) => x.key === blind[0].key);
    used.add(blind[0].key);
    out.push({ title: `Close your blind spot: ${blind[0].label.toLowerCase()}`, body: `You think ${blind[0].you}, they say ${blind[0].people}. ${t?.fix ?? "Show people the work you think they already know."}` });
  }
  for (const t of ts) { if (out.length >= 3) break; if (!used.has(t.key)) { used.add(t.key); out.push({ title: `Lift your ${t.label.toLowerCase()} from ${t.v}`, body: t.fix }); } }
  return out.slice(0, 3);
}
