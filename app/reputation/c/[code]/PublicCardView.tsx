"use client";
import { Proof } from "@/components/Proof";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { PublicCard } from "@/lib/reputation";
import { ScoreCard } from "../../RepCards";

// The public score card someone shared. Shows no rater details.
export default function PublicCardView({ code }: { code: string }) {
  const [c, setC] = useState<PublicCard | null>(null);
  const [state, setState] = useState<"loading" | "missing" | "ok">("loading");
  useEffect(() => {
    fetch(`/api/reputation/c/${code}`).then(async (r) => {
      if (!r.ok) { setState("missing"); return; }
      setC(await r.json()); setState("ok");
    }).catch(() => setState("missing"));
  }, [code]);

  if (state === "loading") return <div className="spinner" aria-label="Loading" />;
  if (state === "missing" || !c) {
    return (
      <section className="hero narrow">
        <h1 className="h2">Card not found</h1>
        <p className="lede">This score card is private or no longer shared.</p>
        <Link className="btn" href="/reputation" style={{ marginTop: 24 }}>Take the test →</Link>
      </section>
    );
  }
  const d = c.you - c.people;
  const who = c.name || "This person";
  const gap = d > 15 ? `${who} rates themselves ${d} points higher than people do.` : d < -15 ? `People rate ${c.name || "this person"} ${-d} points higher than they rate themselves.` : `${who} sees themselves almost exactly the way people do.`;
  return (
    <section className="result wrap">
      <div className="post-year-grid" style={{ marginTop: 0 }}>
        <div className="sum-wrap"><ScoreCard c={c} file="reputation-score-card" /></div>
        <div>
          <p className="eyebrow">The Reputation Test</p>
          <h1 className="h2">{c.name ? `${c.name}'s` : "A"} Reputation Score: {c.total}/100</h1>
          <p className="lede" style={{ marginTop: 10 }}>{gap} Based on {c.n} anonymous answers.</p>
          {c.words.length > 0 && (
            <div className="panel" style={{ marginTop: 20 }}>
              <p className="kicker-sm">What each person said {c.name || "this person"} is known for</p>
              <ol className="said">{c.words.slice(0, 8).map((w, i) => <li key={i}><span>Person {i + 1}</span>&ldquo;{w}&rdquo;</li>)}</ol>
            </div>
          )}
          <div className="panel tint">
            <h3>What would people say about you when you&apos;re not in the room?</h3>
            <p className="muted" style={{ marginTop: 6 }}>Answer a few questions, send a link to people who know your work, and see the gap.</p>
            <Link className="btn" style={{ marginTop: 16 }} href="/reputation">Take the test →</Link>
            <Proof kind="rep-public" />
          </div>
        </div>
      </div>
    </section>
  );
}
