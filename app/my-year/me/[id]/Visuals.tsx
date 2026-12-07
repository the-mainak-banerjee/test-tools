"use client";
// Code-drawn visuals for the My Year cards. Everything is built from the person's own answers,
// sized in cqi so it scales with the card and exports cleanly to the 1200 x 1200 PNG.
import { POSTING } from "@/lib/myYear";

// Small stable hash so the same answers always draw the same pattern.
function seed(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
}

/* 1. Word card: a faint 2026 behind, twelve months along the bottom. */
export function YearBack() {
  return <span className="v-year" aria-hidden>2026</span>;
}
export function Months() {
  return (
    <div className="v-months" aria-hidden>
      {"JFMAMJJASOND".split("").map((m, i) => <span key={i}><i />{m}</span>)}
    </div>
  );
}

/* 2. Rhythm: 52 weeks, filled at their posting rate. */
const RATE = [
  { fill: 0, lo: 0, hi: 0 },
  { fill: 0.35, lo: 0.35, hi: 0.6 },
  { fill: 0.85, lo: 0.4, hi: 0.75 },
  { fill: 0.95, lo: 0.6, hi: 0.95 },
  { fill: 1, lo: 0.8, hi: 1 },
];
export function Weeks({ posting, name }: { posting: string; name: string }) {
  const r = RATE[Math.max(0, POSTING.indexOf(posting))] || RATE[0];
  const rnd = seed(name + posting);
  return (
    <div className="v-weeks" aria-label="52 weeks of posting">
      {Array.from({ length: 52 }).map((_, i) => {
        const on = rnd() < r.fill;
        const o = on ? r.lo + (r.hi - r.lo) * rnd() : 0;
        return <i key={i} style={on ? { opacity: o } : undefined} className={on ? "on" : ""} />;
      })}
    </div>
  );
}

/* 3. Favourite vs best: icons for "I loved" and "They loved". */
export function HeartIcon() {
  return <svg className="v-ico" viewBox="0 0 24 24" aria-hidden><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor" /></svg>;
}
export function ChartIcon() {
  return <svg className="v-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 18l5-6 4 3 7-9" /><path d="M15 6h5v5" /></svg>;
}

/* 4. Persona: one emblem per persona, plus a rarity bar. */
const P: Record<string, React.ReactNode> = {
  starter: <><path d="M12 3c3 2 5 6 5 10l-5 4-5-4c0-4 2-8 5-10z" /><circle cx="12" cy="10" r="1.8" /><path d="M8 17l-2 4M16 17l2 4" /></>,
  connector: <><circle cx="6" cy="7" r="2.4" /><circle cx="18" cy="7" r="2.4" /><circle cx="12" cy="18" r="2.4" /><path d="M8 8.5l2.6 7.5M16 8.5l-2.6 7.5M8.4 7h7.2" /></>,
  quiet: <><circle cx="12" cy="12" r="2.2" /><path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9M4.6 4.6a10.4 10.4 0 0 0 0 14.8M19.4 4.6a10.4 10.4 0 0 1 0 14.8" /></>,
  storyteller: <><path d="M3 5.5c3-1 6-1 9 1 3-2 6-2 9-1V19c-3-1-6-1-9 1-3-2-6-2-9-1z" /><path d="M12 6.5V20" /></>,
  teacher: <><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></>,
  contrarian: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  builder: <><rect x="3" y="14" width="8" height="7" /><rect x="13" y="14" width="8" height="7" /><rect x="8" y="6" width="8" height="7" /></>,
  stopper: <><circle cx="12" cy="12" r="9" /><path d="M8 14.5c1 1.5 2.4 2.2 4 2.2s3-.7 4-2.2" /><path d="M9 9.5h.01M15 9.5h.01" /></>,
  original: <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" />,
  openbook: <><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /><path d="M9 11h6" /></>,
};
export function Emblem({ id }: { id: string }) {
  return (
    <span className="v-emblem" aria-hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{P[id] || P.original}</svg>
    </span>
  );
}
export function Rarity({ pct }: { pct: number }) {
  return <div className="v-rarity" aria-hidden><i style={{ width: `${Math.max(3, Math.min(100, pct))}%` }} /></div>;
}

/* 5. The person who mattered: two people joined by a line. */
export function Link2({ me, them }: { me: string; them: string }) {
  const ini = (x: string) => (x.trim()[0] || "?").toUpperCase();
  return (
    <div className="v-link" aria-hidden>
      <span>{ini(me)}</span><i /><span className="them">{ini(them)}</span>
    </div>
  );
}

/* 6. Lesson: a big quote mark and January to December. */
export function QuoteMark() {
  return <span className="v-quote" aria-hidden>&ldquo;</span>;
}
export function JanDec() {
  return <div className="v-jandec" aria-hidden><span>Jan</span><i /><span>Dec</span></div>;
}

/* 7. Pledge: a 2027 stamp. */
export function Stamp() {
  return (
    <span className="v-stamp" aria-hidden>
      <svg viewBox="0 0 100 100">
        <defs><path id="v-stamp-c" d="M50 50 m-35 0 a35 35 0 1 1 70 0 a35 35 0 1 1 -70 0" /></defs>
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <text fontSize="9.5" fontWeight="800" letterSpacing="2" fill="currentColor"><textPath href="#v-stamp-c" textLength="214" lengthAdjust="spacing">PLEDGED · SIGNED · PLEDGED · SIGNED ·</textPath></text>
        <text x="50" y="57" textAnchor="middle" fontSize="19" fontWeight="900" fill="currentColor">2027</text>
      </svg>
    </span>
  );
}

/* 11. Their words: a small word cloud, repeated words bigger. */
export function WordCloud({ words }: { words: string[] }) {
  const tally = new Map<string, { w: string; n: number }>();
  words.forEach((w) => { const k = w.trim().toLowerCase(); if (!k) return; const t = tally.get(k); if (t) t.n++; else tally.set(k, { w: w.trim(), n: 1 }); });
  const list = [...tally.values()].sort((a, b) => b.n - a.n).slice(0, 7);
  const max = Math.max(1, ...list.map((x) => x.n));
  // Biggest in the middle so the cloud looks centred.
  const order = list.map((_, i) => i).sort((a, b) => Math.abs(a - list.length / 2) - Math.abs(b - list.length / 2));
  const placed = order.map((i) => list[i]);
  return (
    <div className="v-cloud">
      {placed.map((x, i) => (
        <span key={x.w + i} className={x.n === max ? "top" : ""} style={{ fontSize: `${4 + (x.n / max) * 4.5}cqi` }}>{x.w}</span>
      ))}
    </div>
  );
}
