"use client";

import { useMemo, useState } from "react";
import { activeCriteria, awardCriteria, longevityCriteria, overlapsTotalAccolades, presetDescriptions, presets, rankPlayers, statCriteria, totalAccoladesCriterion, type Criterion, type RankingPlayer, type Weights } from "../../lib/rankings";
import AwardCount from "./AwardCount";
import SavedPresets from "./SavedPresets";
import styles from "./rankings.module.css";

export default function RankingsBoard({
  players, fixtureMode = false, preview = false, profileBase = "",
}: { players: RankingPlayer[]; fixtureMode?: boolean; preview?: boolean; profileBase?: string }) {
  const [weights, setWeights] = useState<Weights>(presets["Start here"]);
  const [preset, setPreset] = useState<keyof typeof presets | "Custom">("Start here");
  const [minimumElite, setMinimumElite] = useState(0);
  const { ranked, partial, unranked, belowMinimum, active } = useMemo(() => rankPlayers(players, weights, minimumElite), [players, weights, minimumElite]);
  const maxElite = players.reduce((max, { values }) => Math.max(max, values.elite ?? 0), minimumElite);
  const awardCount = awardCriteria.filter(({ key }) => weights[key] > 0).length;
  function changeWeight(key: Criterion, value: number) {
    setWeights((old) => ({
      ...old,
      ...(value > 0 && overlapsTotalAccolades(key) ? { totalAccolades: 0 } : {}),
      [key]: value,
    }));
    setPreset("Custom");
  }
  const slider = ({ key, label, unit }: { key: Criterion; label: string; unit: string }, award = false) => {
    const coverageNotice = key === "steals" || key === "blocks";
    return (
      <label className={styles.control} key={key}>
        <span>{award ? "Weight" : <>{label} <small>({unit})</small></>}</span>
        <span aria-hidden="true">{weights[key]}</span>
        <input type="range" min={award ? "1" : "0"} max="5" step="1" value={weights[key]}
          aria-label={award ? label + " weight" : label} aria-describedby={award ? "awards-help" : coverageNotice ? `weight-help ${key}-coverage` : "weight-help"}
          onChange={(e) => changeWeight(key, Number(e.target.value))} />
        {coverageNotice && <small className={styles.coverage} id={`${key}-coverage`}>
          Not tracked in every era. Some players don’t have a complete career record for {key}.
        </small>}
      </label>
    );
  };
  const selected = activeCriteria(weights);
  const profile = (player: RankingPlayer) => <a href={`${profileBase}/players/${player.id}`}>{player.name}</a>;
  const statsBreakdown = (player: RankingPlayer) => (
    <details className={styles.breakdown}>
      <summary>Stats behind this score</summary>
      <dl>{selected.map(({ key, label, unit }) => {
        const value = player.values[key];
        const singular = value === 1 && ["seasons", "titles", "MVPs", "awards", "selections", "honors"].includes(unit);
        const formatted = value === null ? "Unavailable" : `${Number.isInteger(value) ? value : value.toFixed(1)} ${singular ? unit.slice(0, -1) : unit}`;
        return <div key={key}><dt>{label}</dt><dd><AwardCount player={player} metric={key} label={label} formatted={formatted} /></dd></div>;
      })}</dl>
    </details>
  );
  return (
    <section className={styles.page} aria-labelledby="rankings-title">
      <header className={styles.hero}>
        <p className={styles.eyebrow}>Court Vision · Rankings builder{preview ? " · Private preview" : ""}</p>
        <h1 id="rankings-title">Your criteria. Your rankings.</h1>
        <p>Decide what makes a great career. Move the sliders and see how your list changes.</p>
        {fixtureMode && <p role="status">Test roster. These are sample players, not NBA records.</p>}
        {preview && <p>Snapshot of the 12 live profiles on Dec. 11, 2026. This preview doesn’t change the live site.</p>}
      </header>
      <div className={styles.grid}>
        <fieldset className={styles.panel} id="ranking-weights" tabIndex={-1}>
          <legend>What matters to you?</legend>
          <div className={styles.presets} aria-label="Starting points">
            {(Object.keys(presets) as (keyof typeof presets)[]).map((name) => (
              <button type="button" key={name} aria-pressed={preset === name} onClick={() => {
                setWeights(presets[name]);
                setPreset(name);
                setMinimumElite(0);
              }}>{name}</button>
            ))}
          </div>
          {preset !== "Custom" && <p className={styles.muted} aria-live="polite">{presetDescriptions[preset]}</p>}
          <a className={styles.phoneJump} href="#results-title">See your ranking <span aria-hidden="true">↓</span></a>
          <p className={styles.muted} id="weight-help">0 = ignore. 5 = highest importance.</p>
          <fieldset className={styles.group}>
            <legend>Career stats &amp; championships</legend>
            {statCriteria.map((metric) => slider(metric))}
          </fieldset>
          <fieldset className={styles.group}>
            <legend>Longevity</legend>
            <p className={styles.muted}>Years played and years among the league’s best are different. Each season with any All-NBA selection counts once. It’s an elite-season proxy, not a literal top-25 list.</p>
            {longevityCriteria.map((metric) => slider(metric))}
            <label className={styles.minimum}>
              <span>Minimum All-NBA seasons</span>
              <select value={minimumElite} onChange={(e) => { setMinimumElite(Number(e.target.value)); setPreset("Custom"); }}>
                <option value={0}>No minimum</option>
                {Array.from({ length: maxElite }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1} {i === 0 ? "season" : "seasons"}</option>)}
              </select>
            </label>
            <p className={styles.muted}>The minimum filters who qualifies. The sliders change how much longevity counts in the score.</p>
          </fieldset>
          <fieldset className={styles.group}>
            <legend>Individual accolades</legend>
            <p className={styles.muted} id="awards-help">Check the NBA awards you want to count, then set each weight from 1 to 5. All-NBA is under Longevity so it can’t count twice.</p>
            {weights.totalAccolades > 0 && (
              <div className={styles.award}>
                {slider(totalAccoladesCriterion)}
                <p className={styles.muted}>Adding an individual award or an All-NBA seasons weight turns off the combined total, so the same honors don’t count twice.</p>
              </div>
            )}
            <details className={styles.awards} open={preview || undefined}>
              <summary>Choose accolades ({awardCount} selected)</summary>
              {awardCriteria.map((award) => (
                <div key={award.key} className={styles.award}>
                  <label className={styles.checkbox}>
                    <input type="checkbox" checked={weights[award.key] > 0} onChange={(e) => changeWeight(award.key, e.target.checked ? 3 : 0)} />
                    {award.label}
                  </label>
                  {weights[award.key] > 0 && slider(award, true)}
                </div>
              ))}
            </details>
          </fieldset>
          <SavedPresets weights={weights} minimumElite={minimumElite} onLoad={(entry) => {
            setWeights(entry.weights);
            setMinimumElite(entry.minimumElite);
            setPreset("Custom");
          }} />
          <a className={styles.phoneJump} href="#results-title">See your ranking <span aria-hidden="true">↓</span></a>
        </fieldset>
        <section className={styles.panel} aria-labelledby="results-title">
          <h2 id="results-title" tabIndex={-1}>Your ranking</h2>
          <p className={styles.muted} aria-live="polite">
            {active ? `${ranked.length} of ${players.length} players fully ranked${partial.length ? ` · ${partial.length} with partial scores` : ""}` : "Choose at least one criterion to rank players."}
          </p>
          <a className={styles.phoneJump} href="#ranking-weights">Back to weights <span aria-hidden="true">↑</span></a>
          <details className={styles.details}>
            <summary>How scoring works</summary>
            <p>Each stat is compared with the best value in the current roster, then combined using your weights. This is your score out of 100, not a Court Vision rating. Scores can change when the roster grows. Complete scores equal to one decimal place share a rank.</p>
            <p>Points, rebounds, assists, steals and blocks are career per-game averages, using regular-season games unless labeled playoffs. Efficiency is true shooting for the listed split. Championships and MVPs are NBA career counts. Total Accolades counts individual NBA honors, including All-NBA, but not championships. Different eras had different awards available.</p>
            <p>If some selected information is unavailable, the score uses only known stats at your original relative weights. Those players are numbered below the full rankings, even if a partial score is higher. Equal partial scores use the greater share of your selected weight first, then name. An award that didn’t exist during a player’s entire career is unavailable, not zero. A verified zero still counts. For awards introduced mid-career, only the years the award existed can contribute. All-NBA team sizes and rules have changed across eras.</p>
          </details>
          {ranked.length > 0 && (
            <ol className={styles.results} role="list">
              {ranked.map(({ player, score, rank }) => (
                <li className={styles.result} key={player.id}>
                  <span className={styles.rank} aria-label={`Rank ${rank}`}>{rank}</span>
                  <div>
                    <strong>{profile(player)}</strong>
                    {statsBreakdown(player)}
                  </div>
                  <span className={styles.score}>{score.toFixed(1)}<small> / 100</small></span>
                </li>
              ))}
            </ol>
          )}
          {partial.length > 0 && (
            <section className={styles.partial} aria-labelledby="partial-results-title">
              <h3 id="partial-results-title">Below this line: missing ranking data</h3>
              <p>The players below don’t meet all of your criteria. Numbering continues, but their scores use only the stats available and aren’t directly comparable to the scores above.</p>
              <ol start={partial[0].rank} className={styles.results} role="list">
                {partial.map(({ player, score, rank, missing, minimumUnverified, knownCount }) => (
                  <li className={styles.result} key={player.id}>
                    <span className={styles.rank} aria-label={`Partial position ${rank}`}>{rank}</span>
                    <div>
                      <strong>{profile(player)}</strong>
                      <p className={styles.coverageLine}>{knownCount} of {selected.length} weighted criteria available</p>
                      <p className={styles.coverageLine}>Missing: {missing.map(({ label }) => label.toLowerCase()).join(", ")}.{minimumUnverified ? " Minimum not verified." : ""}</p>
                      {statsBreakdown(player)}
                    </div>
                    <span className={styles.score}>{score.toFixed(1)}<small> / 100<br />Partial score</small></span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {unranked.length > 0 && (
            <div className={styles.gaps}>
              <h3>No score with these criteria</h3>
              <p>None of the stats you’ve weighted are available for these players.</p>
              <ul>{unranked.map(({ player, missing }) => (
                <li key={player.id}>{profile(player)}: {missing.map(({ label }) => label.toLowerCase()).join(", ")} unavailable.</li>
              ))}</ul>
            </div>
          )}
          {active && belowMinimum.length > 0 && (
            <div className={styles.gaps}>
              <h3>Below your minimum of {minimumElite} All-NBA seasons</h3>
              <ul>{belowMinimum.map((player) => (
                <li key={player.id}>{profile(player)}: {player.values.elite} All-NBA {player.values.elite === 1 ? "season" : "seasons"}.</li>
              ))}</ul>
            </div>
          )}
          {players.length === 0 && <p>No player profiles are available yet.</p>}
        </section>
      </div>
    </section>
  );
}
