export const nbaAccoladeCategories = [
  ["Finals MVPs", "NBA Finals MVP"],
  ["MVPs", "NBA MVP"],
  ["Defensive Players of the Year", "NBA Defensive Player of the Year"],
  ["Rookies of the Year", "NBA Rookie of the Year"],
  ["All-NBA Selections", "All-NBA"],
  ["All-Defense Selections", "NBA All-Defensive Team"],
  ["All-Star Selections", "NBA All-Star"],
  ["All-Rookie Selections", "NBA All-Rookie Team"],
  ["Scoring Titles", "NBA Scoring Champion"],
  ["Rebounding Titles", "NBA Rebounding Leader"],
  ["Assist Titles", "NBA Assists Leader"],
  ["Steals Titles", "NBA Steals Leader"],
  ["Blocks Titles", "NBA Blocks Leader"],
] as const;

type Accolade = {
  league: string | null;
  accolade_name: string;
  season_label: string | null;
  season_year: number | null;
};

export function nbaAccoladeCount(accolades: Accolade[], name: string) {
  const seasons = new Set(accolades.flatMap((a) =>
    a.league === "NBA" && a.accolade_name === name && (a.season_year != null || a.season_label)
      ? [a.season_year ?? a.season_label]
      : [],
  ));
  return seasons.size || null;
}

const identities = new Map<string, { teams: string; jerseys: string; currentTeam?: string }>([
  ["george_gervin",{"teams":"San Antonio Spurs, Chicago Bulls","jerseys":"#44"}],
  ["isiah_thomas",{"teams":"Detroit Pistons","jerseys":"#11"}],
  ["dwyane_wade",{"teams":"Miami Heat, Chicago Bulls, Cleveland Cavaliers","jerseys":"#3"}],
  ["john_havlicek",{"teams":"Boston Celtics","jerseys":"#17"}],
  ["chris_paul",{"teams":"New Orleans Hornets, Los Angeles Clippers, Houston Rockets, Oklahoma City Thunder, Phoenix Suns, Golden State Warriors, San Antonio Spurs","jerseys":"#3"}],
  ["steve_nash",{"teams":"Phoenix Suns, Dallas Mavericks, Los Angeles Lakers","jerseys":"#13, #10"}],
  ["kevin_mchale",{"teams":"Boston Celtics","jerseys":"#32"}],
  ["patrick_ewing",{"teams":"New York Knicks, Seattle SuperSonics, Orlando Magic","jerseys":"#33"}],
  ["bob_pettit",{"teams":"Milwaukee Hawks, St. Louis Hawks","jerseys":"#9"}],
  ["jason_kidd",{"teams":"Dallas Mavericks, Phoenix Suns, New Jersey Nets, New York Knicks","jerseys":"#5, #2"}],
  ["clyde_drexler",{"teams":"Portland Trail Blazers, Houston Rockets","jerseys":"#22"}],
  ["rick_barry",{"teams":"San Francisco Warriors, Golden State Warriors, Houston Rockets","jerseys":"#24, #2"}],
  ["walt_frazier",{"teams":"New York Knicks, Cleveland Cavaliers","jerseys":"#10"}],
  ["elvin_hayes",{"teams":"San Diego Rockets, Houston Rockets, Baltimore Bullets, Capital Bullets, Washington Bullets","jerseys":"#44, #11"}],
  ["gary_payton",{"teams":"Seattle SuperSonics, Milwaukee Bucks, Los Angeles Lakers, Boston Celtics, Miami Heat","jerseys":"#20"}],
  ["bill_walton",{"teams":"Portland Trail Blazers, San Diego Clippers, Los Angeles Clippers, Boston Celtics","jerseys":"#32, #5"}],
  ["james_worthy",{"teams":"Los Angeles Lakers","jerseys":"#42"}],
  ["dominique_wilkins",{"teams":"Atlanta Hawks, Los Angeles Clippers, Boston Celtics, San Antonio Spurs, Orlando Magic","jerseys":"#21"}],
  ["paul_pierce",{"teams":"Boston Celtics, Brooklyn Nets, Washington Wizards, Los Angeles Clippers","jerseys":"#34"}],
  ["allen_iverson",{"teams":"Philadelphia 76ers, Denver Nuggets, Detroit Pistons, Memphis Grizzlies","jerseys":"#3, #1"}],
  ["tony_parker",{"teams":"San Antonio Spurs, Charlotte Hornets","jerseys":"#9"}],
  ["vince_carter",{"teams":"Toronto Raptors, New Jersey Nets, Orlando Magic, Phoenix Suns, Dallas Mavericks, Memphis Grizzlies, Sacramento Kings, Atlanta Hawks","jerseys":"#15, #25"}],
  ["willis_reed",{"teams":"New York Knicks","jerseys":"#19"}],
  ["kevin_durant",{"teams":"Seattle SuperSonics, Oklahoma City Thunder, Golden State Warriors, Brooklyn Nets, Phoenix Suns, Houston Rockets","jerseys":"#35, #7","currentTeam":"Houston Rockets"}],
  ["kevin_garnett",{"teams":"Minnesota Timberwolves, Boston Celtics, Brooklyn Nets","jerseys":"#21, #5, #2"}],
  ["david_robinson",{"teams":"San Antonio Spurs","jerseys":"#50"}],
  ["stephen_curry",{"teams":"Golden State Warriors","jerseys":"#30","currentTeam":"Golden State Warriors"}],
  ["john_stockton",{"teams":"Utah Jazz","jerseys":"#12"}],
  ["dirk_nowitzki",{"teams":"Dallas Mavericks","jerseys":"#41"}],
  ["karl_malone",{"teams":"Utah Jazz, Los Angeles Lakers","jerseys":"#32, #11"}],
  ["charles_barkley",{"teams":"Philadelphia 76ers, Phoenix Suns, Houston Rockets","jerseys":"#34, #32, #4"}],
  ["scottie_pippen",{"teams":"Chicago Bulls, Houston Rockets, Portland Trail Blazers","jerseys":"#33"}],
  ["tim_duncan", {"teams":"San Antonio Spurs","jerseys":"#21"}],
  ["shaquille_oneal", {"teams":"Orlando Magic, Los Angeles Lakers, Miami Heat, Phoenix Suns, Cleveland Cavaliers, Boston Celtics","jerseys":"#32, #34, #33, #36"}],
  ["kobe_bryant", {"teams":"Los Angeles Lakers","jerseys":"#8, #24"}],
  ["kareem_abdul_jabbar",{"teams":"Milwaukee Bucks, Los Angeles Lakers","jerseys":"#33"}],
  ["magic_johnson",{"teams":"Los Angeles Lakers","jerseys":"#32"}],
  ["wilt_chamberlain",{"teams":"Philadelphia Warriors, San Francisco Warriors, Philadelphia 76ers, Los Angeles Lakers","jerseys":"#13"}],
  ["larry_bird",{"teams":"Boston Celtics","jerseys":"#33"}],
  ["bill_russell",{"teams":"Boston Celtics","jerseys":"#6"}],
  ["jerry_west",{"teams":"Los Angeles Lakers","jerseys":"#44"}],
  ["julius_erving",{"teams":"Philadelphia 76ers","jerseys":"#6"}],
  ["moses_malone",{"teams":"Buffalo Braves, Houston Rockets, Philadelphia 76ers, Washington Bullets, Atlanta Hawks, Milwaukee Bucks, San Antonio Spurs","jerseys":"#2"}],
  ["michael_jordan", { teams: "Chicago Bulls, Washington Wizards", jerseys: "#23, #45" }],
  ["lebron_james", { teams: "Cleveland Cavaliers, Miami Heat, Los Angeles Lakers", jerseys: "#23, #6", currentTeam: "Philadelphia 76ers" }],
  ["hakeem_olajuwon", { teams: "Houston Rockets, Toronto Raptors", jerseys: "#34" }],
  ["oscar_robertson", { teams: "Cincinnati Royals, Milwaukee Bucks", jerseys: "#14, #1" }],
]);

export function getProfileIdentity(externalId: unknown) {
  return typeof externalId === "string" ? identities.get(externalId) : undefined;
}
