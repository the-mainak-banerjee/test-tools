"use client";
// 1:1 post cards, the carousel and icons, shared by newer tests.
// (My Year keeps its own copy in its Result.tsx, which is locked.)
import { useCallback, useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";

export type Tone = "" | "blue" | "yellow" | "paper";

export function Sig({ label }: { label: string }) {
  return <div className="sig"><img src="/tsi-mark.svg" alt="" />{label} · The Second Income Project</div>;
}

export function PostCard({ tone, extra, locked, lockText, onUnlock, file, dlBelow, onSaved, children }: {
  tone: Tone; extra?: string; locked?: boolean; lockText?: string; onUnlock?: () => void;
  file: string; dlBelow?: boolean; onSaved?: () => void; children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  async function download() {
    const node = ref.current; if (!node) return;
    setBusy(true);
    try {
      const url = await toPng(node, {
        pixelRatio: 1200 / node.offsetWidth, // export at 1200 x 1200
        cacheBust: true,
        filter: (n) => !(n instanceof HTMLElement && n.classList.contains("dl")),
      });
      const link = document.createElement("a");
      link.download = `${file}.png`; link.href = url; link.click(); onSaved?.();
    } catch { /* ignore */ }
    setBusy(false);
  }
  const card = (
    <div className={`post ${tone} ${extra || ""}`} ref={ref}>
      <div className={"post-in" + (locked ? " blurred" : "")}>{children}</div>
      {locked ? (
        <div className="lock">
          <span className="ico"><LockIcon /></span>
          <b>{lockText || "Sign up free to see this"}</b>
          {onUnlock && <button className="btn" onClick={onUnlock}>Unlock</button>}
        </div>
      ) : !dlBelow && (
        <button className="dl" onClick={download} disabled={busy} aria-label="Download this card as an image">
          <DownloadIcon />{busy ? "Saving..." : "Download"}
        </button>
      )}
    </div>
  );
  if (!dlBelow) return card;
  return (
    <div>
      {card}
      {!locked && (
        <button className="btn dl-below" onClick={download} disabled={busy}>
          <DownloadIcon />{busy ? "Saving..." : "Download image"}
        </button>
      )}
    </div>
  );
}

export function Carousel({ children, autoplay, label }: { children: React.ReactNode; autoplay?: boolean; label: string }) {
  const items = (Array.isArray(children) ? children : [children]).flat().filter(Boolean) as React.ReactNode[];
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const idx = useRef(0);
  const holdUntil = useRef(0); // a manual tap pauses auto-scroll for a few seconds, then it carries on

  const goTo = useCallback((n: number) => {
    const el = track.current; if (!el || !el.children.length) return;
    const kids = el.children; const k = ((n % kids.length) + kids.length) % kids.length;
    const child = kids[k] as HTMLElement;
    el.scrollTo({ left: child.offsetLeft - el.offsetLeft, behavior: "smooth" });
  }, []);
  const manual = (n: number) => { holdUntil.current = Date.now() + 8000; goTo(n); };

  useEffect(() => {
    const el = track.current; if (!el) return;
    const onScroll = () => {
      const kids = Array.from(el.children) as HTMLElement[];
      let best = 0, d = Infinity;
      kids.forEach((c, j) => { const x = Math.abs(c.offsetLeft - el.offsetLeft - el.scrollLeft); if (x < d) { d = x; best = j; } });
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) best = kids.length - 1;
      idx.current = best; setI(best);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!autoplay) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      if (Date.now() < holdUntil.current) return;
      goTo(idx.current >= items.length - 1 ? 0 : idx.current + 1);
    }, 3000);
    return () => clearInterval(t);
  }, [autoplay, items.length, goTo]);

  return (
    <div className="carousel" aria-roledescription="carousel" aria-label={label}
      onPointerDown={() => { holdUntil.current = Date.now() + 8000; }}>
      <div className="track" ref={track}>
        {items.map((c, j) => <div className="slide-item" key={j} aria-label={`${j + 1} of ${items.length}`}>{c}</div>)}
      </div>
      <div className="carousel-nav">
        <button className="btn btn--ghost" aria-label="Previous card" onClick={() => manual(i - 1)}>←</button>
        <div className="dots" role="tablist">
          {items.map((_, j) => <button key={j} role="tab" aria-selected={j === i} aria-label={`Card ${j + 1}`} className={j === i ? "on" : ""} onClick={() => manual(j)} />)}
        </div>
        <button className="btn btn--ghost" aria-label="Next card" onClick={() => manual(i + 1)}>→</button>
      </div>
    </div>
  );
}

// Shrink big words so the longest one always fits on a line (room ≈ width in cqi / 0.6).
export const fit = (text: string, room: number, max: number, min = 4) => {
  const longest = Math.max(1, ...text.split(/\s+/).map((w) => w.length));
  return { fontSize: `${Math.max(min, Math.min(max, room / longest))}cqi` };
};

export function LockIcon() {
  return (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="4" y="11" width="16" height="10" rx="1" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>);
}
export function DownloadIcon() {
  return (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3v12" /><path d="M7 10l5 5 5-5" /><path d="M5 21h14" /></svg>);
}
