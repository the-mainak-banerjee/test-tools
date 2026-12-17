"use client";
import { useEffect, useState } from "react";
import type { Answers } from "@/lib/db";
import { NONE, type Question } from "@/lib/myYear";

type Props = {
  questions: Question[];
  answers: Answers;
  onChange: (a: Answers) => void;
  onDone: () => void;
  lastLabel: string;
  busy?: boolean;
  intro?: React.ReactNode;
  idx: number;
  setIdx: (i: number) => void;
};

const str = (v: Answers[string] | undefined) => (typeof v === "string" ? v : "");

const wordCount = (x: string) => x.trim().split(/\s+/).filter(Boolean).length;

function filled(q: Question, a: Answers) {
  if (q.optional) return true;
  if (q.type === "choice" && q.other && str(a[q.k]) === "Other") return !!str(a[`${q.k}_other`]).trim();
  if (q.type === "slider") return true; // defaults to 50
  if (q.type === "multi") return Array.isArray(a[q.k]) && (a[q.k] as string[]).length > 0;
  if (q.type === "fields") {
    if (q.sameAs && str(a[q.k]) === "__same__") return true;
    if (q.then && !str(a[q.then.k])) return false;
    return (q.fields || []).every((f) => f.optional || str(a[f.k]).trim());
  }
  if (q.minWords) return wordCount(str(a[q.k])) >= q.minWords;
  return !!str(a[q.k]).trim();
}

export default function Stepper({ questions, answers, onChange, onDone, lastLabel, busy, intro, idx, setIdx }: Props) {
  const [err, setErr] = useState("");
  const q = questions[idx];
  const last = idx === questions.length - 1;
  const numbered = questions.filter((x) => !x.wrapUp);
  const weighted = questions.some((x) => x.weight);
  const dark = !!q.weight;
  useEffect(() => {
    document.body.classList.toggle("quiz-dark", dark);
    return () => document.body.classList.remove("quiz-dark");
  }, [dark]);
  // Counts questions until the hard ones, then fills what's left by weight.
  const pct = (() => {
    if (q.wrapUp) return 100;
    const firstHard = numbered.findIndex((x) => x.weight);
    if (firstHard < 0 || idx < firstHard) return ((idx + 1) / numbered.length) * 100;
    const base = firstHard / numbered.length;
    const sum = (xs: Question[]) => xs.reduce((t, x) => t + (x.weight || 0), 0);
    return (base + (1 - base) * (sum(numbered.slice(0, idx + 1)) / sum(numbered))) * 100;
  })();
  const set = (k: string, v: string | string[]) => { setErr(""); onChange({ ...answers, [k]: v }); };

  function next() {
    if (!filled(q, answers)) { setErr(q.minWords && str(answers[q.k]).trim() ? `Write at least ${q.minWords} words.` : "Answer this one to continue."); return; }
    setErr("");
    if (q.type === "slider" && !str(answers[q.k])) onChange({ ...answers, [q.k]: "50" });
    if (last) onDone(); else { setIdx(idx + 1); window.scrollTo(0, 0); }
  }

  return (
    <div className="quiz narrow">
      {intro}
      {weighted
        ? <div className="progress one" aria-hidden><span><i style={{ width: `${pct}%` }} /></span></div>
        : <div className="progress" aria-hidden>{questions.map((_, i) => <span key={i} className={i <= idx ? "on" : ""} />)}</div>}
      <div className="qno">
        <span>{q.wrapUp ? `All ${numbered.length} answered` : `Question ${idx + 1} of ${numbered.length}`}</span>
        {q.level && <span className={"qlevel" + (dark ? " hard" : "")}>{q.level}</span>}
      </div>
      <h1 className="qtext">{q.q}</h1>
      {q.sub && <p className="qsub">{q.sub}</p>}

      <div className="qbody" key={q.k}>
        {q.type === "choice" && (
          <div className="opts" role="radiogroup">
            {q.opts!.map((o, oi) => (
              <button key={o} type="button" role="radio" aria-checked={answers[q.k] === o}
                className={"opt round" + (answers[q.k] === o ? " sel" : "")}
                onClick={() => set(q.k, o)}>
                <span className="tick">{answers[q.k] === o ? "●" : ""}</span>
                {q.optSub ? <span className="opt-n"><b>{o}</b><span>{q.optSub[oi]}</span></span> : <span>{o}</span>}
              </button>
            ))}
            {q.other && answers[q.k] === "Other" && (
              <label className="field" style={{ marginTop: 8 }}>
                <span>Tell us more</span>
                <input className="input" autoFocus maxLength={60} placeholder={q.other}
                  value={str(answers[`${q.k}_other`])} onChange={(e) => set(`${q.k}_other`, e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); next(); } }} />
              </label>
            )}
          </div>
        )}

        {q.type === "multi" && (
          <div className="opts">
            {q.opts!.map((o) => {
              const cur = Array.isArray(answers[q.k]) ? (answers[q.k] as string[]) : [];
              const on = cur.includes(o);
              return (
                <button key={o} type="button" aria-pressed={on} className={"opt" + (on ? " sel" : "")}
                  onClick={() => set(q.k, on ? cur.filter((x) => x !== o) : [...cur, o])}>
                  <span className="tick">{on ? "✓" : ""}</span><span>{o}</span>
                </button>
              );
            })}
          </div>
        )}

        {q.type === "text" && (
          <label className="field">
            <textarea className="input" rows={2} autoFocus placeholder={q.ph} maxLength={q.max}
              value={str(answers[q.k])} onChange={(e) => set(q.k, e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); next(); } }} />
            {q.max && <div className="count">{q.minWords ? <span>Min {q.minWords} words</span> : null}<span>{str(answers[q.k]).length} / {q.max}</span></div>}
          </label>
        )}

        {q.type === "slider" && (() => {
          const v = Number(str(answers[q.k]) || 50);
          return (
            <div className="slider">
              <div className="slider-val">{v}</div>
              <input type="range" min={0} max={100} value={v} aria-label={q.q}
                onChange={(e) => set(q.k, e.target.value)} />
              <div className="slider-ends"><span>{q.lo}</span><span>{q.hi}</span></div>
            </div>
          );
        })()}

        {q.type === "fields" && (
          <>
            {q.sameAs && (
              <div className="opts" style={{ marginBottom: 20 }}>
                <button type="button" className={"opt" + (str(answers[q.k]) === "__same__" ? " sel" : "")}
                  onClick={() => set(q.k, str(answers[q.k]) === "__same__" ? "" : "__same__")}>
                  <span className="tick">{str(answers[q.k]) === "__same__" ? "✓" : ""}</span><span>{q.sameAs.label}</span>
                </button>
              </div>
            )}
            {!(q.sameAs && str(answers[q.k]) === "__same__") && q.fields!.map((f, i) => {
              const none = str(answers[f.k]) === NONE;
              return (
                <div className="field" key={f.k}>
                  <label>
                    <span className="fl">{f.label}</span>
                    <input className="input" autoFocus={i === 0} placeholder={none ? f.none : f.ph} maxLength={f.max || 300}
                      value={none ? "" : str(answers[f.k])} onChange={(e) => set(f.k, e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); next(); } }} />
                  </label>
                  {f.none && (
                    <button type="button" className={"none-btn" + (none ? " sel" : "")} aria-pressed={none} onClick={() => set(f.k, none ? "" : NONE)}>
                      {none ? "✓ " : ""}{f.none}
                    </button>
                  )}
                </div>
              );
            })}
            {q.then && (
              <div className="field">
                <span>{q.then.label}</span>
                <div className="opts" role="radiogroup" aria-label={q.then.label}>
                  {q.then.opts.map((o) => {
                    const on = answers[q.then!.k] === o;
                    return (
                      <button key={o} type="button" role="radio" aria-checked={on} className={"opt round" + (on ? " sel" : "")} onClick={() => set(q.then!.k, o)}>
                        <span className="tick">{on ? "●" : ""}</span><span>{o}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <div aria-live="polite">
        {(() => {
          const line = q.react?.(answers);
          return line ? (
            <p className="react" key={line}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z" /></svg>
              <span>{line}</span>
            </p>
          ) : null;
        })()}
      </div>
      {q.note && <p className="qnote">{q.note}</p>}
      {err && <p className="err" role="alert">{err}</p>}
      <div className="nav">
        {idx > 0 ? <button type="button" className="btn btn--ghost" onClick={() => setIdx(idx - 1)}>Back</button> : <span />}
        <div className="btn-row" style={{ alignItems: "center" }}>
          {q.optional && !last && <button type="button" className="linkish" onClick={() => setIdx(idx + 1)}>Skip</button>}
          <button type="button" className="btn" disabled={busy} onClick={next}>{last ? lastLabel : "Next"} →</button>
        </div>
      </div>
      {q.foot && <p className="qfoot">{q.foot}</p>}
    </div>
  );
}
