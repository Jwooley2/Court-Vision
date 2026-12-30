"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { summarizeMatchup } from "../../lib/comparison-summary";
import { comparisonLeader, type ComparisonPlayer } from "../../lib/player-comparison";
import { activeCriteria, criteria, longevityCriteria, overlapsTotalAccolades, presets, type Criterion, type Weights } from "../../lib/rankings";
import { parseSavedPresets, SAVED_PRESET_KEY } from "../../lib/saved-rankings";
import { comparisonLinkQuery, type SharedComparison } from "../../lib/comparison-link";
import ComparisonShare from "./ComparisonShare";
import styles from "./compare.module.css";

const names = Object.keys(presets) as (keyof typeof presets)[];
const longevityKeys = new Set<Criterion>(longevityCriteria.map(({ key }) => key));
const statFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
function savedSnapshot() { try { return window.localStorage.getItem(SAVED_PRESET_KEY) ?? ""; } catch { return ""; } }
function subscribe(update: () => void) {
  function fromStorage(e: StorageEvent) { if (e.key === null || e.key === SAVED_PRESET_KEY) update(); }
  window.addEventListener("storage",fromStorage);
  window.addEventListener("court-vision-presets-changed",update);
  return () => {
    window.removeEventListener("storage",fromStorage);
    window.removeEventListener("court-vision-presets-changed",update);
  };
}

export default function ComparisonSummary({players,left,right,shared,preview,editing,beginEditing}: {players: ComparisonPlayer[]; left: ComparisonPlayer; right: ComparisonPlayer; shared?: SharedComparison; preview: boolean; editing: boolean; beginEditing: () => void}) {
  const rawSaved=useSyncExternalStore(subscribe,savedSnapshot,()=> "");
  const saved=useMemo(()=>parseSavedPresets(rawSaved),[rawSaved]);
  const [selected,setSelected]=useState(shared ? "custom" : "Start here");
  const [weights,setWeights]=useState<Weights>(shared?.weights ?? presets["Start here"]);
  const [minimum,setMinimum]=useState(shared?.minimum ?? 0);
  const presetRef = useRef<HTMLSelectElement>(null);
  const receiving = Boolean(shared && !editing && shared.left === left.id && shared.right === right.id);
  const linkQuery = comparisonLinkQuery(left.externalId, right.externalId, weights, minimum);
  const roster=useMemo(()=>players.map(({id,name,position,rankingValues})=>({id,name,position,values:rankingValues})),[players]);
  const l=roster.find(p=>p.id===left.id)!;
  const r=roster.find(p=>p.id===right.id)!;
  const maxMinimum=roster.reduce((max,p)=>Math.max(max,p.values.elite??0),minimum);
  const answer=summarizeMatchup(roster,l,r,weights,minimum);
  const active = activeCriteria(weights);
  const { lhs, rhs } = answer;
  const bothComplete = lhs.kind === "full" && rhs.kind === "full";
  const leader = bothComplete && lhs.score !== rhs.score ? (lhs.score > rhs.score ? left : right) : null;
  const longevityOnly = active.length > 0 && active.every(({ key }) => longevityKeys.has(key));
  const verdict = leader && longevityOnly ? `${leader.name} leads on longevity.` : answer.answer;
  const metricLine = (value: number | null) => value === null ? "Unavailable" : statFormat.format(value);
  const primary = answer.drivers[0];
  const renderWeight = ({ key, label }: { key: Criterion; label: string }) => <label key={key}>
    <span>{label}</span><output aria-hidden="true">{weights[key]}</output>
    <input type="range" aria-label={label} min={0} max={5} step={1} value={weights[key]}
      onChange={e=>adjust(key,Number(e.target.value))} />
  </label>;


  function applyMix(value: string) {
    if (Object.hasOwn(presets,value)) {
      setWeights(presets[value as keyof typeof presets]);setMinimum(0);
    } else {
      const entry=saved[Number(value.slice(6))];
      if (!entry) return;
      setWeights(entry.weights);setMinimum(entry.minimumElite);
    }
    setSelected(value);
  }

  function adjust(key: Criterion,value: number) {
    setWeights(old=> {
      const next={...old,[key]:value};
      if (value>0 && overlapsTotalAccolades(key)) next.totalAccolades=0;
      if (value>0 && key==="totalAccolades") {
        for(const {key:k} of criteria) if(overlapsTotalAccolades(k)) next[k]=0;
      }
      return next;
    });
    setSelected("custom");
  }

  return <section className={styles.panel} aria-labelledby="summary-title">
    <div className={styles.sectionTop}>
      <p className={styles.eyebrow}>{receiving ? "Shared comparison" : "Your criteria, applied"}</p>
      <h2 id="summary-title">{receiving ? `${left.name} vs. ${right.name}` : "Comparison summary"}</h2>
      <p>{receiving ? "This matchup uses the sender’s weights. Make your own case without changing their link." : "Start with a Rankings preset, then change the weights to see how your answer changes."}</p>
    </div>
    <div className={styles.answer}>
      <div aria-live="polite">
        <h3>{verdict}</h3>
        {primary && <p className={styles.keyFinding}><strong>{primary.label}:</strong> {left.name} {metricLine(primary.left)} vs. {right.name} {metricLine(primary.right)} {primary.unit} · weight {primary.weight}/5</p>}
        {receiving && <p className={styles.benchmarkNote}>Recalculated using the current Court Vision roster.</p>}
        {!bothComplete && active.length > 0 && [answer.lhs, answer.rhs].map(p => p.kind !== "full" &&
          <p className={styles.noCompare} key={p.name}><strong>{p.name}:</strong> {p.kind === "below" ? "Below your All-NBA minimum." : p.missing.length ? `Unavailable: ${p.missing.join(", ")}.` : "No comparable result."}</p>)}
        {(answer.lhs.kind === "partial" || answer.rhs.kind === "partial") &&
          <p className={styles.noCompare}>We don’t call a head-to-head winner when a player is missing part of the selected data.</p>}
      </div>
      {active.length > 0 && <details className={styles.explainer}>
        <summary>How we got this</summary>
        <p>These are the stats you weighted, not grades. Weight 0 leaves a category out; higher weights give it more influence. <a href={preview ? "#compare-method" : "/rankings#ranking-method"}>How rankings work</a></p>
        <table className={styles.table}>
          <caption>Selected criteria</caption>
          <thead><tr><th scope="col">Criterion</th><th scope="col">{left.name}</th><th scope="col">{right.name}</th></tr></thead>
          <tbody>{active.map(({ key, label, unit }) => {
            const driver = answer.drivers.find(d => d.key === key);
            const leader = comparisonLeader(l.values[key], r.values[key], "decimal");
            const lv = metricLine(l.values[key]), rv = metricLine(r.values[key]);
            return <tr key={key}>
              <th scope="row">{label}<small>Weight {weights[key]}/5 · {unit}</small>{driver && <small>Edge: {driver.leading}</small>}</th>
              <td data-leading={leader === "left"} data-missing={l.values[key] === null} aria-label={leader === "left" ? `${lv}, higher value` : undefined}>{lv}</td>
              <td data-leading={leader === "right"} data-missing={r.values[key] === null} aria-label={leader === "right" ? `${rv}, higher value` : undefined}>{rv}</td>
            </tr>;
          })}</tbody>
        </table>
        <div className={styles.explainerSources}>
          {[left,right].map(p=><p key={p.id}><a href={`${preview ? "https://court-vision-bice.vercel.app" : ""}/players/${p.id}`}>{p.name}’s profile and sources</a></p>)}
        </div>
      </details>}
    </div>
    <div className={styles.shareToolbar}>
      {receiving ? <button type="button" className={styles.sharePrimary} onClick={() => {
        beginEditing();
        requestAnimationFrame(() => presetRef.current?.focus());
      }}>Make your case</button> : linkQuery &&
        <ComparisonShare query={linkQuery} matchup={`${left.name} vs. ${right.name}`} counter={Boolean(shared)} preview={preview} />}

    </div>
    {receiving && <details id="shared-weights" className={styles.sharedWeights}>
      <summary>Shared weights</summary>
      <p>{criteria.filter(({ key }) => weights[key] > 0).map(({ key, label }) => `${label} ${weights[key]}/5`).join(" · ") || "No scoring weights set."}</p>
      <p>{minimum ? `Minimum All-NBA seasons: ${minimum}` : "No All-NBA minimum."}</p>
    </details>}
    <div className={styles.preferenceControls} hidden={receiving}>
      <label><span>Weight preset</span>
        <select ref={presetRef} value={selected} onChange={(event)=>applyMix(event.target.value)}>
          {names.map(name=><option key={name}>{name}</option>)}
          {saved.length>0 && <optgroup label="Private Rankings presets">{saved.map(({name},i)=><option key={name} value={`saved:${i}`}>{name}</option>)}</optgroup>}
          <option value="custom" disabled>Custom weights</option>
        </select>
      </label>
      <label><span>Minimum All-NBA seasons</span>
        <select value={minimum} onChange={(event)=>{setMinimum(Number(event.target.value));setSelected("custom");}}>
          <option value={0}>No minimum</option>
          {Array.from({length:maxMinimum},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}
        </select>
      </label>
    </div>
    <details className={styles.weightDetails} hidden={receiving}>
      <summary>Adjust individual weights</summary>
      <p>0 = ignore. 5 = highest importance. Total accolades can’t count alongside their individual components.</p>
      <div>{criteria.filter(({ key }) => !longevityKeys.has(key)).map(renderWeight)}</div>
      <fieldset className={styles.longevity}>
        <legend>Longevity</legend>
        <p>Career totals are NBA regular season only. Steals and blocks aren’t available for every era.</p>
        <div>{longevityCriteria.map(renderWeight)}</div>
      </fieldset>
    </details>
    <div className={styles.notes} id="compare-method"><p>Results use the same formula as Rankings. Each stat is measured against the best value on the current roster, so the outcome can change as players are added.</p></div>
  </section>;
}
