"use client";
// The Personal Branding Cohort promo, shared by the result page and the rater's thank-you screen.
import { COHORT } from "@/lib/reputation";

const GENERIC_PAIN = "Right now, most of your best work is only seen by the people you work with.";

export function CohortCard({ want, pain = GENERIC_PAIN }: { want?: string; pain?: string }) {
  return (
    <section className="marathon-card cohort-card" id="cohort">
      <a className="mc-poster" href={COHORT.url} target="_blank" rel="noopener">
        <img src="/personal-branding-cohort.jpg?v=2" width={2400} height={1200} alt="Personal Branding Cohort 2027: eight weeks to build a personal brand that works while you work. Led by Bhawin Patel." />
      </a>
      <div className="cohort-body">
        <div className="mc-text">
          <p className="eyebrow" style={{ marginBottom: 10 }}>{COHORT.name}</p>
          {want ? <h3>You want to be known for <span className="hl-text">{want}</span>.</h3> : <h3>Your title is not your reputation.</h3>}
          <p style={{ marginTop: 10 }}>{pain}</p>
        </div>
        <div>
          <p className="cohort-sub" style={{ marginTop: 0 }}>Sound familiar?</p>
          <ul className="cohort-pains">
            <li>Your work is good, but <span className="ul-y">only your team knows it</span>.</li>
            <li>You write a LinkedIn post, read it twice, and <span className="ul-b">delete it</span>.</li>
            <li>The calls go to people who are <span className="ul-y">easier to name</span>, not better at the work.</li>
          </ul>
        </div>
      </div>
      <div className="cohort-action">
        <div>
          <p className="cohort-if">If even one of these is you, this cohort was built for it.</p>
          <ul className="cohort-facts">
            <li><CalIcon /><span><b>Sat 6 Feb</b> first session</span></li>
            <li><SeatIcon /><span><b>70 seats</b> by interview</span></li>
            <li><LiveIcon /><span><b>8 weeks</b> live, for people with a full-time job</span></li>
          </ul>
        </div>
        <a className="btn" href={COHORT.url} target="_blank" rel="noopener">See if it fits you →</a>
      </div>
    </section>
  );
}

// Small version for the rater's thank-you screen: one line, one link, no buttons.
export function CohortLine() {
  return (
    <div className="cohort-line">
      <img src="/personal-branding-cohort.jpg?v=2" width={2400} height={1200} alt="Personal Branding Cohort: eight weeks to build a personal brand that works while you work. Starts Sat 6 February, 8 Saturdays online, 70 seats by interview." />
      <div className="cl-body">
        <small>{COHORT.name}</small>
        <b>Your work is good, but <span className="ul-y">only your team knows it</span>?</b>
        <p>Profile, positioning, content and the habits to keep it going, built alongside your job, not instead of it.</p>
        <a className="btn" href={COHORT.url} target="_blank" rel="noopener">See the cohort →</a>
      </div>
    </div>
  );
}

const ico = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
function CalIcon() { return <svg {...ico}><rect x="3" y="5" width="18" height="16" rx="1" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>; }
function SeatIcon() { return <svg {...ico}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.6" /><path d="M16 14.2c2.8.3 5 2.6 5 5.8" /></svg>; }
function LiveIcon() { return <svg {...ico}><rect x="3" y="5" width="14" height="12" rx="1" /><path d="M17 9l4-2v8l-4-2" /><path d="M7 21h6" /></svg>; }
