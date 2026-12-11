export const JORDAN_EXTERNAL_ID = "michael_jordan";
export const JORDAN_SEASON_STATS_URL = "https://www.basketball-reference.com/players/j/jordami01.html";
export const JORDAN_NBA_STATS_URL = "https://www.nba.com/stats/player/893/traditional";

type CareerLine = {
  games: number;
  seasons: number;
  points: number;
  rebounds: number;
  assists: number;
  steals: number;
  blocks: number;
  fgPct: number;
  threePct: number | null;
  ftPct: number | null;
  tsPct: number | null;
};

// Scope this audited snapshot to Jordan's completed NBA career. Sources and
// cross-checks are recorded in the numerical audit included in draft PR #23.
// Playoff shooting rates use verified career makes and attempts.
export const jordanCareer: Record<"regular" | "playoffs", CareerLine> = {
  regular: {
    games: 1072, seasons: 15, points: 32292, rebounds: 6672, assists: 5633,
    steals: 2514, blocks: 893, fgPct: 49.7, threePct: 32.7, ftPct: 83.5, tsPct: 56.9,
  },
  playoffs: {
    games: 179, seasons: 13, points: 5987, rebounds: 1152, assists: 1022,
    steals: 376, blocks: 158, fgPct: 48.7, threePct: 100 * 148 / 446, ftPct: 100 * 1463 / 1766, tsPct: 100 * 5987 / (2 * (4497 + 0.44 * 1766)),
  },
};
