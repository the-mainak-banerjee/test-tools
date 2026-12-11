"use client";
import { Proof } from "@/components/Proof";
import { ChartIcon, Emblem, HeartIcon, JanDec, Link2, Months, QuoteMark, Rarity, Stamp, Weeks, YearBack } from "./Visuals";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toPng } from "html-to-image";
import type { Answers } from "@/lib/db";
import { MARATHON, PERSONAS, TOOL, choiceLabel, firstName, friendQ, movesFor, samePost, type Mirror } from "@/lib/myYear";
import { getOwned, getSession, setSession } from "@/lib/local";
import { PostTemplates, templatesFor } from "./PostTemplates";

type Friend = { who: string; named: boolean; answers: Answers; at: number };
type Data = {
  id: string; code: string; answers: Answers; persona: string;
  rarity: { same: number; total: number };
  signedUp: boolean; email: string | null; responses: number; mirror: Mirror | null; friends: Friend[];
};

const s = (a: Answers, k: string) => (typeof a[k] === "string" ? (a[k] as string).trim() : "");
// Shrink big words so the longest one always fits on a line. `room` is roughly
// (available width in cqi) / 0.6, since a bold display letter is ~0.6em wide.
const fit = (text: string, room: number, max: number, min = 4) => {
  const longest = Math.max(1, ...text.split(/\s+/).map((w) => w.length));
  return { fontSize: `${Math.max(min, Math.min(max, room / longest))}cqi` };
};
const pledgeText = (a: Answers) => s(a, "change").replace(/^in 2027,? i will /i, "");

export default function Result({ id }: { id: string }) {
  const [posted, setPosted] = useState(false);
  // "shared" = they used Copy link / WhatsApp / LinkedIn DM. sharedAtLoad decides where the
  // Ask-your-friends strip sits, so it doesn't jump away the moment they click.
  const [shared, setShared] = useState(false);
  const [sharedAtLoad, setSharedAtLoad] = useState(false);
  useEffect(() => {
    try {
      setPosted(localStorage.getItem(`sip:my-year:posted:${id}`) === "1");
      const sh = localStorage.getItem(`sip:my-year:shared:${id}`) === "1";
      setShared(sh); setSharedAtLoad(sh);
    } catch {}
  }, [id]);
  const [raw, setData] = useState<Data | null>(null);
  // TEMPORARY (POC): results only count as unlocked while this browser is "signed in".
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  useEffect(() => {
    const read = () => setSessionEmail(getSession()?.email ?? null);
    read();
    window.addEventListener("sip:session", read);
    return () => window.removeEventListener("sip:session", read);
  }, []);
  const signed = !!raw?.signedUp && !!sessionEmail && sessionEmail === raw.email;
  const data = raw ? { ...raw, signedUp: signed, mirror: signed ? raw.mirror : null, friends: signed ? raw.friends || [] : [] } : null;
  const [state, setState] = useState<"loading" | "missing" | "ok">("loading");
  const token = useRef<string | null>(null);
  const signupRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    if (!token.current) return;
    const res = await fetch(`/api/my-year/${id}?token=${encodeURIComponent(token.current)}`, { cache: "no-store" });
    if (!res.ok) { setState("missing"); return; }
    setData(await res.json()); setState("ok");
  }, [id]);

  useEffect(() => {
    token.current = getOwned().find((o) => o.id === id)?.token || null;
    if (!token.current) { setState("missing"); return; }
    load();
    const t = setInterval(load, 8000); // new friend answers show up on their own
    return () => clearInterval(t);
  }, [id, load]);

  // Signed in on this browser and this browser owns the run: link the run to that account,
  // so a signed-in owner never sees their own result locked.
  const linking = useRef(false);
  useEffect(() => {
    if (!raw || !sessionEmail || !token.current || linking.current) return;
    if (raw.signedUp && raw.email === sessionEmail) return;
    linking.current = true;
    fetch(`/api/my-year/${id}/signup`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: token.current, email: sessionEmail, consent: false }) })
      .then(() => load()).finally(() => { linking.current = false; });
  }, [raw, sessionEmail, id, load]);

  if (state === "loading") return <div className="spinner" aria-label="Loading" />;
  if (state === "missing" || !data) {
    return (
      <section className="hero narrow">
        <h1 className="h2">This result isn&apos;t on this device</h1>
        <p className="lede">Results are saved in the browser you took the test in. Open it there, or take the test again.</p>
        <Link className="btn" href="/my-year" style={{ marginTop: 24 }}>Take the test →</Link>
      </section>
    );
  }

  const a = data.answers;
  const persona = PERSONAS[data.persona] || PERSONAS.storyteller;
  const markShared = () => { setShared(true); try { localStorage.setItem(`sip:my-year:shared:${id}`, "1"); } catch {} };
  const askDone = sharedAtLoad || data.responses > 0; // strip moves below the cards once they've shared
  const markPosted = () => { setPosted(true); try { localStorage.setItem(`sip:my-year:posted:${id}`, "1"); } catch {} };
  const friendLink = typeof window !== "undefined" ? `${window.location.origin}/my-year/f/${data.code}` : "";
  const focusSignup = () => { signupRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); signupRef.current?.focus({ preventScroll: true }); };

  return (
    <section className="result wrap">
      <header className="result-head">
        <div>
        <p className="eyebrow">{data.signedUp ? "Your full year" : "Your year so far"}</p>
        <h1 className="h2">{firstName(a)}&apos;s 2026 on LinkedIn</h1>
        <p className="lede">
          {data.signedUp
            ? <>This year you were <b>{persona.name}</b>. Here is your whole year, card by card. Download any card to post it.</>
            : <>Here&apos;s how your year begins. Sign up free to open the rest: your persona, your lesson, your 2027 pledge and your moves for next year.</>}
        </p>
        </div>
        <Checklist answered={shared || data.responses > 0} posted={posted} />
      </header>

      {!askDone && <FriendPanel data={data} link={friendLink} onShared={markShared} first />}

      <YearCards data={data} onUnlock={focusSignup} />

      {askDone && <FriendPanel data={data} link={friendLink} onShared={markShared} />}

      {!data.signedUp && (
        <div className="duo solo">
          <SignupPanel id={id} token={token.current!} inputRef={signupRef} onDone={load} />
        </div>
      )}

      <MarathonCard answers={a} mirror={data.mirror} />

      <MirrorSection data={data} link={friendLink} onUnlock={focusSignup} />

      <PostYourYear data={data} link={friendLink} onUnlock={focusSignup} onPosted={markPosted} />
    </section>
  );
}

/* ---------------- Post-size cards (1:1, like a LinkedIn image post) ---------------- */
type Tone = "" | "blue" | "yellow" | "paper";

function Sig() {
  return (
    <div className="sig">
      <img src="/tsi-mark.svg" alt="" />My Year on LinkedIn
      <span className="sig-url">Take yours → <b>{TOOL.cardUrl}</b></span>
    </div>
  );
}

function PostCard({ tone, extra, locked, onUnlock, file, dlBelow, dlWaiting, onSaved, children }: { tone: Tone; extra?: string; locked?: boolean; onUnlock?: () => void; file: string; dlBelow?: boolean; dlWaiting?: string; onSaved?: () => void; children: React.ReactNode }) {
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
          <b>Sign up free to see this</b>
          <button className="btn" onClick={onUnlock}>Unlock</button>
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
        <button className="btn dl-below" onClick={download} disabled={busy || !!dlWaiting}>
          {dlWaiting ? <LockIcon /> : <DownloadIcon />}{dlWaiting || (busy ? "Saving..." : "Download image")}
        </button>
      )}
    </div>
  );
}

function Placeholder({ kicker, big, v }: { kicker: string; big: string; v?: React.ReactNode }) {
  return (<>
    <p className="kicker">{kicker}</p>
    <div className="grow">{v}<p className="big">{big}</p><p className="body">Something worth seeing.</p></div>
  </>);
}

function YearCards({ data, onUnlock }: { data: Data; onUnlock: () => void }) {
  const a = data.answers;
  const name = firstName(a);
  const persona = PERSONAS[data.persona] || PERSONAS.storyteller;
  const benefits = Array.isArray(a.benefits) ? (a.benefits as string[]) : [];
  const same = samePost(a);
  const locked = !data.signedUp;
  const { same: sameN, total } = data.rarity;
  const rarity = total >= 10
    ? `${Math.max(1, Math.round((100 * sameN) / total))}% of people got this`
    : `One of the first ${total} to look back`;
  const rarityPct = total >= 10 ? Math.max(1, Math.round((100 * sameN) / total)) : 0;
  const today = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const moves = movesFor(a);
  const f = (k: string) => `my-year-${k}`;
  const [tplOpen, setTplOpen] = useState(false);
  const mine = templatesFor(a, data.mirror, "", "").filter((x) => x.group === "mine");

  return (
    <>
    <Carousel autoplay label="Your year, card by card" extra={
      <button className="btn carousel-extra" onClick={() => (locked ? onUnlock() : setTplOpen(true))}>See {mine.length} post templates</button>
    }>
      <PostCard tone="blue" file={f("word")}>
        <p className="kicker">{name}&apos;s 2026 on LinkedIn</p>
        <YearBack />
        <div className="grow"><p className="body">In one word, this year was</p><p className="big" style={fit(s(a, "word"), 140, 12)}>{s(a, "word")}</p></div><Months /><Sig />
      </PostCard>

      <PostCard tone="" file={f("rhythm")}>
        <p className="kicker">My rhythm</p>
        <div className="grow">
          <p className="mid">{s(a, "posting") === "I don't post yet" ? "I didn't post yet. But I showed up." : "I kept showing up."}</p>
          <Weeks posting={s(a, "posting")} name={s(a, "name")} />
          <div className="stat v-two">
            <div><small>Posting</small><b>{s(a, "posting")}</b></div>
            <div><small>Real relationships</small><b>{s(a, "relationships")}</b></div>
            <div><small>LinkedIn brought me</small><b>{benefits.length ? benefits.slice(0, 2).join(" · ") + (benefits.length > 2 ? ` +${benefits.length - 2}` : "") : "—"}</b></div>
          </div>
        </div><Sig />
      </PostCard>

      <PostCard tone="paper" file={f("favourite-vs-best")}>
        <p className="kicker">Favourite vs best</p>
        <div className="grow">
          <p className="mid">{same ? "My heart and my audience agreed." : "My heart and my audience disagreed."}</p>
          <div className="vs">
            <div className="hl"><small className="v-tag"><HeartIcon />{same && <ChartIcon />}{same ? "I loved it, and so did they" : "I loved"}</small><p>&ldquo;{s(a, "fav")}&rdquo;</p></div>
            {!same && <div><small className="v-tag"><ChartIcon />They loved</small><p>&ldquo;{s(a, "best")}&rdquo;</p></div>}
          </div>
        </div><Sig />
      </PostCard>

      <PostCard tone="yellow" locked={locked} onUnlock={onUnlock} file={f("persona")}>
        {locked ? <Placeholder kicker="My LinkedIn persona" big="The ??????" v={<Emblem id="original" />} /> : (<>
          <p className="kicker">My LinkedIn persona · {rarity}</p>
          <div className="grow"><Emblem id={persona.id} /><p className="body">This year, I was</p><p className="big" style={fit(persona.name, 140, 10)}>{persona.name}</p><p className="body">{persona.line}</p>{rarityPct > 0 && <Rarity pct={rarityPct} />}</div><Sig /></>)}
      </PostCard>

      {s(a, "person") && (
        <PostCard tone="" locked={locked} onUnlock={onUnlock} file={f("person")}>
          {locked ? <Placeholder kicker="The person who mattered" big="??????" /> : (<>
            <p className="kicker">The person who mattered</p>
            <div className="grow"><Link2 me={s(a, "name")} them={s(a, "person")} /><p className="body">Of everyone LinkedIn brought me this year, one stood out.</p><p className="big" style={fit(s(a, "person"), 140, 12)}>{s(a, "person")}</p>{s(a, "person_why") && <p className="body">&ldquo;{s(a, "person_why")}&rdquo;</p>}</div><Sig /></>)}
        </PostCard>
      )}

      <PostCard tone="blue" locked={locked} onUnlock={onUnlock} file={f("lesson")}>
        {locked ? <Placeholder kicker="The lesson" big="??????" /> : (<>
          <p className="kicker">My biggest lesson</p>
          <QuoteMark />
          <div className="grow"><p className="body">If I could tell January-me one thing:</p><p className="mid">{s(a, "lesson")}</p><JanDec /></div><Sig /></>)}
      </PostCard>

      <PostCard tone="yellow" locked={locked} onUnlock={onUnlock} file={f("pledge")}>
        {locked ? <Placeholder kicker="My 2027 pledge" big="In 2027, I will..." v={<Stamp />} /> : (<>
          <p className="kicker">My 2027 pledge</p>
          <div className="grow"><p className="body">In 2027, I will</p><p className="mid">{pledgeText(a)}</p>
            <p className="body sign"><b className="v-signature">{s(a, "name")}</b>Signed {today}</p></div><Stamp /><Sig /></>)}
      </PostCard>

      <PostCard tone="paper" locked={locked} onUnlock={onUnlock} file={f("moves")}>
        {locked ? <Placeholder kicker="My 3 moves for 2027" big="1. ??  2. ??  3. ??" /> : (<>
          <p className="kicker">My 3 moves for 2027</p>
          <div className="grow"><ol className="list v-steps">{moves.map((m, i) => <li key={m.title}><span className="n">{i + 1}</span><span><small>Move {i + 1}</small>{m.title}</span></li>)}</ol></div><Sig /></>)}
      </PostCard>
    </Carousel>
    <PostTemplates open={tplOpen} onClose={() => setTplOpen(false)} items={mine} title="Post about your year" />
    </>
  );
}

/* ---------------- The Mirror ---------------- */
function MirrorSection({ data, link, onUnlock }: { data: Data; link: string; onUnlock: () => void }) {
  const a = data.answers;
  const m = data.mirror;
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const n = data.responses;
  return (
    <section className="mirror">
      <div className="mirror-head">
        <div>
          <p className="eyebrow">The Mirror</p>
          <h2 className="h2">What you think vs what they said</h2>
          {m && <p className="muted" style={{ marginTop: 6 }}>{m.n} {m.n === 1 ? "friend has" : "friends have"} answered. Here&apos;s what they said.</p>}
        </div>
        {m && data.friends.length > 0 && (
          <button className="btn" onClick={() => setOpen(true)}>See every answer ({data.friends.length})</button>
        )}
      </div>
      {!m ? (
        <div className="panel" style={{ marginTop: 16 }}>
          <p className="pill">{n} {n === 1 ? "friend has" : "friends have"} answered</p>
          <p className="muted" style={{ marginTop: 12 }}>
            {!data.signedUp
              ? (n ? "Sign up free to see what they said." : "Sign up free, then send your link. You'll see each answer as it comes in.")
              : "No answers yet. Send your link to people who see your posts. Their answers show up here as they come in."}
          </p>
          <div className="btn-row" style={{ marginTop: 14 }}>
            {!data.signedUp && <button className="btn" onClick={onUnlock}>Sign up free</button>}
            <button className="btn btn--ghost" onClick={async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {} }}>
              {copied ? "Copied" : "Copy my friend link"}
            </button>
          </div>
        </div>
      ) : (
        <div className="bento">
          <div className="bento-tile bt-big">
            <p className="kicker-sm">Why they follow you</p>
            <p className="bt-q">{m.loveMatch ? <>You read them right: <mark>{m.loveTop.toLowerCase()}</mark>.</> : <>You thought {choiceLabel(a, "love").toLowerCase()}. They said <mark>{m.loveTop.toLowerCase()}</mark>.</>}</p>
            <ul className="mb-tally">
              {m.loveTally.slice(0, 4).map((t) => (
                <li key={t.opt}><span>{t.opt}</span><b>{t.n} of {m.n}</b><em className="mb-bar"><i style={{ width: `${(100 * t.n) / m.n}%` }} /></em></li>
              ))}
            </ul>
            <p className="kicker-sm" style={{ marginTop: 28 }}>What you&apos;re known for</p>
            <p className="bt-q sm">You want: <mark>&ldquo;{s(a, "knownFor")}&rdquo;</mark></p>
            <ul className="mb-said">
              {m.known.slice(0, 4).map((k, j) => <li key={j}><small>{k.who}</small>&ldquo;{k.text}&rdquo;</li>)}
            </ul>
          </div>
          <div className="bento-tile bt-word">
            <p className="kicker-sm">Your year in one word</p>
            <div className="mb-words"><span className="me">{s(a, "word")} · you</span>{m.words.map((w, j) => <span key={j}>{w.text}</span>)}</div>
          </div>
          <div className="bento-tile bt-match">
            <p className="kicker-sm">Match</p>
            <p className="bt-pct">{m.match.score}%</p>
            <p className="bt-sub">is how closely your friends see you the way you see yourself.</p>
          </div>
        </div>
      )}
      {open && <AnswersModal friends={data.friends} name={firstName(a)} onClose={() => setOpen(false)} />}
    </section>
  );
}

/* ---------------- Post your year: the "me vs my audience" summary cards ---------------- */
const most = (xs: string[]) => {
  const c: Record<string, number> = {};
  xs.forEach((x) => { const k = x.trim(); if (k) c[k] = (c[k] || 0) + 1; });
  return Object.entries(c).sort((p, q) => q[1] - p[1])[0]?.[0] || "";
};

// Colour themes for the summary card (classes in globals.css: .st-blue etc.)
const SUM_COLOURS = [
  { k: "blue", label: "Blue", swatch: "#0A66C2" },
  { k: "yellow", label: "Yellow", swatch: "#FFE11B" },
  { k: "sky", label: "Sky", swatch: "#A9CBF0" },
  { k: "white", label: "White", swatch: "#FFFFFF" },
] as const;
type SumColour = (typeof SUM_COLOURS)[number]["k"];

// Layout variants: same data, different story
const SUM_VARIANTS = [
  { k: "score", label: "The score" },
  { k: "faceoff", label: "Face-off" },
  { k: "bars", label: "Scoreboard" },
] as const;
type SumVariant = (typeof SUM_VARIANTS)[number]["k"];

function sumData(data: Data) {
  const a = data.answers;
  const m = data.mirror;
  return {
    a, m,
    persona: PERSONAS[data.persona] || PERSONAS.storyteller,
    myWord: s(a, "word") || "—",
    theirWord: (m && most(m.words.map((w) => w.text))) || "???",
    myLove: choiceLabel(a, "love") || "—",
    theirLove: m?.loveTop || "???",
    score: m ? `${m.match.score}%` : "?%",
    stats: [
      [m ? m.match.love : null, "know why they follow me"],
      [m ? m.match.known : null, "know what I'm known for"],
      [m ? m.match.word : null, "guessed my one word"],
    ] as [number | null, string][],
  };
}

function SummaryCard({ data, variant, colour, locked, onUnlock, onSaved }: { data: Data; variant: SumVariant; colour: SumColour; locked: boolean; onUnlock: () => void; onSaved?: () => void }) {
  const waiting = !data.mirror; // nothing to post until the first friend answers
  const d = sumData(data);
  const n = d.m?.n || 0;
  return (
    <PostCard tone="" extra={`sum-card st-${colour}`} locked={locked} onUnlock={onUnlock} onSaved={onSaved} file={`my-year-me-vs-my-audience-${variant}-${colour}`} dlBelow dlWaiting={waiting ? "Unlocks after your first friend answers" : undefined}>
      <p className="kicker">My 2026 on LinkedIn · Me vs my audience</p>

      {variant === "score" && (
        <div className="sum">
          <p className="sum-label">How well my audience knows me</p>
          <p className="sum-pct">{d.score}</p>
          <p className="sum-tag">{d.m ? <>{d.m.match.label} <span>· {d.persona.name}</span></> : "Waiting for answers"}</p>
          <div className="sum-stats">
            {d.stats.map(([v, l]) => <div key={l}><b>{v === null ? "?" : `${v}%`}</b><small>{l}</small></div>)}
          </div>
          <p className="sum-vs">I said <b>{d.myWord}</b>. They said <b className="them">{d.theirWord}</b>.</p>
        </div>
      )}

      {variant === "faceoff" && (
        <div className="sum">
          <div className="fo">
            <div className="fo-col">
              <small>Me</small>
              <p className="fo-word" style={fit(d.myWord, 58, 9.5, 2.4)}>{d.myWord}</p>
              <small className="fo-q">I thought you follow me for</small>
              <p className="fo-why">{d.myLove}</p>
            </div>
            <span className="fo-vs" aria-hidden>VS</span>
            <div className="fo-col them">
              <small>My audience</small>
              <p className="fo-word" style={fit(d.theirWord, 58, 9.5, 2.4)}>{d.theirWord}</p>
              <small className="fo-q">You actually follow me for</small>
              <p className="fo-why">{d.theirLove}</p>
            </div>
          </div>
          <div className="fo-score"><b>{d.score}</b><span>audience match{d.m ? ` · ${d.m.match.label}` : ""}</span></div>
        </div>
      )}

      {variant === "bars" && (
        <div className="sum">
          <p className="sum-label">How well my audience knows me</p>
          <div className="sb-top"><p className="sum-pct sm">{d.score}</p><p className="sum-tag">{d.m ? d.m.match.label : "Waiting for answers"}</p></div>
          <div className="sb">
            {d.stats.map(([v, l]) => (
              <div key={l} className="sb-row">
                <div className="sb-l"><span>{l}</span><b>{v === null ? "?" : `${v}%`}</b></div>
                <div className="sb-track"><i style={{ width: `${v ?? 0}%` }} /></div>
              </div>
            ))}
          </div>
          <p className="sum-vs">{n} {n === 1 ? "person has" : "people have"} played so far.</p>
        </div>
      )}

      <p className="sum-hook">{variant === "faceoff" ? "Who's right? Play and see. Link in the post." : `Can you beat ${d.m ? d.score : "them"}? Link in the post.`}</p>
      <Sig />
    </PostCard>
  );
}

// Three layouts and two colours: enough choice to make it theirs, not so much that they stall.
const PICK_COLOURS = SUM_COLOURS.filter((c) => c.k === "blue" || c.k === "yellow");
function SummaryPicker({ data, onUnlock, onSaved }: { data: Data; onUnlock: () => void; onSaved: () => void }) {
  const [vi, setVi] = useState(0);
  const [colour, setColour] = useState<SumColour>("blue");
  const n = SUM_VARIANTS.length;
  const v = SUM_VARIANTS[vi];
  return (
    <div className="sum-wrap">
      <SummaryCard data={data} variant={v.k} colour={colour} locked={!data.signedUp} onUnlock={onUnlock} onSaved={onSaved} />
      <div className="sum-ctrl">
        <button className="btn ghost" onClick={() => setVi((vi + n - 1) % n)} aria-label="Previous layout">&larr;</button>
        <p><b>{v.label}</b><span>Layout {vi + 1} of {n}</span></p>
        <button className="btn ghost" onClick={() => setVi((vi + 1) % n)} aria-label="Next layout">&rarr;</button>
      </div>
      <div className="swatches">
        {PICK_COLOURS.map((c) => (
          <button key={c.k} className={`swatch${colour === c.k ? " sel" : ""}`} onClick={() => setColour(c.k)} aria-pressed={colour === c.k}>
            <i style={{ background: c.swatch }} />{c.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function PostYourYear({ data, link, onUnlock, onPosted }: { data: Data; link: string; onUnlock: () => void; onPosted: () => void }) {
  const a = data.answers;
  const m = data.mirror;
  const [copied, setCopied] = useState(false);
  const [tplOpen, setTplOpen] = useState(false);
  const theirWord = m ? most(m.words.map((w) => w.text)) : "";
  const text = m
    ? `I looked back at my 2026 on LinkedIn, then asked my audience to describe it too.\n\nMy word for the year: ${s(a, "word")}. Yours: ${theirWord || "?"}.\nI thought you came for my ${choiceLabel(a, "love").toLowerCase()}. You said ${m.loveTop.toLowerCase()}.\nMy audience knows me ${m.match.score}%.\n\nThink you know me better? Can you beat ${m.match.score}%? ${link}`
    : `I looked back at my 2026 on LinkedIn. My word for the year: ${s(a, "word")}.\n\nNow I want to know if you saw the same year. What am I known for? What do you actually come here for?\n\nTell me here, and I'll share what everyone said: ${link}`;
  return (
    <section className="post-year" id="post">
      <p className="eyebrow">Post your year</p>
      <h2 className="h2">Your 2026, me vs my audience</h2>
      <p className="lede" style={{ marginTop: 8 }}>Pick a layout, download it and post it. Every answer your audience sends updates the score.</p>
      <div className="post-year-grid">
        <SummaryPicker data={data} onUnlock={onUnlock} onSaved={onPosted} />
        <div className="panel">
          <h3>Post it on LinkedIn</h3>
          {data.signedUp && !m && (
            <div className="waiting">
              <span className="ico"><LockIcon /></span>
              <div>
                <b>Waiting for your first friend</b>
                <p>Your card needs at least one answer to compare with. Once a friend answers, you can download it and copy your post.</p>
                <a href="#ask">Ask your friends →</a>
                <Proof kind="my-waiting" style={{ marginTop: 10 }} />
              </div>
            </div>
          )}
          <div className="tpl-row">
            <p><b>Prefer a ready-made post?</b> 3 templates that compare you with your audience.</p>
            <button className="btn btn--ghost" onClick={() => setTplOpen(true)} disabled={!data.signedUp}>Post templates</button>
          </div>
          <ol className="steps">
            <li><b>Pick and download.</b> Choose a layout and colour under the card, then Download image.</li>
            <li><b>Copy the post.</b> It already has your link, so your audience can play straight away.</li>
            <li><b>Post it.</b> Add the image and paste the text.</li>
          </ol>
          <textarea className="input post-text" readOnly value={!data.signedUp ? "Sign up free to get your post, ready to paste." : m ? text : "Your post unlocks after your first friend answers."} rows={8} aria-label="Post text" />
          <div className="btn-row" style={{ marginTop: 12 }}>
            <button className="btn" disabled={!data.signedUp || !m} onClick={async () => { try { await navigator.clipboard.writeText(text); onPosted(); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {} }}>{copied ? "Copied" : "Copy post"}</button>
            {data.signedUp && m
              ? <a className="btn btn--ghost" href="https://www.linkedin.com/feed/?shareActive=true" target="_blank" rel="noopener" onClick={onPosted}>Open LinkedIn</a>
              : <button className="btn btn--ghost" disabled>Open LinkedIn</button>}
          </div>
        </div>
      </div>
      <PostTemplates open={tplOpen} onClose={() => setTplOpen(false)} items={templatesFor(a, m, theirWord, link).filter((x) => x.group === "audience")} onCopied={onPosted} title="Post me vs my audience" />
    </section>
  );
}

/* ---------------- Every answer, friend by friend ---------------- */
function AnswersModal({ friends, name, onClose }: { friends: Friend[]; name: string; onClose: () => void }) {
  const [sel, setSel] = useState(0);
  const qs = friendQ(name);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);
  const f = friends[Math.min(sel, friends.length - 1)];
  const answerOf = (k: string) => {
    const v = choiceLabel(f.answers, k);
    return v || <span className="muted">Skipped</span>;
  };
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Every answer" onClick={(e) => e.stopPropagation()}>
        <div className="modal-top">
          <h3>Every answer</h3>
          <button className="modal-x" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="modal-body">
          <ul className="who-list" role="tablist">
            {friends.map((fr, i) => (
              <li key={i}>
                <button role="tab" aria-selected={i === sel} className={i === sel ? "on" : ""} onClick={() => setSel(i)}>
                  <b>{fr.who}</b>
                  <span>{fr.named ? "Shared their name" : "Anonymous"} · {new Date(fr.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                </button>
              </li>
            ))}
          </ul>
          <dl className="qa">
            {qs.map((q) => (
              <div key={q.k}>
                <dt>{q.q}</dt>
                <dd>{answerOf(q.k)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Progress checklist ---------------- */
function Checklist({ answered, posted }: { answered: boolean; posted: boolean }) {
  const steps = [
    { label: "Answer your questions", done: true, href: "" },
    { label: "Ask your friends", done: answered, href: "#ask" },
    { label: "Post it on LinkedIn", done: posted, href: "#post" },
  ];
  const now = steps.findIndex((x) => !x.done);
  const pct = ((steps.filter((x) => x.done).length - 1) / (steps.length - 1)) * 100 + (now >= 0 ? 100 / (steps.length - 1) / 2 : 0);
  return (
    <nav className="stepper" aria-label="Your progress">
      <div className="stp-track" aria-hidden><i style={{ width: `${Math.min(100, pct)}%` }} /></div>
      <ol>
        {steps.map((x, i) => {
          const state = x.done ? "done" : i === now ? "now" : "todo";
          const inner = (
            <>
              <span className="stp-dot">{x.done ? "✓" : ""}</span>
              <span className="stp-n">0{i + 1}</span>
              <span className="stp-l">{x.label}</span>
              <span className="stp-s">{state === "done" ? "Done" : state === "now" ? "You are here" : "Next"}</span>
            </>
          );
          return (
            <li key={x.label} className={state}>
              {x.href ? <a href={x.href}>{inner}</a> : <a aria-disabled>{inner}</a>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------------- Friend link ---------------- */
function FriendPanel({ data, link, onShared, first }: { data: Data; link: string; onShared: () => void; first?: boolean }) {
  const [copied, setCopied] = useState(false);
  const n = data.responses;
  const msg = `I'm looking back at my 2026 on LinkedIn. You've seen my posts, so what did my year look like from your side? It takes 60 seconds: ${link}`;
  const copy = async (text: string) => {
    onShared(); try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  };
  return (
    <div className={"next-step" + (first ? "" : " later")} id="ask">
      <div className="ns-head">
        <div className="ns-faces" aria-hidden>
          {Array.from({ length: Math.max(3, Math.min(n, 5)) }).map((_, i) => <i key={i} className={i < n ? "on" : ""}>{i < n ? "✓" : "?"}</i>)}
        </div>
        <p className="kicker-sm">{n ? `${n} ${n === 1 ? "friend has" : "friends have"} answered` : first ? "Your next step" : "No answers yet"}</p>
        <h3>{first ? "Ask your friends what they think of your LinkedIn" : "Ask more friends what they think of your LinkedIn"}</h3>
      </div>
      <div className="ns-do">
        <div className="linkbox">
          <input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Your friend link" />
          <button onClick={() => copy(link)}>{copied ? "Copied" : "Copy link"}</button>
        </div>
        <div className="btn-row">
          <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener" onClick={onShared}>WhatsApp</a>
          <a className="btn btn--ghost" href={`https://www.linkedin.com/messaging/compose/?body=${encodeURIComponent(msg)}`} target="_blank" rel="noopener" onClick={onShared}>LinkedIn DM</a>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Sign-up (email only) ---------------- */
function SignupPanel({ id, token, inputRef, onDone }: { id: string; token: string; inputRef: React.RefObject<HTMLInputElement | null>; onDone: () => void }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const res = await fetch(`/api/my-year/${id}/signup`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, email, consent }) });
    if (!res.ok) { setErr((await res.json().catch(() => ({}))).error || "Something went wrong."); setBusy(false); return; }
    setSession(email.trim().toLowerCase());
    onDone();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  return (
    <form className="panel dark" onSubmit={submit}>
      <p className="eyebrow" style={{ marginBottom: 8, color: "var(--clay)" }}>Free</p>
      <h3>Unlock the rest of your year</h3>
      <p className="muted" style={{ marginTop: 8 }}>
        Your persona and how rare it is, your biggest lesson, your 2027 pledge, three moves for next year and every answer your friends give.
      </p>
      <label className="field" style={{ marginTop: 18 }}>
        <span style={{ color: "var(--night-muted)" }}>Email</span>
        <input ref={inputRef} className="input" type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="check">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>Email me about programmes and sessions from The Second Income Project. Unsubscribe any time.</span>
      </label>
      {err && <p className="err">{err}</p>}
      <button className="btn" style={{ marginTop: 14, width: "100%" }} disabled={busy}>{busy ? "Unlocking..." : "Unlock my full year →"}</button>
      <p className="small" style={{ marginTop: 10, color: "var(--night-muted)" }}>POC: no email is sent. Sign-up is saved locally.</p>
    </form>
  );
}

/* ---------------- LinkedIn Marathon, tied to what they decided ---------------- */
function MarathonCard({ answers, mirror }: { answers: Answers; mirror: Mirror | null }) {
  const pledge = pledgeText(answers);
  const known = mirror?.known[0]?.text;
  return (
    <section className="marathon-card">
      <a className="mc-thumb" href={MARATHON.url} target="_blank" rel="noopener">
        <img src="/linkedin-marathon.jpg?v=2" width={2400} height={1200} alt="LinkedIn Marathon poster: January 2027, live online, six Saturday sessions, hosted by Bhawin Patel" />
      </a>
      <div className="mc-text">
        <p className="kicker-sm">What&apos;s next for 2027</p>
        <h3>You said: <span className="hl-text">{pledge}</span></h3>
        <p className="mc-copy">
          The {MARATHON.name} is where that starts: six live Saturdays from {MARATHON.starts}.
          {known && <> Your friends already see you as <b>&ldquo;{known}&rdquo;</b>. This helps the rest of LinkedIn see it too.</>}
        </p>
        <div className="mc-foot">
          <a className="btn" href={MARATHON.url} target="_blank" rel="noopener">See the LinkedIn Marathon →</a>
          <span>{MARATHON.group}</span>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Carousel: one card after another, always auto-scrolls ---------------- */
function Carousel({ children, autoplay, label, extra }: { children: React.ReactNode; autoplay?: boolean; label: string; extra?: React.ReactNode }) {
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
        {extra}
      </div>
    </div>
  );
}

function LockIcon() {
  return (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="4" y="11" width="16" height="10" rx="1" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>);
}
function DownloadIcon() {
  return (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3v12" /><path d="M7 10l5 5 5-5" /><path d="M5 21h14" /></svg>);
}
