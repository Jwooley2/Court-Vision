import { jordanCareer, JORDAN_EXTERNAL_ID, JORDAN_NBA_STATS_URL, JORDAN_SEASON_STATS_URL } from "./jordan-career";

import type { CareerLine, CareerProfile } from "./career-line";

type ProfileContent = {
  career: CareerProfile;
  bio: string;
};

const bioJordan = "Left off his high school varsity team as a sophomore, Michael Jordan took rejection personally and made the basketball world pay for it. Fueled by an insatiable hunger to win and a ruthless competitive spirit, **“Air Jordan”** became the most feared man on the hardwood. Six championships, six Finals MVPs, and countless shattered dreams later, **“His Airness”** wasn’t just a legend. He was the standard by which greatness would be judged.";

const shooting = (points: number, fgm: number, fga: number, threes: number, threeAtt: number, ftm: number, fta: number) => ({
  fgPct: 100 * fgm / fga,
  threePct: 100 * threes / threeAtt,
  ftPct: 100 * ftm / fta,
  tsPct: 100 * points / (2 * (fga + 0.44 * fta)),
});

// Scout's independently checked completed-season totals (2025–26 cutoff).
// Sources and ownership of edits are documented in docs/player-profile-standard.md.
const lebronCareer: CareerProfile = {
  scope: "Through the 2025–26 season and 2026 playoffs. 2026–27 regular-season games are not included.",
  statsSource: "https://cdn.nba.com/manage/2026/10/2026-27-NBA-Guide_v2.pdf#page=136",
  playoffSource: "https://www.nba.com/stats/alltime-leaders?SeasonType=Playoffs&PerMode=Totals",
  seasonSource: "https://www.basketball-reference.com/players/j/jamesle01.html",
  regular: {
    games: 1622, seasons: 23, points: 43440, rebounds: 12095, assists: 12016, steals: 2417, blocks: 1185,
    ...shooting(43440, 15961, 31502, 2636, 7565, 8882, 12051),
  },
  playoffs: {
    games: 302, seasons: 19, points: 8521, rebounds: 2695, assists: 2168, steals: 506, blocks: 287,
    ...shooting(8521, 3055, 6167, 497, 1495, 1914, 2582),
  },
};

const reviewedContent = new Map<string, ProfileContent>([
  [JORDAN_EXTERNAL_ID, {
    career: { ...jordanCareer, statsSource: JORDAN_NBA_STATS_URL, seasonSource: JORDAN_SEASON_STATS_URL },
    bio: bioJordan,
  }],
  ["lebron_james", {
    career: lebronCareer,
    bio: "From Akron to the brightest spotlight in basketball, **“The Chosen One”** carried impossible expectations before he ever played an NBA minute. **“King James”** answered with power, vision, and a game he kept reinventing. Four championships and four MVPs later, the kid from Ohio hadn’t just lived up to the hype. He’d made it look small.",
  }],
  ["hakeem_olajuwon", {"career": {"statsSource": "https://www.nba.com/stats/alltime-leaders?SeasonType=Regular+Season&StatCategory=BLK", "playoffSource": "https://www.nba.com/stats/alltime-leaders?SeasonType=Playoffs&StatCategory=BLK", "seasonSource": "https://www.basketball-reference.com/players/o/olajuha01.html", "dataSource": "https://www.databasebasketball.com/players/playerpage.htm?ilkid=OLAJUHA01", "regular": {"games": 1238, "seasons": 18, "points": 26946, "rebounds": 13748, "assists": 3058, "steals": 2162, "blocks": 3830, "fgPct": 51.2, "threePct": 20.2, "ftPct": 71.2, "tsPct": 55.3}, "playoffs": {"games": 145, "seasons": 15, "points": 3755, "rebounds": 1621, "assists": 458, "steals": 245, "blocks": 472, "fgPct": 52.8, "threePct": 22.2, "ftPct": 71.9, "tsPct": 56.9}, "regularCorrectionSource": "https://www.hoophall.com/hall-of-famers/hakeem-olajuwon"}, "bio": "Hakeem **“The Dream”** Olajuwon could make a defender jump at a shot he hadn’t even taken. The Dream Shake was the famous move, but when Houston needed one more stop in Game 6 of the 1994 Finals, he stepped out and blocked John Starks’ last shot. He finished that season with Houston’s first NBA title, the league MVP, Defensive Player of the Year, and Finals MVP. He made footwork as fearsome as size."}],
  ["oscar_robertson", {"career": {"statsSource": "https://www.nba.com/stats/alltime-leaders", "playoffSource": "https://www.nba.com/stats/alltime-leaders?SeasonType=Playoffs&StatCategory=AST", "seasonSource": "https://www.basketball-reference.com/players/r/roberos01.html", "dataSource": "https://www.databasebasketball.com/players/playerpage.htm?ilkid=ROBEROS01", "regular": {"games": 1040, "seasons": 14, "points": 26710, "rebounds": 7804, "assists": 9887, "steals": null, "blocks": null, "fgPct": 48.5, "threePct": null, "ftPct": 83.8, "tsPct": 56.4}, "playoffs": {"games": 86, "seasons": 10, "points": 1910, "rebounds": 578, "assists": 769, "steals": null, "blocks": null, "fgPct": 46, "threePct": null, "ftPct": 85.5, "tsPct": 54.4}, "scope": "Steals and blocks were not tracked for most of Oscar’s career. The NBA did not have a three-point line during his career."}, "bio": "Too strong for smaller guards and too skilled for bigger ones, **“The Big O”** made the point guard position feel a size too small. In 1961–62, Oscar Robertson became the first NBA player to average a triple-double for an entire season. His reach went beyond the box score: as players’ union president, he helped win NBA players more freedom to choose where they played."}],
]);

function numberOrNull(value: unknown) {
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (typeof value === "string" && value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function asPercent(value: unknown) {
  const n = numberOrNull(value);
  return n === null ? null : n * 100;
}

export function getCareerProfile(externalId: unknown, row: Record<string, unknown> | null): { career: CareerProfile; bio: string | null } {
  const content = typeof externalId === "string" ? reviewedContent.get(externalId) : undefined;
  if (content) return content;
  // An existing regular-season average is useful by itself. Never multiply
  // rounded averages by games to backfill unverified totals.
  const regular: CareerLine | null = row ? {
    games: numberOrNull(row.games_played),
    seasons: numberOrNull(row.seasons_played),
    points: null, rebounds: null, assists: null, steals: null, blocks: null,
    averages: {
      points: numberOrNull(row.career_ppg), rebounds: numberOrNull(row.career_rpg),
      assists: numberOrNull(row.career_apg), steals: numberOrNull(row.career_spg),
      blocks: numberOrNull(row.career_bpg),
    },
    fgPct: asPercent(row.career_fg_pct), threePct: asPercent(row.career_3p_pct),
    ftPct: asPercent(row.career_ft_pct), tsPct: asPercent(row.career_ts_pct),
  } : null;
  return { career: { regular, playoffs: null }, bio: null };
}
