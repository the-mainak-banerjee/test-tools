"use client";
// The two Reputation Test dashboards:
// 1. SelfDashboard: right after the test, from the person's own answers.
// 2. CompareDashboard: once 3+ people answer, what I think next to what they said.
// Built to be scanned: one idea per block, details only for the signal you pick.
import { useState } from "react";
import type { Answers } from "@/lib/db";
import { LockIcon } from "@/components/PostKit";
import { TYPES, type RepResult } from "@/lib/reputation";
import { BANDS, TIER_LABEL, bandOf, overlap, pairs, priorities, scoreMath, selfSignals, theirSignals, type Tier } from "@/lib/repInsights";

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
  key: string; label: string; v: number; tier: Tier; head: string; problem: string; fix: string; why: string; asks: string;
  said?: string; dist?: [string, number][];
};

function Explorer({ items, locked, saidLabel = "You said" }: { items: ExItem[]; locked?: boolean; saidLabel?: string }) {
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
            <span className="exi-top"><b>{i.label}</b><em>{locked ? "??" : i.v}</em></span>
            <span className="exi-bar"><i style={{ width: `${locked ? 50 : i.v}%` }} /></span>
            <span className="exi-tag">{TIER_LABEL[i.tier]}</span>
          </button>
        ))}
      </div>

      <div className="ex-panel" role="tabpanel">
        <div className="exp-head">
          <Ring v={x.v} size={76} stroke={8} />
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
          {x.said && <p className="exp-said"><small>{saidLabel}</small>&ldquo;{x.said}&rdquo;</p>}
          {x.dist && (
            <div className="exp-dist">
              {x.dist.slice(0, 5).map(([o, c]) => (
                <div key={o}><span>{o}</span><span className="dbr-bar"><i style={{ width: `${(c / top) * 100}%` }} /></span><b>{c}</b></div>
              ))}
            </div>
          )}
          <p className="exp-why">How it&apos;s scored: {x.why}</p>
        </div>
      </div>
    </div>
  );
}

function Plan({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className="db-steps">
      {steps.map((x, i) => (
        <li key={x.title}>
          <span className="dbp-n">0{i + 1}</span>
          <b>{x.title}</b>
          <p>{x.body}</p>
        </li>
      ))}
    </ol>
  );
}

/* ---------------- 1. My view ---------------- */
export function SelfDashboard({ answers, locked, onUnlock }: { answers: Answers; locked?: boolean; onUnlock?: () => void }) {
  const sig = selfSignals(answers);
  const m = scoreMath(sig);
  const want = s(answers, "s1");
  const expect = s(answers, "s2");
  const fear = s(answers, "s7");
  const match = want && expect ? overlap(want, expect) : null;
  const low = m.sorted.filter((x) => x.v < m.score).slice(0, 2);

  return (
    <div className="db">
      {/* Hero */}
      <div className="db-hero">
        <div className="dbh-score">
          <p className="kicker-sm">How I see my reputation</p>
          <div className="dbh-big">
            <Ring v={m.score} size={150} stroke={13} label={<><b>{m.score}</b><small>/100</small></>} />
            <div>
              <p className="dbh-band">{m.band.name}</p>
              <p className="dbh-line">{m.band.line}</p>
            </div>
          </div>
          <BandScale v={m.score} />
        </div>

        <div className="dbh-why">
          <p className="kicker-sm">What makes up your {m.score}</p>
          <div className={"db-bars" + (locked ? " is-locked" : "")} style={{ ["--avg-n" as string]: m.score / 100 }}>
            <span className="dbb-avg" aria-hidden><em>Your score {m.score}</em></span>
            {sig.map((x) => (
              <div key={x.key} className={"dbb-row" + (x.v < m.score ? " low" : "")}>
                <span className="dbb-l">{x.label}</span>
                <span className="dbb-track"><i style={{ width: `${locked ? 50 : x.v}%` }} /></span>
                <b>{locked ? "??" : x.v}</b>
              </div>
            ))}
          </div>
          {locked ? (
            <div className="db-lock">
              <span className="ico"><LockIcon /></span>
              <span>See what&apos;s holding your score back and how to fix it.</span>
              <button className="btn" onClick={onUnlock}>Unlock free</button>
            </div>
          ) : m.weakest && (
            <p className="dbh-callout">
              {low.length > 0 ? <><b>{low.map((x) => x.label).join(" and ")}</b> {low.length > 1 ? "pull" : "pulls"} your score down. </> : null}
              Lift <b>{m.weakest.label}</b> to 70 and your score goes up by <mark>+{m.lift}</mark>.
            </p>
          )}
        </div>
      </div>

      <Section kicker="In depth" title={`Your ${sig.length} signals`} sub="Pick a signal to see what it means and what to do about it. Weakest first.">
        <Explorer items={sig} locked={locked} />
        {locked && (
          <div className="ex-unlock"><button className="btn" onClick={onUnlock}>Sign up free to see all {sig.length}</button></div>
        )}
      </Section>

      {!locked && (
        <>
          <Section kicker="Your next 30 days" title="Start with these three">
            <Plan steps={m.sorted.slice(0, 3).map((x) => ({ title: `${x.label}: ${x.head.toLowerCase()}`, body: x.fix }))} />
          </Section>

          <Section kicker="Positioning" title="What you want vs what you expect">
            <div className="db-duo">
              <div className="db-tile">
                <div className="db-vs">
                  <div><small>I want to be known for</small><p>{want ? `“${want}”` : "(not answered)"}</p></div>
                  <div className="arrow" aria-hidden><Arrow /></div>
                  <div><small>A colleague would say</small><p>{expect ? `“${expect}”` : "(not answered)"}</p></div>
                </div>
                {match !== null && (
                  <p className={"db-match " + (match ? "ok" : "off")}>
                    <b>{match ? "These line up." : "These don't match yet."}</b>{" "}
                    {match ? "The answers from people will show if they really do." : "People can only repeat what you show them."}
                  </p>
                )}
              </div>
              {fear && (
                <div className="db-tile tint db-fear">
                  <small>Your quiet fear · only you see this</small>
                  <p className="dbf-q">&ldquo;{fear}&rdquo;</p>
                  <span>The answers from people will show if anyone actually thinks this.</span>
                </div>
              )}
            </div>
          </Section>
        </>
      )}
    </div>
  );
}

/* ---------------- 2. Me vs them ---------------- */
const PLAIN: Record<string, string> = {
  clarity: "Do people agree on what I do?",
  distinct: "Am I the first name they think of?",
  visibility: "Do they know what I'm good at?",
  trust: "Would they recommend me?",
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
  const todo = priorities(R, sig, name);
  const t = TYPES[R.type];
  const acc = 100 - Math.abs(R.you - R.people);
  const want = s(answers, "s1");
  const expect = s(answers, "s2");
  const hitWant = want ? R.wordCounts.some(([w]) => overlap(want, w)) : false;
  const hitExpect = expect ? R.wordCounts.some(([w]) => overlap(expect, w)) : false;
  const roles = Object.entries(R.dist.r5).sort((x, y) => y[1] - x[1]);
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
              <p className="vs-q">{PLAIN[p.key] ?? p.them}</p>
              <div className="vs-chart" aria-label={`Me ${p.you}, people ${p.people}`}>
                <div className="vs-col me"><span className="vs-plot"><span className="vs-bar" style={{ height: `${Math.max(3, p.you)}%` }}><b>{p.you}</b></span></span><small>Me</small></div>
                <div className="vs-col them"><span className="vs-plot"><span className="vs-bar" style={{ height: `${Math.max(3, p.people)}%` }}><b>{p.people}</b></span></span><small>People</small></div>
                <div className="vs-diff">
                  <em>{p.d === 0 ? "Same" : `${Math.abs(p.d)} pts`}</em>
                  <span>{p.d > 0 ? "you rate higher" : p.d < 0 ? "they rate higher" : ""}</span>
                </div>
              </div>
              <p className="vs-read">{KIND[p.kind].line}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section kicker="In depth" title="The four signals people gave you" sub="Pick a signal to see the answers behind it and what to do.">
        <Explorer items={ts} saidLabel="They said" />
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
              <p className={hitWant ? "ok" : "off"}><b>{hitWant ? "✓" : "✕"}</b><span><small>What I want to own</small>&ldquo;{want || "not answered"}&rdquo;</span></p>
              <p className={hitExpect ? "ok" : "off"}><b>{hitExpect ? "✓" : "✕"}</b><span><small>What I expected</small>&ldquo;{expect || "not answered"}&rdquo;</span></p>
            </div>
          </div>
          <div className="db-tile tint">
            <small className="db-mini">How they see my role</small>
            <div className="db-roles">
              {roles.map(([r, c]) => (
                <div key={r}><span>{r}</span><span className="dbr-bar"><i style={{ width: `${(c / R.n) * 100}%` }} /></span><b>{c}</b></div>
              ))}
            </div>
            {R.could.length > 0 && (
              <>
                <small className="db-mini" style={{ marginTop: 28 }}>What I could own, but don&apos;t yet</small>
                <ul className="db-quotes">{R.could.slice(0, 3).map((c, i) => <li key={i}>&ldquo;{c}&rdquo;</li>)}</ul>
              </>
            )}
          </div>
        </div>
      </Section>

      <Section kicker="Start here" title="Your three priorities">
        <Plan steps={todo} />
      </Section>
    </div>
  );
}
