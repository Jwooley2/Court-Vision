/**
 * Read-only, source-reviewed career-total snapshots for the first two featured players.
 *
 * This is a deliberately small bridge while the one-row-per-player regular-season
 * totals migration is reviewed. It is NOT a substitute for the proposed scalable
 * Supabase career totals fields; never synthesize official totals from rounded averages.
 * All values reflect the NBA regular season only (not playoffs).
 */
export type CareerTotals = {
  games: number;
  points: number;
  rebounds: number;
  assists: number;
  steals: number | null;
  blocks: number | null;
  fieldGoalsMade: number;
  fieldGoalsAttempted: number;
  threePointersMade: number;
  threePointersAttempted: number;
  freeThrowsMade: number;
  freeThrowsAttempted: number;
  sourceCutoff: string;
  primarySource: string;
  crossCheckSource: string;
};

const totals: Record<string, CareerTotals> = {
  michael_jordan: {
    games: 1072,
    points: 32292, rebounds: 6672, assists: 5633, steals: 2514, blocks: 893,
    fieldGoalsMade: 12192, fieldGoalsAttempted: 24537,
    threePointersMade: 581, threePointersAttempted: 1778,
    freeThrowsMade: 7327, freeThrowsAttempted: 8772,
    sourceCutoff: "Full NBA career (1984–2003)",
    primarySource: "https://www.nba.com/stats/alltime-leaders?PerMode=Totals&SeasonType=Regular+Season",
    crossCheckSource: "https://www.basketball-reference.com/players/j/jordami01.html",
  },
  lebron_james: {
    games: 1622,
    points: 43440, rebounds: 12095, assists: 12016, steals: 2417, blocks: 1185,
    fieldGoalsMade: 15961, fieldGoalsAttempted: 31502,
    threePointersMade: 2636, threePointersAttempted: 7565,
    freeThrowsMade: 8882, freeThrowsAttempted: 12051,
    sourceCutoff: "Through the 2025–26 NBA season (not live 2026–27)",
    primarySource: "https://www.nba.com/news/19-playoff-stats-lebron-james-2026-playoffs",
    crossCheckSource: "https://www.basketball-reference.com/players/j/jamesle01.html",
  },
};

export function getCareerTotals(
  externalId: string | null | undefined,
  recordedCareerGames: number | string | null | undefined,
): CareerTotals | null {
  if (!externalId) return null;
  const record = totals[externalId];
  if (!record || recordedCareerGames === null || recordedCareerGames === undefined) return null;
  // Never silently combine a frozen source snapshot with a newer player career summary.
  if (Number(recordedCareerGames) !== record.games) return null;
  return record;
}

/** Pure arithmetic consistency checks, useful for future data-import gates. */
export function careerTotalsIssues(row: CareerTotals) {
  const issues: string[] = [];
  for (const key of ["games", "points", "rebounds", "assists",
    "fieldGoalsMade", "fieldGoalsAttempted", "threePointersMade",
    "threePointersAttempted", "freeThrowsMade", "freeThrowsAttempted"] as const) {
    if (!Number.isSafeInteger(row[key]) || row[key] < 0) issues.push(`Invalid ${key}`);
  }
  if (row.games < 1) issues.push("Games must be positive");
  for (const key of ["steals", "blocks"] as const) {
    if (row[key] !== null && (!Number.isSafeInteger(row[key]) || row[key] < 0)) issues.push(`Invalid ${key}`);
  }
  if (row.fieldGoalsMade > row.fieldGoalsAttempted) issues.push("FGM exceeds FGA");
  if (row.threePointersMade > row.threePointersAttempted) issues.push("3PM exceeds 3PA");
  if (row.threePointersMade > row.fieldGoalsMade || row.threePointersAttempted > row.fieldGoalsAttempted)
    issues.push("Three-point shots exceed all field goals");
  if (row.freeThrowsMade > row.freeThrowsAttempted) issues.push("FTM exceeds FTA");
  // PTS = 2 * FGM + 3PM + FTM: two-point attempts are already included in FGM.
  if (2 * row.fieldGoalsMade + row.threePointersMade + row.freeThrowsMade !== row.points)
    issues.push("Points disagree with made field goals and free throws");
  return issues;
}
