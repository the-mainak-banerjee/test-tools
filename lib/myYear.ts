// "My Year on LinkedIn": questions, personas, moves and the Mirror.
// ALL COPY HERE IS A DRAFT, edit freely.
import type { Answers, FriendResponse } from "./db";

export type Field = { k: string; label: string; ph?: string; optional?: boolean; max?: number; none?: string }; // none: a button that answers the field with "nobody"
// Stored when someone presses a field's "none" button.
export const NONE = "__none__";
export type Question = {
  k: string;
  type: "choice" | "multi" | "text" | "fields" | "slider";
  q: string;
  sub?: string;
  opts?: string[];
  ph?: string;
  max?: number;
  optional?: boolean;
  fields?: Field[];
  sameAs?: { key: string; label: string }; // "Same as my favourite post" shortcut
  other?: string; // choice only: adds an "Other" option with a text box (this is its placeholder)
  react?: (a: Answers) => string | null; // a short line shown after they answer
  lo?: string; hi?: string; // slider only: labels for 0 and 100
  optSub?: string[]; // choice only: a description next to each option
  then?: { k: string; label: string; opts: string[] }; // fields only: a choice asked under the fields
  minWords?: number; // text only
  level?: string; // small label on the right of the question number
  weight?: number; // hard questions: turns the screen dark and moves the progress bar by weight
  note?: string; foot?: string; // a tinted note under the answers, and a quiet line under the button
  wrapUp?: boolean; // not a numbered question (e.g. "your score is ready")
};

export const TOOL = {
  slug: "my-year",
  name: "My Year on LinkedIn",
  short: "Look back at your 2026 on LinkedIn, then find out if your audience saw the same year.",
  minutes: 3,
  // DUMMY link printed on every card so people can take the test themselves.
  // TODO: change to the real public URL before launch.
  cardUrl: "tsiproject.com/my-year",
};

// TODO: replace with the live LinkedIn Marathon page URL.
export const MARATHON = {
  name: "LinkedIn Marathon",
  url: "https://app.tsiproject.com/",
  starts: "2 January 2027",
  schedule: "Six Saturdays · 8–10 PM IST · live, online",
  price: "₹2,500 till 21 Dec, then ₹3,200",
  group: "Join with an accountability partner: 10% off when 2 or more of you sign up together.",
  credit: "Your fee counts towards the Personal Branding Cohort later.",
};

export const POSTING = [
  "I don't post yet",
  "Less than once a week",
  "1–2 times a week",
  "3–4 times a week",
  "5+ times a week",
];
export const OTHER = "Other";
export const LOVE = [
  "Stories",
  "Frameworks and how-tos",
  "Opinions and hot takes",
  "Results and behind-the-scenes",
  "Humour",
  "Honesty about struggles",
  OTHER,
];
export const RELATIONSHIPS = ["None yet", "1–5", "6–15", "16–50", "50+"];
export const BENEFITS = [
  "A job offer or interview call",
  "Clients or freelance work",
  "A speaking, podcast or media invite",
  "A collaboration or partnership",
  "A mentor or advisor",
  "Recognition at work",
  "A real network of people in my field",
  "Nothing yet, but I'm closer",
];
const NOTHING_YET = BENEFITS[BENEFITS.length - 1];

export const SELF_Q: Question[] = [
  { k: "posting", type: "choice", q: "How often do you post on LinkedIn?", sub: "On a normal week, honestly.", opts: POSTING },
  {
    k: "fav", type: "fields", q: "The post you're proudest of this year",
    sub: "Your favourite. Not the one that did best, the one you loved writing.",
    fields: [
      { k: "fav", label: "What was it about?", ph: "The one where I...", max: 120 },
      { k: "fav_url", label: "Link (optional)", ph: "https://www.linkedin.com/posts/...", optional: true },
    ],
  },
  {
    k: "best", type: "fields", q: "The post that did best",
    sub: "Most reach, reactions or comments.",
    sameAs: { key: "fav", label: "Same as my favourite post" },
    fields: [
      { k: "best", label: "What was it about?", ph: "The one about...", max: 120 },
      { k: "best_url", label: "Link (optional)", ph: "https://www.linkedin.com/posts/...", optional: true },
    ],
  },
  { k: "love", type: "choice", q: "What do you think your audience loves most about your posts?", sub: "Your best guess. Your friends will answer this too.", opts: LOVE, other: "What do they love most?" },
  { k: "relationships", type: "choice", q: "How many real relationships did LinkedIn bring you this year?", sub: "Not followers. People who now talk to you directly: in the comments, in DMs, or off LinkedIn on calls, coffees and WhatsApp.", opts: RELATIONSHIPS },
  {
    k: "person", type: "fields", q: "The one person you met through LinkedIn who mattered most",
    sub: "Optional. First name is enough.", optional: true,
    fields: [
      { k: "person", label: "First name", ph: "Priya", optional: true, max: 30 },
      { k: "person_why", label: "Why they mattered", ph: "She introduced me to...", optional: true, max: 140 },
    ],
  },
  { k: "benefits", type: "multi", q: "What professional benefits did LinkedIn bring you this year?", sub: "Pick all that apply.", opts: BENEFITS },
  { k: "lesson", type: "text", q: "Your biggest LinkedIn lesson this year", sub: "The thing you'd tell yourself in January.", ph: "I learned that...", max: 160 },
  { k: "knownFor", type: "text", q: "What do you want to be known for on LinkedIn?", sub: "In one line.", ph: "The person who...", max: 90 },
  { k: "change", type: "text", q: "The one thing you'll change about your LinkedIn strategy in 2027", sub: "This becomes your 2027 pledge.", ph: "In 2027 I will...", max: 140 },
  { k: "word", type: "text", q: "Your 2026 on LinkedIn in one word", sub: "The first word that comes to mind.", ph: "Brave", max: 24 },
  {
    k: "identity", type: "fields", q: "Last one: who's looking back?",
    sub: "So your friends know whose year they're answering about.",
    fields: [
      { k: "name", label: "Your name", ph: "Your name", max: 40 },
      { k: "linkedin", label: "LinkedIn profile URL (optional)", ph: "https://www.linkedin.com/in/...", optional: true },
    ],
  },
];

// ---------- reactions while answering ----------
// A short line that appears under a multiple-choice question once an option is
// picked (plus the "same post" tick and the person's name). DRAFT COPY, edit freely.
const typed = (a: Answers, k: string, min = 3) => (typeof a[k] === "string" && (a[k] as string).trim().length >= min ? (a[k] as string).trim() : "");

const REACT: Record<string, (a: Answers) => string | null> = {
  posting: (a) => ({
    [POSTING[0]]: "Everyone starts at zero. This could be the last year you stay quiet.",
    [POSTING[1]]: "A slow year. Quiet years usually hide the best ideas.",
    [POSTING[2]]: "A steady year. That's more than most people on LinkedIn ever manage.",
    [POSTING[3]]: "A busy year. You showed up more than most of your feed.",
    [POSTING[4]]: "A creator's year. That takes real discipline.",
  } as Record<string, string>)[a.posting as string] || null,
  best: (a) => (a.best === "__same__" ? "Your favourite was also your best. That's what finding your voice looks like." : null),
  love: (a) => ({
    [LOVE[0]]: "Stories are what people remember and retell. Let's see if your friends agree.",
    [LOVE[1]]: "Useful posts get saved and sent on. Let's see if your friends agree.",
    [LOVE[2]]: "A clear opinion is what makes people stop scrolling. Let's see if your friends agree.",
    [LOVE[3]]: "People love watching the work, not just the win. Let's see if your friends agree.",
    [LOVE[4]]: "Making a serious feed smile is a rare skill. Let's see if your friends agree.",
    [LOVE[5]]: "Honesty builds trust faster than anything. Let's see if your friends agree.",
    [OTHER]: "Something only you do. Let's see if your friends spot it too.",
  } as Record<string, string>)[a.love as string] || null,
  relationships: (a) => ({
    [RELATIONSHIPS[0]]: "Relationships come after visibility. That part is still ahead of you.",
    [RELATIONSHIPS[1]]: "A handful of real people. That's how every network starts.",
    [RELATIONSHIPS[2]]: "A real circle. That's worth more than any follower count.",
    [RELATIONSHIPS[3]]: "That's a community. LinkedIn worked for you this year.",
    [RELATIONSHIPS[4]]: "You're a connector. People clearly want to know you.",
  } as Record<string, string>)[a.relationships as string] || null,
  person: (a) => (typed(a, "person", 2) ? `Have you told ${typed(a, "person", 2)} they mattered this much?` : null),
  benefits: (a) => {
    const b = Array.isArray(a.benefits) ? (a.benefits as string[]) : [];
    const wins = b.filter((x) => x !== NOTHING_YET).length;
    if (!b.length) return null;
    if (!wins) return "Nothing yet isn't nothing. The groundwork you laid this year still counts.";
    return wins === 1 ? "One real win from LinkedIn this year. Most people can't say that." : `${wins} real wins from LinkedIn this year. Not bad at all.`;
  },
};
SELF_Q.forEach((q) => { q.react = REACT[q.k]; });

export function friendQ(name: string): Question[] {
  return [
    { k: "f_how", type: "choice", q: `How do you know ${name}?`, opts: ["Their posts show up in my feed", "I found them through a comment", "Someone shared their post with me", "We work together", "We're friends offline"] },
    { k: "f_known", type: "text", q: `What is ${name} known for on LinkedIn?`, sub: "A word or a short phrase.", ph: "Known for...", max: 60 },
    { k: "f_love", type: "choice", q: `What do you love most about ${name}'s posts?`, opts: LOVE, other: "What do you love most?" },
    { k: "f_post", type: "text", q: `One post of ${name}'s you still remember`, sub: "A few words is enough. Optional.", ph: "The one about...", optional: true, max: 100 },
    { k: "f_seen", type: "choice", q: `How often do you see ${name}'s posts?`, opts: ["All the time", "Sometimes", "Rarely"] },
    { k: "f_more", type: "text", q: `What should ${name} post more of in 2027?`, ph: "More of...", max: 80 },
    { k: "f_word", type: "text", q: `${name}'s 2026 on LinkedIn in one word`, ph: "Bold", max: 24 },
  ];
}

// ---------- personas ----------
export type Persona = { id: string; name: string; line: string };
export const PERSONAS: Record<string, Persona> = {
  starter: { id: "starter", name: "The One About to Begin", line: "I spent the year watching, learning and saving posts. 2027 is the year my audience finally hears from me." },
  connector: { id: "connector", name: "The Connector", line: "My posts are a door, not a stage. People don't just read me, they reach out." },
  quiet: { id: "quiet", name: "The Quiet Expert", line: "I post rarely, and people remember it when I do. Imagine what a steady rhythm will do." },
  storyteller: { id: "storyteller", name: "The Storyteller", line: "People stop scrolling for me because I make them feel something first and learn something second." },
  teacher: { id: "teacher", name: "The Teacher", line: "My posts get saved, not just liked. People come to me to get better at something." },
  contrarian: { id: "contrarian", name: "The Contrarian", line: "I say what others only think. Not everyone agrees, and that's exactly why they remember me." },
  builder: { id: "builder", name: "The Builder in Public", line: "I show the work, not just the win. People follow me to see what happens next." },
  stopper: { id: "stopper", name: "The Scroll Stopper", line: "I make a serious feed feel human. People share my posts because they make them smile." },
  original: { id: "original", name: "The Original", line: "My audience comes for something nobody else on their feed offers. That's the hardest thing to copy." },
  openbook: { id: "openbook", name: "The Open Book", line: "I post what others hide. That honesty is why people trust me." },
};
const LOVE_PERSONA: Record<string, string> = {
  [LOVE[0]]: "storyteller", [LOVE[1]]: "teacher", [LOVE[2]]: "contrarian",
  [LOVE[3]]: "builder", [LOVE[4]]: "stopper", [LOVE[5]]: "openbook", [OTHER]: "original",
};

const s = (a: Answers, k: string) => (typeof a[k] === "string" ? (a[k] as string).trim() : "");
const arr = (a: Answers, k: string) => (Array.isArray(a[k]) ? (a[k] as string[]) : []);

export function personaFor(a: Answers): Persona {
  const posting = s(a, "posting");
  const rel = s(a, "relationships");
  if (posting === POSTING[0]) return PERSONAS.starter;
  if (rel === "16–50" || rel === "50+") return PERSONAS.connector;
  if (posting === POSTING[1]) return PERSONAS.quiet;
  return PERSONAS[LOVE_PERSONA[s(a, "love")] || "storyteller"];
}

// The chosen option, or the typed text when "Other" was picked.
export function choiceLabel(a: Answers, k: string) {
  const v = s(a, k);
  return v === OTHER ? s(a, `${k}_other`) || OTHER : v;
}

export function samePost(a: Answers) {
  return s(a, "best") === "__same__" || (!!s(a, "fav") && s(a, "fav").toLowerCase() === s(a, "best").toLowerCase());
}

// ---------- 3 moves for 2027 ----------
export function movesFor(a: Answers): { title: string; body: string }[] {
  const out: { title: string; body: string }[] = [];
  const posting = s(a, "posting");
  const rel = s(a, "relationships");
  const known = s(a, "knownFor");

  if (known) out.push({ title: "I'll say it until people repeat it", body: `You want to be known for "${known}". Put it in your headline, your About section and in one of every three posts until people say it back to you.` });

  if (!samePost(a) && s(a, "best")) out.push({ title: "I'll turn my favourite into my format", body: `Your audience rewarded "${s(a, "best")}". Your heart picked "${s(a, "fav")}". Find where the two overlap and turn it into a series.` });
  else if (posting === POSTING[0] || posting === POSTING[1]) out.push({ title: "I'll own one day of the week", body: "One post on the same day every week beats bursts of five. Pick the day today and protect it like a meeting." });
  else out.push({ title: "I'll keep the rhythm and go deeper", body: "You already show up. Take your best-performing idea and turn it into a three-part series people wait for." });

  if (rel === RELATIONSHIPS[0] || rel === RELATIONSHIPS[1]) out.push({ title: "I'll turn readers into relationships", body: "Send three DMs a week to people who comment on your posts. Relationships, not reach, bring opportunities." });
  else if (arr(a, "benefits").includes(NOTHING_YET)) out.push({ title: "I'll make it easy to hire me", body: "Your network is there. Add one line to your headline saying who you help and how, so the opportunity knows where to go." });
  else out.push({ title: "I'll ask my network out loud", body: "You've built the relationships. Tell them what you want next in 2027. People can't refer you to something they don't know you want." });

  if (out.length < 3) out.push({ title: "I'll put my 2027 pledge where I see it daily", body: "Pin it, post it or put it on your wall. A public promise is harder to break." });
  return out.slice(0, 3);
}

// ---------- The Mirror ----------
export const MIN_FRIENDS = 1; // The Mirror opens from the first friend answer
export type Mirror = {
  n: number;
  loveTop: string;
  loveCount: number;
  loveMatch: boolean;
  loveTally: { opt: string; n: number }[];
  known: { text: string; who: string }[];
  words: { text: string; who: string }[];
  posts: { text: string; who: string }[];
  more: { text: string; who: string }[];
  seenOften: number; // % who see posts "All the time"
  match: { score: number; label: string; love: number; known: number; word: number }; // parts are % of friends who matched me; how well your view of yourself matches your friends'
};

// ---------- Audience match (the game score on the summary card) ----------
// Per friend: 50 pts if they picked what you guessed your audience loves,
// 30 if their "known for" shares a word with yours, 20 if they used your one word.
// DRAFT labels, edit freely.
const words = (x: string) => new Set(x.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4));
export function matchLabel(score: number) {
  if (score >= 80) return "Mind reader";
  if (score >= 55) return "Close, not quite";
  if (score >= 30) return "Plot twist";
  return "Total mystery";
}
function matchFor(self: Answers, responses: FriendResponse[]) {
  if (!responses.length) return { score: 0, label: "", love: 0, known: 0, word: 0 };
  const myLove = choiceLabel(self, "love").toLowerCase();
  const myKnown = words(s(self, "knownFor"));
  const myWord = s(self, "word").toLowerCase();
  let love = 0, known = 0, word = 0;
  responses.forEach((r) => {
    if (choiceLabel(r.answers, "f_love").toLowerCase() === myLove) love++;
    if ([...words(s(r.answers, "f_known"))].some((w) => myKnown.has(w))) known++;
    if (myWord && s(r.answers, "f_word").toLowerCase() === myWord) word++;
  });
  const n = responses.length;
  const pct = (x: number) => Math.round((x / n) * 100);
  const score = Math.round((love * 50 + known * 30 + word * 20) / n);
  return { score, label: matchLabel(score), love: pct(love), known: pct(known), word: pct(word) };
}

export function mirrorFor(self: Answers, responses: FriendResponse[]): Mirror {
  const who = (r: FriendResponse, i: number) => (r.showName && r.name ? r.name : `Friend ${i + 1}`);
  const tally: Record<string, number> = {};
  responses.forEach((r) => { const v = choiceLabel(r.answers, "f_love"); if (v) tally[v] = (tally[v] || 0) + 1; });
  const loveTally = Object.entries(tally).map(([opt, n]) => ({ opt, n })).sort((x, y) => y.n - x.n);
  const pick = (k: string) => responses.map((r, i) => ({ text: s(r.answers, k), who: who(r, i) })).filter((x) => x.text);
  const often = responses.filter((r) => s(r.answers, "f_seen") === "All the time").length;
  return {
    n: responses.length,
    loveTop: loveTally[0]?.opt || "",
    loveCount: loveTally[0]?.n || 0,
    loveMatch: (loveTally[0]?.opt || "").toLowerCase() === choiceLabel(self, "love").toLowerCase(),
    loveTally,
    known: pick("f_known"),
    words: pick("f_word"),
    posts: pick("f_post"),
    more: pick("f_more"),
    seenOften: responses.length ? Math.round((100 * often) / responses.length) : 0,
    match: matchFor(self, responses),
  };
}

export function firstName(a: Answers) {
  return (s(a, "name").split(/\s+/)[0] || "Your friend").slice(0, 30);
}
