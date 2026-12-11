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
  ["kareem_abdul_jabbar",{"career":{"statsSource":"https://www.nba.com/stats/alltime-leaders?SeasonType=Regular+Season","playoffSource":"https://www.nba.com/stats/alltime-leaders?SeasonType=Playoffs","seasonSource":"https://www.basketball-reference.com/players/a/abdulka01.html","dataSource":"https://www.databasebasketball.com/players/playerpage.htm?ilkid=ABDULKA01","scope":"Steals and blocks are not complete career totals in either split. The three-point percentages cover the seasons when the line existed.","regular":{"games":1560,"seasons":20,"points":38387,"rebounds":17440,"assists":5660,"steals":null,"blocks":null,"fgPct":55.9,"threePct":5.6,"ftPct":72.1,"tsPct":59.2},"playoffs":{"games":237,"seasons":18,"points":5762,"rebounds":2481,"assists":767,"steals":null,"blocks":null,"fgPct":53.3,"threePct":0,"ftPct":74,"tsPct":57.1}},"bio":"Kareem Abdul-Jabbar could turn his shoulder, lift the ball an arm’s length from his defender, and make a nearly impossible shot look routine. The skyhook carried from Milwaukee’s first title to the Showtime Lakers, and it was the shot he used to pass Wilt Chamberlain on the NBA scoring list. At 38, he won Finals MVP against Boston, long after most centers had hung up their sneakers."}],
  ["magic_johnson",{"career":{"statsSource":"https://www.nba.com/stats/alltime-leaders?SeasonType=Regular+Season","playoffSource":"https://www.nba.com/stats/alltime-leaders?SeasonType=Playoffs","seasonSource":"https://www.basketball-reference.com/players/j/johnsma02.html","dataSource":"https://www.databasebasketball.com/players/playerpage.htm?ilkid=JOHNSMA01","scope":"Career playoff tables agree on 212 three-point attempts; an independently available game-log aggregate has 215 and is not used.","regular":{"games":906,"seasons":13,"points":17707,"rebounds":6559,"assists":10141,"steals":1724,"blocks":374,"fgPct":52,"threePct":30.3,"ftPct":84.8,"tsPct":61},"playoffs":{"games":190,"seasons":13,"points":3701,"rebounds":1465,"assists":2346,"steals":358,"blocks":64,"fgPct":50.6,"threePct":24.1,"ftPct":83.8,"tsPct":59.5}},"bio":"Earvin “Magic” Johnson ran the break like he knew where all ten players would be a step from now. At 6-foot-9, he could pass over the defense as easily as he could zip one through it, and every Laker sprinting upcourt became part of Showtime. When Kareem missed the 1980 Finals clincher, the rookie point guard filled the hole and put up 42 points, 15 rebounds and seven assists."}],
  ["wilt_chamberlain",{"career":{"statsSource":"https://www.nba.com/stats/alltime-leaders?SeasonType=Regular+Season","playoffSource":"https://www.nba.com/stats/alltime-leaders?SeasonType=Playoffs","seasonSource":"https://www.basketball-reference.com/players/c/chambwi01.html","dataSource":"https://www.databasebasketball.com/players/playerpage.htm?ilkid=CHAMBWI01","scope":"Steals and blocks were not tracked and the three-point line did not exist during his NBA career. No retroactive Finals MVP for 1967.","regular":{"games":1045,"seasons":14,"points":31419,"rebounds":23924,"assists":4643,"steals":null,"blocks":null,"fgPct":54,"threePct":null,"ftPct":51.1,"tsPct":54.7},"playoffs":{"games":160,"seasons":13,"points":3607,"rebounds":3913,"assists":673,"steals":null,"blocks":null,"fgPct":52.2,"threePct":null,"ftPct":46.5,"tsPct":52.4}},"bio":"Everybody remembers Wilt Chamberlain’s 100-point night, but a center leading the league in total assists might tell you more about him. After winning seven straight scoring titles, the Big Dipper showed he could run an offense through the post without taking every shot himself. The league widened the lane to make life harder for players like Wilt, and he still found ways to bend the game around him."}],
  ["larry_bird",{"career":{"statsSource":"https://www.nba.com/stats/alltime-leaders?SeasonType=Regular+Season","playoffSource":"https://www.nba.com/stats/alltime-leaders?SeasonType=Playoffs","seasonSource":"https://www.basketball-reference.com/players/b/birdla01.html","dataSource":"https://www.databasebasketball.com/players/playerpage.htm?ilkid=BIRDLA01","regular":{"games":897,"seasons":13,"points":21791,"rebounds":8974,"assists":5695,"steals":1556,"blocks":755,"fgPct":49.6,"threePct":37.6,"ftPct":88.6,"tsPct":56.4},"playoffs":{"games":164,"seasons":12,"points":3897,"rebounds":1683,"assists":1062,"steals":296,"blocks":145,"fgPct":47.2,"threePct":32.1,"ftPct":89,"tsPct":55.1}},"bio":"Larry Bird could beat you with a pass you didn’t see or a shot you knew was coming. The kid from French Lick turned that mix of touch, vision, and nerve into three straight MVPs and three Boston titles. The jumper made the highlight reel; the pass he saw a beat before everyone else was what made him so hard to guard."}],
  ["bill_russell",{"career":{"statsSource":"https://www.nba.com/stats/alltime-leaders?SeasonType=Regular+Season","playoffSource":"https://www.nba.com/stats/alltime-leaders?SeasonType=Playoffs","seasonSource":"https://www.basketball-reference.com/players/r/russebi01.html","dataSource":"https://www.databasebasketball.com/players/playerpage.htm?ilkid=RUSSEBI01","scope":"Steals and blocks were not recorded and the three-point line did not exist during his NBA career. The Finals MVP award did not exist before 1969; no awards are assigned retroactively.","regular":{"games":963,"seasons":13,"points":14522,"rebounds":21620,"assists":4100,"steals":null,"blocks":null,"fgPct":44,"threePct":null,"ftPct":56.1,"tsPct":47.1},"playoffs":{"games":165,"seasons":13,"points":2673,"rebounds":4104,"assists":770,"steals":null,"blocks":null,"fgPct":43,"threePct":null,"ftPct":60.3,"tsPct":47.4}},"bio":"Bill Russell didn’t just block shots. He tried to knock them toward a teammate so Boston could run the other way. He made a defensive stop the first move of the Celtics’ offense, then won his last two of 11 titles while coaching the team he played for."}],
  ["jerry_west",{"career":{"statsSource":"https://www.nba.com/stats/alltime-leaders?SeasonType=Regular+Season","playoffSource":"https://www.nba.com/stats/alltime-leaders?SeasonType=Playoffs","seasonSource":"https://www.basketball-reference.com/players/w/westje01.html","dataSource":"https://www.databasebasketball.com/players/playerpage.htm?ilkid=WESTJE01","scope":"Three-pointers did not exist in West’s NBA career. Published NBA steals and blocks cover only his final season, not his full career.","playoffAssistCorrectionSource":"https://www.washingtonpost.com/archive/sports/1985/05/23/lakers-beat-nuggets-make-finals-153-109-associated-press/bcef6ae8-4e23-456a-ad6e-9e5a5085e65e/","regular":{"games":932,"seasons":14,"points":25192,"rebounds":5376,"assists":6238,"steals":null,"blocks":null,"fgPct":47.4,"threePct":null,"ftPct":81.4,"tsPct":55},"playoffs":{"games":153,"seasons":13,"points":4457,"rebounds":855,"assists":970,"steals":null,"blocks":null,"fgPct":46.9,"threePct":null,"ftPct":80.5,"tsPct":54.1}},"bio":"Jerry West earned “Mr. Clutch” the hard way. In the 1970 Finals, he hit a shot from about 60 feet to force overtime, in a league where that still counted for only two. He could run the offense and hound the other team’s best guards, but it was the shots nobody else wanted that made his nickname stick."}],
  ["julius_erving",{"career":{"statsSource":"https://www.nba.com/stats/alltime-leaders?SeasonType=Regular+Season","playoffSource":"https://www.nba.com/stats/alltime-leaders?SeasonType=Playoffs","seasonSource":"https://www.basketball-reference.com/players/e/ervinju01.html","dataSource":"https://www.databasebasketball.com/stats_download.htm","scope":"NBA career totals only; ABA accomplishments are tagged separately. The NBA three-point rate uses only attempts after the line was introduced.","playoffDefenseCorrectionSource":"https://library.sfo2.cdn.digitaloceanspaces.com/publications/basketball/yearbooks/KPHI7MG-2023.pdf#page=277","regular":{"games":836,"seasons":11,"points":18364,"rebounds":5601,"assists":3224,"steals":1508,"blocks":1293,"fgPct":50.7,"threePct":26.1,"ftPct":77.7,"tsPct":55.8},"playoffs":{"games":141,"seasons":11,"points":3088,"rebounds":994,"assists":594,"steals":235,"blocks":239,"fgPct":48.6,"threePct":19.4,"ftPct":77.9,"tsPct":54.4}},"bio":"In the 1980 Finals, Dr. J took off on one side of the rim and came up with a layup on the other. Julius Erving brought that same imagination from the ABA to Philadelphia, where he won an NBA MVP and a title. He didn’t invent the dunk; he made a generation want to try it."}],
  ["moses_malone",{"career":{"statsSource":"https://www.nba.com/stats/alltime-leaders","playoffSource":"https://www.nba.com/stats/alltime-leaders?SeasonType=Playoffs&StatCategory=FTM","seasonSource":"https://www.basketball-reference.com/players/m/malonmo01.html","dataSource":"https://www.databasebasketball.com/players/playerpage.htm?ilkid=MALONMO01","scope":"NBA career statistics only. ABA honors are listed separately. The three-point percentages cover seasons when the NBA had a three-point line.","playoffDefenseCorrectionSource":"https://www.scribd.com/document/729881780/NBA-Almanac-22-23","regularDefenseCorrectionSource":"https://www.nba.com/gamenotes/wizards.pdf#page=13","regular":{"games":1329,"seasons":19,"points":27409,"rebounds":16212,"assists":1796,"steals":1089,"blocks":1733,"fgPct":49.1,"threePct":10,"ftPct":76.9,"tsPct":56.9},"playoffs":{"games":94,"seasons":12,"points":2077,"rebounds":1295,"assists":136,"steals":84,"blocks":151,"fgPct":47.9,"threePct":14.3,"ftPct":76.2,"tsPct":54.7}},"bio":"A missed shot was the beginning of Moses Malone’s favorite play. He made a living carving out room under the rim and beating defenders to the second jump. He went straight from high school to the ABA, won three NBA MVPs, and joined Philadelphia in time to turn a Finals contender into a champion in 1983."}],
  [JORDAN_EXTERNAL_ID, {
    career: {
      ...jordanCareer,
      statsSource: JORDAN_NBA_STATS_URL,
      playoffSource: "https://www.nba.com/stats/alltime-leaders?SeasonType=Playoffs&StatCategory=FTM",
      seasonSource: JORDAN_SEASON_STATS_URL,
      playoffShootingSource: "https://www.databasebasketball.com/players/playerpage.htm?ilkid=JORDAMI01",
    },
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
