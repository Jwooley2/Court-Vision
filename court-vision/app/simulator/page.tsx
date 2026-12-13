import Link from "next/link";

export default function SimulatorPage() {
  return (
    <section className="page" aria-labelledby="simulator-title">
      <h1 id="simulator-title" className="page-title">Team Simulator</h1>
      <p className="page-subtitle">Simulations aren’t available yet.</p>
      <div className="card-grid">
        <Link href="/starting-five" className="card">
          <h2>Build a Starting Five</h2>
          <p>Pick your all-time lineup while you wait.</p>
        </Link>
      </div>
    </section>
  );
}
