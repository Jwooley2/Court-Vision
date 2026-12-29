const clamp = (value: number, a: number, b: number) => Math.max(a, Math.min(b, value));

/** Frame-rate independent easing. Capped delta keeps long pauses from teleporting the ball. */
export function dampedStep(current: number, target: number, deltaMs: number, responseMs = 90): number {
  if (Math.abs(target - current) < .25) return target;
  return current + (target - current) * (1 - Math.exp(-clamp(deltaMs, 1, 100) / responseMs));
}

/** Positions are measured in document/feature-area coordinates, never transformed DOM rectangles. */
export function ballPose(anchors: readonly number[], rawGuide: number, mobile: boolean) {
  const first = anchors[0], last = anchors[anchors.length - 1];
  const guide = clamp(rawGuide, first, last);
  let interval = 0;
  while (interval < anchors.length - 2 && guide > anchors[interval + 1]) interval++;
  const a = anchors[interval], b = anchors[interval + 1];
  const t = clamp((guide - a) / Math.max(1, b - a), 0, 1);
  // A curved, gravity-like flight path rather than moving a clipped icon.
  const arc = 4 * t * (1 - t);
  const horizontal = Math.sin(Math.PI * t) * (mobile ? -9 : interval % 2 === 0 ? -24 : 24);
  return {
    guide,
    y: guide - arc * (mobile ? 36 : 82),
    x: horizontal,
    roll: (guide - first) * 1.18,
    arc,
    active: t < .5 ? interval : interval + 1,
  };
}

/** Pick the last crossed anchor if a large scroll skips more than one. */
export function crossedLanding(anchors: readonly number[], before: number, after: number): number | undefined {
  if (after > before) return anchors.filter(a => before < a && after >= a).at(-1);
  if (after < before) return anchors.find(a => after <= a && before > a);
  return undefined;
}

export function contactSquash(elapsedMs: number) {
  const t = clamp(elapsedMs / 150, 0, 1);
  return 1 - .16 * Math.sin(Math.PI * t) * (1 - t * .42);
}
