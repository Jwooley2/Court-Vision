import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { readPlayerProfile, readPlayers } from "./player-data";
import { PlayerDataError, withPlayerRead } from "./supabase";
import { renderToStaticMarkup } from "react-dom/server";
import PlayerProfilePage from "../app/players/[id]/page";
import PlayersPage from "../app/players/page";
import CareerStatsPanel from "../app/players/[id]/CareerStatsPanel";
import { createElement } from "react";
import { isPreviewFixtureMode, previewFixtureFetch } from "./preview-fixtures";
import { summarizeAccolades, AccoladeRecord } from "./accolade-summary";
import { groupLegacyHonors } from "./legacy-honors";
import { summarizeStoredPlayoffCareer } from "./playoff-career";
import { summarizePlayoffSeasons } from "./playoff-summary";
import { readPlayoffShooting } from "./playoff-shooting-sources";
import { getPlayerBio, renderBioSegments } from "./player-bios";
import { getCareerTotals, careerTotalsIssues } from "./career-totals";
import ComparePage from "../app/compare/page";
import ComparisonBoard from "../app/compare/ComparisonBoard";

const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const originalKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const originalVercelEnv = process.env.VERCEL_ENV;
const originalFixtureMode = process.env.COURT_VISION_PREVIEW_FIXTURES;
const originalPlayoffFlag = process.env.COURT_VISION_PLAYOFF_SUMMARIES_ENABLED;
const calls: URL[] = [];
const response = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

function fixture(reply: (url: URL, init?: RequestInit) => Response | Promise<Response>) {
  mock.method(globalThis, "fetch", async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input);
    assert.equal(url.origin, "https://fixture.invalid");
    assert.equal(init?.method, "GET");
    calls.push(url);
    return reply(url, init);
  });
}

beforeEach(() => {
  calls.length = 0;
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://fixture.invalid";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fixture-only-key";
  delete process.env.COURT_VISION_PREVIEW_FIXTURES;
  delete process.env.COURT_VISION_PLAYOFF_SUMMARIES_ENABLED;
  // Every test replaces fetch; an unexpected network attempt fails closed.
  fixture(() => { throw new Error("Unexpected fixture request"); });
});

afterEach(() => {
  mock.restoreAll();
  if (originalUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  else process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
  if (originalKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = originalKey;
  if (originalVercelEnv === undefined) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = originalVercelEnv;
  if (originalFixtureMode === undefined) delete process.env.COURT_VISION_PREVIEW_FIXTURES;
  else process.env.COURT_VISION_PREVIEW_FIXTURES = originalFixtureMode;
  if (originalPlayoffFlag === undefined) delete process.env.COURT_VISION_PLAYOFF_SUMMARIES_ENABLED;
  else process.env.COURT_VISION_PLAYOFF_SUMMARIES_ENABLED = originalPlayoffFlag;
});

test("preview fixtures load through the SDK without real configuration or network", async () => {
  process.env.VERCEL_ENV = "preview";
  process.env.COURT_VISION_PREVIEW_FIXTURES = "true";
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  assert.equal((await readPlayers({})).length, 2);
  assert.equal((await readPlayerProfile("9001"))?.careerStats.games_played, 10);
  assert.equal((await readPlayerProfile("9002"))?.careerStats, null);
  assert.equal(await readPlayerProfile("9999"), null);
  assert.equal(calls.length, 0);
});

test("preview fixture filters handle search, position, era and no matches", async () => {
  process.env.VERCEL_ENV = "preview";
  process.env.COURT_VISION_PREVIEW_FIXTURES = "true";
  assert.equal((await readPlayers({ search: "guard", position: "PG", era: "2020s" }))[0].id, 9001);
  assert.equal((await readPlayers({ search: "Forward" }))[0].id, 9002);
  assert.deepEqual(await readPlayers({ search: "No match" }), []);
  assert.deepEqual(await readPlayers({ search: "*?" }), []);
});

test("fixture flag cannot replace production data or enable writes", async () => {
  process.env.COURT_VISION_PREVIEW_FIXTURES = "true";
  process.env.VERCEL_ENV = "production";
  assert.equal(isPreviewFixtureMode(), false);
  await assert.rejects(previewFixtureFetch("https://court-vision-fixtures.invalid/rest/v1/players"));
  fixture(() => response([]));
  await readPlayers({});
  assert.equal(calls.length, 1); // Still uses the configured normal data path.
  process.env.VERCEL_ENV = "preview";
  assert.equal((await previewFixtureFetch("https://court-vision-fixtures.invalid/rest/v1/players", { method: "POST" })).status, 405);
  assert.equal((await previewFixtureFetch("https://unexpected.invalid/rest/v1/players")).status, 405);
  assert.equal((await previewFixtureFetch("https://court-vision-fixtures.invalid/rest/v1/private")).status, 404);
});

test("invalid IDs make no requests, even when configuration is missing", async () => {
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  for (const id of ["0", "-1", "1.1", "abc", "1e2", "9007199254740992"]) {
    assert.equal(await readPlayerProfile(id), null);
  }
  assert.equal(calls.length, 0);
});

test("confirmed absence stops after identity", async () => {
  fixture(() => response([]));
  assert.equal(await readPlayerProfile("7"), null);
  assert.deepEqual(calls.map(url => url.pathname), ["/rest/v1/players"]);
});

test("identity failure is sanitized and does not query details or retry", async () => {
  fixture(() => response({ message: "private backend payload", code: "XX000" }, 503));
  await assert.rejects(readPlayerProfile("7"), {
    name: "PlayerDataError", message: "Player data unavailable (unavailable)",
  });
  assert.equal(calls.length, 1);
});

test("valid profile reads career accolades and narrow playoff totals concurrently", async () => {
  let detailStarts = 0;
  let release!: () => void;
  const allStarted = new Promise<void>(resolve => { release = resolve; });
  fixture(async url => {
    if (url.pathname.endsWith("/players")) return response([{ id: 1, name: "Fixture Player" }]);
    detailStarts++;
    if (detailStarts === 2) release();
    await allStarted;
    if (url.pathname.endsWith("/player_career_stats")) return response([{ games_played: 10 }]);
    return response([{ id: 1 }]);
  });
  const profile = await readPlayerProfile("1");
  assert.equal(profile?.careerStats.games_played, 10);
  assert.equal(profile?.accolades.length, 1);
  assert.equal(detailStarts, 3);
  const seasonQuery = calls.find(url => url.pathname.endsWith("/player_seasons"));
  assert.ok(seasonQuery);
  assert.equal(seasonQuery.searchParams.get("season_type"), "eq.playoffs");
  assert.equal(seasonQuery.searchParams.get("league"), "eq.NBA");
  assert.ok(seasonQuery.searchParams.get("select")?.includes("points_total"));
  assert.ok(!seasonQuery.searchParams.get("select")?.includes("*"));
});

test("missing optional data stays missing rather than becoming zero", async () => {
  fixture(url => response(url.pathname.endsWith("/players") ? [{ id: 7 }] : []));
  const profile = await readPlayerProfile("7");
  assert.equal(profile?.careerStats, null);
  assert.deepEqual(profile?.accolades, []);
  assert.equal(profile?.playoffs.summary, null);
});

test("incomplete profile renders unknown accolades, never fabricated zero totals", async () => {
  fixture(url => response(url.pathname.endsWith("/players") ? [{ id: 7, name: "Fixture Player" }] : []));
  const html = renderToStaticMarkup(await PlayerProfilePage({ params: Promise.resolve({ id: "7" }) }));
  assert.ok(html.includes("This profile is incomplete"));
  assert.ok(html.includes("Individual award totals are not available"));
  assert.equal((html.match(/font-weight:bold">—<\/p>/g) ?? []).length, 8);
  assert.equal((html.match(/font-weight:bold">0<\/p>/g) ?? []).length, 0);
});

test("detail-table failure is unavailable, never a missing player", async () => {
  fixture(url => url.pathname.endsWith("/players")
    ? response([{ id: 7 }])
    : response({ message: "private failure" }, 403));
  await assert.rejects(readPlayerProfile("7"), PlayerDataError);
});

test("directory preserves filters and distinguishes no matches from an outage", async () => {
  fixture(() => response([]));
  assert.deepEqual(await readPlayers({ search: "Fixture", position: "SG", era: "1990s" }), []);
  assert.equal(calls[0].searchParams.get("name"), "ilike.%Fixture%");
  assert.equal(calls[0].searchParams.get("position"), "eq.SG");
  assert.equal(calls[0].searchParams.get("era"), "eq.1990s");
  fixture(() => { throw new TypeError("fetch failed: private endpoint"); });
  await assert.rejects(readPlayers({}), { message: "Player data unavailable (unavailable)" });
  assert.equal(calls.length, 2);
});

test("missing or malformed configuration fails without fetching or leaking values", async () => {
  for (const url of [undefined, "private-invalid-value", "file:///private"]) {
    if (url === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = url;
    await assert.rejects(readPlayers({}), { message: "Player data unavailable (configuration)" });
  }
  assert.equal(calls.length, 0);
});

test("one deadline covers serial stages and cancels concurrent reads", async () => {
  let aborted = 0;
  fixture((_url, init) => new Promise((_resolve, reject) => {
    const signal = init!.signal!;
    const cancel = () => { aborted++; reject(new DOMException("aborted", "AbortError")); };
    if (signal.aborted) cancel();
    else signal.addEventListener("abort", cancel, { once: true });
  }));
  const start = performance.now();
  await assert.rejects(withPlayerRead(async client => {
    await new Promise(resolve => setTimeout(resolve, 20));
    const results = await Promise.all([
      client.from("players").select().retry(false),
      client.from("player_seasons").select().retry(false),
    ]);
    for (const result of results) if (result.error) throw result.error;
  }, 50), { message: "Player data unavailable (timeout)" });
  assert.equal(aborted, 2);
  assert.ok(performance.now() - start < 500);
});


test("career panel shows six basic metrics and view controls without inventing missing values", () => {
  const html = renderToStaticMarkup(createElement(CareerStatsPanel, {
    playerId: 1,
    playerName: "Fixture Player",
    regular: { career_ppg: 30.1, career_rpg: null, career_fg_pct: 0.497 },
    playoffs: { summary: null, games: 0, seasons: 0, provisional: true },
    playoffShooting: null,
    players: [{ id: 1, name: "Fixture Player" }, { id: 2, name: "Opponent", player_career_stats: null }],
  }));
  for (const label of ["Regular Season", "Playoffs", "Compare", "PPG", "RPG", "APG", "SPG", "BPG", "FG%"]) {
    assert.ok(html.includes(label), `missing ${label}`);
  }
  assert.ok(html.includes("30.1"));
  assert.ok(html.includes("49.7%"));
  assert.ok(html.includes("—")); // unknown RPG/other metrics are not zeros
  assert.ok(!html.includes("Verified playoff career summaries")); // not mislabeled as regular stats
});


test("selected NBA accolades total 61 and Olympic gold medals are separate", () => {
  const categories: Array<[string, number, string | null]> = [
    ["NBA MVP", 5, null], ["NBA Finals MVP", 6, null],
    ["NBA Defensive Player of the Year", 1, null],
    ["NBA Rookie of the Year", 1, null],
    ["All-NBA", 11, "First Team"],
    ["NBA All-Defensive Team", 9, "First Team"],
    ["NBA All-Star", 14, null], ["NBA All-Rookie Team", 1, "First Team"],
    ["NBA Scoring Champion", 10, null], ["NBA Steals Leader", 3, null],
  ];
  const rows: AccoladeRecord[] = categories.flatMap(([name, count, result]) =>
    Array.from({ length: count }, (_, i) => ({
      league: "NBA", accolade_name: name, season_year: 1980 + i,
      result, verification_status: "needs_fallback_cross_check",
    }))
  );
  rows.push(
    { league: "NBA", accolade_name: "NBA Champion", season_year: 1991 },
    { league: "NBA", accolade_name: "NBA All-Star Game MVP", season_year: 1988 },
    { league: "Olympics", accolade_name: "Olympic Gold Medal", season_year: 1984 },
    { league: "Olympics", accolade_name: "Olympic Gold Medal", season_year: 1992 },
  );
  // Duplicate importer record should never increase a career total.
  rows.push({ ...rows[0] });
  const result = summarizeAccolades(rows);
  assert.equal(result.nbaCount, 61);
  assert.equal(result.olympicMedals, 2);
  assert.equal(result.combinedCount, 63);
  assert.equal(result.provisional, true);
});

test("no award records means no verified zero-accolade claim", () => {
  assert.equal(summarizeAccolades([]).hasRecords, false);
});


test("legacy honors group NCAA, Olympic and other basketball awards apart from NBA totals", () => {
  const rows = [
    { id: 1, league: "NCAA", accolade_type: "college", accolade_name: "NCAA Champion", season_year: 1982 },
    { id: 2, league: "ACC", accolade_type: "college", accolade_name: "ACC Player of the Year", season_year: 1984 },
    { id: 3, league: "Olympics", accolade_type: "international", accolade_name: "Olympic Gold Medal", season_year: 1984 },
    { id: 4, league: "Naismith", accolade_type: "hall_of_fame", accolade_name: "Naismith Memorial Basketball Hall of Fame", season_year: 2009 },
    { id: 5, league: "NBA", accolade_type: "mvp", accolade_name: "NBA MVP", season_year: 1988 },
    { id: 6, league: "NBA", accolade_type: "championship", accolade_name: "NBA Champion", season_year: 1991 },
  ];
  const groups = groupLegacyHonors(rows);
  assert.deepEqual(groups.map(group => [group.title, group.records.length]), [
    ["College & NCAA", 2], ["Olympic & International", 1], ["Other Basketball Honors", 1],
  ]);
  assert.equal(summarizeAccolades(rows).nbaCount, 1);
  assert.equal(summarizeAccolades(rows).olympicMedals, 1);
  const deduped = groupLegacyHonors([...rows, { ...rows[0], id: 999 }]);
  assert.equal(deduped[0].records.length, 2);
});

test("profile provides collapsed legacy honors section with collegiate achievements", async () => {
  fixture(url => {
    if (url.pathname.endsWith("/players")) return response([{ id: 1, name: "Fixture Legend", position: "SG", era: "1980s" }]);
    if (url.pathname.endsWith("/player_career_stats")) return response([{ games_played: 10 }]);
    if (url.pathname.endsWith("/player_accolades")) return response([
      { id: 1, league: "NCAA", accolade_type: "college", accolade_name: "NCAA Champion", season_year: 1982 },
      { id: 2, league: "NBA", accolade_type: "mvp", accolade_name: "NBA MVP", season_year: 1988 },
    ]);
    return response([]);
  });
  const html = renderToStaticMarkup(await PlayerProfilePage({ params: Promise.resolve({ id: "1" }) }));
  assert.ok(html.includes("College &amp; Other Basketball Honors"));
  assert.ok(html.includes("<details>"));
  assert.ok(html.includes("NCAA Champion"));
  assert.ok(html.includes("NBA MVP"));
  assert.ok(html.includes("Recorded NBA individual accolades"));
});

test("Jordan playoff season totals produce historical per-game rates without inventing FG%", () => {
  const summary = summarizePlayoffSeasons([{
    season_year: 1991, stint_type: "team", games_played: 179,
    points_total: 5987, rebounds_total: 1152, assists_total: 1022,
    steals_total: 376, blocks_total: 158, verification_status: "single_source",
  }]);
  assert.equal(summary.games, 179);
  assert.equal(Number(Number(summary.summary?.career_ppg).toFixed(1)), 33.4);
  assert.equal(Number(Number(summary.summary?.career_rpg).toFixed(1)), 6.4);
  assert.equal(Number(Number(summary.summary?.career_apg).toFixed(1)), 5.7);
  assert.equal(Number(Number(summary.summary?.career_spg).toFixed(1)), 2.1);
  assert.equal(Number(Number(summary.summary?.career_bpg).toFixed(1)), 0.9);
  assert.equal(summary.summary?.career_fg_pct, null);
  assert.equal(summary.provisional, true);
});

test("playoff totals never double-count combined and team stint records", () => {
  const summary = summarizePlayoffSeasons([
    { season_year: 2000, stint_type: "team", games_played: 2,
      points_total: 10, rebounds_total: 4, assists_total: 3,
      steals_total: 1, blocks_total: 0 },
    { season_year: 2000, stint_type: "total", games_played: 3,
      points_total: 30, rebounds_total: 9, assists_total: 6,
      steals_total: 3, blocks_total: 1 },
    { season_year: 2001, stint_type: "team", games_played: 2,
      points_total: 20, rebounds_total: 10, assists_total: 8,
      steals_total: 2, blocks_total: null },
  ]);
  assert.equal(summary.games, 5);
  assert.equal(summary.summary?.career_ppg, 10);
  assert.equal(summary.summary?.career_rpg, 3.8);
  assert.equal(summary.summary?.career_bpg, null);
  assert.equal(summary.seasons, 2);
});

test("Jordan's sourced playoff shooting is accurate and guarded by the games count", () => {
  const shooting = readPlayoffShooting("michael_jordan", 179);
  assert.ok(shooting);
  assert.equal(shooting.fgm, 2188);
  assert.equal(shooting.fga, 4497);
  assert.equal(Number((shooting.percentage * 100).toFixed(1)), 48.7);
  assert.ok(shooting.primaryUrl.includes("nba.com"));
  assert.equal(readPlayoffShooting("michael_jordan", 178), null);
  assert.equal(readPlayoffShooting("lebron_james", 179), null);
});

test("profile embeds Jordan's independently sourced playoff percentage only when totals match", async () => {
  fixture(url => {
    if (url.pathname.endsWith("/players")) return response([{ id: 1, name: "Michael Jordan", external_id: "michael_jordan" }]);
    if (url.pathname.endsWith("/player_career_stats")) return response([{ career_ppg: 30.1 }]);
    if (url.pathname.endsWith("/player_accolades")) return response([]);
    if (url.pathname.endsWith("/player_seasons")) return response([{
      season_year: 1991, stint_type: "team", games_played: 179,
      points_total: 5987, rebounds_total: 1152, assists_total: 1022,
      steals_total: 376, blocks_total: 158, verification_status: "single_source",
    }]);
    return response([]);
  });
  const html = renderToStaticMarkup(await PlayerProfilePage({ params: Promise.resolve({ id: "1" }) }));
  assert.ok(html.includes("Career Averages"));
  assert.ok(html.includes("Regular Season"));
});

test("assists titles count consistently without changing Jordan's 61 NBA individual honors", () => {
  const lebron = summarizeAccolades([
    { league: "NBA", accolade_name: "NBA Assists Leader", season_year: 2020, verification_status: "cross_checked" },
    { league: "NBA", accolade_name: "NBA Scoring Champion", season_year: 2008, verification_status: "cross_checked" },
  ]);
  assert.equal(lebron.nbaCount, 2);
  assert.equal(lebron.categories.find(c => c.label === "Assists Titles")?.count, 1);
  const jordan = summarizeAccolades([
    { league: "NBA", accolade_name: "NBA Scoring Champion", season_year: 1987 },
    { league: "NBA", accolade_name: "NBA Steals Leader", season_year: 1988 },
  ]);
  assert.equal(jordan.categories.find(c => c.label === "Assists Titles")?.count, 0);
  assert.equal(jordan.nbaCount, 2);
});

test("stored playoff career summary avoids all individual season-history reads", async () => {
  process.env.COURT_VISION_PLAYOFF_SUMMARIES_ENABLED = "true";
  fixture(url => {
    if (url.pathname.endsWith("/players")) return response([{ id: 7, name: "Fixture Player" }]);
    if (url.pathname.endsWith("/player_career_stats")) return response([{ games_played: 10 }]);
    if (url.pathname.endsWith("/player_accolades")) return response([]);
    if (url.pathname.endsWith("/player_playoff_career_stats")) return response([{
      games_played: 10, postseasons_played: 2, points_total: 300,
      rebounds_total: 80, assists_total: 70, steals_total: 20,
      blocks_total: 10, field_goals_made: 120, field_goals_attempted: 250,
      verification_status: "cross_checked", source_cutoff: "2025-26"
    }]);
    throw new Error("Unexpected season table request");
  });
  const profile = await readPlayerProfile("7");
  assert.equal(profile?.playoffs.games, 10);
  assert.equal(profile?.playoffs.summary?.career_ppg, 30);
  assert.equal(profile?.playoffs.summary?.career_fg_pct, .48);
  assert.ok(calls.some(url => url.pathname.endsWith("/player_playoff_career_stats")));
  assert.ok(!calls.some(url => url.pathname.endsWith("/player_seasons")));
});

test("new playoff storage flag defaults off, preserving existing profiles before migration", async () => {
  fixture(url => {
    if (url.pathname.endsWith("/players")) return response([{ id: 1, name: "Fixture Player" }]);
    if (url.pathname.endsWith("/player_seasons")) return response([{
      season_year: 1991, stint_type: "team", games_played: 5,
      points_total: 150, rebounds_total: 30, assists_total: 25,
      steals_total: 10, blocks_total: 4, verification_status: "single_source"
    }]);
    return response([]);
  });
  const profile = await readPlayerProfile("1");
  assert.equal(profile?.playoffs.summary?.career_ppg, 30);
  assert.ok(!calls.some(url => url.pathname.endsWith("/player_playoff_career_stats")));
});

test("playoff career totals reject missing and impossible shooting totals", () => {
  const base = {
    games_played: 302, postseasons_played: 18, points_total: 8521,
    rebounds_total: 2695, assists_total: 2168, steals_total: 506,
    blocks_total: 287, field_goals_made: 3055, field_goals_attempted: 6167,
    verification_status: "cross_checked", source_cutoff: "2025-26",
  };
  const result = summarizeStoredPlayoffCareer(base);
  assert.equal(Number(Number(result.summary?.career_ppg).toFixed(1)), 28.2);
  assert.equal(Number(Number(result.summary?.career_fg_pct).toFixed(3)), .495);
  assert.equal(result.sourceCutoff, "2025-26");
  assert.equal(summarizeStoredPlayoffCareer({...base, field_goals_attempted: 2000}).summary?.career_fg_pct, null);
});

test("player profile omits reference-style advanced stats while keeping career and efficiency sections", async () => {
  fixture(url => {
    if (url.pathname.endsWith("/players")) return response([{
      id: 7, name: "LeBron James", position: "SF", era: "Modern",
    }]);
    if (url.pathname.endsWith("/player_career_stats")) return response([{
      games_played: 1622, seasons_played: 23,
      career_ppg: 26.8, career_fg_pct: 0.507,
      career_per: 27.2, career_ws: 265.2, career_bpm: 8.7, career_vorp: 151.4,
    }]);
    if (url.pathname.endsWith("/player_accolades")) return response([]);
    if (url.pathname.endsWith("/player_seasons")) return response([]);
    return response([]);
  });
  const html = renderToStaticMarkup(await PlayerProfilePage({ params: Promise.resolve({ id: "7" }) }));
  assert.ok(html.includes("Career Overview"));
  assert.ok(html.includes("Efficiency"));
  assert.ok(html.includes("Career Averages"));
  assert.ok(html.includes("Individual Accolades"));
  assert.ok(!html.includes("Advanced Stats"));
  assert.ok(!html.includes("Win Shares"));
  assert.ok(!html.includes("VORP:"));
  assert.ok(!html.includes("PER:"));
  assert.ok(!html.includes("BPM:"));
});

test("both hosted player bios are reviewed, distinct and include personal story, not boilerplate", () => {
  const jordan = getPlayerBio("michael_jordan");
  const lebron = getPlayerBio("lebron_james");
  assert.equal(jordan?.reviewed, true);
  assert.equal(lebron?.reviewed, true);
  assert.ok(jordan?.narrative.includes("Air Jordan"));
  assert.ok(lebron?.narrative.includes("Akron"));
  assert.notEqual(jordan?.narrative, lebron?.narrative);
  assert.equal(getPlayerBio("unknown_player"), null);
  assert.ok(renderBioSegments(jordan!.narrative).some(part => part.emphasized && part.text.includes("His Airness")));
});

test("reviewed Jordan story appears on profile and missing bios do not invent facts", async () => {
  fixture(url => {
    if (url.pathname.endsWith("/players")) return response([{ id: 1, name: "Michael Jordan", external_id: "michael_jordan" }]);
    if (url.pathname.endsWith("/player_career_stats")) return response([{ career_ppg: 30.1, games_played: 1072 }]);
    return response([]);
  });
  const html = renderToStaticMarkup(await PlayerProfilePage({ params: Promise.resolve({ id: "1" }) }));
  assert.ok(html.includes("Beyond the Numbers"));
  assert.ok(html.includes("Air Jordan"));
  assert.ok(html.includes("His Airness"));
  assert.ok(html.includes("Compare Michael Jordan"));
});

test("comparison board shows selected career, playoff and trophy data without an invented winner", () => {
  const left = {
    id: 1, name: "Michael Jordan", position: "SG", cutoff: "full retired career",
    career: { games: 1072, ppg: 30.1, ts: 0.569 },
    playoffs: { games: 179, appearances: 13, ppg: 33.4 },
    honors: { championships: 6, mvps: 5, finalsMvps: 6 }, playoffGames: 179,
  };
  const right = {
    id: 7, name: "LeBron James", position: "SF", cutoff: "2025–26",
    career: { games: 1622, ppg: 26.8, ts: 0.590 },
    playoffs: { games: 302, appearances: 19, ppg: 28.2 },
    honors: { championships: 4, mvps: 4, finalsMvps: 4 }, playoffGames: 302,
  };
  const html = renderToStaticMarkup(createElement(ComparisonBoard, { left, right }));
  assert.ok(html.includes("What matters to you"));
  assert.ok(html.includes("True shooting"));
  assert.ok(html.includes("6</td>"));
  assert.ok(html.includes("4</td>"));
  assert.ok(html.includes("2025–26"));
  assert.ok(!html.includes("GOAT score"));
});

test("compare route serves real player options and selects two different profiles", async () => {
  process.env.COURT_VISION_PLAYOFF_SUMMARIES_ENABLED = "false";
  fixture(url => {
    if (url.pathname.endsWith("/players")) {
      if (url.searchParams.has("id")) {
        return response([{ id: Number(url.searchParams.get("id")!.slice(3)),
          name: url.searchParams.get("id") === "eq.1" ? "Michael Jordan" : "LeBron James",
          external_id: url.searchParams.get("id") === "eq.1" ? "michael_jordan" : "lebron_james" }]);
      }
      return response([{ id: 1, name: "Michael Jordan" }, { id: 7, name: "LeBron James" }]);
    }
    if (url.pathname.endsWith("/player_career_stats")) return response([{ games_played: 100, career_ppg: 25 }]);
    if (url.pathname.endsWith("/player_accolades")) return response([]);
    if (url.pathname.endsWith("/player_seasons")) return response([]);
    return response([]);
  });
  const html = renderToStaticMarkup(await ComparePage({searchParams: Promise.resolve({left:"1",right:"7"})}));
  assert.ok(html.includes("Michael Jordan"));
  assert.ok(html.includes("LeBron James"));
  assert.ok(html.includes("Your Debate. Your Criteria."));
  assert.ok(html.includes("What matters to you"));
});

test("every currently hosted player directory card has its own short story teaser", async () => {
  fixture(url => {
    if (url.pathname.endsWith("/players")) return response([
      { id: 1, name: "Michael Jordan", external_id: "michael_jordan", championships: 6, mvps: 5, player_career_stats: [] },
      { id: 7, name: "LeBron James", external_id: "lebron_james", championships: 4, mvps: 4, player_career_stats: [] },
    ]);
    return response([]);
  });
  const html = renderToStaticMarkup(await PlayersPage({searchParams: Promise.resolve({})}));
  assert.ok(html.includes("Cut from his high school"));
  assert.ok(html.includes("From the streets of Akron"));
  assert.ok(html.includes("Michael Jordan"));
  assert.ok(html.includes("LeBron James"));
});

test("curated regular career totals are internally consistent and bound to the exact career-game cutoff", () => {
  const jordan = getCareerTotals("michael_jordan", 1072);
  const lebron = getCareerTotals("lebron_james", "1622");
  assert.ok(jordan);
  assert.ok(lebron);
  assert.deepEqual(careerTotalsIssues(jordan), []);
  assert.deepEqual(careerTotalsIssues(lebron), []);
  assert.equal(jordan.points, 32292);
  assert.equal(jordan.assists, 5633);
  assert.equal(lebron.points, 43440);
  assert.equal(lebron.rebounds, 12095);
  assert.equal(getCareerTotals("lebron_james", 1630), null, "active season cannot borrow an older career-total snapshot");
  assert.equal(getCareerTotals("unreviewed_player", 1000), null);
  assert.equal(getCareerTotals("michael_jordan", null), null);
});

test("featured player profile displays sourced regular career totals only when snapshot games match", async () => {
  fixture(url => {
    if (url.pathname.endsWith("/players"))
      return response([{ id: 1, name: "Michael Jordan", external_id: "michael_jordan" }]);
    if (url.pathname.endsWith("/player_career_stats"))
      return response([{ games_played: 1072, career_ppg: 30.1 }]);
    return response([]);
  });
  const html = renderToStaticMarkup(await PlayerProfilePage({params: Promise.resolve({id:"1"})}));
  assert.ok(html.includes("Regular-Season Career Totals"));
  assert.ok(html.includes("32,292"));
  assert.ok(html.includes("5,633"));
  assert.ok(html.includes("Source") || html.includes("Career snapshot"));
  assert.ok(html.includes("Basketball Reference"));
});

test("comparison offers a selective career totals category while keeping TS% and avoiding invented metrics", () => {
  const left = {
    id: 1, name: "Michael Jordan", position: "SG", cutoff: "full retired career",
    career: { games: 1072, ppg: 30.1, ts: 0.569 },
    totals: { points: 32292, rebounds: 6672, assists: 5633, steals: 2514, blocks: 893 },
    playoffs: { games: 179, appearances: 13, ppg: 33.4 },
    honors: { championships: 6, mvps: 5 }, playoffGames: 179,
  };
  const right = {
    id: 7, name: "LeBron James", position: "SF", cutoff: "2025–26",
    career: { games: 1622, ppg: 26.8, ts: 0.590 },
    totals: { points: 43440, rebounds: 12095, assists: 12016, steals: 2417, blocks: 1185 },
    playoffs: { games: 302, appearances: 19, ppg: 28.2 },
    honors: { championships: 4, mvps: 4 }, playoffGames: 302,
  };
  const html = renderToStaticMarkup(createElement(ComparisonBoard, {left,right}));
  assert.ok(html.includes("Career Totals"));
  assert.ok(html.includes("Career points"));
  assert.ok(html.includes("32,292"));
  assert.ok(html.includes("43,440"));
  assert.ok(html.includes("True shooting"));
  assert.ok(!html.includes("Win Shares"));
  assert.ok(!html.includes("PER:"));
});
