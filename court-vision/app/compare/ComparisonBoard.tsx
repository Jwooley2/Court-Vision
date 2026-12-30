"use client";

import { useState } from "react";
import {
  comparisonRows, comparisonValue, comparisonLeader, pickComparison, startingPair,
  type ComparisonPlayer, type CompareScale, type CompareView,
} from "../../lib/player-comparison";
import type { SharedComparison } from "../../lib/comparison-link";
import styles from "./compare.module.css";
import ComparisonHonors from "./ComparisonHonors";
import ComparisonSummary from "./ComparisonSummary";

const views = [["regular","Regular Season"],["playoffs","Playoffs"]] as const;
const scales = [["average","Per game"],["total","Career totals"]] as const;

export default function ComparisonBoard({players, preview = false, fixtureMode = false, profileBase = "", shared, invalidShare = false}: {
  players: ComparisonPlayer[];
  preview?: boolean;
  fixtureMode?: boolean;
  profileBase?: string;
  shared?: SharedComparison;
  invalidShare?: boolean;
}) {
  const [pair, setPair] = useState(() => shared ? { left: shared.left, right: shared.right } : startingPair(players));
  const [editing, setEditing] = useState(false);
  const [showSummary, setShowSummary] = useState(Boolean(shared));
  const [view, setView] = useState<CompareView>("regular");
  const [scale, setScale] = useState<CompareScale>("average");
  const left = players.find((p) => p.id === pair?.left);
  const right = players.find((p) => p.id === pair?.right);
  const viewName = views.find(([key]) => key === view)?.[1];
  function choose(side: "left" | "right", player: ComparisonPlayer) {
    return <div className={styles.player} data-side={side}>
      <label>
        <span>{side === "left" ? "Player 1" : "Player 2"}</span>
        <select value={player.id} onChange={(e) => {
          const id = Number(e.target.value);
          setEditing(true);
          setPair((current) => current ? pickComparison(current, side, id, players) : current);
        }}>
          {players.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      <div className={styles.playerMeta}>
        {player.position && <span>{player.position}</span>}
        <a href={`${profileBase}/players/${player.id}`} aria-label={`View ${player.name}’s profile`}>View profile</a>
      </div>
    </div>;
  }
  return <section className={styles.page} aria-labelledby="compare-title">
    <header className={styles.hero}>
      <p className={styles.eyebrow}>Court Vision / Comparisons{preview ? " / Private preview" : ""}</p>
      <h1 id="compare-title">Compare two careers.</h1>
      <p>Put two players side by side. The numbers are here; the call is yours.</p>
      {invalidShare && <p role="status">This comparison link couldn’t be opened. It may be incomplete or refer to a player who is no longer available. Start a new comparison below.</p>}
      {fixtureMode && <p role="status">Test roster: these are fictional players.</p>}
    </header>
    {!pair || !left || !right ? <p>At least two players are needed for a comparison.</p> : <>
      <div className={styles.matchup}>
        {choose("left",left)}
        <button type="button" className={styles.swap} onClick={() => { setEditing(true); setPair({left:pair.right,right:pair.left}); }} aria-label="Swap players" title="Swap players">
          <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 8h17m-5-5 5 5-5 5M21 16H4m5-5-5 5 5 5" />
          </svg>
        </button>
        {choose("right",right)}
      </div>
      <div className={`${styles.group} ${styles.pageModes}`} role="group" aria-label="Comparison view">
        <button type="button" aria-pressed={!showSummary} onClick={() => setShowSummary(false)}>Career comparison</button>
        <button type="button" aria-pressed={showSummary} onClick={() => setShowSummary(true)}>Summarize &amp; Share</button>
      </div>
      <div hidden={!showSummary}><ComparisonSummary players={players} left={left} right={right} shared={shared} preview={preview} editing={editing} beginEditing={() => setEditing(true)} /></div>
      <div hidden={showSummary}>
      <nav className={styles.sectionLinks} aria-label="Comparison sections">
        <a href="#honors-title">Honors &amp; accolades</a><a href="#stats-title">Career stats</a>
      </nav>
      <ComparisonHonors left={left} right={right} />
      <section className={styles.panel} aria-labelledby="stats-title">
        <div className={styles.sectionTop}>
          <p className={styles.eyebrow}>By the numbers</p>
          <h2 id="stats-title">Career stats</h2>
        </div>
        <div className={styles.controls}>
          <div className={styles.group} role="group" aria-label="Comparison section">
            {views.map(([key,label]) => <button type="button" key={key} aria-pressed={view === key} onClick={() => setView(key)}>{label}</button>)}
          </div>
          <div className={styles.group} role="group" aria-label="Counting stats display">
            {scales.map(([key,label]) => <button type="button" key={key} aria-pressed={scale === key} onClick={() => setScale(key)}>{label}</button>)}
          </div>
        </div>
        <table className={styles.table} aria-describedby="compare-notes">
          <caption>{viewName}{scale === "average" ? " · Per game" : " · Career totals"}</caption>
          <colgroup><col className={styles.labelColumn} /><col /><col /></colgroup>
          <thead><tr><th scope="col">Category</th><th scope="col" data-side="left">{left.name}</th><th scope="col" data-side="right">{right.name}</th></tr></thead>
          <tbody>{comparisonRows(left,right,view,scale).map(({ key,label,left:leftValue,right:rightValue,format }) => {
            const leader = comparisonLeader(leftValue, rightValue, format);
            const l = comparisonValue(leftValue, format), r = comparisonValue(rightValue, format);
            return <tr key={key}><th scope="row">{label}</th>
              <td data-missing={leftValue === null} data-leading={leader === "left"} aria-label={leader === "left" ? `${l}, higher value` : undefined}>{l}</td>
              <td data-missing={rightValue === null} data-leading={leader === "right"} aria-label={leader === "right" ? `${r}, higher value` : undefined}>{r}</td>
            </tr>;
          })}</tbody>
        </table>
        <div className={styles.notes} id="compare-notes">
          <p><span className={styles.leadLegend}>Green</span> marks the higher value in each row. Equal or unavailable comparisons stay neutral.</p>
          <p>— means unavailable or not applicable. It isn’t zero.</p>
            <p>Games and seasons are counts; shooting percentages always use the selected career split.</p>
            {[left,right].map((p) => p.scope && <p key={p.id}><strong>{p.name}:</strong> {p.scope}</p>)}
          <details>
            <summary>Sources and profiles</summary>
            <ul>{[left,right].map((p) => {
              const nba = view === "playoffs" ? p.sources.playoffs ?? p.sources.regular : p.sources.regular;
              return <li key={p.id}><strong>{p.name}:</strong> <a href={`${profileBase}/players/${p.id}`}>Court Vision profile</a>{nba && <> · <a href={nba}>NBA.com</a></>}{p.sources.bref && <> · <a href={p.sources.bref}>Basketball-Reference</a></>}</li>;
            })}</ul>
          </details>
        </div>
      </section>
      </div>
    </>}
  </section>;
}
