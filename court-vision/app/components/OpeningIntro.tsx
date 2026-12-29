"use client";

import { useEffect, useRef } from "react";
import OpeningArtwork from "./OpeningArtwork";
import { playCourtSound, stopCourtSounds, unlockCourtSound } from "../../lib/court-sounds";

const STORAGE_KEY = "court-vision:opening-intro:v1";
const REPLAY_EVENT = "court-vision:replay-opening";
const DURATION = 4.6;
const MARKER_CUES = [.15, .45, .75, 1.04, 1.37, 1.70, 2.04];

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const progress = (t: number, a: number, b: number) => {
  const n = clamp((t - a) / (b - a));
  return n * n * (3 - 2 * n);
};
const span = (a: number, b: number, v: number) => a + (b - a) * v;
const ink = (a: number[], b: number[], v: number) =>
  "rgb(" + a.map((n, i) => Math.round(span(n, b[i], v))).join(",") + ")";

function createAnimator(dialog: HTMLDialogElement) {
  const parts = new Map(
    Array.from(dialog.querySelectorAll<SVGElement>("[id^='cv-intro-']"))
      .map((part) => [part.id.slice("cv-intro-".length), part]),
  );
  const attr = (id: string, key: string, value: number | string) =>
    parts.get(id)?.setAttribute(key, String(value));
  const opacity = (id: string, value: number) => attr(id, "opacity", value);
  const draw = (id: string, value: number) => {
    attr(id, "stroke-dasharray", "1 1");
    attr(id, "stroke-dashoffset", 1 - value);
    opacity(id, value === 0 ? 0 : 1);
  };

  const strokes: ReadonlyArray<readonly [string, number, number]> = [
    ["m1", .15, .43], ["m4", .3, .53], ["m2", .45, .73],
    ["m6", .57, .86], ["m3", .68, .95], ["m5", .85, 1.1],
    ["trail1", .75, 1.12], ["trail2", .98, 1.30], ["trail3", 1.16, 1.58],
  ];

  return (elapsed: number) => {
    const t = Math.max(0, Math.min(DURATION, elapsed));
    const p = (a: number, b: number) => progress(t, a, b);
    const reveal = p(2.4, 3.12);
    const boardOpacity = p(0, .25) * (1 - reveal);
    const brand = p(2.62, 3.25);
    opacity("boardLayer", boardOpacity);
    attr("boardLayer", "transform",
      `translate(480 270) scale(${span(.96, 1, p(0, .35))}) translate(-480 -270)`);
    opacity("extraMarks", boardOpacity);
    for (const [id, a, b] of strokes) draw(id, p(a, b));

    const scale = span(.85, 1.10, brand);
    attr("logo", "transform",
      `translate(${480 - 211 * scale} ${span(140, 71, brand)}) scale(${scale})`);
    draw("o", p(.48, .82));
    draw("x1", p(.65, .91));
    draw("x2", p(.90, 1.12));
    draw("cMain", p(1.03, 1.9));
    draw("cTail", p(1.48, 2.07));
    draw("vRoute", p(1.86, 2.42));
    opacity("arrowHead", p(1.82, 2.03));
    const main = ink([38, 48, 56], [255, 243, 215], reveal);
    const accent = ink([182, 100, 37], [242, 180, 65], reveal);
    attr("cStrokes", "stroke", main);
    attr("cStrokes", "stroke-width", span(5.8, 36, brand));
    attr("arrowHead", "fill", main);
    attr("arrowHead", "transform",
      `translate(216 43) scale(${span(.39, 1, brand)}) translate(-216 -43)`);
    attr("vRoute", "stroke", main);
    attr("vRoute", "stroke-width", span(5.8, 21, brand));
    opacity("vRoute", p(1.86, 2.42) * (1 - brand));
    opacity("vSolid", brand);
    attr("vSolid", "fill", main);
    attr("o", "stroke", main);
    attr("o", "stroke-width", span(6, 17, brand));
    attr("o", "fill", ink([248, 247, 240], [19, 19, 21], reveal));
    attr("x", "stroke", accent);
    attr("x", "stroke-width", span(6.8, 15.5, brand));
    const word = p(3.02, 3.54);
    opacity("wordmark", word);
    attr("wordmark", "transform", `translate(0 ${span(9, 0, word)})`);
  };
}

export default function OpeningIntro() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof dialog.showModal !== "function") return;
    const render = createAnimator(dialog);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let finishTimer = 0;
    let autoFrame = 0;

    function stop() {
      cancelAnimationFrame(frame);
      window.clearTimeout(finishTimer);
      stopCourtSounds("marker");
    }
    function close() {
      stop();
      if (dialog?.open) dialog.close();
    }
    function start() {
      if (!dialog || dialog.open) return;
      // Pressing Replay explicitly asks for the animation. Reduced motion
      // suppresses automatic playback, not an intentional request.
      render(0);
      try {
        dialog.showModal();
      } catch {
        return;
      }
      try { localStorage.setItem(STORAGE_KEY, "seen"); } catch { /* optional storage */ }
      // A timer also closes the modal if requestAnimationFrame pauses in a background tab.
      finishTimer = window.setTimeout(close, DURATION * 1000 + 220);
      const began = performance.now();
      let nextCue = 0;
      const tick = (now: number) => {
        if (!dialog.open) return;
        const elapsed = (now - began) / 1000;
        render(elapsed);
        // Play at the start of drawn strokes. Missed/background frames do not queue sound.
        while (nextCue < MARKER_CUES.length && elapsed >= MARKER_CUES[nextCue]) {
          const cue = MARKER_CUES[nextCue++];
          if (elapsed - cue < .12) playCourtSound("marker");
        }
        if (elapsed < DURATION) frame = requestAnimationFrame(tick);
        else close();
      };
      frame = requestAnimationFrame(tick);
    }
    function handleCancel(event: Event) {
      event.preventDefault();
      close();
    }
    function handleMotion(event: MediaQueryListEvent) {
      if (event.matches && dialog?.open) close();
    }
    function autoStart() {
      // No autoplay where motion is reduced or storage is unavailable. Manual replay remains available.
      if (motion.matches) return;
      try {
        if (localStorage.getItem(STORAGE_KEY) !== null) return;
        // If storage cannot be written, avoid repeating the intro on every load.
        localStorage.setItem(STORAGE_KEY, "seen");
        start();
      } catch { /* Never obstruct access in storage-restricted browsers. */ }
    }
    const skip = dialog.querySelector<HTMLButtonElement>("[data-intro-skip]");
    skip?.addEventListener("click", close);
    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("close", stop);
    motion.addEventListener?.("change", handleMotion);
    window.addEventListener(REPLAY_EVENT, start);
    // Delay to the next frame so the effect remains safe under React StrictMode.
    autoFrame = requestAnimationFrame(autoStart);
    return () => {
      cancelAnimationFrame(autoFrame);
      close();
      skip?.removeEventListener("click", close);
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("close", stop);
      motion.removeEventListener?.("change", handleMotion);
      window.removeEventListener(REPLAY_EVENT, start);
    };
  }, []);

  return (
    <dialog ref={dialogRef} className="cv-opening" aria-label="Court Vision opening animation">
      <OpeningArtwork />
      <button type="button" className="cv-opening-skip" data-intro-skip>Skip intro</button>
    </dialog>
  );
}

export function ReplayOpeningIntro() {
  return (
    <div className="cv-opening-replay-control">
      <button type="button" className="cv-opening-replay"
        onClick={() => { void unlockCourtSound(); window.dispatchEvent(new Event(REPLAY_EVENT)); }}>
        ↻ Replay intro
      </button>
      <span className="cv-opening-motion-note">
        Autoplay is off because of your device’s reduced-motion preference. Replay to watch.
      </span>
    </div>
  );
}
