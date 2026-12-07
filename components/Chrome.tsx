import Link from "next/link";
import SessionBadge from "./SessionBadge";

// TODO: set to the live SIP website once the domain is final.
const SITE = "https://tsiproject.com";

export function Header() {
  return (
    <header className="top">
      <div className="wrap">
        <Link href="/" className="brand">
          <img src="/tsi-mark.svg" alt="" />
          <b>The Second Income Project</b>
        </Link>
        <SessionBadge />
      </div>
    </header>
  );
}

// Same as the footer on The Second Income Project website.
export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <b>The Second Income Project</b>
            <p className="legal">An initiative by AtliQ Technologies</p>
          </div>
          <div>
            <h4>Programmes</h4>
            <ul>
              <li><a href="https://app.tsiproject.com/">Mini Marathon</a></li>
              <li><a href={`${SITE}/linkedin-marathon`}>LinkedIn Marathon</a></li>
              <li><a href={`${SITE}/personal-branding-cohort`}>Personal Branding Cohort</a></li>
              <li><a href={`${SITE}/programmes`}>Micro-Entrepreneurship Cohort</a></li>
              <li><a href={`${SITE}/reputation-tribe`}>Reputation Tribe</a></li>
            </ul>
          </div>
          <div>
            <h4>Read</h4>
            <ul>
              <li><a href={`${SITE}/about`}>About us</a></li>
              <li><a href="https://substack.com/@winwithbhawin" target="_blank" rel="noopener">Bhawin on Substack</a></li>
              <li><a href="https://www.linkedin.com/in/bhawin2008/" target="_blank" rel="noopener">Bhawin on LinkedIn</a></li>
            </ul>
          </div>
          <div>
            <h4>Policies</h4>
            <ul>
              <li><a href="#">Contact</a></li>
              <li><a href="#">Terms</a></li>
              <li><a href="#">Privacy</a></li>
              <li><a href="#">Refunds</a></li>
            </ul>
          </div>
        </div>
        <div className="copy">© 2026 The Second Income Project. Built in India.</div>
      </div>
    </footer>
  );
}
