import { positions, type Lineup, type LineupPlayer, type Position } from "./starting-five";
import { positionFit, type PositionFit } from "./position-fit";
import { scoutLineup, type ScoutingPick } from "./lineup-scouting";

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
  | { status: "graded"; tier: GradeTier; positionFits: number; fitBreakdown: Array<PositionFit & {name: string; slot: Position}>; averages: number[]; components: number[]; summary: string };

export function gradeLineup(lineup: Lineup, roster: ReadonlyMap<string, LineupPlayer>): LineupGrade {
  const picks = positions.flatMap(([slot]) => {
    const key = lineup[slot];
    const player = key ? roster.get(key) : undefined;
    return player ? [{ slot, player }] : [];
  });
  if (picks.length !== 5 || new Set(picks.map(({ player }) => player.key)).size !== 5) return { status: "incomplete" };

  const missing: string[] = [];
  const gradedPicks: ScoutingPick[] = [];
  let production = 0;
  let positionFits = 0;
  let positionCredit = 0;
  const sums = [0, 0, 0];
  for (const { slot, player } of picks) {
    const { points, rebounds, assists } = player.gradeStats ?? { points: null, rebounds: null, assists: null };
    const fit = positionFit(player, slot);
    if (!valid(points) || !valid(rebounds) || !valid(assists) || !fit) {
      missing.push(player.name);
      continue;
    }
    [points, rebounds, assists].forEach((value, i) => {
      sums[i] += value;
      production += weights[slot][i] * scaled(value, targets[i]);
    });
    gradedPicks.push({ slot, player, values: [points, rebounds, assists], fit });
    positionCredit += fit.credit;
    if (fit.tier === "core") positionFits++;
  }
  if (missing.length) return { status: "unavailable", names: missing };

  const averages = sums.map(total => total / 5);
  const balance = averages.reduce((sum, value, i) => sum + scaled(value, balanceTargets[i]), 0) / 3;
  const components = [55 * production / 5, 30 * balance, 3 * positionCredit];
  const score = components.reduce((sum, component) => sum + component, 0);
  return { status: "graded", tier: tierForScore(score), positionFits, fitBreakdown: gradedPicks.map(({slot, player, fit}) => ({name: player.name, slot, ...fit})), averages, components, summary: scoutLineup(gradedPicks, averages, balanceTargets) };
}
