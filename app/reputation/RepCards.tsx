"use client";
// Post-size (1:1) cards for the Reputation Test.
import { PostCard, Sig, fit } from "@/components/PostKit";
import type { PublicCard } from "@/lib/reputation";

const LABEL = "The Reputation Test";

// The shareable score card: what I think next to what people think.
export function ScoreCard({ c, file, onSaved, dlBelow, locked, onUnlock }: { c: PublicCard; file: string; onSaved?: () => void; dlBelow?: boolean; locked?: boolean; onUnlock?: () => void }) {
  return (
    <PostCard tone="" extra="sum-card st-blue" file={file} onSaved={onSaved} dlBelow={dlBelow} locked={locked} onUnlock={onUnlock}>
      <p className="kicker">{LABEL}{c.name ? ` · ${c.name}` : ""}</p>
      <div className="sum">
        <p className="sum-label">My reputation score</p>
        <p className="sum-pct">{c.total}<span className="of">/100</span></p>
        <p className="sum-tag">{c.type}</p>
        <div className="rep-vs">
          <div><small>What I think</small><b>{c.you}</b>{c.expected && <p style={fit(c.expected, 80, 3.4, 2.6)}>&ldquo;{c.expected}&rdquo;</p>}</div>
          <div className="them"><small>What people think</small><b>{c.people}</b><p style={fit(c.word, 80, 3.4, 2.6)}>&ldquo;{c.word}&rdquo;</p></div>
        </div>
      </div>
      <p className="sum-hook">What would people say about you? Link in the post.</p>
      <Sig label={LABEL} />
    </PostCard>
  );
}

export function SelfCard({ name, score, verdict, parts, locked, onUnlock }: { name: string; score: number; verdict: string; parts: { label: string; v: number }[]; locked?: boolean; onUnlock?: () => void }) {
  return (
    <PostCard tone="" extra={"sum-card st-white" + (locked ? " part-locked" : "")} file="reputation-what-i-think">
      <p className="kicker">{LABEL}{name ? ` · ${name}` : ""}</p>
      <div className="sum">
        <p className="sum-label">How I see my reputation</p>
        <p className="sum-pct" style={{ fontSize: "14cqi" }}>{score}<span className="of">/100</span></p>
        <div className="sb">
          {locked && <button className="sb-lock" onClick={onUnlock}>Sign up free to see your {parts.length} signals</button>}
          {parts.map((p) => (
            <div key={p.label} className="sb-row">
              <div className="sb-l"><span>{p.label}</span><b>{locked ? "??" : p.v}</b></div>
              <div className="sb-track"><i style={{ width: `${locked ? 50 : p.v}%` }} /></div>
            </div>
          ))}
        </div>
      </div>
      <p className="sum-hook">{verdict}</p>
      <Sig label={LABEL} />
    </PostCard>
  );
}

export { LABEL };
