import { averageFor } from "./career-line";
import { getCareerProfile } from "./profile-career";
import { awardCriteria, type RankingPlayer } from "./rankings";

export type AwardRecord = {
  league: string | null;
  accolade_name: string;
  season_year: number | null;
  season_label: string | null;
};

type Row = {
  id: number;
  external_id: string | null;
  name: string;
  position: string | null;
  championships: unknown;
  mvps: unknown;
  player_accolades?: AwardRecord[] | null;
  player_career_stats?: Record<string, unknown> | Record<string, unknown>[] | null;
};

// This release's audited award cohort. A new player needs an award check before
// the absence of a dated event can be treated as a verified zero.
const reviewedThrough: Readonly<Record<string, number | undefined>> = {
  george_gervin: 1986,
  isiah_thomas: 1994,
  dwyane_wade: 2019,
  john_havlicek: 1978,
  chris_paul: 2026,
  steve_nash: 2014,
  kevin_mchale: 1993,
  patrick_ewing: 2002,
  bob_pettit: 1965,
  jason_kidd: 2013,
  clyde_drexler: 1998,
  rick_barry: 1980,
  walt_frazier: 1980,
  elvin_hayes: 1984,
  gary_payton: 2007,
  bill_walton: 1987,
  james_worthy: 1994,
  dominique_wilkins: 1999,
  paul_pierce: 2017,
  allen_iverson: 2010,
  tony_parker: 2019, vince_carter: 2020,
  willis_reed: 1974, bill_russell: 1969, hakeem_olajuwon: 2002, jerry_west: 1974,
  julius_erving: 1987, kareem_abdul_jabbar: 1989, larry_bird: 1992,
  kevin_durant: 2026, david_robinson: 2003, kevin_garnett: 2016, stephen_curry: 2026, john_stockton: 2003, dirk_nowitzki: 2019, karl_malone: 2004, charles_barkley: 2000, scottie_pippen: 2004,
  tim_duncan: 2016, shaquille_oneal: 2011, kobe_bryant: 2016,
  lebron_james: 2026, magic_johnson: 1996, michael_jordan: 2003,
  moses_malone: 1995, oscar_robertson: 1974, wilt_chamberlain: 1973,
};

function verifiedCount(value: unknown) {
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (typeof value === "string" && !/^\d+$/.test(value.trim())) return null;
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= 0 ? n : null;
}

function awardSeason(record: AwardRecord) {
  if (record.season_year != null && Number.isInteger(record.season_year)) return record.season_year;
  const match = record.season_label?.trim().match(/^(\d{4})(?:[-–](\d{2}|\d{4}))?$/);
  if (!match) return null;
  const start = Number(match[1]);
  if (!match[2]) return start;
  const end = Number(match[2]);
  return end === start + 1 || end === (start + 1) % 100 ? start + 1 : null;
}

function nbaAwardYears(records: AwardRecord[], names: readonly string[], since = 1947, through = Infinity) {
  const years = new Set<number>();
  for (const record of records) {
    if (record.league !== "NBA" || !names.includes(record.accolade_name)) continue;
    const year = awardSeason(record);
    if (year !== null && year >= since && year <= through) years.add(year);
  }
  return [...years].sort((a, b) => a - b);
}

export function distinctNbaAwardSeasons(records: AwardRecord[], names: readonly string[], since = 1947, through = Infinity) {
  return nbaAwardYears(records, names, since, through).length;
}

export function toRankingPlayer(row: Row): RankingPlayer {
  const stats = row.player_career_stats;
  const { career } = getCareerProfile(row.external_id, (Array.isArray(stats) ? stats[0] : stats) ?? null);
  const { regular, playoffs } = career;
  const records = row.player_accolades;
  const through = row.external_id && Object.hasOwn(reviewedThrough, row.external_id) ? reviewedThrough[row.external_id] : undefined;
  const seasonCount = regular?.seasons ?? null;
  const reviewed = through !== undefined && Array.isArray(records) && records.length > 0;
  const awardSeasons: NonNullable<RankingPlayer["awardSeasons"]> = {};
  function awardCount(key: keyof typeof awardSeasons, names: readonly string[], since: number, summary?: unknown) {
    if (through !== undefined && through < since) return null;
    if (reviewed) {
      const years = nbaAwardYears(records, names, since, through);
      awardSeasons[key] = years;
      return years.length;
    }
    // An explicit verified headline zero can be used for established metrics.
    if (verifiedCount(summary) === 0) {
      awardSeasons[key] = [];
      return 0;
    }
    return null;
  }
  const awards = Object.fromEntries(awardCriteria.map(({ key, names, since }) => [
    key, awardCount(key, names, since, key === "mvps" ? row.mvps : undefined),
  ])) as Pick<RankingPlayer["values"], typeof awardCriteria[number]["key"]>;
  const elite = awardCount("elite", ["All-NBA"], 1947);
  // Sum only recorded NBA individual honors. If a historical award didn't
  // exist, there is no event to add; that separate criterion stays unavailable.
  const totalAccolades = reviewed && elite !== null
    ? Object.values(awards).reduce<number>((sum, count) => sum + (count ?? 0), elite)
    : null;
  const titles = awardCount("titles", ["NBA Champion"], 1947, row.championships);
  return {
    awardSeasons,
    id: row.id, name: row.name, position: row.position,
    values: {
      scoring: regular ? averageFor(regular, "points") : null,
      playoffs: playoffs ? averageFor(playoffs, "points") : null,
      playoffEfficiency: playoffs?.tsPct ?? null,
      rebounds: regular ? averageFor(regular, "rebounds") : null,
      assists: regular ? averageFor(regular, "assists") : null,
      efficiency: regular?.tsPct ?? null,
      titles,
      steals: regular ? averageFor(regular, "steals") : null,
      blocks: regular ? averageFor(regular, "blocks") : null,
      careerPoints: regular?.points ?? null,
      careerRebounds: regular?.rebounds ?? null,
      careerAssists: regular?.assists ?? null,
      careerSteals: regular?.steals ?? null,
      careerBlocks: regular?.blocks ?? null,
      seasons: seasonCount,
      elite,
      totalAccolades,
      ...awards,
    },
  };
}
