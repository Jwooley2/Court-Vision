// Actual NBA regular-season or playoff appearances, not signature-era labels.
// Add only verified decades for a new profile; never guess from its label.
type Decade = `${number}s`;

const published = {
  george_gervin: ["1970s","1980s"],
  isiah_thomas: ["1980s","1990s"],
  dwyane_wade: ["2000s","2010s"],
  john_havlicek: ["1960s","1970s"],
  chris_paul: ["2000s","2010s","2020s"],
  steve_nash: ["1990s","2000s","2010s"],
  kevin_mchale: ["1980s","1990s"],
  patrick_ewing: ["1980s","1990s","2000s"],
  bob_pettit: ["1950s","1960s"],
  jason_kidd: ["1990s","2000s","2010s"],
  clyde_drexler: ["1980s","1990s"],
  rick_barry: ["1960s","1970s","1980s"],
  walt_frazier: ["1960s","1970s","1980s"],
  elvin_hayes: ["1960s","1970s","1980s"],
  gary_payton: ["1990s","2000s"],
  bill_walton: ["1970s","1980s"],
  james_worthy: ["1980s","1990s"],
  dominique_wilkins: ["1980s","1990s"],
  paul_pierce: ["1990s","2000s","2010s"],
  allen_iverson: ["1990s","2000s","2010s"],
  tony_parker: ["2000s","2010s"],
  vince_carter: ["1990s","2000s","2010s","2020s"],
  willis_reed: ["1960s","1970s"],
  kevin_durant: ["2000s","2010s","2020s"],
  kevin_garnett: ["1990s", "2000s", "2010s"],
  david_robinson: ["1980s", "1990s", "2000s"],
  stephen_curry: ["2000s","2010s","2020s"],
  john_stockton: ["1980s","1990s","2000s"],
  dirk_nowitzki: ["1990s","2000s","2010s"],
  karl_malone: ["1980s","1990s","2000s"],
  charles_barkley: ["1980s","1990s","2000s"],
  scottie_pippen: ["1980s","1990s","2000s"],
  tim_duncan: ["1990s","2000s","2010s"],
  shaquille_oneal: ["1990s","2000s","2010s"],
  kobe_bryant: ["1990s","2000s","2010s"],
  kareem_abdul_jabbar: ["1960s","1970s","1980s"],
  magic_johnson: ["1970s","1980s","1990s"],
  wilt_chamberlain: ["1950s","1960s","1970s"],
  larry_bird: ["1970s","1980s","1990s"],
  bill_russell: ["1950s","1960s"],
  jerry_west: ["1960s","1970s"],
  julius_erving: ["1970s","1980s"],
  moses_malone: ["1970s","1980s","1990s"],
  michael_jordan: ["1980s", "1990s", "2000s"],
  lebron_james: ["2000s", "2010s", "2020s"],
  hakeem_olajuwon: ["1980s", "1990s", "2000s"],
  oscar_robertson: ["1960s", "1970s"],
} satisfies Record<string, readonly Decade[]>;

const preview = {
  fixture_guard: ["2010s", "2020s"],
  fixture_forward: ["1990s"],
} satisfies Record<string, readonly Decade[]>;

function decadeIndex(fixtures: boolean): Record<string, readonly Decade[]> {
  return fixtures ? preview : published;
}

export function getPlayingDecades(externalId: string | null, fixtures = false): readonly Decade[] {
  const index = decadeIndex(fixtures);
  return externalId && Object.hasOwn(index, externalId) ? index[externalId] : [];
}

export function availablePlayingDecades(fixtures = false): Decade[] {
  return [...new Set(Object.values(decadeIndex(fixtures)).flat())].sort();
}

export function parsePlayingDecade(value: unknown, fixtures = false): Decade | undefined {
  return availablePlayingDecades(fixtures).find(decade => decade === value);
}

export function playerIdsActiveIn(decade: Decade, fixtures = false): string[] {
  return Object.entries(decadeIndex(fixtures))
    .filter(([, decades]) => decades.includes(decade))
    .map(([externalId]) => externalId);
}
