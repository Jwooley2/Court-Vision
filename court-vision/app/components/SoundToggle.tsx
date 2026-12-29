"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  playCourtSound, setSoundEnabled, soundEnabled, soundServerSnapshot,
  stopCourtSounds, subscribeSound, unlockCourtSound,
} from "../../lib/court-sounds";

export default function SoundToggle() {
  const enabled = useSyncExternalStore(subscribeSound, soundEnabled, soundServerSnapshot);
  useEffect(() => {
    // Persist the preference across routes and reloads, but honor browser gesture requirements.
    const gesture = (event: Event) => { if (event.isTrusted && soundEnabled()) void unlockCourtSound(); };
    const select = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (event.target instanceof Element && event.target.closest("[data-cv-player-select]")) playCourtSound("squeak", true);
    };
    const visibility = () => { if (document.hidden) stopCourtSounds(); };
    document.addEventListener("pointerup", gesture, true);
    document.addEventListener("touchend", gesture, true);
    document.addEventListener("keydown", gesture, true);
    document.addEventListener("click", select, true);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("pointerup", gesture, true);
      document.removeEventListener("touchend", gesture, true);
      document.removeEventListener("keydown", gesture, true);
      document.removeEventListener("click", select, true);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return (
    <button type="button" className="site-sound-toggle" aria-label={enabled ? "Mute sound effects" : "Enable sound effects"}
      aria-pressed={enabled} title={enabled ? "Mute sound effects" : "Enable sound effects"} onClick={() => setSoundEnabled(!enabled)}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9v6h4l5 5V4L8 9H4z"/>
        {enabled ? <path d="M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/> : <path d="m16 9 5 6m0-6-5 6"/>}
      </svg>
      <span className="site-sound-label">{enabled ? "Sound on" : "Sound off"}</span>
    </button>
  );
}
