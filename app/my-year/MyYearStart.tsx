"use client";
import { Proof } from "@/components/Proof";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Stepper from "@/components/Stepper";
import type { Answers } from "@/lib/db";
import { SELF_Q, TOOL } from "@/lib/myYear";
import { addOwned, getDraft, getOwned, setDraft, type Owned } from "@/lib/local";

type Draft = { answers: Answers; idx: number };

export default function MyYearStart() {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Answers>({});
  const [idx, setIdx] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [owned, setOwned] = useState<Owned | null>(null);
  const [hasDraft, setHasDraft] = useState(false);

  useEffect(() => {
    setOwned(getOwned()[0] || null);
    const d = getDraft<Draft>();
    if (d && Object.keys(d.answers || {}).length) { setAnswers(d.answers); setIdx(Math.min(d.idx || 0, SELF_Q.length - 1)); setHasDraft(true); }
  }, []);

  useEffect(() => { if (started) setDraft({ answers, idx }); }, [answers, idx, started]);

  async function finish() {
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/my-year", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers }) });
      if (!res.ok) throw new Error();
      const o = (await res.json()) as Owned;
      addOwned(o); setDraft(null);
      router.push(`/my-year/me/${o.id}`);
    } catch {
      setErr("That didn't save. Check the app is running and try again."); setBusy(false);
    }
  }

  if (started) {
    return (
      <>
        <Stepper questions={SELF_Q} answers={answers} onChange={setAnswers} onDone={finish}
          lastLabel="See my year" busy={busy} idx={idx} setIdx={setIdx} />
        {err && <p className="err narrow">{err}</p>}
      </>
    );
  }

  return (
    <section className="hero narrow">
      <p className="eyebrow">{TOOL.name} · 2026</p>
      <h1 className="h1">Your 2026 on LinkedIn. <span className="accent">Does your audience remember it the way you do?</span></h1>
      <p className="lede">
        Look back at your 2026 on LinkedIn in {TOOL.minutes} minutes: how often you showed up, the people you met, what it brought you.
        Then send it to your friends and find out if they saw the same year.
      </p>
      <div className="btn-row" style={{ marginTop: 28 }}>
        <button className="btn" onClick={() => { if (!hasDraft) { setAnswers({}); setIdx(0); } setStarted(true); }}>
          {hasDraft ? "Continue where I left off →" : "Look back at my year →"}
        </button>
        {owned && <Link className="btn btn--ghost" href={`/my-year/me/${owned.id}`}>See my result</Link>}
      </div>
      <Proof kind="my-start" />
      {hasDraft && (
        <button className="linkish" onClick={() => { setDraft(null); setAnswers({}); setIdx(0); setHasDraft(false); setStarted(true); }}>
          Start over instead
        </button>
      )}
      <div className="how" style={{ marginTop: 40 }}>
        <div><b>{SELF_Q.length - 1}</b>quick questions about your year</div>
        <div><b>60s</b>for each friend to answer about you</div>
        <div><b>1</b>2027 pledge, in your own words</div>
      </div>
    </section>
  );
}
