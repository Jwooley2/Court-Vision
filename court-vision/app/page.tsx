import Link from "next/link";
import { ReplayOpeningIntro } from "./components/OpeningIntro";

export default function Home() {
  return (
    <section className="page home-page" aria-labelledby="home-title">
      <h1 id="home-title" className="page-title">Court Vision</h1>
      <p className="page-subtitle">Compare basketball careers on your terms.</p>

      <div className="card-grid">
        <Link href="/compare" className="card home-featured">
          <h2>Compare players</h2>
          <p>Start with Jordan vs. LeBron. Compare career stats and honors, then see who leads with your weights.</p>
          <span className="home-featured-action">Start a comparison <span aria-hidden="true">→</span></span>
        </Link>

        <Link href="/players" className="card">
          <h2>Players</h2>
          <p>Find players by position or decade and explore their career profiles.</p>
        </Link>

        <Link href="/rankings" className="card">
          <h2>Rankings</h2>
          <p>Rank the roster by what matters to you, from championships to longevity.</p>
        </Link>

        <Link href="/starting-five" className="card">
          <h2>Starting Five</h2>
          <p>Pick your all-time lineup and save it on this device.</p>
        </Link>

        <p className="home-upcoming">Coming later: Team Simulator</p>
      </div>
      <ReplayOpeningIntro />
    </section>
  );
}
