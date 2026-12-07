"use client";
import { SelfProof } from "@/components/Proof";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Answers } from "@/lib/db";
import { Carousel, LockIcon, PostCard, Sig, fit } from "@/components/PostKit";
import { MIN_RESPONSES, TYPES, aiLine, firstName, publicCard, selfParts, selfScore, selfVerdict, selfVerdictMe, type RepResult as R } from "@/lib/reputation";
import { CohortCard } from "../../CohortCard";
import { getOwned, getSession, setSession, REP_OWNED } from "@/lib/local";
import { LABEL, ScoreCard, SelfCard } from "../../RepCards";

type Data = {
  id: string; code: string; answers: Answers; name: string; shared: boolean;
  signedUp: boolean; email: string | null; responses: number; result: R | null;
};
const s = (a: Answers, k: string) => (typeof a[k] === "string" ? (a[k] as string).trim() : "");

export default function RepResult({ id }: { id: string }) {
  const [raw, setData] = useState<Data | null>(null);
  const [state, setState] = useState<"loading" | "missing" | "ok">("loading");
  const token = useRef<string | null>(null);
  const signupRef = useRef<HTMLInputElement>(null);
  const [asked, setAsked] = useState(false); // used Copy link / WhatsApp / DM
  const [posted, setPosted] = useState(false);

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
    token.current = getOwned(REP_OWNED).find((o) => o.id === id)?.token || null;
    if (!token.current) { setState("missing"); return; }
    load();
    const t = setInterval(load, 8000); // new answers show up on their own
    return () => clearInterval(t);
  }, [id, load]);

  // Signed in on this browser and this browser owns the run: link the run to that account,
  // so a signed-in owner never sees their own result locked.
  const linking = useRef(false);
  useEffect(() => {
    if (!raw || !sessionEmail || !token.current || linking.current) return;
    if (raw.signedUp && raw.email === sessionEmail) return;
    linking.current = true;
    fetch(`/api/reputation/${id}/signup`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: token.current, email: sessionEmail, consent: false }) })
      .then(() => load()).finally(() => { linking.current = false; });
  }, [raw, sessionEmail, id, load]);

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

  const signed = raw.signedUp && !!sessionEmail && sessionEmail === raw.email;
  const data = { ...raw, signedUp: signed, result: signed ? raw.result : null };
  const a = data.answers;
  const n = data.responses;
  const ready = n >= MIN_RESPONSES;
  const R = data.result;
  const name = firstName(a);
  const raterLink = typeof window !== "undefined" ? `${window.location.origin}/reputation/r/${data.code}` : "";
  const focusSignup = () => { signupRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); signupRef.current?.focus({ preventScroll: true }); };
  const score = selfScore(a);

  const head = R
    ? <>People who know your work see you as <b>{TYPES[R.type].name}</b>. Here is your full scorecard, card by card. Download any card to post it.</>
    : ready
      ? <>{n} people have answered. Your scorecard is ready. Sign up free to open it.</>
      : data.signedUp
        ? <>Your score from your own answers is only half the picture: the other half comes from the people who know your work. Your scorecard opens when {MIN_RESPONSES} of them answer.</>
        : <>Your score from your own answers is only half the picture: the other half comes from the people who know your work. Your scorecard opens when {MIN_RESPONSES} of them answer.</>;

  return (
    <section className="result wrap">
      <header className="result-head">
        <div>
          <p className="eyebrow">{LABEL}</p>
          <h1 className="h2">{R ? `${name}'s reputation` : "This is how you see you."}</h1>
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
        <Scorecard data={data} R={R} />
      ) : (
        <div className={"rep-stack" + (ready ? " ready" : "")}>
          <div className="rep-self">
            <SelfCard name={name} score={score} verdict={selfVerdictMe(score)} parts={selfParts(a)} locked={!data.signedUp} onUnlock={focusSignup} />
            <div className={"panel rep-detail" + (data.signedUp ? "" : " is-locked")}>
              <p className="eyebrow" style={{ marginBottom: 8 }}>What you think</p>
              <h3>Your self-score: {score}/100</h3>
              <p className="muted" style={{ marginTop: 6 }}>{selfVerdict(score)}</p>
              {!data.signedUp && (
                <div className="rep-lockline">
                  <span className="ico"><LockIcon /></span>
                  <span>See what makes up your score: clarity, opportunity, reach, proof and how AI-proof you are.</span>
                  <button className="btn" onClick={focusSignup}>Unlock</button>
                </div>
              )}
              <div className="rep-bars" aria-hidden={!data.signedUp}>
                {selfParts(a).map((p) => (
                  <div key={p.label}>
                    <div className="rb-top"><b>{p.label}</b><span>{data.signedUp ? p.v : "??"}</span></div>
                    <p className="small muted">{p.desc}</p>
                    <div className="rb-track"><i style={{ width: `${data.signedUp ? p.v : 50}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={"duo" + (data.signedUp ? " solo" : "")}>
            <Waiting n={n} ready={ready} signedUp={data.signedUp} onUnlock={focusSignup} score={score} />
            {!data.signedUp && <SignupPanel id={id} token={token.current!} inputRef={signupRef} onDone={load} ready={ready} />}
          </div>
        </div>
      )}

      {ready && <AskPanel n={n} link={raterLink} name={name} onAsked={() => mark("asked")} />}

      {R && <ShareScore data={data} R={R} token={token.current!} onPosted={() => mark("posted")} onSaved={load} />}

      <RepCohort answers={a} R={R} />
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
  const msg = `I'm testing how clearly my professional reputation comes across. Would you take 30 seconds, anonymously? ${link}`;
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
          <span className="ns-count">{n} of {MIN_RESPONSES} answered{name ? "" : ""}</span>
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

/* ---------------- The full scorecard ---------------- */
function Scorecard({ data, R }: { data: Data; R: R }) {
  const a = data.answers;
  const t = TYPES[R.type];
  const expected = s(a, "s2");
  const signals: [string, string, number][] = [
    ["Clarity", "How much people agree on what I do", R.clarity],
    ["Visibility", "Whether people know me well enough to say", R.visibility],
    ["Distinctiveness", "Whether I'm the first name called", R.distinct],
    ["Trust", "Whether people stake their name on me", R.trust],
  ];
  const ai = aiLine(a);
  return (
    <>
      <Carousel autoplay label="Your scorecard, card by card">
        <PostCard tone="" file="reputation-word">
          <p className="kicker">{LABEL}</p>
          <div className="grow">
            <p className="body">What people say I&apos;m known for</p>
            <p className="big" style={{ ...fit(`“${R.word}”`, 140, 12), color: "var(--lime)" }}>&ldquo;{R.word}&rdquo;</p>
            <p className="body">{R.topC} of {R.n} people described me this way.</p>
          </div>
          <Sig label={LABEL} />
        </PostCard>

        <PostCard tone="blue" file="reputation-gap">
          <p className="kicker">The gap</p>
          <div className="grow">
            <div className="vs">
              <div><small>I expected them to say</small><p>{expected ? `“${expected}”` : "(I didn't say)"}</p></div>
              <div className="hl"><small>They actually said</small><p>&ldquo;{R.word}&rdquo;</p></div>
            </div>
          </div>
          <Sig label={LABEL} />
        </PostCard>

        <PostCard tone="yellow" file="reputation-type">
          <p className="kicker">My reputation type</p>
          <div className="grow">
            <p className="body">People who know my work see me as</p>
            <p className="big" style={fit(t.name, 140, 12)}>{t.name}</p>
            <p className="body">{t.me}</p>
          </div>
          <Sig label={LABEL} />
        </PostCard>

        <PostCard tone="" extra="sum-card st-white" file="reputation-signals">
          <p className="kicker">The four signals</p>
          <div className="sum">
            <div className="sb">
              {signals.map(([l, d, v]) => (
                <div key={l} className="sb-row">
                  <div className="sb-l"><span>{l}</span><b>{v}</b></div>
                  <p className="sig-desc">{d}</p>
                  <div className="sb-track"><i style={{ width: `${v}%` }} /></div>
                </div>
              ))}
            </div>
            <p className="sum-vs">Based on {R.n} anonymous answers.</p>
          </div>
          <Sig label={LABEL} />
        </PostCard>

        {R.could.length > 0 && (
          <PostCard tone="paper" file="reputation-could-own">
            <p className="kicker">What I could be known for</p>
            <div className="grow">
              <p className="body">People who know my work think I could own:</p>
              <ul className="list">{R.could.slice(0, 4).map((c, i) => <li key={i}>&ldquo;{c}&rdquo;</li>)}</ul>
            </div>
            <Sig label={LABEL} />
          </PostCard>
        )}
      </Carousel>

      <div className="rep-notes">
        <div className="rep-note"><b>The gap.</b> {R.gap}</div>
        {ai && <div className="rep-note"><b>You vs AI.</b> {ai}</div>}
      </div>
    </>
  );
}

/* ---------------- Score card + sharing ---------------- */
function ShareScore({ data, R, token, onPosted, onSaved }: { data: Data; R: R; token: string; onPosted: () => void; onSaved: () => void }) {
  const [name, setName] = useState(data.name || firstName(data.answers));
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);
  const cardLink = typeof window !== "undefined" ? `${window.location.origin}/reputation/c/${data.code}` : "";
  const card = publicCard(name.trim(), data.answers, R);
  const text = `I took ${LABEL}. People who know my work scored my reputation ${R.people}/100. I scored myself ${R.you}. My Reputation Score: ${R.total}.\n\nWhat would people say about you when you're not in the room? Find out: ${cardLink}`;

  async function makeShareable() {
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
          <p className="small muted">Only people with your card link can see it. It shows your name, the scores, what you expected and the words people used. Who rated you stays private.</p>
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

/* ---------------- Personal Branding Cohort, tied to their answers ---------------- */
function RepCohort({ answers, R }: { answers: Answers; R: R | null }) {
  // Pain line: use what people actually said when we have it.
  const pain = R
    ? R.type === "landmark"
      ? "People already know what you stand for. The question is whether it brings work to you, or just compliments."
      : `You want to be known for one thing. People said "${R.word}". That gap is where opportunities slip past you.`
    : undefined;
  return <CohortCard want={s(answers, "s1")} pain={pain} />;
}
