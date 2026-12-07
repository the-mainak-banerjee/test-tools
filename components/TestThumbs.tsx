// Code-drawn thumbnails for the test cards. No image files needed.

export function MyYearThumb() {
  return (
    <div className="thumb th-year" aria-hidden>
      <span className="th-bg">2026</span>
      <div className="th-cards">
        <div className="th-card blue"><small>My 2026 on LinkedIn</small><b>Momentum</b><i className="th-months">{"JFMAMJJASOND".split("").map((m, k) => <em key={k} />)}</i></div>
        <div className="th-card ink"><small>My rhythm</small><b>I kept showing up.</b><i className="th-weeks">{Array.from({ length: 24 }).map((_, k) => <em key={k} className={k % 5 === 3 ? "off" : ""} />)}</i></div>
        <div className="th-card yel"><small>My persona</small><b>The Storyteller</b></div>
      </div>
    </div>
  );
}

export function ReputationThumb() {
  const r = 34, c = 2 * Math.PI * r;
  return (
    <div className="thumb th-rep" aria-hidden>
      <div className="th-ring">
        <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r={r} className="trk" /><circle cx="40" cy="40" r={r} className="val" strokeDasharray={`${c * 0.54} ${c}`} /></svg>
        <span><b>54</b>/100</span>
      </div>
      <div className="th-bars">
        <p><span>How I see me</span><i><em style={{ width: "78%" }} /></i></p>
        <p><span>How they see me</span><i><em className="them" style={{ width: "54%" }} /></i></p>
        <p className="gap">The gap: <b>24 points</b></p>
      </div>
    </div>
  );
}
