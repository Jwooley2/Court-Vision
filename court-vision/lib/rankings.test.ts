import assert from "node:assert/strict";
import test from "node:test";
import { presets, rankPlayers, type RankingPlayer } from "./rankings";
import { distinctNbaAwardSeasons, toRankingPlayer } from "./ranking-roster";

function player(id: number, values: Partial<RankingPlayer["values"]>): RankingPlayer {
  return { id, name: "Player " + id, position: null, values: {
    ...Object.fromEntries(Object.keys(presets["Clear weights"]).map(key => [key, 0])) as RankingPlayer["values"],
    scoring: 20, playoffs: 20, rebounds: 5, assists: 4, efficiency: 55,
    titles: 0, mvps: 0, steals: 0, blocks: 0, ...values,
  } };
}

test("switching from playoff scoring to titles changes the leader", () => {
  const roster = [player(1, { playoffs: 30, titles: 0 }), player(2, { playoffs: 10, titles: 3 })];
  assert.equal(rankPlayers(roster, { ...presets["Clear weights"], playoffs: 5 }).ranked[0].player.id, 1);
  assert.equal(rankPlayers(roster, presets.Championships).ranked[0].player.id, 2);
});

test("a missing selected value gives no rank; a verified zero stays eligible", () => {
  const roster = [player(1, { titles: null }), player(2, { titles: 0 }), player(3, { titles: 3 })];
  const result = rankPlayers(roster, presets.Championships);
  assert.deepEqual(result.ranked.map(({ score }) => score), [100, 0]);
  assert.equal(result.unranked[0].player.id, 1);
  assert.equal(result.unranked[0].missing[0].key, "titles");
});

test("all zero weights do not assign artificial ranks", () => {
  assert.deepEqual(rankPlayers([player(1, {})], presets["Clear weights"]), { active: false, ranked: [], partial: [], unranked: [], belowMinimum: [] });
});

test("relative weights, all-zero metric, ties, and valid competition ranking", () => {
  const roster = [player(2, { playoffs: 30 }), player(1, { playoffs: 30 }), player(3, { playoffs: 15 })];
  assert.deepEqual(
    rankPlayers(roster, { ...presets["Clear weights"], playoffs: 3, titles: 1 }).ranked.map(({ player, rank, score }) => [player.id, rank, score]),
    [[1, 1, 75], [2, 1, 75], [3, 3, 37.5]],
  );
});

test("ranking inputs preserve historical gaps and use the existing reviewed profile", () => {
  const result = toRankingPlayer({ id: 1, name: "Bill Russell", position: "C", external_id: "bill_russell", championships: 11, mvps: 5, player_accolades: [1957,1959,1960,1961,1962,1963,1964,1965,1966,1968,1969].map(season_year => ({ league: "NBA", accolade_name: "NBA Champion", season_label: null, season_year })) });
  assert.equal(result.values.titles, 11);
  assert.equal(result.values.blocks, null);
  assert.equal(result.values.playoffs, 2673 / 165);
  assert.equal(toRankingPlayer({ id: 2, name: "Unknown", position: null, external_id: null, championships: "", mvps: 0 }).values.titles, null);
});

test("mixed NBA and ABA headline achievements use dated NBA events only", () => {
  const erving = toRankingPlayer({ id: 16, name: "Julius Erving", position: "SF", external_id: "julius_erving", championships: 3, mvps: 4, player_accolades: [
    { league: "ABA", accolade_name: "ABA Champion", season_label: null, season_year: 1974 },
    { league: "NBA", accolade_name: "NBA Champion", season_label: null, season_year: 1983 },
    { league: "ABA", accolade_name: "ABA MVP", season_label: null, season_year: 1974 },
    { league: "NBA", accolade_name: "NBA MVP", season_label: null, season_year: 1981 },
  ] });
  assert.equal(erving.values.titles, 1);
  assert.equal(erving.values.mvps, 1);
});

test("elite threshold separates ineligible and unverified players without adding weight", () => {
  const roster = [player(1, { playoffs: 30, elite: 8 }), player(2, { playoffs: 30, elite: 6 }), player(3, { playoffs: 20, elite: null })];
  const result = rankPlayers(roster, { ...presets["Clear weights"], playoffs: 5 }, 8);
  assert.deepEqual(result.ranked.map(({ player, score }) => [player.id, score]), [[1, 100]]);
  assert.equal(result.belowMinimum[0].id, 2);
  assert.equal(result.partial[0].missing[0].key, "elite");
  assert.equal(result.partial[0].minimumUnverified, true);
});

test("All-NBA recognition deduplicates date formats and rejects other leagues or cutoff years", () => {
  const records = [
    { league: "NBA", accolade_name: "All-NBA", season_year: 2025, season_label: null },
    { league: "NBA", accolade_name: "All-NBA", season_year: null, season_label: "2024-25" },
    { league: "NBA", accolade_name: "All-NBA", season_year: null, season_label: "1999-00" },
    { league: "ABA", accolade_name: "All-NBA", season_year: 1976, season_label: null },
    { league: "NBA", accolade_name: "All-NBA", season_year: 2027, season_label: null },
  ];
  assert.equal(distinctNbaAwardSeasons(records, ["All-NBA"], 1947, 2026), 2);
});

test("selected awards are independent and historical unavailability differs from zero", () => {
  const rows = [player(1, { mvps: 2, finalsMvps: 0 }), player(2, { mvps: 0, finalsMvps: 2 })];
  const clear = presets["Clear weights"];
  assert.equal(rankPlayers(rows,{ ...clear, mvps: 1 }).ranked[0].player.id, 1);
  assert.equal(rankPlayers(rows,{ ...clear, finalsMvps: 5 }).ranked[0].player.id, 2);
  const awards = [{ league: "NBA", accolade_name: "All-NBA", season_year: 1965, season_label: null }];
  const old = toRankingPlayer({ id: 14, name: "Bill Russell", position: "C", external_id: "bill_russell", championships: 11, mvps: 5, player_accolades: awards });
  assert.equal(old.values.dpoys, null);
  assert.equal(old.values.finalsMvps, 0);
  assert.equal(old.values.seasons, 13);
  assert.equal(old.values.elite, 1);
});

test("Postseason Performance incorporates playoff-only efficiency and Finals MVPs", () => {
  const players = [player(1, { playoffs: 20, playoffEfficiency: 50, finalsMvps: 0 }), player(2, { playoffs: 20, playoffEfficiency: 60, finalsMvps: 2 })];
  assert.equal(rankPlayers(players, presets["Postseason Performance"]).ranked[0].player.id, 2);
});

test("Total Accolades uses the raw total and never duplicates selected honors", () => {
  const players = [player(1, { totalAccolades: 61, elite: 11 }), player(2, { totalAccolades: 40, elite: 15 })];
  assert.equal(rankPlayers(players, presets["Total Accolades"]).ranked[0].player.id, 1);
  const overlap = rankPlayers(players, { ...presets["Total Accolades"], elite: 1 });
  assert.equal(overlap.ranked[0].player.id, 2);
  assert.equal(overlap.ranked[0].score, 100);
});

test("reviewed totals exclude NBA titles and ABA honors and count rebounding aliases once", () => {
  const event = (accolade_name: string, season_year: number, league = "NBA") => ({ accolade_name, season_year, league, season_label: null });
  const result = toRankingPlayer({
    id: 17, name: "Moses Malone", external_id: "moses_malone", position: "C", championships: 1, mvps: 3,
    player_accolades: [event("All-NBA", 1979), event("NBA Rebounding Champion", 1979), event("NBA Rebounding Leader", 1979), event("NBA Champion", 1983), event("ABA MVP", 1975, "ABA")],
  });
  assert.equal(result.values.totalAccolades, 2);
  assert.equal(result.values.reboundingTitles, 1);
  assert.equal(result.values.titles, 1);
});

test("partial scores continue numbering without outranking a fully matched player", () => {
  const roster = [
    player(1, { playoffs: 20, blocks: 3 }),
    player(2, { playoffs: 20, blocks: 3 }),
    player(3, { playoffs: 30, blocks: null }),
    player(4, { playoffs: 0, blocks: null }),
    player(5, { playoffs: null, blocks: null }),
  ];
  const result = rankPlayers(roster, { ...presets["Clear weights"], playoffs: 3, blocks: 4 });
  assert.deepEqual(result.ranked.map(({ rank }) => rank), [1, 1]);
  assert.deepEqual(result.partial.map(({ player, rank, score, knownCount }) => [player.id, rank, score, knownCount]), [[3, 3, 100, 1], [4, 4, 0, 1]]);
  assert.equal(result.unranked[0].player.id, 5);
});

test("equal partial scores prefer more of the user's original weight", () => {
  const roster = [player(1, { playoffs: null, blocks: 3 }), player(2, { playoffs: 20, blocks: null })];
  const result = rankPlayers(roster, { ...presets["Clear weights"], playoffs: 5, blocks: 2 });
  assert.equal(result.ranked.length, 0);
  assert.deepEqual(result.partial.map(({ player, rank, score }) => [player.id, rank, score]), [[2, 1, 100], [1, 2, 100]]);
});

test("Defense Matters uses the requested defensive honors and low rebounding weight", () => {
  const weights = presets["Defense Matters"];
  assert.equal(weights.rebounds, 1);
  for (const key of ["dpoys", "stealsTitles", "blocksTitles", "allDefense", "steals", "blocks"] as const) {
    assert.ok(weights[key] > 1);
  }
});

test("the award breakdown uses the very same dated, deduplicated events as the count", () => {
  const result = toRankingPlayer({
    id: 1, name: "Michael Jordan", external_id: "michael_jordan", position: "SG", championships: 6, mvps: 5,
    player_accolades: [
      { league: "NBA", accolade_name: "NBA MVP", season_year: 1988, season_label: "1987-88" },
      { league: "NBA", accolade_name: "NBA MVP", season_year: null, season_label: "1987-88" },
      { league: "NBA", accolade_name: "NBA MVP", season_year: 1991, season_label: "1990-91" },
    ],
  });
  assert.deepEqual(result.awardSeasons?.mvps,[1988,1991]);
  assert.equal(result.values.mvps,result.awardSeasons?.mvps?.length);
});

test("career total sliders use reviewed NBA regular-season data and stay opt-in", () => {
  const load = (id: number, external_id: string) => toRankingPlayer({ id, name: external_id, external_id, position: null, championships: null, mvps: null });
  const wilt = load(1, "wilt_chamberlain");
  const kareem = load(2, "kareem_abdul_jabbar");
  const duncan = load(3, "tim_duncan");
  assert.equal(wilt.values.careerPoints, 31419);
  assert.equal(wilt.values.careerRebounds, 23924);
  assert.equal(wilt.values.careerAssists, 4643);
  assert.equal(wilt.values.careerBlocks, null);
  assert.equal(kareem.values.careerSteals, null);
  assert.equal(duncan.values.careerBlocks, 3020);
  for (const preset of Object.values(presets)) {
    for (const key of ["careerPoints", "careerRebounds", "careerAssists", "careerSteals", "careerBlocks"] as const) assert.equal(preset[key], 0);
  }
  const points = rankPlayers([wilt, kareem, duncan], { ...presets["Clear weights"], careerPoints: 5 });
  assert.deepEqual(points.ranked.map(row => row.player.id), [2, 1, 3]);
  const blocks = rankPlayers([wilt, kareem, duncan], { ...presets["Clear weights"], careerPoints: 5, careerBlocks: 5 });
  assert.deepEqual(blocks.ranked.map(row => row.player.id), [3]);
  assert.deepEqual(blocks.partial.map(row => [row.rank, row.player.id]), [[2, 2], [3, 1]]);
});

test("the documented example and whole-roster normalization match the scoring engine", () => {
  const roster = [player(1, { rebounds: 9, assists: 6 }), player(2, { rebounds: 12, assists: 10 })];
  const mix = { ...presets["Clear weights"], rebounds: 4, assists: 2 };
  assert.equal(rankPlayers(roster, mix).ranked.find(r => r.player.id === 1)?.score, 70);
  const a = player(1, { scoring: 30, assists: 5 });
  const b = player(2, { scoring: 18, assists: 9 });
  const c = player(3, { scoring: 20, assists: 12 });
  const equal = { ...presets["Clear weights"], scoring: 1, assists: 1 };
  assert.equal(rankPlayers([a, b], equal).ranked[0].player.id, 2);
  assert.equal(rankPlayers([a, b, c], equal).ranked.findIndex(r => r.player.id === 1) < rankPlayers([a, b, c], equal).ranked.findIndex(r => r.player.id === 2), true);
});
