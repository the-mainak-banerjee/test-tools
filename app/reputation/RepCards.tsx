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

// "Post the question, not the score": the card people share from their own answers.
export function QuestionCard({ score }: { score: number }) {
  return (
    <PostCard tone="" extra="q-card" file="reputation-question" dlBelow>
      <p className="kicker">{LABEL}</p>
      <p className="qc-q">You lose your job today. How many people call you in 30 days?</p>
      <p className="qc-s">I scored <b>{score}</b><small>/100</small></p>
      <Sig label={LABEL} />
    </PostCard>
  );
}

export { LABEL };
