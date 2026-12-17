"use client";
import { Proof } from "@/components/Proof";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Stepper from "@/components/Stepper";
import type { Answers } from "@/lib/db";
import { MIN_RESPONSES, REP, SELF_Q } from "@/lib/reputation";
import { addOwned, getDraft, getOwned, setDraft, REP_DRAFT, REP_OWNED, type Owned } from "@/lib/local";

type Draft = { answers: Answers; idx: number };

const HOW = [
  "You answer nine questions about what people actually know about you.",
  "You get a private link to send to people who know your work.",
  "They answer anonymously. It takes them a minute.",
  "You get your Reputation Score: what you think versus what people think.",
  "Share your score card: what you think next to what they think.",
];

export default function RepStart() {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Answers>({});
  const [idx, setIdx] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [owned, setOwned] = useState<Owned | null>(null);
  const [hasDraft, setHasDraft] = useState(false);

  useEffect(() => {
    setOwned(getOwned(REP_OWNED)[0] || null);
    const d = getDraft<Draft>(REP_DRAFT);
    if (d && SELF_Q.some((q) => d.answers?.[q.k])) { setAnswers(d.answers); setIdx(Math.min(d.idx || 0, SELF_Q.length - 1)); setHasDraft(true); }
  }, []);

  useEffect(() => { if (started) setDraft({ answers, idx }, REP_DRAFT); }, [answers, idx, started]);

  async function finish() {
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/reputation", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers }) });
      if (!res.ok) throw new Error();
      const o = (await res.json()) as Owned;
      addOwned(o, REP_OWNED); setDraft(null, REP_DRAFT);
      router.push(`/reputation/me/${o.id}`);
    } catch {
      setErr("That didn't save. Check the app is running and try again."); setBusy(false);
    }
  }

  if (started) {
    return (
      <>
        <Stepper questions={SELF_Q} answers={answers} onChange={setAnswers} onDone={finish}
          lastLabel="See my result" busy={busy} idx={idx} setIdx={setIdx} />
        {err && <p className="err narrow">{err}</p>}
      </>
    );
  }

  const start = (fresh: boolean) => {
    if (fresh) { setAnswers({}); setIdx(0); setDraft(null, REP_DRAFT); }
    setStarted(true); window.scrollTo(0, 0);
  };

  return (
    <section className="hero narrow">
      <p className="eyebrow">{REP.name} · {REP.minutes} minutes</p>
      <h1 className="h1">Your title is <span className="accent">not your reputation.</span></h1>
      <p className="lede">
        Reputation is not what you think of you. It is what other people would say when your name comes up.
        This test measures the gap between the two.
      </p>

      <div className="rep-how">
        <p className="kicker-sm">How it works</p>
        <ol>
          {HOW.map((h, i) => <li key={i}><b>{String(i + 1).padStart(2, "0")}</b><span>{h}</span></li>)}
        </ol>
        <p className="small muted">Your scorecard opens once {MIN_RESPONSES} people have answered.</p>
      </div>

      <div className="btn-row" style={{ marginTop: 28 }}>
        {hasDraft
          ? <><button className="btn" onClick={() => start(false)}>Continue where I left off →</button><button className="btn btn--ghost" onClick={() => start(true)}>Start again</button></>
          : <button className="btn" onClick={() => start(true)}>Take the test →</button>}
        {owned && <Link className="btn btn--ghost" href={`/reputation/me/${owned.id}`}>My scorecard</Link>}
      </div>
      <Link className="sample-link" href="/reputation/sample">Not ready to take it? <b>See a sample result →</b></Link>
      <Proof kind="rep-start" />
    </section>
  );
}
