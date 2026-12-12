"use client";

import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import { activeCriteria, type Weights } from "../../lib/rankings";
import { MAX_PRESET_NAME, MAX_SAVED_PRESETS, parseSavedPresets, SAVED_PRESET_KEY, type SavedPreset } from "../../lib/saved-rankings";
import styles from "./rankings.module.css";

const changeEvent = "court-vision-presets-changed";
function snapshot() {
  try { return window.localStorage.getItem(SAVED_PRESET_KEY) ?? ""; } catch { return ""; }
}
function subscribe(onChange: () => void) {
  function storageChange(event: StorageEvent) {
    if (event.key === null || event.key === SAVED_PRESET_KEY) onChange();
  }
  window.addEventListener("storage", storageChange);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener("storage", storageChange);
    window.removeEventListener(changeEvent, onChange);
  };
}

export default function SavedPresets({ weights, minimumElite, onLoad }: {
  weights: Weights;
  minimumElite: number;
  onLoad: (preset: SavedPreset) => void;
}) {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  const saved = useMemo(() => parseSavedPresets(raw), [raw]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > MAX_PRESET_NAME) return setMessage("Enter a short preset name.");
    if (activeCriteria(weights).length === 0) return setMessage("Choose at least one weight before saving.");
    try {
      const current = parseSavedPresets(window.localStorage.getItem(SAVED_PRESET_KEY) ?? "");
      if (current.some((entry) => entry.name.toLowerCase() === trimmed.toLowerCase())) {
        return setMessage("You already have a preset with that name. Try another name.");
      }
      if (current.length >= MAX_SAVED_PRESETS) return setMessage(`This browser already has ${MAX_SAVED_PRESETS} saved presets.`);
      const entry: SavedPreset = { name: trimmed, weights, minimumElite, visibility: "private" };
      window.localStorage.setItem(SAVED_PRESET_KEY, JSON.stringify([...current, entry]));
      window.dispatchEvent(new Event(changeEvent));
      setName("");
      setMessage(`Saved “${trimmed}” in this browser.`);
    } catch {
      setMessage("This browser is blocking storage, so the preset wasn’t saved.");
    }
  }
  return (
    <fieldset className={styles.group}>
      <legend>My presets</legend>
      <p className={styles.muted} id="preset-privacy">Private to this browser. Presets aren’t synced or published. Public sharing isn’t available yet.</p>
      <form className={styles.savePreset} onSubmit={save}>
        <label htmlFor="saved-preset-name">New preset name</label>
        <input id="saved-preset-name" value={name} maxLength={MAX_PRESET_NAME} onChange={(e) => setName(e.target.value)} aria-describedby="preset-privacy" />
        <button type="submit">Save private preset</button>
      </form>
      {saved.length > 0 && (
        <ul className={styles.savedPresets} aria-label="Private saved presets">
          {saved.map((entry) => (
            <li key={entry.name}><button type="button" onClick={() => {
              onLoad(entry);
              setMessage(`Loaded “${entry.name}”.`);
            }}>{entry.name}</button></li>
          ))}
        </ul>
      )}
      <p className={styles.muted} role="status">{message}</p>
    </fieldset>
  );
}
