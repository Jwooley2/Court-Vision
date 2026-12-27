import { fitsPosition, positions, type Lineup, type LineupPlayer, type Position } from "./starting-five";

export const gradeTiers = [
  ["F", 0, "red"], ["D", 50, "orange"], ["C", 60, "yellow"],
  ["B", 69, "green"], ["A", 78, "blue"], ["S", 85, "violet"], ["S+", 89, "gold"],
] as const;
export type GradeTier = typeof gradeTiers[number];
export type GradeStats = { points: number | null; rebounds: number | null; assists: number | null };

const weights: Record<Position, readonly [number, number, number]> = {
  PG: [.35, .10, .55], SG: [.60, .15, .25], SF: [.50, .25, .25],
  PF: [.40, .45, .15], C: [.35, .55, .10],
};
const targets = [30, 13, 10] as const;
const balanceTargets = [24, 9, 6] as const;
const scaled = (value: number, target: number) => Math.min(value / target, 1);
const valid = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x) && x >= 0;
export const gradeStat = (x: unknown) => valid(x) ? x : null;

export function tierForScore(score: number): GradeTier {
  return [...gradeTiers].reverse().find(([, threshold]) => score + 1e-10 >= threshold) ?? gradeTiers[0];
}

export type LineupGrade =
  | { status: "incomplete" }
  | { status: "unavailable"; names: string[] }
  | { status: "graded"; tier: GradeTier; positionFits: number; averages: number[]; components: number[]; summary: string };

type GradedPick = { slot: Position; player: LineupPlayer; values: readonly [number, number, number]; fits: boolean };

const skillLabels = ["scoring", "rebounding", "playmaking"] as const;
const list = (items: readonly string[]) => new Intl.ListFormat("en", { style: "long", type: "conjunction" }).format(items);
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;

// Explain only measured inputs; never infer shooting fit, defense or chemistry.
// Use the exact capped balance ratios and point deductions from the grade.
function explainLineup(picks: GradedPick[], averages: number[], components: number[]): string {
  const leads = skillLabels.map((label, i) => {
    const max = Math.max(...picks.map(p => p.values[i]));
    const leaders = picks.filter(p => close(p.values[i], max)).map(p => p.player.name);
    if (leaders.length === 5) return `${label} is evenly shared`;
    return leaders.length === 1
      ? `${leaders[0]} leads in ${label}`
      : `${list(leaders)} share the ${label} lead`;
  });
  const contributors = `By career averages, ${leads.join("; ")}.`;
  const ratios = averages.map((value, i) => scaled(value, balanceTargets[i]));
  const minimum = Math.min(...ratios);
  const gaps = skillLabels.filter((_, i) => close(ratios[i], minimum));
  const balance = close(minimum, 1)
    ? "Together, your five meet all three team-average targets."
    : `Compared with the team-average targets, ${list(gaps)} ${gaps.length === 1 ? "is" : "are"} furthest behind.`;
  const mismatches = picks.filter(p => !p.fits);
  const fit = mismatches.length === 0
    ? "All five are in listed positions."
    : mismatches.length === 1
      ? `${mismatches[0].player.name} is at ${mismatches[0].slot}, outside their listed position.`
      : `${mismatches.length} of 5 picks are outside their listed positions.`;
  const deductions = [55, 30, 15].map((max, i) => max - components[i]);
  const biggest = Math.max(...deductions);
  const reasons = ["players falling short of their individual position targets", "the team falling short of its scoring, rebounding and assist targets", "picks outside their listed positions"];
  const limitingFactors = reasons.filter((_, i) => close(deductions[i], biggest));
  const why = close(biggest, 0)
    ? "The lineup earns full credit on this rubric."
    : `Biggest ${limitingFactors.length === 1 ? "factor" : "factors"} holding back the grade: ${list(limitingFactors)}.`;
  return [contributors, balance, fit, why].join(" ");
}

export function gradeLineup(lineup: Lineup, roster: ReadonlyMap<string, LineupPlayer>): LineupGrade {
  const picks = positions.flatMap(([slot]) => {
    const key = lineup[slot];
    const player = key ? roster.get(key) : undefined;
    return player ? [{ slot, player }] : [];
  });
  if (picks.length !== 5 || new Set(picks.map(({ player }) => player.key)).size !== 5) return { status: "incomplete" };

  const missing: string[] = [];
  const gradedPicks: GradedPick[] = [];
  let production = 0;
  let positionFits = 0;
  const sums = [0, 0, 0];
  for (const { slot, player } of picks) {
    const { points, rebounds, assists } = player.gradeStats ?? { points: null, rebounds: null, assists: null };
    if (!valid(points) || !valid(rebounds) || !valid(assists) || !positions.some(([role]) => fitsPosition(player.position, role))) {
      missing.push(player.name);
      continue;
    }
    [points, rebounds, assists].forEach((value, i) => {
      sums[i] += value;
      production += weights[slot][i] * scaled(value, targets[i]);
    });
    const fits = fitsPosition(player.position, slot);
    gradedPicks.push({ slot, player, values: [points, rebounds, assists], fits });
    if (fits) positionFits++;
  }
  if (missing.length) return { status: "unavailable", names: missing };

  const averages = sums.map(total => total / 5);
  const balance = averages.reduce((sum, value, i) => sum + scaled(value, balanceTargets[i]), 0) / 3;
  const components = [55 * production / 5, 30 * balance, 15 * positionFits / 5];
  const score = components.reduce((sum, component) => sum + component, 0);
  return { status: "graded", tier: tierForScore(score), positionFits, averages, components, summary: explainLineup(gradedPicks, averages, components) };
}
