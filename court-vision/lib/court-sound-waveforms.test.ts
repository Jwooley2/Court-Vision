import { test } from "node:test";
import assert from "node:assert/strict";
import { courtSoundSamples, type CourtSound } from "./court-sound-waveforms";

const effects: [CourtSound, number][] = [["bounce",.26],["squeak",.19],["swish",.43],["marker",.23]];
for (const [kind, seconds] of effects) {
  test(`original ${kind} effect is bounded, deterministic and smoothly ended`, () => {
    for (const rate of [44100,48000]) {
      const samples = courtSoundSamples(kind, rate);
      assert.equal(samples.length, Math.round(seconds * rate));
      assert.equal(samples[0], 0); assert.equal(samples.at(-1), 0);
      assert(samples.every(Number.isFinite));
      const max = samples.reduce((m,n)=>Math.max(m,Math.abs(n)),0);
      assert(max > .4 && max < .9);
      assert.deepEqual(samples, courtSoundSamples(kind, rate));
    }
  });
}
