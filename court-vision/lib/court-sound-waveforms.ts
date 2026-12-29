/** Original procedural, non-musical Foley. No recordings or external audio assets. */
export type CourtSound = "bounce" | "squeak" | "swish" | "marker";

const lengths: Record<CourtSound, number> = { bounce: .26, squeak: .19, swish: .43, marker: .23 };
const seed: Record<CourtSound, number> = { bounce: 937, squeak: 271, swish: 687, marker: 153 };
const peak: Record<CourtSound, number> = { bounce: .82, squeak: .53, swish: .71, marker: .43 };

/** Deterministic samples: short envelopes, noise filtering and resonant impacts. */
export function courtSoundSamples(kind: CourtSound, rate: number): Float32Array {
  const duration = lengths[kind];
  const output = new Float32Array(Math.round(duration * rate));
  let rng = seed[kind], slow = 0, mid = 0, fast = 0, phase = 0, phase2 = 0, largest = 0;
  const lp = (freq: number) => 1 - Math.exp(-2 * Math.PI * freq / rate);
  const a = lp(230), b = lp(1800), c = lp(6300);
  for (let i = 0; i < output.length; i++) {
    const t = i / rate;
    rng ^= rng << 13; rng ^= rng >>> 17; rng ^= rng << 5;
    const n = ((rng >>> 0) / 4294967295) * 2 - 1;
    slow += a * (n - slow); mid += b * (n - mid); fast += c * (n - fast);
    let y = 0;
    if (kind === "bounce") {
      // The brief rubber/hardwood contact, then the ball's rapidly decaying hollow resonance.
      phase += 2 * Math.PI * (64 + 70 * Math.exp(-t * 35)) / rate;
      phase2 += 2 * Math.PI * (160 + 105 * Math.exp(-t * 46)) / rate;
      y = (Math.sin(phase) * .78 + .23 * Math.sin(phase2)) * Math.exp(-t * 23)
        + (mid - slow) * .43 * Math.exp(-t * 67)
        + (fast - mid) * .12 * Math.exp(-t * 110);
    } else if (kind === "squeak") {
      // A short rubber friction chirp with a moving pitch and irregular grip/release.
      const f = 1480 - 620 * (t / duration) + 110 * Math.sin(2 * Math.PI * 23 * t);
      phase += 2 * Math.PI * f / rate;
      const grip = .72 + .28 * Math.sin(2 * Math.PI * 31 * t);
      y = (.56 * Math.sin(phase) + .13 * Math.sin(2 * phase) + .48 * (fast - mid))
        * grip * Math.sin(Math.PI * t / duration) ** 1.9;
    } else if (kind === "swish") {
      // The ball brushing the nylon: a soft front rush and the net's fluttering tail.
      const burst = Math.exp(-(((t - .10) / .045) ** 2)) + .61 * Math.exp(-(((t - .20) / .052) ** 2));
      const flutter = .68 + .23 * Math.sin(2 * Math.PI * 38 * t) + .09 * Math.sin(2 * Math.PI * 73 * t);
      y = (1.3 * (fast - mid) + .54 * (mid - slow) + .13 * slow) * burst * flutter
        + .09 * (mid - slow) * Math.exp(-(((t - .29) / .055) ** 2));
    } else {
      // Dry marker nib dragged over a smooth board, with lightly irregular stick-slip friction.
      phase += 2 * Math.PI * (820 + 160 * Math.sin(2 * Math.PI * 11 * t)) / rate;
      const pressure = Math.sin(Math.PI * t / duration) ** .8 * (.66 + .28 * Math.sin(2 * Math.PI * 45 * t));
      y = (1.0 * (mid - slow) + .39 * (fast - mid) + .10 * Math.sin(phase)) * pressure;
    }
    const fade = Math.min(1, t / .003, (duration - t) / .018);
    output[i] = y * Math.max(0, fade);
    largest = Math.max(largest, Math.abs(output[i]));
  }
  if (largest > 0) for (let i = 0; i < output.length; i++) output[i] *= peak[kind] / largest;
  output[0] = 0;
  output[output.length - 1] = 0;
  return output;
}
