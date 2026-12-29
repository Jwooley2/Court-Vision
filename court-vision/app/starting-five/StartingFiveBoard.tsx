"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  assignPlayer, lineupStorageKey, matchesName, nextOpenSlot,
  parseLineup, positions, type Lineup, type LineupPlayer, type Position,
} from "../../lib/starting-five";
import { documentedPosition, fitLabels, positionFit, roleList } from "../../lib/position-fit";
import { gradeLineup } from "../../lib/lineup-grade";
import { playCourtSound } from "../../lib/court-sounds";
import LineupGradePanel from "./LineupGradePanel";
import styles from "./starting-five.module.css";

const changed = "court-vision-starting-five-changed";
const serverSnapshot = () => "";
function snapshot() {
  try { return window.localStorage.getItem(lineupStorageKey) ?? ""; } catch { return ""; }
}
function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === lineupStorageKey || event.key === null) notify(); };
  window.addEventListener("storage", onStorage);
  window.addEventListener(changed, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changed, notify);
  };
}

function CourtLines() {
  return (
    <svg className={styles.lines} aria-hidden="true" viewBox="0 0 560 425" preserveAspectRatio="none" fill="none">
      <g stroke="currentColor" strokeWidth="1.4">
        <path d="M16 24h528v376H16zM212 24h136v151H212zM26 24v37a254 254 0 0 0 508 0V24" />
        <circle cx="280" cy="175" r="56" />
        <path d="M225 24v33h110V24M258 52h44M266 61a14 14 0 0 0 28 0zM219 400a61 61 0 1 1 122 0" />
      </g>
    </svg>
  );
}

export default function StartingFiveBoard({players, preview = false, fixtureMode = false, profileBase = ""}: {
  players: LineupPlayer[];
  preview?: boolean;
  fixtureMode?: boolean;
  profileBase?: string;
}) {
  const saved = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const [sessionOnly, setSessionOnly] = useState<Lineup | null>(null);
  const lineup = useMemo(() => sessionOnly ?? parseLineup(saved, players), [sessionOnly, saved, players]);
  const byKey = useMemo(() => new Map(players.map((p) => [p.key, p])), [players]);
  const grade = useMemo(() => gradeLineup(lineup, byKey), [lineup, byKey]);
  const [active, setActive] = useState<Position | null | undefined>(undefined);
  const [query, setQuery] = useState("");
  const [allPositions, setAllPositions] = useState(false);
  const [notice, setNotice] = useState("");
  const [restore, setRestore] = useState<Lineup | null>(null);
  const picker = useRef<HTMLHeadingElement>(null);
  const selected = positions.flatMap(([slot]) => lineup[slot] ? [lineup[slot]!] : []);
  const current = active === undefined ? nextOpenSlot(lineup, "C") : active;
  const currentLabel = positions.find(([slot]) => slot === current)?.[1];
  const visible = current ? players
    .filter((p) => matchesName(p.name, query) && (allPositions || documentedPosition(p, current)))
    .sort((a, b) => (positionFit(b, current)?.credit ?? 0) - (positionFit(a, current)?.credit ?? 0) || a.name.localeCompare(b.name)) : [];
  const liveBase = profileBase.replace(/\/$/, "");

  function write(next: Lineup) {
    try {
      window.localStorage.setItem(lineupStorageKey, JSON.stringify(next));
      setSessionOnly(null);
      window.dispatchEvent(new Event(changed));
    } catch {
      setSessionOnly(next);
    }
  }

  function chooseSlot(slot: Position) {
    setActive(slot);
    setQuery("");
    requestAnimationFrame(() => picker.current?.focus());
  }

  function choosePlayer(player: LineupPlayer) {
    if (!current) return;
    const next = assignPlayer(lineup, current, player.key, players);
    if (next === lineup) return;
    const completed = selected.length < positions.length && positions.every(([slot]) => Boolean(next[slot]));
    // A new full lineup earns a swish; ordinary selections get the shoe squeak.
    playCourtSound(completed ? "swish" : "squeak", true);
    write(next);
    setRestore(null);
    setNotice(`${player.name} added at ${currentLabel?.toLowerCase()}.`);
    setActive(nextOpenSlot(next, current));
    setQuery("");
    requestAnimationFrame(() => picker.current?.focus({preventScroll: true}));
  }

  function removePlayer() {
    if (!current || !lineup[current]) return;
    const old = byKey.get(lineup[current]);
    const next = { ...lineup };
    delete next[current];
    write(next);
    setRestore(null);
    setNotice(`${old?.name ?? "Player"} removed.`);
  }

  return (
    <section className={styles.page} aria-labelledby="five-title">
      <header className={styles.hero}>
        <p className={styles.eyebrow}>Court Vision / Lineup builder{preview ? " / Private preview" : ""}</p>
        <h1 id="five-title">Build your Starting Five.</h1>
        <p>Any era. Five spots. Pick the lineup you’d put on the floor.</p>
        {fixtureMode && <p role="status">Test roster: these are fictional players.</p>}
      </header>
      {players.length === 0 ? <p>No players are available yet. Check back when the roster is updated.</p> : (
        <div className={styles.grid}>
          <section className={styles.courtPanel} aria-labelledby="court-title">
            <div className={styles.panelTop}>
              <h2 id="court-title" tabIndex={-1}>Your lineup</h2>
              <span className={styles.count}>{selected.length} / 5 filled</span>
            </div>
            <div className={styles.court}>
              <CourtLines />
              <ul className={styles.slots} role="list">
                {positions.map(([slot, label]) => {
                  const key = lineup[slot];
                  const player = key ? byKey.get(key) : undefined;
                  return <li className={styles.slot} key={slot} data-slot={slot}>
                    <button type="button" className={styles.slotButton} aria-pressed={current === slot}
                      aria-label={`${label}: ${player?.name ?? "empty"}`}
                      onClick={() => chooseSlot(slot)}>
                      <span className={styles.slotPosition}>{slot}</span>
                      <span className={styles.slotName}>{player?.name ?? "Pick player"}</span>
                    </button>
                  </li>;
                })}
              </ul>
            </div>
            <LineupGradePanel grade={grade} />
            <div className={styles.courtFooter}>
              <p>{sessionOnly ? "Browser storage isn’t available. Picks won’t survive a reload." : preview ? "Your picks are saved only in this preview’s browser." : "Your picks are saved only in this browser."}</p>
              {restore && <button type="button" className={styles.secondary} onClick={() => {
                write(restore); setRestore(null); setActive(nextOpenSlot(restore, "C")); setNotice("Lineup restored.");
              }}>Undo clear</button>}
              {selected.length > 0 && <button type="button" className={styles.secondary} onClick={() => {
                setRestore(lineup); write({}); setActive("PG"); setQuery(""); setNotice("Lineup cleared.");
              }}>Clear lineup</button>}
            </div>
          </section>

          <section className={styles.picker} aria-labelledby="picker-title">
            <div className={styles.pickerHead}>
              <p className={styles.eyebrow}>Player pool <span aria-hidden="true">·</span> {players.length} players</p>
              <h2 id="picker-title" tabIndex={-1} ref={picker}>{currentLabel ? `Pick a ${currentLabel.toLowerCase()}` : "Your five are set."}</h2>
            </div>
            <p className={styles.sr} role="status">{notice}</p>
            {current ? <>
              {lineup[current] && <div className={styles.current}>
                <p>Currently: <strong>{byKey.get(lineup[current])?.name}</strong></p>
                <button type="button" className={styles.secondary} onClick={removePlayer}>Remove</button>
              </div>}
              <label className={styles.search}>
                <span>Search players</span>
                <input type="search" placeholder="Type a name…" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
              </label>
              <label className={styles.toggle}>
                <input type="checkbox" checked={allPositions} onChange={(e) => setAllPositions(e.target.checked)} />
                Show all positions
              </label>
              {visible.length > 0 ? (
                <ul className={styles.players} aria-label="Available players" role="list">
                  {visible.map((player) => {
                    const picked = selected.includes(player.key);
                    const fit = positionFit(player, current);
                    return <li key={player.key} className={styles.player}>
                      <div className={styles.playerIdentity}>
                        <a href={`${liveBase}/players/${player.id}`}>{player.name}</a>
                        <small>{roleList(player)}{player.hallOfFame ? " · Hall of Fame" : ""}</small>
                        <small>{fit ? fitLabels[fit.tier] + " for " + current : "Position unavailable"}</small>
                      </div>
                      <button type="button" className={styles.add} disabled={picked}
                        aria-label={picked ? `${player.name} is in your lineup` : `Add ${player.name} at ${currentLabel?.toLowerCase()}`}
                        onClick={() => choosePlayer(player)}>{picked ? "Picked" : "Add"}</button>
                    </li>;
                  })}
                </ul>
              ) : <p className={styles.empty}>No players match.{!allPositions ? " Try showing all positions." : " Try a different name."}</p>}
            </> : <div className={styles.completed}>
              <p>Pick any spot on the court to swap a player or change your lineup.</p>
              <a className={styles.secondary} href="#court-title">Back to your lineup</a>
            </div>}
          </section>
        </div>
      )}
    </section>
  );
}
