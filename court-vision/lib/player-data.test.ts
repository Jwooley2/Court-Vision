import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { readPlayerProfile, readPlayers } from "./player-data";
import { PlayerDataError, withPlayerRead } from "./supabase";
import { renderToStaticMarkup } from "react-dom/server";
import PlayerProfilePage from "../app/players/[id]/page";
import { isPreviewFixtureMode, previewFixtureFetch } from "./preview-fixtures";

const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const originalKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const originalVercelEnv = process.env.VERCEL_ENV;
const originalFixtureMode = process.env.COURT_VISION_PREVIEW_FIXTURES;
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

test("preview fixture filters handle search, position, playing decade and no matches", async () => {
  process.env.VERCEL_ENV = "preview";
  process.env.COURT_VISION_PREVIEW_FIXTURES = "true";
  assert.equal((await readPlayers({ search: "guard", position: "PG", decade: "2020s" }))[0].id, 9001);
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

test("valid profile reads independent detail tables concurrently", async () => {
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
  assert.equal(detailStarts, 2);
});

test("missing optional data stays missing rather than becoming zero", async () => {
  fixture(url => response(url.pathname.endsWith("/players") ? [{ id: 7 }] : []));
  const profile = await readPlayerProfile("7");
  assert.equal(profile?.careerStats, null);
  assert.deepEqual(profile?.accolades, []);
  assert.ok(!calls.some(url => url.pathname.endsWith("/player_seasons")));
});

test("incomplete profile renders unknown accolades, never fabricated zero totals", async () => {
  fixture(url => response(url.pathname.endsWith("/players") ? [{ id: 7, name: "Fixture Player" }] : []));
  const html = renderToStaticMarkup(await PlayerProfilePage({ params: Promise.resolve({ id: "7" }) }));
  assert.ok(html.includes("This profile is incomplete"));
  assert.ok(html.includes("Accolade data is not available"));
  assert.equal((html.match(/font-weight:bold">—<\/p>/g) ?? []).length, 15);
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
  assert.deepEqual(await readPlayers({ search: "Fixture", position: "SG", decade: "1990s" }), []);
  assert.equal(calls[0].searchParams.get("name"), "ilike.%Fixture%");
  assert.equal(calls[0].searchParams.get("position"), "eq.SG");
  assert.equal(calls[0].searchParams.get("external_id"), "in.(isiah_thomas,steve_nash,kevin_mchale,patrick_ewing,jason_kidd,clyde_drexler,gary_payton,james_worthy,dominique_wilkins,paul_pierce,allen_iverson,vince_carter,kevin_garnett,david_robinson,john_stockton,dirk_nowitzki,karl_malone,charles_barkley,scottie_pippen,tim_duncan,shaquille_oneal,kobe_bryant,magic_johnson,larry_bird,moses_malone,michael_jordan,hakeem_olajuwon)");
  assert.equal(calls[0].searchParams.has("era"), false);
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

test("Jordan gets a career-only profile and keeps accolade details without a season-table request", async () => {
  fixture(url => {
    if (url.pathname.endsWith("/players")) {
      return response([{ id: 1, external_id: "michael_jordan", name: "Michael Jordan" }]);
    }
    if (url.pathname.endsWith("/player_career_stats")) {
      return response([{ career_ppg: 30.1, career_ts_pct: 0.569 }]);
    }
    if (url.pathname.endsWith("/player_accolades")) {
      return response([{
        id: 1, accolade_type: "international", accolade_name: "Olympic Gold Medal",
        season_label: "1992 Summer Olympics",
      }]);
    }
    throw new Error("Jordan’s profile should not need season rows");
  });
  const html = renderToStaticMarkup(await PlayerProfilePage({ params: Promise.resolve({ id: "1" }) }));
  assert.ok(html.includes("Career Stats"));
  assert.ok(html.includes("Regular Season"));
  assert.ok(html.includes("Playoffs"));
  assert.match(html, /as a sophomore/);
  assert.match(html, /Air Jordan/);
  assert.ok(html.indexOf("Air Jordan") < html.indexOf("Career Stats"));
  assert.ok(html.includes("32,292"));
  assert.ok(html.includes("56.9%"));
  assert.ok(html.includes("Olympic Gold Medal"));
  assert.ok(html.includes("<summary"));
  assert.ok(html.includes("basketball-reference.com/players/j/jordami01.html"));
  assert.match(html, /NBA Seasons<\/dt><dd>15<\/dd>/);
  assert.match(html, /Chicago Bulls, Washington Wizards/);
  assert.ok(!html.includes("Advanced Stats"));
  assert.ok(!html.includes("This profile is incomplete"));
  assert.equal(calls.length, 3);
  assert.equal(calls.some(url => url.pathname.endsWith("/player_seasons")), false);
});

test("Jordan’s playoff totals imply audited per-game figures and do not reuse regular shooting metrics", async () => {
  const { jordanCareer } = await import("./jordan-career");
  const { playoffs } = jordanCareer;
  assert.equal(playoffs.games, 179);
  assert.equal(playoffs.seasons, 13);
  assert.equal(playoffs.points, 5987);
  assert.equal((playoffs.points / playoffs.games).toFixed(1), "33.4");
  assert.equal(playoffs.fgPct, 48.7);
  assert.equal(playoffs.threePct?.toFixed(1), "33.2");
  assert.equal(playoffs.ftPct?.toFixed(1), "82.8");
  assert.equal(playoffs.tsPct?.toFixed(1), "56.8");
});

test("LeBron’s profile uses the career-first template and dated verified stats", async () => {
  fixture(url => {
    if (url.pathname.endsWith("/players")) {
      return response([{ id: 7, name: "LeBron James", external_id: "lebron_james", championships: 4, mvps: 4 }]);
    }
    return response([]);
  });
  const html = renderToStaticMarkup(await PlayerProfilePage({ params: Promise.resolve({ id: "7" }) }));
  assert.match(html, /King James/);
  assert.ok(html.indexOf("King James") < html.indexOf("Career Stats"));
  assert.match(html, /Through the 2025–26 season and 2026 playoffs/);
  assert.match(html, /43,440/);
  assert.match(html, /59\.0%/);
  assert.match(html, /Championships<\/p><p[^>]+>4<\/p>/);
  assert.match(html, /background:var\(--surface\);color:var\(--text-primary\)/);
  assert.match(html, /aria-pressed="true"[^>]*background-color:var\(--accent\);color:var\(--button-text\)/);
  assert.match(html, /aria-pressed="false"[^>]*background-color:var\(--surface\);color:var\(--text-primary\)/);
  assert.match(html, /Current Team<\/dt><dd>Philadelphia 76ers/);
  assert.match(html, /NBA Seasons<\/dt><dd>23<\/dd>/);
  assert.doesNotMatch(html, /Advanced Stats|Air Jordan/);
  assert.ok(!calls.some(url => url.pathname.endsWith("/player_seasons")));
  const { getCareerProfile } = await import("./profile-career");
  const { averageFor } = await import("./career-line");
  const playoffs = getCareerProfile("lebron_james", null).career.playoffs!;
  assert.equal(playoffs.points, 8521);
  assert.equal(averageFor(playoffs, "points")?.toFixed(1), "28.2");
  assert.equal(playoffs.tsPct?.toFixed(1), "58.3");
});

test("new player uses the same template and does not invent totals, a bio or playoff stats", async () => {
  fixture(url => {
    if (url.pathname.endsWith("/players")) return response([{ id: 21, name: "New Player", external_id: "new_player" }]);
    if (url.pathname.endsWith("/player_career_stats")) return response([{ games_played: 5, career_ppg: 9.5, career_spg: 0 }]);
    if (url.pathname.endsWith("/player_accolades")) return response([{ id: 1, accolade_type: "rookie_award", accolade_name: "NBA Rookie of the Year" }]);
    throw new Error("No season requests expected");
  });
  const html = renderToStaticMarkup(await PlayerProfilePage({ params: Promise.resolve({ id: "21" }) }));
  assert.match(html, /career-stats-heading/);
  assert.match(html, /9\.5<\/td><td[^>]+>—<\/td>/);
  assert.match(html, /0\.0<\/td><td[^>]+>—<\/td>/);
  assert.match(html, /<details/);
  assert.match(html, /NBA Seasons<\/dt><dd>—<\/dd>/);
  assert.doesNotMatch(html, /Advanced Stats|Air Jordan|King James/);
  const { getCareerProfile } = await import("./profile-career");
  const result = getCareerProfile("new_player", { games_played: 5, career_ppg: 9.5 });
  assert.equal(result.bio, null);
  assert.equal(result.career.playoffs, null);
  assert.equal(result.career.regular?.points, null);
  assert.equal(calls.length, 3);
});

test("playing decades include verified appearances, not just a signature era", async () => {
  const { getPlayingDecades, playerIdsActiveIn, parsePlayingDecade } = await import("./playing-decades");
  assert.deepEqual(getPlayingDecades("michael_jordan"), ["1980s", "1990s", "2000s"]);
  assert.deepEqual(getPlayingDecades("lebron_james"), ["2000s", "2010s", "2020s"]);
  assert.deepEqual(playerIdsActiveIn("2000s").sort(), ["allen_iverson","charles_barkley","chris_paul","david_robinson","dirk_nowitzki","dwyane_wade","gary_payton","hakeem_olajuwon","jason_kidd","john_stockton","karl_malone","kevin_durant","kevin_garnett","kobe_bryant","lebron_james","michael_jordan","patrick_ewing","paul_pierce","scottie_pippen","shaquille_oneal","stephen_curry","steve_nash","tim_duncan","tony_parker","vince_carter"]);
  assert.deepEqual(playerIdsActiveIn("1970s").sort(), ["bill_walton","elvin_hayes","george_gervin","jerry_west","john_havlicek","julius_erving","kareem_abdul_jabbar","larry_bird","magic_johnson","moses_malone","oscar_robertson","rick_barry","walt_frazier","willis_reed","wilt_chamberlain"]);
  assert.deepEqual(getPlayingDecades("unknown_player"), []);
  assert.equal(parsePlayingDecade("modern"), undefined);
  assert.equal(parsePlayingDecade(["1980s", "2000s"]), undefined);
});


test("individual accolade counts are dated NBA selections, not exhibition, college or unsourced rows", async () => {
  const { nbaAccoladeCount } = await import("./player-profile-summary");
  const award = (league: string, name: string, year: number | null) => ({
    league, accolade_name: name, season_year: year, season_label: null,
  });
  const honors = [
    award("NBA", "NBA All-Star", 2026),
    award("NBA", "NBA All-Star", 2026),
    award("NBA", "NBA All-Star", null),
    award("NBA", "NBA All-Star Game MVP", 2025),
    award("NCAA", "NBA All-Star", 2023),
    award("NBA", "NBA All-Star", 2024),
  ];
  assert.equal(nbaAccoladeCount(honors, "NBA All-Star"), 2);
  assert.equal(nbaAccoladeCount(honors, "NBA MVP"), null);
});

test("eight expansion profiles render with the shared public checklist and verification links", async () => {
  let player: Record<string, unknown>;
  fixture(url => {
    if (url.pathname.endsWith("/players")) return response([player]);
    if (url.pathname.endsWith("/player_career_stats")) return response([]);
    if (url.pathname.endsWith("/player_accolades")) return response([{ id: 1, league: "NBA", accolade_type: "all_star", accolade_name: "NBA All-Star", season_year: 1980 }]);
    throw new Error("Expansion profiles should not need season rows");
  });
  const roster = {
    kareem_abdul_jabbar: "Kareem Abdul-Jabbar", magic_johnson: "Magic Johnson", wilt_chamberlain: "Wilt Chamberlain",
    larry_bird: "Larry Bird", bill_russell: "Bill Russell", jerry_west: "Jerry West",
    julius_erving: "Julius Erving", moses_malone: "Moses Malone",
  };
  for (const [external_id, name] of Object.entries(roster)) {
    player = { id: 99, external_id, name, hall_of_fame: true };
    const html = renderToStaticMarkup(await PlayerProfilePage({ params: Promise.resolve({ id: "99" }) }));
    for (const label of ["NBA Seasons", "Jersey", "Career Stats", "Regular Season", "Playoffs", "Total Individual NBA Accolades", "NBA.com", "Basketball-Reference", "DatabaseBasketball"]) {
      assert.ok(html.includes(label), name + " should render " + label);
    }
    assert.match(html, /https:\/\/www\.nba\.com\//);
    assert.match(html, /https:\/\/www\.basketball-reference\.com\/players\//);
    assert.doesNotMatch(html, /Advanced Stats/);
  }
  const { getCareerProfile } = await import("./profile-career");
  assert.equal(getCareerProfile("jerry_west", null).career.playoffs?.assists, 970);
  assert.equal(getCareerProfile("julius_erving", null).career.playoffs?.blocks, 239);
  assert.equal(getCareerProfile("moses_malone", null).career.playoffs?.steals, 84);
  assert.equal(getCareerProfile("bill_russell", null).career.regular?.steals, null);
});

test("Duncan, O’Neal and Bryant have a sourced career-first card", async () => {
  let player: Record<string, unknown>;
  fixture(url => {
    if (url.pathname.endsWith("/players")) return response([player]);
    if (url.pathname.endsWith("/player_career_stats")) return response([]);
    if (url.pathname.endsWith("/player_accolades")) return response([{ id: 1, league: "NBA", accolade_type: "mvp", accolade_name: "NBA MVP", season_year: 2000 }]);
    throw new Error("Should not need individual season rows");
  });
  const { getCareerProfile } = await import("./profile-career");
  const { getPlayingDecades } = await import("./playing-decades");
  for (const [id, name, regularPoints, playoffPoints] of [
    ["tim_duncan", "Tim Duncan", 26496, 5172],
    ["shaquille_oneal", "Shaquille O’Neal", 28596, 5250],
    ["kobe_bryant", "Kobe Bryant", 33643, 5640],
  ] as const) {
    player = { id: 99, external_id: id, name, hall_of_fame: true };
    const html = renderToStaticMarkup(await PlayerProfilePage({ params: Promise.resolve({ id: "99" }) }));
    const content = getCareerProfile(id, null);
    assert.equal(content.career.regular?.points, regularPoints);
    assert.equal(content.career.playoffs?.points, playoffPoints);
    assert.ok(content.bio && html.includes(content.bio));
    assert.deepEqual(getPlayingDecades(id), ["1990s", "2000s", "2010s"]);
    for (const label of ["Inducted", "NBA Seasons", "Career Stats", "Playoffs", "Total Individual NBA Accolades", "NBA.com", "Basketball-Reference", "Putting Up Numbers", "CC BY 4.0"]) {
      assert.ok(html.includes(label), name + " should render " + label);
    }
    assert.doesNotMatch(html, /DatabaseBasketball|Advanced Stats/);
  }
  assert.equal(getCareerProfile("shaquille_oneal", null).career.playoffs?.threePct, null);
});
