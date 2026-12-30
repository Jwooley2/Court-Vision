import { averageFor, type CareerLine, type CountingStat } from "./career-line";
import { getCareerProfile } from "./profile-career";
import { toRankingPlayer } from "./ranking-roster";
import { awardCriteria, totalAccoladesCriterion } from "./rankings";

export const comparisonAwards = [
  { key: "titles", label: "NBA championships" },
  { key: "totalAccolades", label: totalAccoladesCriterion.label },
  ...awardCriteria.slice(0, 3),
  { key: "elite", label: "All-NBA selections" },
  ...awardCriteria.slice(3),
] as const;

export type ComparisonPlayer = {
  id: number;
  externalId: string | null;
  name: string;
  position: string | null;
  scope?: string;
  regular: CareerLine | null;
  playoffs: CareerLine | null;
  sources: { regular?: string; playoffs?: string; bref?: string };
  rankingValues: ReturnType<typeof toRankingPlayer>["values"];
  awards: Record<typeof comparisonAwards[number]["key"], number | null>;
  awardSeasons?: ReturnType<typeof toRankingPlayer>["awardSeasons"];
};

export type CompareView = "regular" | "playoffs";
export type CompareScale = "average" | "total";
type Pair = Readonly<{ left: number; right: number }>;
type Format = "count" | "decimal" | "percent";
type Stat = { key: string; label: string; format: Format; left: number | null; right: number | null };

export function toComparisonPlayer(row: Parameters<typeof toRankingPlayer>[0]): ComparisonPlayer {
  const rowCareer = row.player_career_stats;
  const { career } = getCareerProfile(row.external_id, (Array.isArray(rowCareer) ? rowCareer[0] : rowCareer) ?? null);
  const { values, awardSeasons } = toRankingPlayer(row);
  return {
    id: row.id, externalId: row.external_id, name: row.name, position: row.position, awardSeasons,
    scope: career.scope, regular: career.regular, playoffs: career.playoffs,
    sources: { regular: career.statsSource, playoffs: career.playoffSource, bref: career.seasonSource },
    rankingValues: values,
    awards: Object.fromEntries(comparisonAwards.map(({ key }) => [key, values[key]])) as ComparisonPlayer["awards"],
  };
}

export function startingPair(players: readonly ComparisonPlayer[]): Pair | null {
  if (players.length < 2) return null;
  const left = players.find((p) => p.externalId === "michael_jordan") ?? players[0];
  const right = players.find((p) => p.externalId === "lebron_james" && p.id !== left.id) ?? players.find((p) => p.id !== left.id);
  return right ? {left:left.id, right:right.id} : null;
}

export function pickComparison(pair: Pair, side: keyof Pair, id: number, players: readonly ComparisonPlayer[]): Pair {
  if (!players.some((p) => p.id === id)) return pair;
  const other = side === "left" ? "right" : "left";
  return pair[other] === id ? { left: pair.right, right: pair.left } : { ...pair, [side]: id };
}

const counting = [
  ["points", "Points"], ["rebounds","Rebounds"], ["assists","Assists"], ["steals","Steals"], ["blocks","Blocks"],
] satisfies [CountingStat, string][];

export function comparisonRows(left: ComparisonPlayer, right: ComparisonPlayer, view: CompareView, scale: CompareScale): Stat[] {
  const stat = (key: string, label: string, format: Format, value: (p: ComparisonPlayer) => number | null): Stat =>
    ({key, label, format, left:value(left), right:value(right)});
  return [
    stat("games", "Games", "count", (p) => p[view]?.games ?? null),
    stat("seasons", view === "playoffs" ? "Postseasons" : "Seasons", "count", (p) => p[view]?.seasons ?? null),
    ...counting.map(([key,label]) => stat(key,label,scale === "total" ? "count" : "decimal", (p) => {
      const line = p[view];
      return line ? scale === "total" ? line[key] : averageFor(line,key) : null;
    })),
    stat("fg", "Field goal %", "percent", (p) => p[view]?.fgPct ?? null),
    stat("3p", "Three-point %", "percent", (p) => p[view]?.threePct ?? null),
    stat("ft", "Free throw %", "percent", (p) => p[view]?.ftPct ?? null),
    stat("ts", "True shooting %", "percent", (p) => p[view]?.tsPct ?? null),
  ];
}

const count = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export function comparisonValue(value: number | null, format: Format): string {
  if (value === null || !Number.isFinite(value)) return "—";
  if (format === "count") return count.format(value);
  return decimal.format(value) + (format === "percent" ? "%" : "");
}

// Highlight only a visibly higher verified number. Equal displayed values
// stay neutral even if their unrounded averages differ by a fraction.
export function comparisonLeader(left: number | null, right: number | null, format: Format): "left" | "right" | null {
  if (left === null || right === null || !Number.isFinite(left) || !Number.isFinite(right) || left < 0 || right < 0) return null;
  if (comparisonValue(left, format) === comparisonValue(right, format)) return null;
  return left > right ? "left" : "right";
}

// Relative emphasis only: never compare an unknown value with a verified count.
export function awardPairWidths(left: number | null, right: number | null): [number, number] | null {
  if (left === null || right === null || !Number.isFinite(left) || !Number.isFinite(right) || left < 0 || right < 0) return null;
  const max = Math.max(left, right);
  return max > 0 ? [left / max * 100, right / max * 100] : null;
}
