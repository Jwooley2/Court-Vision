"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { summarizeMatchup } from "../../lib/comparison-summary";
import type { ComparisonPlayer } from "../../lib/player-comparison";
import { criteria, overlapsTotalAccolades, presets, type Criterion, type Weights } from "../../lib/rankings";
import { parseSavedPresets, SAVED_PRESET_KEY } from "../../lib/saved-rankings";
import { comparisonLinkQuery, type SharedComparison } from "../../lib/comparison-link";
import ComparisonShare from "./ComparisonShare";
import styles from "./compare.module.css";

const names = Object.keys(presets) as (keyof typeof presets)[];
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
    <div className={styles.answer} aria-live="polite">
      <h3>{answer.answer}</h3>
      <div className={styles.scoreCards}>
        {[answer.lhs,answer.rhs].map(p=><div key={p.name}>
          <strong>{p.name}</strong>
          <p>{p.score===null ? p.kind==="below" ? "Below your minimum" : "No score" : <>{p.score.toFixed(1)} / 100{p.kind==="partial" && " · Partial"}</>}</p>
          {p.missing.length>0 && <small>Unavailable: {p.missing.join(", ")}.</small>}
        </div>)}
      </div>
      {answer.drivers.length>0 ? <div className={styles.drivers}>
        <h4>What moved the result</h4>
        <ul>{answer.drivers.map(d=><li key={d.key}><strong>{d.label}:</strong> {d.left.toFixed(Number.isInteger(d.left)?0:1)} vs. {d.right.toFixed(Number.isInteger(d.right)?0:1)} {d.unit}. {d.leading} gains {d.points.toFixed(1)} score points here (weight {d.weight}/5).</li>)}</ul>
      </div> : (answer.lhs.kind==="partial" || answer.rhs.kind==="partial") &&
        <p className={styles.noCompare}>Partial scores use available stats only and aren’t compared directly. Try lowering weights on stats that aren’t available for both players.</p>}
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
      <div>{criteria.map(({key,label})=><label key={key}>
        <span>{label}</span><output aria-hidden="true">{weights[key]}</output>
        <input type="range" aria-label={label} min={0} max={5} step={1} value={weights[key]}
          onChange={e=>adjust(key,Number(e.target.value))} />
      </label>)}</div>
    </details>
    <div className={styles.notes}><p>Scores use the same formula as Rankings. Each stat is measured against the best value on the current roster, so scores can change as players are added.</p></div>
  </section>;
}
