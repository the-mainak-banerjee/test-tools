"use client";
// "Monkey see, monkey do": one short line under a test button showing that others already did it.
import { useEffect, useState } from "react";
import { fmtCount, type Social } from "@/lib/social";

let cache: Promise<Social | null> | null = null;
function loadSocial() {
  cache ??= fetch("/api/stats", { cache: "no-store" }).then((r) => r.json()).then((d) => d.social as Social).catch(() => null);
  return cache;
}

export function useSocial() {
  const [s, setS] = useState<Social | null>(null);
  useEffect(() => { let on = true; loadSocial().then((v) => on && setS(v)); return () => { on = false; }; }, []);
  return s;
}

export type ProofKind =
  | "rep-start" | "rep-rater-intro" | "rep-rater-done" | "rep-public"
  | "my-start" | "my-friend-intro" | "my-friend-done" | "my-waiting";

export function proofText(kind: ProofKind, s: Social): React.ReactNode {
  const n = (x: number) => <b>{fmtCount(x)}</b>;
  const { rep, myYear: my } = s;
  switch (kind) {
    case "rep-start":
      return <>{rep.count ? <>{n(rep.count)} professionals have taken it. </> : null}The average reputation score is <b>{rep.avgScore}/100</b>. Where do you land?</>;
    case "rep-rater-intro":
      return rep.raters ? <>{n(rep.raters)} people have rated someone they work with. Anonymous, one minute.</> : null;
    case "rep-rater-done":
      return <>{rep.count ? <>{n(rep.count)} professionals already know their score. </> : null}The average is <b>{rep.avgScore}/100</b>. Check yours.</>;
    case "rep-public":
      return <>{rep.count ? <>One of {n(rep.count)} scorecards. </> : null}The average professional scores <b>{rep.avgScore}/100</b>. What would yours be?</>;
    case "my-start":
      return <>{my.count ? <>{n(my.count)} professionals have looked back at their year. </> : null}On average, their audience saw <b>{my.avgMatch}%</b> of it the same way. Would yours?</>;
    case "my-friend-intro":
      return my.friends ? <>{n(my.friends)} friends have already answered for someone. 60 seconds.</> : null;
    case "my-friend-done":
      return <>{my.count ? <>{n(my.count)} professionals have looked back at their year. </> : null}On average, their audience saw <b>{my.avgMatch}%</b> of it the same way. How about yours?</>;
    case "my-waiting":
      return <>On average, an audience sees <b>{my.avgMatch}%</b> of someone&apos;s year the same way they do. Your friends will show you yours.</>;
  }
}

export function Proof({ kind, style }: { kind: ProofKind; style?: React.CSSProperties }) {
  const s = useSocial();
  const text = s ? proofText(kind, s) : null;
  if (!text) return null;
  return <p className="proof" style={style}><PeopleIcon />{<span>{text}</span>}</p>;
}

// Same line for the self-score while waiting: compares you with the average.
export function SelfProof({ score }: { score: number }) {
  const s = useSocial();
  if (!s) return null;
  return <p className="proof" style={{ marginTop: 12 }}><PeopleIcon /><span>The average professional scores <b>{s.rep.avgSelf}/100</b> from their own answers. You scored <b>{score}</b>.</span></p>;
}

function PeopleIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.6" /><path d="M16 14.2c2.8.3 5 2.6 5 5.8" /></svg>;
}
