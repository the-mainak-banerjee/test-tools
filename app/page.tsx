import Link from "next/link";
import { Header, Footer } from "@/components/Chrome";
import { getDB } from "@/lib/db";
import { TOOL } from "@/lib/myYear";
import { REP } from "@/lib/reputation";
import { PROOF, fmtCount, socialFrom } from "@/lib/social";
import { MyYearThumb, ReputationThumb } from "@/components/TestThumbs";

export const dynamic = "force-dynamic";

export default async function Home() {
  const db = await getDB();
  const social = socialFrom(db.runs);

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

          <div className="tools">
            <Link href="/my-year" className="tool">
              <MyYearThumb />
              <span className="tag">New · Year-end</span>
              <h3>{TOOL.name}</h3>
              <p className="muted">{TOOL.short}</p>
              <div className="meta"><span>{TOOL.minutes} min</span><span className="taken"><b>{fmtCount(social.myYear.count ?? PROOF.demoCount.myYear)} professionals</b> have taken it</span><span className="go">Start →</span></div>
            </Link>
            <div className="tool has-sample">
              <ReputationThumb />
              <span className="tag">Popular</span>
              <h3><Link href="/reputation" className="tool-main">{REP.name}</Link></h3>
              <p className="muted">{REP.short}</p>
              <div className="meta"><span>{REP.minutes} min</span><span className="taken"><b>{fmtCount(social.rep.count ?? PROOF.demoCount.rep)} professionals</b> have taken it</span><span className="go">Start →</span></div>
              <Link href="/reputation/sample" className="tool-sample">See a sample result →</Link>
            </div>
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
