"use client";
// Ready-to-post templates for My Year on LinkedIn. Filled with the person's own answers;
// anything we don't know yet shows as [brackets] to change before posting.
import { useEffect, useState } from "react";
import type { Answers } from "@/lib/db";
import { choiceLabel, type Mirror } from "@/lib/myYear";

const s = (a: Answers, k: string) => (typeof a[k] === "string" ? (a[k] as string).trim() : "");

type Tpl = { group: "mine" | "audience"; name: string; hint: string; text: string };

export function templatesFor(a: Answers, m: Mirror | null, theirWord: string, link: string) {
  const word = s(a, "word") || "[my word]";
  const their = theirWord || "[their word]";
  const score = m ? `${m.match.score}%` : "[score]%";
  const n = m ? String(m.n) : "[number]";
  const loveMine = (choiceLabel(a, "love") || "[what I post]").toLowerCase();
  const loveThem = m?.loveTop ? m.loveTop.toLowerCase() : "[what they said]";
  const rel = s(a, "relationships") || "[number]";
  const relLine = rel === "None yet" ? "No new relationships yet, but a lot more people who know my name." : `${rel} real relationships. Not followers. People I now talk to in DMs, on calls and over coffee.`;
  const benefits = Array.isArray(a.benefits) ? (a.benefits as string[]).filter((b) => !b.startsWith("Nothing yet")) : [];
  const benefitLine = benefits.length ? benefits.map((b) => `→ ${b}`).join("\n") : "→ [what LinkedIn brought you this year]";

  const posting = s(a, "posting") || "[how often]";
  const fav = s(a, "fav") || "[my proudest post]";
  const bestRaw = s(a, "best");
  const same = !bestRaw || bestRaw === "__same__" || bestRaw === s(a, "fav");
  const best = same ? fav : bestRaw;
  const lesson = s(a, "lesson") || "[my biggest lesson]";
  const change = s(a, "change") || "[one thing I'll change]";
  const knownFor = s(a, "knownFor") || "[what I want to be known for]";
  const person = s(a, "person");
  const personWhy = s(a, "person_why");
  const relShort = rel === "None yet" ? "None yet, but I'm closer" : rel;

  const mine: Tpl[] = [
    {
      group: "mine", name: "My 2026, wrapped",
      hint: "Your whole year in one post",
      text: `My 2026 on LinkedIn, wrapped.\n\nMy word for the year: ${word}\nHow often I posted: ${posting.toLowerCase()}\nThe post I'm proudest of: ${fav}\n${same ? "" : `The post that did best: ${best}\n`}Real relationships it brought me: ${relShort}\n\nWhat it gave me:\n${benefitLine}\n\nMy biggest lesson: ${lesson}\n\nIn 2027: ${change}\n\nWhat was your word for this year?`,
    },
    {
      group: "mine", name: "What I learned",
      hint: "Your lesson, told simply",
      text: `The biggest thing LinkedIn taught me in 2026:\n\n${lesson}.\n\nIf I could tell January-me one thing, it would be that.\n\nSo in 2027, I'm changing one thing: ${change.charAt(0).toLowerCase() + change.slice(1)}.\n\nWhat's the one lesson your year taught you?`,
    },
    ...(person ? [{
      group: "mine" as const, name: "The person who mattered",
      hint: "Thank one real person",
      text: `The best thing LinkedIn gave me this year wasn't a number.\n\nIt was ${person}.\n\n${personWhy ? `${personWhy}.\n\n` : ""}We met because I kept posting when it felt like nobody was reading.\n\n${relLine}\n\nThank you, ${person}. Who's the one person LinkedIn brought you this year?`,
    }] : []),
    {
      group: "mine", name: same ? "The post I'm proudest of" : "Proudest vs best",
      hint: same ? "Why one post mattered" : "The two aren't the same",
      text: same
        ? `The post I'm proudest of this year: ${fav}.\n\nIt also did the best. Turns out the posts I care about most are the ones people care about too.\n\nMy word for 2026: ${word}.\n\nWhich post are you proudest of this year?`
        : `The post that did best for me this year: ${best}.\n\nThe post I'm proudest of: ${fav}.\n\nThey're not the same. And that taught me something about what I want to write in 2027.\n\nWhich post are you proudest of this year?`,
    },
    {
      group: "mine", name: "My 2027 pledge",
      hint: "Say it in public, then do it",
      text: `My word for 2026 was ${word}.\n\nIn 2027 I want to be known for: ${knownFor.charAt(0).toLowerCase() + knownFor.slice(1)}.\n\nThe one thing I'll change to get there: ${change.charAt(0).toLowerCase() + change.slice(1)}.\n\nWriting it here so you can hold me to it.`,
    },
  ];

  const audience: Tpl[] = [
    {
      group: "audience", name: "The gap",
      hint: "What I thought vs what they said",
      text: `I thought people followed me for my ${loveMine}.\n\nI asked them. ${m && m.n === 1 ? "1 person" : `${n} people`} answered.\n\nThey said: ${loveThem}.\n\nThat one answer changed how I'll post in 2027.\n\nThink you know me? See if you can beat my audience's score of ${score}: ${link}`,
    },
    {
      group: "audience", name: "One word",
      hint: "My word vs theirs",
      text: `My 2026 on LinkedIn in one word: ${word}.\n\nMy audience's word for it: ${their}.\n\nSame year. Two very different words.\n\nWhat's your one word for me? Tell me here: ${link}`,
    },
    {
      group: "audience", name: "The challenge",
      hint: "Short, playful, gets answers",
      text: `My audience knows me ${score}.\n\nI think some of you can do better.\n\n60 seconds. Guess what I'm known for: ${link}`,
    },
  ];
  return [...mine, ...audience];
}

export function PostTemplates({ open, onClose, items, onCopied, title = "Pick one, copy it, post it" }: { open: boolean; onClose: () => void; items: Tpl[]; onCopied?: () => void; title?: string }) {
  const [copied, setCopied] = useState(-1);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);
  if (!open) return null;
  const copy = async (i: number) => {
    try { await navigator.clipboard.writeText(items[i].text); setCopied(i); onCopied?.(); setTimeout(() => setCopied(-1), 1500); } catch {}
  };
  return (
    <div className="pt-back" onClick={onClose} role="presentation">
      <div className="pt-modal" role="dialog" aria-modal="true" aria-labelledby="pt-title" onClick={(e) => e.stopPropagation()}>
        <header className="pt-head">
          <div>
            <p className="kicker-sm">Post templates</p>
            <h3 id="pt-title">{title}</h3>
            <p className="pt-sub">Your answers are already filled in. Change anything in <mark>[brackets]</mark>, then paste it on LinkedIn with your card.</p>
          </div>
          <button className="pt-x" onClick={onClose} aria-label="Close">×</button>
        </header>
        <div className="pt-list">
          {items.map((t, i) => (
            <div key={t.name} className="pt-wrap">
            {i > 0 && items[i - 1].group !== t.group && (
              <p className="pt-group">{t.group === "mine" ? "My year · personal posts" : "With my audience · uses your score and link"}</p>
            )}
            <article className="pt-item">
              <div className="pt-top">
                <div><b>{t.name}</b><small>{t.hint}</small></div>
                <button className="btn" onClick={() => copy(i)}>{copied === i ? "Copied" : "Copy"}</button>
              </div>
              <pre className="pt-text">{t.text}</pre>
            </article>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
