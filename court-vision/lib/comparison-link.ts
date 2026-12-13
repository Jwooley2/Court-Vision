import type { ComparisonPlayer } from "./player-comparison";
import { criteria, presets, type Criterion, type Weights } from "./rankings";

type Matchup = { left: number; right: number };
export type SharedComparison = Matchup & { weights: Weights; minimum: number };
type LinkState = { kind: "empty" } | { kind: "invalid" } | { kind: "shared"; comparison: SharedComparison };
type SearchParams = Record<string, string | string[] | undefined>;
type PlayerIdentity = Pick<ComparisonPlayer, "id" | "externalId">;

const version = "1";
const identity = /^[a-z0-9][a-z0-9_-]{0,79}$/i;
const keys = new Set<string>(criteria.map(({ key }) => key));
const maxWeightsLength = criteria.reduce((sum, { key }) => sum + key.length + 3, 0);
const maxMinimum = 100;

export function readComparisonLink(params: SearchParams, players: readonly PlayerIdentity[]): LinkState {
  if (params.cv === undefined) return { kind: "empty" };
  const { cv, a, b, w, m } = params;
  if (cv !== version || typeof a !== "string" || !identity.test(a) || typeof b !== "string" ||
      !identity.test(b) || a === b || typeof w !== "string" || w.length > maxWeightsLength ||
      typeof m !== "string" || !/^(0|[1-9]\d{0,2})$/.test(m) || Number(m) > maxMinimum) {
    return { kind: "invalid" };
  }
  const left = players.find(p => p.externalId === a);
  const right = players.find(p => p.externalId === b);
  if (!left || !right || left.id === right.id) return { kind: "invalid" };
  const weights = { ...presets["Clear weights"] };
  const seen = new Set<string>();
  for (const entry of w ? w.split(",") : []) {
    const [key, weight, ...rest] = entry.split(":");
    if (rest.length || !keys.has(key) || seen.has(key) || !/^[1-5]$/.test(weight ?? "")) return { kind: "invalid" };
    weights[key as Criterion] = Number(weight);
    seen.add(key);
  }
  return { kind: "shared", comparison: { left: left.id, right: right.id, weights, minimum: Number(m) } };
}

export function comparisonLinkQuery(left: string | null, right: string | null, weights: Weights, minimum: number) {
  if (!left || !right || !identity.test(left) || !identity.test(right) || left === right ||
      !Number.isInteger(minimum) || minimum < 0 || minimum > maxMinimum) return null;
  const active: string[] = [];
  for (const { key } of criteria) {
    const weight = weights[key];
    if (!Number.isInteger(weight) || weight < 0 || weight > 5) return null;
    if (weight) active.push(`${key}:${weight}`);
  }
  return new URLSearchParams({ cv: version, a: left, b: right, w: active.join(","), m: String(minimum) });
}
