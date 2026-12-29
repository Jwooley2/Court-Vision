"use client";

import { courtSoundSamples, type CourtSound } from "./court-sound-waveforms";

const KEY = "court-vision:sound-effects:v1";
const CHANGE = "court-vision:sound-preference";
const cooldown: Record<CourtSound, number> = { bounce: .16, squeak: .09, swish: .35, marker: .16 };
let preference: boolean | undefined;
let context: AudioContext | undefined;
let master: GainNode | undefined;
let generation = 0;
const buffers = new Map<CourtSound, AudioBuffer>();
const active = new Map<AudioBufferSourceNode, CourtSound>();
const previous = new Map<CourtSound, number>();

export function soundEnabled() {
  if (typeof window === "undefined") return false;
  if (preference !== undefined) return preference;
  try { preference = window.localStorage.getItem(KEY) === "on"; }
  catch { preference = false; }
  return preference;
}
export const soundServerSnapshot = () => false;

export function stopCourtSounds(kind?: CourtSound) {
  for (const [source, playing] of active) {
    if (!kind || playing === kind) {
      try { source.stop(); } catch { /* already ended */ }
      active.delete(source);
    }
  }
}

function muteNow() {
  generation++;
  stopCourtSounds();
  previous.clear();
}

export function subscribeSound(notify: () => void) {
  const storage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    preference = undefined;
    if (!soundEnabled()) muteNow();
    notify();
  };
  window.addEventListener("storage", storage);
  window.addEventListener(CHANGE, notify);
  return () => {
    window.removeEventListener("storage", storage);
    window.removeEventListener(CHANGE, notify);
  };
}

export function setSoundEnabled(enabled: boolean) {
  preference = enabled;
  try { window.localStorage.setItem(KEY, enabled ? "on" : "off"); }
  catch { /* session preference still works */ }
  if (!enabled) muteNow();
  else void unlockCourtSound();
  window.dispatchEvent(new Event(CHANGE));
}

/** Called only by genuine user gestures. Never try to autoplay sound on scroll or page load. */
export async function unlockCourtSound() {
  if (!soundEnabled()) return false;
  try {
    if (!context) {
      const Audio = window.AudioContext ?? (window as Window & {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
      if (!Audio) return false;
      context = new Audio();
      master = context.createGain();
      master.gain.value = .24;
      master.connect(context.destination);
    }
    if (context.state === "suspended" || String(context.state) === "interrupted") await context.resume();
    return context.state === "running";
  } catch { return false; }
}

function emit(kind: CourtSound) {
  if (!soundEnabled() || !context || context.state !== "running" || !master || document.hidden) return;
  const now = context.currentTime;
  if (now - (previous.get(kind) ?? -Infinity) < cooldown[kind]) return;
  try {
    let buffer = buffers.get(kind);
    if (!buffer) {
      const samples = courtSoundSamples(kind, context.sampleRate);
      buffer = context.createBuffer(1, samples.length, context.sampleRate);
      buffer.getChannelData(0).set(samples);
      buffers.set(kind, buffer);
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(master);
    active.set(source, kind);
    source.onended = () => { active.delete(source); source.disconnect(); };
    previous.set(kind, now);
    source.start();
  } catch { /* Sound is optional; never interrupt the site. */ }
}

export function playCourtSound(kind: CourtSound, gesture = false) {
  if (!soundEnabled()) return;
  if (context?.state === "running") { emit(kind); return; }
  if (!gesture) return;
  const version = generation;
  void unlockCourtSound().then((ready) => {
    if (ready && version === generation) emit(kind);
  });
}
