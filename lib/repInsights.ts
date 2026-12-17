// The Reputation Test dashboards: why each number is what it is, what it means, and how to move it.
// Pure functions over the answers and the computed result, so both dashboards stay in sync.
import type { Answers } from "./db";
import { FRIEND_Q, selfParts, type PartKey, type RepResult, type SelfItem } from "./reputation";


export type Tier = "strong" | "mid" | "gap";
export const tierOf = (v: number): Tier => (v >= 70 ? "strong" : v >= 40 ? "mid" : "gap");
export const TIER_LABEL: Record<Tier, string> = { strong: "Strength", mid: "Room to grow", gap: "Biggest gap" };

// ---------- overall bands ----------
export const BANDS = [
  { from: 0, to: 24, name: "Invisible", line: "Outside your team, almost nobody could say what you do. Your work is real, but your name is not attached to it." },
  { from: 25, to: 49, name: "Known internally", line: "Inside your company you are trusted. Outside it, almost nobody can name what you are good at. If you left, the reputation would stay behind." },
  { from: 50, to: 74, name: "Known in your industry", line: "A real circle outside your company knows your work. It would travel with you, but it isn't wide yet." },
  { from: 75, to: 100, name: "Known by name", line: "People you have never met know what you do. The reputation is yours, not your employer's." },
];
export const bandOf = (v: number) => BANDS.find((b) => v >= b.from && v <= b.to) ?? BANDS[0];

// ---------- the four self scores ----------
export type SelfSignal = {
  key: PartKey; label: string; asks: string; line: string;
  pts: number;       // out of 25
  v: number; tier: Tier; // the same score out of 100
  items: SelfItem[]; // the answers behind it
  head: string;      // the problem in a few words
  problem: string;   // what this number means for them
  fix: string;       // one concrete action
};

type Copy = Record<Tier, { head: string; problem: string; fix: string }>;

const ASKS: Record<PartKey, string> = {
  find: "Can a stranger find your work in your own name?",
  reach: "Do people outside your company know what you do?",
  contrib: "Do the people you helped name you as the reason?",
  standing: "If the job went today, who would call?",
};
const COPY: Record<PartKey, Copy> = {
  find: {
    strong: { head: "Strangers can find your work", problem: "Someone who hears your name finds your own work, and it's recent.", fix: "Check your last 10 posts or talks all point to the same thing. Cut what doesn't." },
    mid: { head: "You can be found, but only partly", problem: "A search for you turns up something, but not enough to show what you really know.", fix: "Share one lesson from your work every week for 8 weeks, with your name on it." },
    gap: { head: "Almost nothing to find", problem: "Years of work, and almost nothing in your own name that a stranger can find.", fix: "Write one post this week about a problem you solved. That's the first thing people will find." },
  },
  reach: {
    strong: { head: "Your name travels without your company", problem: "People outside know what you do and come to you for it.", fix: "Tell two of them what kind of work you want next." },
    mid: { head: "Known in a small circle", problem: "Some people outside know your work. The circle is too small to bring work reliably.", fix: "Reconnect with one person outside your company a week. Tell them what you're working on." },
    gap: { head: "They know the company, not you", problem: "When people reach out, it's for your employer. What you know stays inside the building.", fix: "Put the thing you know in your headline, in plain words. Then tell 5 people outside work." },
  },
  contrib: {
    strong: { head: "People credit you by name", problem: "You helped people, they say so, and others know it.", fix: "Ask two of them for a written recommendation while it's fresh." },
    mid: { head: "Remembered by a few", problem: "Some people would name you as the reason. Most of your help is still invisible.", fix: "Ask one person you helped to tell the story in public, or ask if you can." },
    gap: { head: "You help quietly, and it stays quiet", problem: "You may have helped people. Almost none of them would name you as the reason.", fix: "Message one person you helped. Ask what changed for them, and write it down." },
  },
  standing: {
    strong: { head: "You would not need to look", problem: "If the job went, the phone would ring. That's the closest thing to real reputation.", fix: "Keep those people close. Speak to five of them every quarter, before you need to." },
    mid: { head: "A few people would call", problem: "Some calls would come. You'd have options, but not many.", fix: "List the 10 people most likely to call. Talk to two of them a week." },
    gap: { head: "The phone would stay quiet", problem: "If the job went today, you'd be starting almost from zero. Most people only find out when it happens.", fix: "Write down 10 people who'd want to know you're available. Speak to one this week." },
  },
};

export function selfSignals(a: Answers): SelfSignal[] {
  return selfParts(a).map((p) => {
    const tier = tierOf(p.v);
    return { key: p.key, label: p.label, asks: ASKS[p.key], line: p.line, pts: p.pts, v: p.v, tier, items: p.items, ...COPY[p.key][tier] };
  });
}

// Which score to fix first, and how much it would move the total.
const GOOD = 18; // out of 25
export function scoreMath(sig: SelfSignal[]) {
  const score = sig.reduce((t, x) => t + x.pts, 0);
  const sorted = [...sig].sort((x, y) => x.pts - y.pts);
  const weakest = sorted[0];
  const lift = weakest ? Math.max(0, GOOD - weakest.pts) : 0;
  const band = bandOf(score);
  return { score, weakest, lift, target: GOOD, band, bandNo: BANDS.indexOf(band) + 1, sorted };
}

// ---------- want vs expected ----------
const STOP = new Set("a an the and or of for to in on at with my me i im i'm is are be as by that this it they their them people person someone who what work good great very really just about".split(" "));
const words = (x: string) => x.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
export function overlap(x: string, y: string) {
  const A = new Set(words(x));
  return words(y).some((w) => A.has(w) || [...A].some((a) => a.startsWith(w.slice(0, 5)) || w.startsWith(a.slice(0, 5))));
}

// ---------- you vs them ----------
export type Pair = { key: PartKey; label: string; you: number; people: number; d: number; kind: "blind" | "hidden" | "aligned" };

// The same four scores, from my answers and from theirs.
export function pairs(sig: SelfSignal[], R: RepResult): Pair[] {
  return sig.map((x) => {
    const people = R.parts[x.key];
    const d = x.v - people;
    const kind = d >= 10 ? "blind" : d <= -10 ? "hidden" : "aligned";
    return { key: x.key, label: x.label, you: x.v, people, d, kind };
  });
}

// ---------- what people said, score by score ----------
export type TheirSignal = { key: PartKey; label: string; asks: string; v: number; tier: Tier; dist: [string, number][]; why: string; head: string; problem: string; fix: string };

const THEIR: Record<PartKey, Copy> = {
  find: {
    strong: { head: "People see your work", problem: "Most people have seen something you wrote, shared or said in the last year.", fix: "Keep the rhythm, and keep it on one topic so it adds up to one thing." },
    mid: { head: "People see you now and then", problem: "People have seen your work once or twice. Not often enough to connect it to your name.", fix: "One public piece a week for 8 weeks. Small is fine: one lesson from this week's work." },
    gap: { head: "People haven't seen your work", problem: "Most people haven't seen anything from you in a year. They can only repeat what they've seen.", fix: "Write one post this week about a problem you solved. Send it to the people who answered." },
  },
  reach: {
    strong: { head: "People can explain what you do", problem: "Most people could explain your work to a stranger. That's what makes a referral possible.", fix: "Give them the words: one line about what you do, the same everywhere." },
    mid: { head: "People roughly know what you do", problem: "People have a rough idea, but they'd struggle to explain it to someone else.", fix: "Finish this line and use it everywhere: \"I help [who] with [one problem].\"" },
    gap: { head: "People can't explain what you do", problem: "Most people couldn't tell a stranger what you do. Referrals stop right there.", fix: "Pick one problem you've solved three or more times. Introduce yourself with it for a month." },
  },
  contrib: {
    strong: { head: "People credit you for helping", problem: "People say you helped them, or someone they know. That's the strongest proof there is.", fix: "Ask two of them for a written recommendation while it's fresh." },
    mid: { head: "Your help is heard of, not seen", problem: "People have heard you help, but few have seen it first hand.", fix: "Tell one story of someone you helped, with their permission." },
    gap: { head: "People don't know you help", problem: "Most people don't know you've helped anyone. Quiet help stays quiet.", fix: "Message one person you helped. Ask what changed for them, and ask if you can share it." },
  },
  standing: {
    strong: { head: "People would call you", problem: "If your job went, most of these people would call. That's real standing.", fix: "Keep it warm: speak to five of them every quarter, before you need to." },
    mid: { head: "Some people would call", problem: "A few people would call. The rest like you, but wouldn't think of you first.", fix: "Tell the people who answered what work you want next. People can't refer what they don't know." },
    gap: { head: "Few people would call", problem: "If your job went today, most of these people wouldn't call. They like you, but you're not top of mind.", fix: "Write down 10 people who'd want to know you're available. Speak to one this week." },
  },
};
const ASK_THEM: Record<PartKey, (n: string) => string> = {
  find: (n) => `Have you seen anything ${n} wrote, shared or spoke about?`,
  reach: (n) => `Could you explain what ${n} does to a stranger?`,
  contrib: (n) => `Has ${n} helped your career, or someone's you know?`,
  standing: (n) => `If ${n} lost their job, would you call within 30 days?`,
};
const LABELS: Record<PartKey, string> = { find: "Findability", reach: "Reach beyond employer", contrib: "Contribution", standing: "Standing" };

export function theirSignals(R: RepResult, name: string): TheirSignal[] {
  return (Object.keys(FRIEND_Q) as PartKey[]).map((key) => {
    const f = FRIEND_Q[key];
    const v = R.parts[key];
    const tier = tierOf(v);
    const dist = f.opts.map((o) => [o, R.dist[f.k]?.[o] || 0] as [string, number]);
    const why = `Each answer scores by its position: "${f.opts[0]}" is 0, "${f.opts[f.opts.length - 1]}" is 100. Average of ${R.n} answers.`;
    return { key, label: LABELS[key], asks: ASK_THEM[key](name), v, tier, dist, why, ...THEIR[key][tier] };
  });
}
