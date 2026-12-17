"use client";
import { Proof } from "@/components/Proof";
import { MarathonLine } from "./MarathonPromo";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Stepper from "@/components/Stepper";
import type { Answers } from "@/lib/db";
import { REP, raterQ } from "@/lib/reputation";
import { getOwned, REP_OWNED } from "@/lib/local";

type Phase = "loading" | "missing" | "own" | "intro" | "quiz" | "sending" | "done" | "previewDone";

// The anonymous rater flow. With `preview`, nothing is saved.
export default function Rater({ code, preview }: { code?: string; preview?: boolean }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>(preview ? "intro" : "loading");
  const [name, setName] = useState("");
  const [answers, setAnswers] = useState<Answers>({});
  const [idx, setIdx] = useState(0);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (preview || !code) return;
    if (getOwned(REP_OWNED).some((o) => o.code === code)) { setPhase("own"); return; }
    fetch(`/api/reputation/r/${code}`).then(async (r) => {
      if (!r.ok) { setPhase("missing"); return; }
      setName((await r.json()).name || ""); setPhase("intro");
    }).catch(() => setPhase("missing"));
  }, [code, preview]);

  const who = preview ? "this person" : name || "this person";
  const Who = who.charAt(0).toUpperCase() + who.slice(1);

  async function submit() {
    if (preview) { setPhase("previewDone"); window.scrollTo(0, 0); return; }
    setPhase("sending"); setErr("");
    const res = await fetch(`/api/reputation/r/${code}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers }) }).catch(() => null);
    if (res && res.status === 404) { setPhase("missing"); return; }
    if (!res || !res.ok) { setErr("That didn't send. Check your connection and try again."); setPhase("quiz"); return; }
    setPhase("done"); window.scrollTo(0, 0);
  }

  if (phase === "loading" || phase === "sending") return <div className="spinner" aria-label="Loading" />;
  if (phase === "missing") return <Simple title="This link wasn't found" body="It may be mistyped. Ask the person who sent it to send it again." />;
  if (phase === "own") return <Simple title="This is your own link" body="Send it to people who know your work. You can't rate yourself." cta={<Link className="btn" href="/reputation">Back to the test</Link>} />;

  if (phase === "intro") {
    return (
      <section className="hero narrow">
        <p className="eyebrow">{preview ? "Preview: what your raters see" : `${REP.name} · anonymous · 1 minute`}</p>
        <h1 className="h1">{Who} asked how their reputation comes across. <span className="accent">What would you say?</span></h1>
        <p className="lede">Six quick questions. Your name is not shown to {who}. Be honest: it helps them more than being kind.</p>
        <button className="btn" style={{ marginTop: 28 }} onClick={() => setPhase("quiz")}>Start →</button>
        {!preview && <Proof kind="rep-rater-intro" />}
      </section>
    );
  }

  if (phase === "quiz") {
    return (
      <>
        <Stepper questions={raterQ(who)} answers={answers} onChange={setAnswers} idx={idx} setIdx={setIdx}
          lastLabel={preview ? "Finish preview" : "Send my answers"} onDone={submit} />
        {err && <p className="err narrow">{err}</p>}
      </>
    );
  }

  if (phase === "previewDone") {
    return (
      <section className="hero narrow">
        <p className="eyebrow">Preview finished</p>
        <h1 className="h1">That&apos;s what they see.</h1>
        <p className="lede">Nothing was saved. After they send their answers, your raters get a thank-you screen and an invite to take the test themselves.</p>
        <button className="btn" style={{ marginTop: 24 }} onClick={() => (history.length > 1 ? router.back() : router.push("/reputation"))}>← Back</button>
      </section>
    );
  }

  // done
  return (
    <section className="hero narrow">
      <p className="eyebrow">Sent</p>
      <h1 className="h1">Thank you. <span className="accent">Your honest answer is in.</span></h1>
      <p className="lede">You just helped {who} see themselves more clearly. Curious how clearly <b>your</b> reputation comes across?</p>
      <div className="btn-row" style={{ marginTop: 28 }}>
        <Link className="btn" href="/reputation">Take the test yourself ({REP.minutes} min) →</Link>
      </div>
      <Proof kind="rep-rater-done" />
      <MarathonLine />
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
