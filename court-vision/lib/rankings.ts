export const statCriteria = [
  { key: "scoring", label: "Regular-season scoring", unit: "PPG" },
  { key: "playoffs", label: "Playoff scoring", unit: "PPG" },
  { key: "playoffEfficiency", label: "Playoff efficiency", unit: "TS%" },
  { key: "rebounds", label: "Rebounding", unit: "RPG" },
  { key: "assists", label: "Playmaking", unit: "APG" },
  { key: "efficiency", label: "Scoring efficiency", unit: "TS%" },
  { key: "titles", label: "Championships", unit: "titles" },
  { key: "steals", label: "Steals", unit: "SPG" },
  { key: "blocks", label: "Blocks", unit: "BPG" },
] as const;

export const careerTotalCriteria = [
  { key: "careerPoints", label: "Career points", unit: "points", stat: "points" },
  { key: "careerRebounds", label: "Career rebounds", unit: "rebounds", stat: "rebounds" },
  { key: "careerAssists", label: "Career assists", unit: "assists", stat: "assists" },
  { key: "careerSteals", label: "Career steals", unit: "steals", stat: "steals" },
  { key: "careerBlocks", label: "Career blocks", unit: "blocks", stat: "blocks" },
] as const;

export const longevityCriteria = [
  { key: "seasons", label: "NBA seasons played", unit: "seasons" },
  { key: "elite", label: "All-NBA seasons", unit: "seasons" },
  ...careerTotalCriteria,
] as const;

export const awardCriteria = [
  { key: "mvps", label: "Regular-season MVPs", unit: "MVPs", names: ["NBA MVP"], since: 1956 },
  { key: "finalsMvps", label: "Finals MVPs", unit: "awards", names: ["NBA Finals MVP"], since: 1969 },
  { key: "dpoys", label: "Defensive Player of the Year", unit: "awards", names: ["NBA Defensive Player of the Year"], since: 1983 },
  { key: "allDefense", label: "All-Defensive selections", unit: "selections", names: ["NBA All-Defensive Team"], since: 1969 },
  { key: "allStar", label: "All-Star selections", unit: "selections", names: ["NBA All-Star"], since: 1951 },
  { key: "rookie", label: "Rookie of the Year", unit: "awards", names: ["NBA Rookie of the Year"], since: 1953 },
  { key: "allRookie", label: "All-Rookie selections", unit: "selections", names: ["NBA All-Rookie Team"], since: 1963 },
  { key: "scoringTitles", label: "Scoring titles", unit: "titles", names: ["NBA Scoring Champion"], since: 1947 },
  { key: "reboundingTitles", label: "Rebounding titles", unit: "titles", names: ["NBA Rebounding Leader", "NBA Rebounding Champion"], since: 1951 },
  { key: "assistTitles", label: "Assist titles", unit: "titles", names: ["NBA Assists Leader"], since: 1947 },
  { key: "stealsTitles", label: "Steals titles", unit: "titles", names: ["NBA Steals Leader"], since: 1974 },
  { key: "blocksTitles", label: "Blocks titles", unit: "titles", names: ["NBA Blocks Leader"], since: 1974 },
] as const;

export const totalAccoladesCriterion = { key: "totalAccolades", label: "Total NBA individual accolades", unit: "honors" } as const;
export const criteria = [...statCriteria, ...longevityCriteria, ...awardCriteria, totalAccoladesCriterion] as const;
export const rankingAwardNames = ["NBA Champion", "All-NBA", ...awardCriteria.flatMap(({ names }) => [...names])];

export type Criterion = typeof criteria[number]["key"];
export type Weights = Record<Criterion, number>;
export type RankingPlayer = {
  id: number;
  name: string;
  position: string | null;
  values: Record<Criterion, number | null>;
  awardSeasons?: Partial<Record<Criterion, number[]>>;
};

const empty = Object.fromEntries(criteria.map(({ key }) => [key, 0])) as Weights;
export const presets = {
  "Start here": { ...empty, scoring: 3, playoffs: 3, rebounds: 2, assists: 2, efficiency: 2, titles: 2, mvps: 2 },
  "Postseason Performance": { ...empty, playoffs: 5, playoffEfficiency: 3, finalsMvps: 2 },
  "Total Accolades": { ...empty, totalAccolades: 5 },
  "Defense Matters": { ...empty, blocks: 4, steals: 3, allDefense: 4, dpoys: 5, stealsTitles: 3, blocksTitles: 3, rebounds: 1 },
  "Run the Offense": { ...empty, assists: 5, scoring: 2, efficiency: 2 },
  "Built to Last": { ...empty, seasons: 3, elite: 5 },
  "Championships": { ...empty, titles: 5 },
  "Clear weights": empty,
} satisfies Record<string, Weights>;

export const presetDescriptions: Record<keyof typeof presets, string> = {
  "Start here": "A mix of scoring, playmaking, efficiency, championships and MVPs.",
  "Postseason Performance": "Playoff scoring, playoff true shooting and Finals MVPs.",
  "Total Accolades": "One point per individual NBA honor. No championships or aggregate double-counting.",
  "Defense Matters": "DPOY, All-Defense, steals, blocks and their titles. Rebounding gets 1/5 because total boards include offense.",
  "Run the Offense": "Assists first, backed by scoring and true shooting.",
  "Built to Last": "NBA seasons played and years earning an All-NBA spot.",
  "Championships": "NBA championships only.",
  "Clear weights": "Everything off. Build your own mix from scratch.",
};

export function overlapsTotalAccolades(key: Criterion) {
  return key === "elite" || awardCriteria.some((award) => award.key === key);
}

function validWeight(weight: number) {
  return Number.isInteger(weight) && weight >= 1 && weight <= 5;
}

export function activeCriteria(weights: Weights) {
  const hasOverlap = criteria.some(({ key }) => overlapsTotalAccolades(key) && validWeight(weights[key]));
  return criteria.filter(({ key }) => validWeight(weights[key]) && !(hasOverlap && key === "totalAccolades"));
}

export function rankPlayers(players: RankingPlayer[], weights: Weights, minimumElite = 0) {
  const selected = activeCriteria(weights);
  const weightTotal = selected.reduce((sum, { key }) => sum + weights[key], 0);
  const minimum = Number.isInteger(minimumElite) && minimumElite > 0 ? minimumElite : 0;
  const belowMinimum = minimum ? players.filter(({ values }) => values.elite != null && values.elite < minimum) : [];
  const pool = minimum ? players.filter(({ values }) => values.elite == null || values.elite >= minimum) : players;
  if (!weightTotal) return { ranked: [], partial: [], unranked: [], belowMinimum, active: false };
  const known = (value: number | null) => value !== null && Number.isFinite(value) && value >= 0;
  const maxima = new Map(selected.map(({ key }) => [
    key,
    players.reduce((best, player) => {
      const value = player.values[key];
      return value !== null && known(value) ? Math.max(best, value) : best;
    }, 0),
  ]));
  type Score = { player: RankingPlayer; score: number };
  type Missing = { player: RankingPlayer; missing: typeof selected; minimumUnverified: boolean };
  const eligible: Score[] = [];
  const partialRows: (Score & Missing & { knownCount: number; knownWeight: number })[] = [];
  const unranked: Missing[] = [];
  for (const player of pool) {
    const available = selected.filter(({ key }) => known(player.values[key]));
    const missing = selected.filter(({ key }) => !known(player.values[key]));
    const minimumUnverified = minimum > 0 && !known(player.values.elite);
    if (minimumUnverified && !missing.some(({ key }) => key === "elite")) {
      missing.push(longevityCriteria[1]);
    }
    const knownWeight = available.reduce((sum, { key }) => sum + weights[key], 0);
    if (!knownWeight) {
      unranked.push({ player, missing, minimumUnverified });
      continue;
    }
    // Normalize by the weights the player can actually be measured on.
    // Partial scores never compete with scores based on every criterion.
    const raw = available.reduce((sum, { key }) => {
      const maximum = maxima.get(key) ?? 0;
      return sum + (maximum > 0 ? ((player.values[key] ?? 0) / maximum) * weights[key] : 0);
    }, 0) * 100 / knownWeight;
    const score = Math.round(raw * 10) / 10;
    if (missing.length) {
      partialRows.push({ player, score, missing, minimumUnverified, knownCount: available.length, knownWeight });
    } else {
      eligible.push({ player, score });
    }
  }
  const byName = (a: Score, b: Score) => a.player.name.localeCompare(b.player.name, "en-US") || a.player.id - b.player.id;
  eligible.sort((a, b) => b.score - a.score || byName(a, b));
  let rank = 0;
  const ranked = eligible.map((row, i) => {
    if (i === 0 || row.score !== eligible[i - 1].score) rank = i + 1;
    return { ...row, rank };
  });
  const partial = partialRows.sort((a, b) => b.score - a.score || b.knownWeight - a.knownWeight || byName(a, b))
    .map((row, index) => ({ ...row, rank: ranked.length + index + 1 }));
  return { ranked, partial, unranked, belowMinimum, active: true };
}
