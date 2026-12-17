// LinkedIn Marathon promo for the Reputation Test (result page and the rater's thank-you screen).
import { MARATHON } from "@/lib/myYear";
import type { PartKey } from "@/lib/reputation";

const POSTER_ALT = "LinkedIn Marathon poster: January 2027, live online, six Saturday sessions, hosted by Bhawin Patel";

const WHY: Record<PartKey, string> = {
  find: "Findability is the quickest score to move, and the one most people never start.",
  reach: "Reach only grows when people outside your company see your work.",
  contrib: "People can only credit you when the story has been told.",
  standing: "Calls come from people who remember you. They remember who they keep seeing.",
};

// Tied to the weakest of the four scores once it's unlocked.
export function RepMarathon({ weakest }: { weakest?: { key: PartKey; label: string } }) {
  return (
    <section className="marathon-card" id="marathon">
      <a className="mc-thumb" href={MARATHON.url} target="_blank" rel="noopener">
        <img src="/linkedin-marathon.jpg?v=2" width={2400} height={1200} alt={POSTER_ALT} />
      </a>
      <div className="mc-text">
        <p className="kicker-sm">{weakest ? `Fix first: ${weakest.label}` : "What's next for 2027"}</p>
        <h3>A score does not <span className="hl-text">fix itself.</span></h3>
        <p className="mc-copy">
          {weakest && <>{WHY[weakest.key]} </>}
          The {MARATHON.name} is six live Saturdays from {MARATHON.starts}: positioning, profile, content and networking, built in your own name.
        </p>
        <div className="mc-foot">
          <a className="btn" href={MARATHON.url} target="_blank" rel="noopener">See the LinkedIn Marathon →</a>
          <span>{MARATHON.group}</span>
        </div>
      </div>
    </section>
  );
}

// Small version for the rater's thank-you screen.
export function MarathonLine() {
  return (
    <div className="cohort-line">
      <img src="/linkedin-marathon.jpg?v=2" width={2400} height={1200} alt={POSTER_ALT} />
      <div className="cl-body">
        <small>{MARATHON.name} · starts {MARATHON.starts}</small>
        <b>Want LinkedIn to know you for <span className="ul-y">the right thing</span>?</b>
        <p>Six live Saturdays: positioning, profile, content and networking, built alongside your job.</p>
        <a className="btn" href={MARATHON.url} target="_blank" rel="noopener">See the Marathon →</a>
      </div>
    </div>
  );
}
