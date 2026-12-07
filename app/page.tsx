import Link from "next/link";
import { Header, Footer } from "@/components/Chrome";
import { getDB } from "@/lib/db";
import { TOOL } from "@/lib/myYear";

export const dynamic = "force-dynamic";

const REPUTATION_ARTIFACT = "https://claude.ai/artifact/QZ5gr3qwtyEqs5vh71hFev";

export default async function Home() {
  const db = await getDB();
  const myYearCount = db.runs.filter((r) => r.tool === TOOL.slug).length;
  const friendAnswers = db.runs.reduce((n, r) => n + r.responses.length, 0);

  return (
    <>
      <Header />
      <main>
        <section className="hero wrap">
          <p className="eyebrow">Free tests · 3 minutes each</p>
          <h1 className="h1">How do people <span className="accent">really</span> see you?</h1>
          <p className="lede">
            Short tests that compare how you see yourself with how the people around you see you.
            Take one, send it to your friends and see the gap.
          </p>
          {(myYearCount > 0 || friendAnswers > 0) && (
            <p className="pill" style={{ marginTop: 22 }}>
              {myYearCount} {myYearCount === 1 ? "person has" : "people have"} looked back at their year · {friendAnswers} friend {friendAnswers === 1 ? "answer" : "answers"}
            </p>
          )}

          <div className="tools">
            <Link href="/my-year" className="tool">
              <span className="tag">New · Year-end</span>
              <h3>{TOOL.name}</h3>
              <p className="muted">{TOOL.short}</p>
              <div className="meta"><span>{TOOL.minutes} min</span><span>Friends answer in 60 sec</span><span className="go">Start →</span></div>
            </Link>
            <a href={REPUTATION_ARTIFACT} className="tool" target="_blank" rel="noopener">
              <span className="tag">Popular</span>
              <h3>The Reputation Test</h3>
              <p className="muted">Your title is not your reputation. Find out what people say about you when you&apos;re not in the room.</p>
              <div className="meta"><span>3 min</span><span>Anonymous ratings</span><span className="go">Start →</span></div>
            </a>
          </div>

          <div className="how">
            <div><b>01</b>Answer a few honest questions about yourself.</div>
            <div><b>02</b>Send your link to friends. They answer in 60 seconds.</div>
            <div><b>03</b>See what you think next to what they think.</div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
