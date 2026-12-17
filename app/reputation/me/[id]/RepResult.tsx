"use client";
import { SelfProof } from "@/components/Proof";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Answers } from "@/lib/db";
import { MIN_RESPONSES, REP, TYPES, firstName, publicCard, selfScore, type RepResult as R } from "@/lib/reputation";
import { scoreMath, selfSignals } from "@/lib/repInsights";
import { RepMarathon } from "../../MarathonPromo";
import { getOwned, getSession, setSession, REP_OWNED } from "@/lib/local";
import { LABEL, QuestionCard, ScoreCard } from "../../RepCards";
import { CompareDashboard, SelfDashboard } from "./Dashboards";
import { DEMO_ANSWERS, DEMO_RESPONSES } from "@/lib/repDemo";
import { compute } from "@/lib/reputation";

type Data = {
  id: string; code: string; answers: Answers; name: string; shared: boolean;
  signedUp: boolean; email: string | null; responses: number; result: R | null;
};

// Sample result for reviewers: hard-coded, never touches the API.
function demoData(): Data {
  return {
    id: "sample", code: "sample", answers: DEMO_ANSWERS, name: "Ananya", shared: true,
    signedUp: true, email: "sample", responses: DEMO_RESPONSES.length, result: compute(DEMO_ANSWERS, DEMO_RESPONSES),
  };
}

export default function RepResult({ id, demo }: { id: string; demo?: boolean }) {
  const [raw, setData] = useState<Data | null>(null);
  const [state, setState] = useState<"loading" | "missing" | "ok">("loading");
  const token = useRef<string | null>(null);
  const signupRef = useRef<HTMLInputElement>(null);
  const [asked, setAsked] = useState(false); // used Copy link / WhatsApp / DM
  const [posted, setPosted] = useState(false);
  const [view, setView] = useState<"them" | "me">("them");

  // TEMPORARY (POC): the scorecard only counts as unlocked while this browser is "signed in".
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  useEffect(() => {
    const read = () => setSessionEmail(getSession()?.email ?? null);
    read();
    window.addEventListener("sip:session", read);
    return () => window.removeEventListener("sip:session", read);
  }, []);

  useEffect(() => {
    try {
      setAsked(localStorage.getItem(`sip:reputation:asked:${id}`) === "1");
      setPosted(localStorage.getItem(`sip:reputation:posted:${id}`) === "1");
    } catch {}
  }, [id]);
  const mark = (k: "asked" | "posted") => {
    (k === "asked" ? setAsked : setPosted)(true);
    try { localStorage.setItem(`sip:reputation:${k}:${id}`, "1"); } catch {}
  };

  const load = useCallback(async () => {
    if (!token.current) return;
    const res = await fetch(`/api/reputation/${id}?token=${encodeURIComponent(token.current)}`, { cache: "no-store" });
    if (!res.ok) { setState("missing"); return; }
    setData(await res.json()); setState("ok");
  }, [id]);

  useEffect(() => {
    if (demo) { setData(demoData()); setState("ok"); return; }
    token.current = getOwned(REP_OWNED).find((o) => o.id === id)?.token || null;
    if (!token.current) { setState("missing"); return; }
    load();
    const t = setInterval(load, 8000); // new answers show up on their own
    return () => clearInterval(t);
  }, [id, load, demo]);

  // Signed in on this browser and this browser owns the run: link the run to that account,
  // so a signed-in owner never sees their own result locked.
  const linking = useRef(false);
  useEffect(() => {
    if (demo || !raw || !sessionEmail || !token.current || linking.current) return;
    if (raw.signedUp && raw.email === sessionEmail) return;
    linking.current = true;
    fetch(`/api/reputation/${id}/signup`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: token.current, email: sessionEmail, consent: false }) })
      .then(() => load()).finally(() => { linking.current = false; });
  }, [raw, sessionEmail, id, load, demo]);

  if (state === "loading") return <div className="spinner" aria-label="Loading" />;
  if (state === "missing" || !raw) {
    return (
      <section className="hero narrow">
        <h1 className="h2">This scorecard isn&apos;t on this device</h1>
        <p className="lede">Results are saved in the browser you took the test in. Open it there, or take the test again.</p>
        <Link className="btn" href="/reputation" style={{ marginTop: 24 }}>Take the test →</Link>
      </section>
    );
  }

  const signed = demo || (raw.signedUp && !!sessionEmail && sessionEmail === raw.email);
  const data = { ...raw, signedUp: signed, result: signed ? raw.result : null };
  const a = data.answers;
  const n = data.responses;
  const ready = n >= MIN_RESPONSES;
  const R = data.result;
  const name = firstName(a);
  const raterLink = typeof window === "undefined" ? "" : demo ? `${window.location.origin}/reputation/preview` : `${window.location.origin}/reputation/r/${data.code}`;
  const focusSignup = () => { signupRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); signupRef.current?.focus({ preventScroll: true }); };
  const score = selfScore(a);
  const weakest = scoreMath(selfSignals(a)).weakest;

  const head = R
    ? <>People who know your work see you as <b>{TYPES[R.type].name}</b>. Here is what they said and how it compares with your own answers.</>
    : ready
      ? <>{n} people have answered. Your scorecard is ready. Sign up free to open it.</>
      : <>What your own answers say about your reputation. The other half comes from people who know your work.</>;

  return (
    <section className="result wrap">
      {demo && (
        <div className="demo-bar">
          <span className="demo-tag">Sample result</span>
          <p>This is made-up data, so you can see everything the test gives you. Nothing here is real.</p>
          <Link className="btn" href="/reputation">Take the test yourself →</Link>
        </div>
      )}
      <header className="result-head">
        <div>
          <p className="eyebrow">{LABEL}</p>
          <h1 className="h2">{R ? `${name}'s reputation` : `${name}, this is where you stand.`}</h1>
          <p className="lede">{head}</p>
        </div>
        <Checklist steps={[
          { label: "Answer your questions", done: true },
          { label: "Ask people who know you", done: asked || n > 0, href: "#ask" },
          { label: `Get ${MIN_RESPONSES} answers`, done: ready, href: "#ask", note: ready ? undefined : `${Math.min(n, MIN_RESPONSES)} of ${MIN_RESPONSES} in` },
          { label: "Share your score card", done: posted, href: "#share" },
        ]} />
      </header>

      {!ready && <AskPanel n={n} link={raterLink} name={name} onAsked={() => mark("asked")} first />}

      {R ? (
        <>
          <div className="db-tabs" role="tablist" aria-label="Dashboard view">
            <button role="tab" aria-selected={view === "them"} className={view === "them" ? "on" : ""} onClick={() => setView("them")}>Me vs them <small>{n} answers</small></button>
            <button role="tab" aria-selected={view === "me"} className={view === "me" ? "on" : ""} onClick={() => setView("me")}>My own view <small>from my answers</small></button>
          </div>
          {view === "them" ? <CompareDashboard answers={a} R={R} name={name} /> : <><SelfDashboard answers={a} /><ShareQuestion score={score} /></>}
        </>
      ) : (
        <>
          <SelfDashboard answers={a} locked={!data.signedUp} onUnlock={focusSignup} />
          <div className="db-sec-head" style={{ marginTop: 72 }}>
            <div>
              <p className="kicker-sm" style={{ color: "var(--accent)" }}>The other half</p>
              <h3>{ready ? "Your full scorecard is ready" : "Now see if people agree"}</h3>
              <p className="db-sub">This is how you see yourself. Once {MIN_RESPONSES} people answer, a second dashboard compares it with what they say.</p>
            </div>
          </div>
          <div className={"rep-half" + (data.signedUp ? " one" : "")}>
            <Waiting n={n} ready={ready} signedUp={data.signedUp} onUnlock={focusSignup} score={score} />
            {!data.signedUp && <SignupPanel id={id} token={token.current!} inputRef={signupRef} onDone={load} ready={ready} />}
          </div>
          <ShareQuestion score={score} />
        </>
      )}

      {ready && <AskPanel n={n} link={raterLink} name={name} onAsked={() => mark("asked")} />}

      {R && <ShareScore demo={demo} data={data} R={R} token={token.current!} onPosted={() => mark("posted")} onSaved={load} />}

      <RepMarathon weakest={data.signedUp ? weakest : undefined} />
    </section>
  );
}

/* ---------------- Progress checklist ---------------- */
function Checklist({ steps }: { steps: { label: string; done: boolean; href?: string; note?: string }[] }) {
  const now = steps.findIndex((x) => !x.done);
  const pct = now < 0 ? 100 : (now / steps.length) * 100 + 2;
  return (
    <nav className="stepper" aria-label="Your progress" style={{ ["--cols" as string]: steps.length }}>
      <div className="stp-track" aria-hidden><i style={{ width: `${pct}%` }} /></div>
      <ol>
        {steps.map((x, i) => {
          const state = x.done ? "done" : i === now ? "now" : "todo";
          const inner = (
            <>
              <span className="stp-dot">{x.done ? "✓" : ""}</span>
              <span className="stp-n">0{i + 1}</span>
              <span className="stp-l">{x.label}</span>
              <span className="stp-s">{x.note ?? (state === "done" ? "Done" : state === "now" ? "You are here" : "Next")}</span>
            </>
          );
          return <li key={x.label} className={state}>{x.href ? <a href={x.href}>{inner}</a> : <a aria-disabled>{inner}</a>}</li>;
        })}
      </ol>
    </nav>
  );
}

/* ---------------- Rater link ---------------- */
function AskPanel({ n, link, name, onAsked, first }: { n: number; link: string; name: string; onAsked: () => void; first?: boolean }) {
  const [copied, setCopied] = useState(false);
  const msg = `I'm testing how clearly my professional reputation comes across. Would you take a minute, anonymously? ${link}`;
  const copy = async (text: string) => { onAsked(); try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {} };
  const left = Math.max(0, MIN_RESPONSES - n);
  return (
    <div className={"next-step" + (first ? "" : " later")} id="ask">
      <div className="ns-head">
        {first && <p className="eyebrow">Your next step</p>}
        <h3>{first ? "Ask people who know your work" : "Ask more people who know your work"}</h3>
        {first && <p className="small muted" style={{ marginTop: 6 }}>{left} more {left === 1 ? "answer" : "answers"} to open your scorecard. Answers are anonymous.</p>}
        <Link className="ns-preview" href="/reputation/preview">Preview what they see →</Link>
      </div>
      <div className="ns-do">
        <div className="linkbox">
          <input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Your rater link" />
          <button onClick={() => copy(link)}>{copied ? "Copied" : "Copy link"}</button>
        </div>
        <div className="btn-row">
          <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener" onClick={onAsked}>WhatsApp</a>
          <a className="btn btn--ghost" href={`https://www.linkedin.com/messaging/compose/?body=${encodeURIComponent(msg)}`} target="_blank" rel="noopener" onClick={onAsked}>LinkedIn DM</a>
          <span className="ns-count">{n >= MIN_RESPONSES ? `${n} answered` : `${n} of ${MIN_RESPONSES} answered`}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Waiting for answers / locked scorecard ---------------- */
function Waiting({ n, ready, signedUp, onUnlock, score }: { n: number; ready: boolean; signedUp: boolean; onUnlock: () => void; score: number }) {
  return (
    <div className="panel">
      <p className="eyebrow" style={{ marginBottom: 8 }}>Your scorecard</p>
      <h3>{ready ? "Ready to open." : n === 0 ? "Waiting for the first answer." : "Almost there."}</h3>
      <p className="muted" style={{ marginTop: 8 }}>
        {ready
          ? "Your most-used word, the gap between what you expected and what they said, your reputation type, the four signals and your Reputation Score."
          : `It opens when ${MIN_RESPONSES} people have answered. This page updates on its own as answers come in.`}
      </p>
      <div className="rep-meter" aria-label={`${n} of ${MIN_RESPONSES} answers`}>
        {Array.from({ length: MIN_RESPONSES }).map((_, i) => <span key={i} className={i < n ? "on" : ""} />)}
      </div>
      <p className="small muted" style={{ marginTop: 8 }}>{Math.min(n, MIN_RESPONSES)} of {MIN_RESPONSES} answers in{n > MIN_RESPONSES ? ` (${n} in total)` : ""}</p>
      {!ready && <SelfProof score={score} />}
      {ready && !signedUp && <button className="btn" style={{ marginTop: 14 }} onClick={onUnlock}>Unlock my scorecard</button>}
    </div>
  );
}

/* ---------------- Sign-up (email only) ---------------- */
function SignupPanel({ id, token, inputRef, onDone, ready }: { id: string; token: string; inputRef: React.RefObject<HTMLInputElement | null>; onDone: () => void; ready: boolean }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const res = await fetch(`/api/reputation/${id}/signup`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, email, consent }) });
    if (!res.ok) { setErr((await res.json().catch(() => ({}))).error || "Something went wrong."); setBusy(false); return; }
    setSession(email.trim().toLowerCase());
    onDone();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  return (
    <form className="panel dark" onSubmit={submit}>
      <p className="eyebrow" style={{ marginBottom: 8, color: "var(--clay)" }}>Free</p>
      <h3>{ready ? "Open your scorecard" : "Save your scorecard"}</h3>
      <p className="muted" style={{ marginTop: 8 }}>
        {ready
          ? "Sign up free to see what people really think: your word, your gap, your type and your Reputation Score."
          : "Sign up free now and your scorecard opens the moment the third answer comes in."}
      </p>
      <label className="field" style={{ marginTop: 18 }}>
        <span style={{ color: "var(--night-muted)" }}>Email</span>
        <input ref={inputRef} className="input" type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="check">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>Email me about programmes and sessions from The Second Income Project. Unsubscribe any time.</span>
      </label>
      {err && <p className="err">{err}</p>}
      <button className="btn" style={{ marginTop: 14, width: "100%" }} disabled={busy}>{busy ? "Saving..." : ready ? "Open my scorecard →" : "Save my scorecard →"}</button>
      <p className="small" style={{ marginTop: 10, color: "var(--night-muted)" }}>POC: no email is sent. Sign-up is saved locally.</p>
    </form>
  );
}

/* ---------------- Post the question, not the score ---------------- */
function ShareQuestion({ score }: { score: number }) {
  const [copied, setCopied] = useState(false);
  const link = typeof window === "undefined" ? "" : `${window.location.origin}/reputation`;
  const text = `You lose your job today. How many people call you within 30 days, without you asking anyone?\n\nI had to answer that honestly. I scored ${score} out of 100 on ${LABEL}.\n\nNine questions, four minutes. Try it and tell me your number: ${link}`;
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {} };
  return (
    <section className="db-sec">
      <div className="db-sec-head">
        <div>
          <p className="kicker-sm">Share</p>
          <h3>Post the question, not the score</h3>
        </div>
      </div>
      <div className="post-year-grid" style={{ marginTop: 0 }}>
        <div className="sum-wrap"><QuestionCard score={score} /></div>
        <div className="panel">
          <h3>Suggested caption</h3>
          <textarea className="input post-text" readOnly value={text} rows={9} aria-label="Suggested caption" />
          <div className="btn-row" style={{ marginTop: 12 }}>
            <button className="btn" onClick={copy}>{copied ? "Copied" : "Copy caption"}</button>
            <a className="btn btn--ghost" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`} target="_blank" rel="noopener">LinkedIn</a>
            <a className="btn btn--ghost" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener">WhatsApp</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Score card + sharing ---------------- */
function ShareScore({ data, R, token, onPosted, onSaved, demo }: { data: Data; R: R; token: string; onPosted: () => void; onSaved: () => void; demo?: boolean }) {
  const [name, setName] = useState(data.name || firstName(data.answers));
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);
  const cardLink = typeof window === "undefined" ? "" : demo ? `${window.location.origin}/reputation/sample` : `${window.location.origin}/reputation/c/${data.code}`;
  const card = publicCard(name.trim(), data.answers, R);
  const text = `I took ${LABEL}. People who know my work scored my reputation ${R.people}/100. I scored myself ${R.you}. My Reputation Score: ${R.total}.\n\nWhat would people say about you when you're not in the room? Find out: ${cardLink}`;

  async function makeShareable() {
    if (demo) { setStatus("This is a sample, so nothing is saved."); return; }
    setBusy(true); setStatus("Saving...");
    const res = await fetch(`/api/reputation/${data.id}/card`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, name }) }).catch(() => null);
    setBusy(false);
    if (!res || !res.ok) { setStatus("Couldn't save. Try again."); return; }
    setStatus("Saved. Your card is ready to share."); onSaved();
  }

  return (
    <section className="post-year" id="share">
      <p className="eyebrow">Your score card</p>
      <h2 className="h2">Your Reputation Score: {R.total}/100</h2>
      <p className="lede" style={{ marginTop: 8 }}>It blends what people think of you (75%) with how accurately you see yourself (25%).</p>
      <div className="post-year-grid">
        <div className="sum-wrap">
          <ScoreCard c={card} file="reputation-score-card" dlBelow onSaved={onPosted} />
        </div>
        <div className="panel">
          <h3>Share it</h3>
          <label className="field" style={{ marginTop: 14 }}>
            <span>Name on your card</span>
            <input className="input" maxLength={40} placeholder="Your name, as it should appear" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <p className="small muted">Only people with your card link can see it. It shows your name, the scores, how you describe yourself and the words people used. Who rated you stays private.</p>
          <div className="btn-row" style={{ marginTop: 14, alignItems: "center" }}>
            <button className="btn" disabled={busy} onClick={makeShareable}>{data.shared ? "Update my card" : "Make my card shareable →"}</button>
            {status && <span className="small muted">{status}</span>}
          </div>
          {data.shared && (
            <div style={{ marginTop: 20 }}>
              <p className="kicker-sm">Your card link</p>
              <div className="linkbox">
                <input readOnly value={cardLink} onFocus={(e) => e.target.select()} aria-label="Your card link" />
                <a href={cardLink} target="_blank" rel="noopener" className="lb-open">Open</a>
              </div>
              <textarea className="input post-text" readOnly value={text} rows={6} aria-label="Post text" />
              <div className="btn-row" style={{ marginTop: 12 }}>
                <button className="btn" onClick={async () => { onPosted(); try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {} }}>{copied ? "Copied" : "Copy post"}</button>
                <a className="btn btn--ghost" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(cardLink)}`} target="_blank" rel="noopener" onClick={onPosted}>LinkedIn</a>
                <a className="btn btn--ghost" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener" onClick={onPosted}>WhatsApp</a>
                <a className="btn btn--ghost" href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener" onClick={onPosted}>X</a>
              </div>
            </div>
          )}
          <p className="small muted" style={{ marginTop: 16 }}>{R.n} responses · updates on its own</p>
        </div>
      </div>
    </section>
  );
}

