"use client";
import { Proof } from "@/components/Proof";
import { useEffect, useState } from "react";
import Link from "next/link";
import Stepper from "@/components/Stepper";
import type { Answers } from "@/lib/db";
import { friendQ, MARATHON, TOOL } from "@/lib/myYear";
import { getOwned } from "@/lib/local";

type Phase = "loading" | "missing" | "own" | "intro" | "quiz" | "reveal" | "done";

export default function Friend({ code }: { code: string }) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [name, setName] = useState("");
  const [answers, setAnswers] = useState<Answers>({});
  const [idx, setIdx] = useState(0);
  const [showName, setShowName] = useState(false);
  const [myName, setMyName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (getOwned().some((o) => o.code === code)) { setPhase("own"); return; }
    fetch(`/api/my-year/f/${code}`).then(async (r) => {
      if (!r.ok) { setPhase("missing"); return; }
      setName((await r.json()).name); setPhase("intro");
    }).catch(() => setPhase("missing"));
  }, [code]);

  async function submit() {
    setBusy(true); setErr("");
    const res = await fetch(`/api/my-year/f/${code}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers, showName, name: myName }) }).catch(() => null);
    if (res && res.status === 404) { setPhase("missing"); return; } // the result this link belonged to no longer exists
    if (!res || !res.ok) { setErr("That didn't send. Check your connection and try again."); setBusy(false); return; }
    setPhase("done"); window.scrollTo(0, 0);
  }

  if (phase === "loading") return <div className="spinner" aria-label="Loading" />;
  if (phase === "missing") return <Simple title="This link wasn't found" body="It may be mistyped. Ask your friend to send it again." />;
  if (phase === "own") return <Simple title="This is your own link" body="Send it to people who see your posts. You can't answer for yourself." cta={<Link className="btn" href="/my-year">Back to my year</Link>} />;

  if (phase === "intro") {
    return (
      <section className="hero narrow">
        <p className="eyebrow">{TOOL.name} · 60 seconds</p>
        <h1 className="h1">{name} is looking back at their 2026 on LinkedIn. <span className="accent">What did you see?</span></h1>
        <p className="lede">Seven quick questions about {name}&apos;s year, from your side. Be honest: it helps them more than being kind. You choose at the end whether {name} sees your name.</p>
        <button className="btn" style={{ marginTop: 28 }} onClick={() => setPhase("quiz")}>Start →</button>
        <Proof kind="my-friend-intro" />
      </section>
    );
  }

  if (phase === "quiz") {
    return <Stepper questions={friendQ(name)} answers={answers} onChange={setAnswers} idx={idx} setIdx={setIdx}
      lastLabel="Almost done" onDone={() => { setPhase("reveal"); window.scrollTo(0, 0); }} />;
  }

  if (phase === "reveal") {
    return (
      <section className="quiz narrow">
        <div className="qno">Last step</div>
        <h1 className="qtext">Should {name} see your name next to your answers?</h1>
        <p className="qsub">Anonymous is the default. Either way, {name} sees your answers.</p>
        <div className="opts qbody">
          <button type="button" className={"opt round" + (!showName ? " sel" : "")} onClick={() => setShowName(false)}><span className="tick">{!showName ? "●" : ""}</span><span>Keep me anonymous</span></button>
          <button type="button" className={"opt round" + (showName ? " sel" : "")} onClick={() => setShowName(true)}><span className="tick">{showName ? "●" : ""}</span><span>Show my name</span></button>
        </div>
        {showName && (
          <label className="field" style={{ marginTop: 20 }}>
            <span>Your name</span>
            <input className="input" autoFocus maxLength={40} placeholder="Your name" value={myName} onChange={(e) => setMyName(e.target.value)} />
          </label>
        )}
        {err && <p className="err">{err}</p>}
        <div className="nav">
          <button className="btn btn--ghost" onClick={() => setPhase("quiz")}>Back</button>
          <button className="btn" disabled={busy || (showName && !myName.trim())} onClick={submit}>{busy ? "Sending..." : "Send my answers →"}</button>
        </div>
      </section>
    );
  }

  // done
  return (
    <section className="hero narrow">
      <p className="eyebrow">Sent</p>
      <h1 className="h1">Thank you. <span className="accent">{name} will see it soon.</span></h1>
      <p className="lede">You just helped {name} see their year the way others saw it. Now, what did <b>your</b> 2026 on LinkedIn look like?</p>
      <div className="btn-row" style={{ marginTop: 28 }}>
        <Link className="btn" href="/my-year">Look back at my year (3 min) →</Link>
      </div>
      <Proof kind="my-friend-done" />
      <div className="promo light" style={{ marginTop: 40 }}>
        <a className="poster wide" href={MARATHON.url} target="_blank" rel="noopener">
          <img src="/linkedin-marathon.jpg?v=2" width={2400} height={1200} alt="LinkedIn Marathon poster: January 2027, live online, six Saturday sessions, hosted by Bhawin Patel" />
        </a>
        <p className="eyebrow">Want 2027 to look different?</p>
        <h3>The <span>{MARATHON.name}</span> starts {MARATHON.starts}.</h3>
        <p className="muted" style={{ marginTop: 8 }}>{MARATHON.schedule}.</p>
        <p style={{ marginTop: 6, fontWeight: 700 }}>{MARATHON.group}</p>
        <a className="btn btn--ghost" style={{ marginTop: 16 }} href={MARATHON.url} target="_blank" rel="noopener">See the Marathon</a>
      </div>
    </section>
  );
}

function Simple({ title, body, cta }: { title: string; body: string; cta?: React.ReactNode }) {
  return (
    <section className="hero narrow">
      <h1 className="h2">{title}</h1>
      <p className="lede">{body}</p>
      {cta && <div style={{ marginTop: 24 }}>{cta}</div>}
    </section>
  );
}
