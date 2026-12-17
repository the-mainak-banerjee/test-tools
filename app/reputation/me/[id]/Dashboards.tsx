"use client";
// The two Reputation Test dashboards:
// 1. SelfDashboard: right after the test, from the person's own answers.
// 2. CompareDashboard: once 3+ people answer, what I think next to what they said.
// Built to be scanned: one idea per block, details only for the signal you pick.
import { useState } from "react";
import type { Answers } from "@/lib/db";
import { LockIcon } from "@/components/PostKit";
import { PART_MAX, Q8_OPTS, TYPES, ownWords, type RepResult, type SelfItem } from "@/lib/reputation";
import { NONE } from "@/lib/myYear";
import { BANDS, TIER_LABEL, bandOf, overlap, pairs, scoreMath, selfSignals, theirSignals, type Tier } from "@/lib/repInsights";

const s = (a: Answers, k: string) => (typeof a[k] === "string" ? (a[k] as string).trim() : "");

/* ---------------- small visual pieces ---------------- */
export function Ring({ v, size = 64, stroke = 7, label }: { v: number; size?: number; stroke?: number; label?: React.ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className="ring" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="ring-bg" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="ring-fg"
          strokeDasharray={`${(c * Math.max(0, Math.min(100, v))) / 100} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <span className="ring-v">{label ?? v}</span>
    </span>
  );
}

const Pill = ({ tier }: { tier: Tier }) => <span className={"db-pill " + tier}>{TIER_LABEL[tier]}</span>;

const Arrow = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden><path d="M2 8h10M8 3.5 12.5 8 8 12.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" /></svg>
);

function BandScale({ v }: { v: number }) {
  const b = bandOf(v);
  return (
    <div className="db-scale" aria-label={`${v} out of 100: ${b.name}`}>
      <div className="dbs-track">
        {BANDS.map((x) => <span key={x.name} className={x.name === b.name ? "on" : ""} />)}
        <i style={{ left: `${v}%` }} />
      </div>
      <div className="dbs-labels">{BANDS.map((x) => <span key={x.name} className={x.name === b.name ? "on" : ""}>{x.name}</span>)}</div>
    </div>
  );
}

function Section({ kicker, title, sub, children, aside }: { kicker?: string; title: string; sub?: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="db-sec">
      <div className="db-sec-head">
        <div>
          {kicker && <p className="kicker-sm">{kicker}</p>}
          <h3>{title}</h3>
          {sub && <p className="db-sub">{sub}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

/* ---------------- Signal explorer: a list on the left, one signal in detail on the right ---------------- */
type ExItem = {
  key: string; label: string; v: number; tier: Tier; head: string; problem: string; fix: string; why?: string; asks: string;
  pts?: number; items?: SelfItem[]; dist?: [string, number][];
};

function Explorer({ items, locked }: { items: ExItem[]; locked?: boolean }) {
  const sorted = [...items].sort((x, y) => x.v - y.v);
  const [sel, setSel] = useState(sorted[0]?.key);
  const x = sorted.find((i) => i.key === sel) ?? sorted[0];
  if (!x) return null;
  const top = x.dist ? Math.max(1, ...x.dist.map((d) => d[1])) : 1;
  return (
    <div className={"ex" + (locked ? " is-locked" : "")} aria-hidden={locked}>
      <div className="ex-list" role="tablist" aria-label="Signals">
        {sorted.map((i) => (
          <button key={i.key} role="tab" aria-selected={i.key === x.key} className={"ex-item " + i.tier + (i.key === x.key ? " on" : "")} onClick={() => setSel(i.key)}>
            <span className="exi-top"><b>{i.label}</b><em>{locked ? "??" : i.pts !== undefined ? <>{i.pts}<small>/{PART_MAX}</small></> : i.v}</em></span>
            <span className="exi-bar"><i style={{ width: `${locked ? 50 : i.v}%` }} /></span>
            <span className="exi-tag">{TIER_LABEL[i.tier]}</span>
          </button>
        ))}
      </div>

      <div className="ex-panel" role="tabpanel">
        <div className="exp-head">
          <Ring v={x.v} size={76} stroke={8} label={x.pts} />
          <div>
            <p className="exp-label">{x.label} <Pill tier={x.tier} /></p>
            <h4>{x.head}</h4>
          </div>
        </div>
        <p className="exp-problem">{x.problem}</p>

        <div className="exp-fix">
          <span className="dbf-ico"><Arrow /></span>
          <div><small>Do this</small><p>{x.fix}</p></div>
        </div>

        <div className="exp-src">
          <p className="exp-q">{x.asks}</p>
          {x.items && (
            <ul className="exp-items">
              {x.items.map((it) => (
                <li key={it.q}>
                  <span><small>{it.q}{it.w > 1 && <em>counts {it.w}x</em>}</small><b>{it.a}</b></span>
                  <span className="dbr-bar" aria-label={`${Math.round(it.v)} of 100`}><i style={{ width: `${it.v}%` }} /></span>
                </li>
              ))}
            </ul>
          )}
          {x.dist && (
            <div className="exp-dist">
              {x.dist.slice(0, 5).map(([o, c]) => (
                <div key={o}><span>{o}</span><span className="dbr-bar"><i style={{ width: `${(c / top) * 100}%` }} /></span><b>{c}</b></div>
              ))}
            </div>
          )}
          {x.why && <p className="exp-why">How it&apos;s scored: {x.why}</p>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 1. My view ---------------- */
export function SelfDashboard({ answers, locked, onUnlock }: { answers: Answers; locked?: boolean; onUnlock?: () => void }) {
  const sig = selfSignals(answers);
  const m = scoreMath(sig);
  const w = m.weakest;

  return (
    <div className="db">
      {/* Hero */}
      <div className="db-hero">
        <div className="dbh-score">
          <p className="kicker-sm">My reputation, by my own answers</p>
          <div className="dbh-big">
            <Ring v={m.score} size={150} stroke={13} label={<><b>{m.score}</b><small>/100</small></>} />
            <div>
              <span className="band-tag">Band {m.bandNo} of {BANDS.length}</span>
              <p className="dbh-band">{m.band.name}</p>
            </div>
          </div>
          <p className="dbh-line wide">{m.band.line}</p>
          <BandScale v={m.score} />
        </div>

        <div className="dbh-why">
          <p className="kicker-sm">What the {m.score} is made of</p>
          <div className={"parts" + (locked ? " is-locked" : "")}>
            {sig.map((x) => (
              <div key={x.key} className={"part" + (!locked && x.key === w?.key ? " low" : "")}>
                <div className="part-t"><span>{x.label}</span><b>{locked ? "??" : x.pts}<small>/{PART_MAX}</small></b></div>
                <span className="part-bar"><i style={{ width: `${locked ? 50 : x.v}%` }} /></span>
                {!locked && <p>{x.line}</p>}
              </div>
            ))}
          </div>
          {locked ? (
            <div className="db-lock">
              <span className="ico"><LockIcon /></span>
              <span>See your four scores and the one thing to fix first.</span>
              <button className="btn" onClick={onUnlock}>Unlock free</button>
            </div>
          ) : w && (
            <p className="dbh-callout">
              {m.lift > 0
                ? <>You lost the most on <b>{w.label}</b>. Lift it to {m.target} and your score goes up by <mark>+{m.lift}</mark>.</>
                : <>All four scores are strong. <b>{w.label}</b> has the most room left.</>}
            </p>
          )}
        </div>
      </div>

      <Section kicker="In depth" title="Your four scores" sub="Pick one to see the answers behind it and what to do. Weakest first.">
        <Explorer items={sig} locked={locked} />
        {locked && (
          <div className="ex-unlock"><button className="btn" onClick={onUnlock}>Sign up free to see all four</button></div>
        )}
      </Section>

      {!locked && <OwnWords answers={answers} />}
    </div>
  );
}

// The three answers given in words, read back to the person.
function OwnWords({ answers }: { answers: Answers }) {
  const line = s(answers, "q6"), know = s(answers, "q8"), who = s(answers, "q8w");
  const named = (v: string) => (v && v !== NONE ? v : "");
  const helped = named(s(answers, "q9a")), knows = named(s(answers, "q9b"));
  const claimed = who === Q8_OPTS[2] || who === Q8_OPTS[3];
  return (
    <Section kicker="In your words" title="What you already have">
      <div className="own">
        <div className="own-c lead">
          <small>Me, without the title</small>
          <p className="own-q">&ldquo;{line}&rdquo;</p>
          <span>Try it as your LinkedIn headline. The people you ask will show if they&apos;d say the same.</span>
        </div>
        <div className="own-c">
          <small>Worth paying for</small>
          <p className="own-q">{know}</p>
          <span className={"own-tag" + (claimed ? " ok" : "")}>Who knows: {who.charAt(0).toLowerCase() + who.slice(1)}</span>
          <span>{claimed ? "People outside already know. Make it the first thing they say about you." : "An asset sitting unclaimed. Say it where strangers can hear it."}</span>
        </div>
        <div className="own-c">
          <small>Quiet help · only you see this</small>
          <p className="own-q">{helped || "No name yet"}</p>
          <span className={"own-tag" + (helped && knows ? " ok" : "")}>{!helped ? "Nobody named" : knows ? `${knows} knows you did it` : "Nobody else knows"}</span>
          <span>{!helped ? "Ask an old colleague what they remember you for." : knows ? `Ask ${knows} to write two lines about it.` : `Goodwill in one person, a reputation nowhere. Ask ${helped} if you can tell the story.`}</span>
        </div>
      </div>
    </Section>
  );
}

/* ---------------- 2. Me vs them ---------------- */
const PLAIN: Record<string, string> = {
  find: "Can people find my work?",
  reach: "Can people explain what I do?",
  contrib: "Do people credit me for helping?",
  standing: "Would people call me?",
};
const KIND = {
  blind: { tag: "Blind spot", line: "I rate myself higher than people do. They don't see this yet." },
  hidden: { tag: "Hidden strength", line: "People rate me higher than I do. A strength I'm not using." },
  aligned: { tag: "We agree", line: "People see this the same way I do." },
} as const;

export function CompareDashboard({ answers, R, name }: { answers: Answers; R: RepResult; name: string }) {
  const sig = selfSignals(answers);
  const pr = pairs(sig, R);
  const ts = theirSignals(R, name);
  const t = TYPES[R.type];
  const acc = 100 - Math.abs(R.you - R.people);
  const mine = ownWords(answers);
  const hit = mine ? R.wordCounts.some(([w]) => overlap(mine, w)) : false;
  const maxW = Math.max(1, ...R.wordCounts.map((w) => w[1]));
  const blind = pr.filter((p) => p.kind === "blind");
  const hidden = pr.filter((p) => p.kind === "hidden");
  const agree = pr.length - blind.length - hidden.length;

  return (
    <div className="db">
      {/* Hero */}
      <div className="db-hero">
        <div className="dbh-score">
          <p className="kicker-sm">My Reputation Score</p>
          <div className="dbh-big">
            <Ring v={R.total} size={150} stroke={13} label={<><b>{R.total}</b><small>/100</small></>} />
            <div>
              <p className="dbh-band">{t.name}</p>
              <p className="dbh-line">{t.line}</p>
            </div>
          </div>
          <BandScale v={R.total} />
        </div>
        <div className="dbh-why">
          <p className="kicker-sm">How {R.total} is worked out</p>
          <div className="db-sum">
            <div><b>{R.people}</b><span>What people think</span><small>× 75%</small></div>
            <em>+</em>
            <div><b>{acc}</b><span>How well you know yourself</span><small>× 25%</small></div>
            <em>=</em>
            <div className="tot"><b>{R.total}</b><span>Your score</span></div>
          </div>
          <p className="dbh-callout">
            You scored yourself <b>{R.you}</b>. People scored you <b>{R.people}</b>. {R.gap}
          </p>
        </div>
      </div>

      <Section kicker="Side by side" title="What I think vs what they said" sub="Each card asks one question. The grey bar is my answer, the blue bar is theirs.">
        <div className="vs-sum">
          <div className="vs-sum-n"><b>{agree}</b><span>of {pr.length}</span></div>
          <p>
            {agree === pr.length ? "You see yourself the way people see you on every question." : <>You and people agree on <b>{agree} of {pr.length}</b> questions.</>}
            {blind.length > 0 && <> <span className="vs-tag blind">{blind.length} blind {blind.length === 1 ? "spot" : "spots"}</span></>}
            {hidden.length > 0 && <> <span className="vs-tag hidden">{hidden.length} hidden {hidden.length === 1 ? "strength" : "strengths"}</span></>}
          </p>
        </div>
        <div className="vs-grid">
          {pr.map((p) => (
            <article key={p.key} className={"vs-card " + p.kind}>
              <header>
                <h4>{p.label}</h4>
                <span className={"vs-tag " + p.kind}>{KIND[p.kind].tag}</span>
              </header>
              <p className="vs-q">{PLAIN[p.key]}</p>
              <div className="vs-chart" aria-label={`Me ${p.you}, people ${p.people}`}>
                <div className="vs-col me"><span className="vs-plot"><span className="vs-bar" style={{ height: `${Math.max(3, p.you)}%` }}><b>{p.you}</b></span></span><small>Me</small></div>
                <div className="vs-col them"><span className="vs-plot"><span className="vs-bar" style={{ height: `${Math.max(3, p.people)}%` }}><b>{p.people}</b></span></span><small>People</small></div>
                <div className="vs-diff">
                  <em>{p.d === 0 ? "Same" : `${Math.abs(p.d)} ${Math.abs(p.d) === 1 ? "pt" : "pts"}`}</em>
                  <span>{p.d > 0 ? "you rate higher" : p.d < 0 ? "they rate higher" : ""}</span>
                </div>
              </div>
              <p className="vs-read">{KIND[p.kind].line}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section kicker="In depth" title="The four scores, by what people said" sub="Pick one to see their answers and what to do.">
        <Explorer items={ts} />
      </Section>

      <Section kicker="In their words" title={`What people say ${name} is known for`}>
        <div className="db-duo">
          <div className="db-tile">
            <div className="db-words">
              {R.wordCounts.map(([w, c]) => (
                <span key={w} className={w === R.word ? "top" : ""} style={{ fontSize: `${16 + (c / maxW) * 12}px` }}>{w}{c > 1 && <em>×{c}</em>}</span>
              ))}
            </div>
            <div className="db-checks">
              <p className={hit ? "ok" : "off"}><b>{hit ? "✓" : "✕"}</b><span><small>{hit ? "Matches how I describe myself" : "Nobody said what I say about myself"}</small>&ldquo;{mine || "not answered"}&rdquo;</span></p>
            </div>
          </div>
          <div className="db-tile tint">
            <small className="db-mini">How much they agree</small>
            <p className="db-agree"><b>{R.clarity}%</b><span>{R.nTop} of {R.nTotal} people used the same word{R.nTop > 1 ? `: "${R.word}"` : ""}.</span></p>
            {R.could.length > 0 && (
              <>
                <small className="db-mini" style={{ marginTop: 28 }}>What I could own, but don&apos;t yet</small>
                <ul className="db-quotes">{R.could.slice(0, 3).map((c, i) => <li key={i}>&ldquo;{c}&rdquo;</li>)}</ul>
              </>
            )}
          </div>
        </div>
      </Section>

    </div>
  );
}
