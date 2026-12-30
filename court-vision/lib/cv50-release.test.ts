import assert from "node:assert/strict";
import { test } from "node:test";
import { getCareerProfile } from "./profile-career";
import { getPlayingDecades } from "./playing-decades";
const roster = [{"id": "isiah_thomas", "decades": ["1980s", "1990s"]}, {"id": "dwyane_wade", "decades": ["2000s", "2010s"]}, {"id": "john_havlicek", "decades": ["1960s", "1970s"]}, {"id": "chris_paul", "decades": ["2000s", "2010s", "2020s"]}, {"id": "steve_nash", "decades": ["1990s", "2000s", "2010s"]}, {"id": "kevin_mchale", "decades": ["1980s", "1990s"]}, {"id": "patrick_ewing", "decades": ["1980s", "1990s", "2000s"]}, {"id": "bob_pettit", "decades": ["1950s", "1960s"]}, {"id": "jason_kidd", "decades": ["1990s", "2000s", "2010s"]}, {"id": "clyde_drexler", "decades": ["1980s", "1990s"]}, {"id": "rick_barry", "decades": ["1960s", "1970s", "1980s"]}, {"id": "walt_frazier", "decades": ["1960s", "1970s", "1980s"]}, {"id": "elvin_hayes", "decades": ["1960s", "1970s", "1980s"]}, {"id": "gary_payton", "decades": ["1990s", "2000s"]}, {"id": "bill_walton", "decades": ["1970s", "1980s"]}, {"id": "james_worthy", "decades": ["1980s", "1990s"]}, {"id": "dominique_wilkins", "decades": ["1980s", "1990s"]}, {"id": "paul_pierce", "decades": ["1990s", "2000s", "2010s"]}, {"id": "allen_iverson", "decades": ["1990s", "2000s", "2010s"]}] as const;
test("all verified expansion profiles have two career splits and source attribution", () => {
  for (const row of roster) {
    const { career, bio } = getCareerProfile(row.id, null);
    assert.ok(bio, row.id);
    assert.ok(career.regular?.games && career.playoffs?.games, row.id);
    assert.ok(career.statsSource?.includes("nba.com") && career.seasonSource?.includes("basketball-reference.com"), row.id);
    assert.ok(career.sourceCredits?.regular?.length && career.sourceCredits?.playoffs?.length, row.id);
    assert.deepEqual(getPlayingDecades(row.id), row.decades);
  }
  assert.equal(getCareerProfile("john_havlicek", null).career.regular?.steals, null);
  assert.equal(getCareerProfile("bob_pettit", null).career.playoffs?.threePct, null);
  assert.equal(getCareerProfile("chris_paul", null).career.regular?.steals, 2728);
});

test("Gervin uses the licensed playoff blocks total; historical three-point data stays unavailable", () => {
  const { career, bio } = getCareerProfile("george_gervin", null);
  assert.ok(bio?.includes("Iceman"));
  assert.equal(career.regular?.points, 20708);
  assert.equal(career.playoffs?.blocks, 50);
  assert.equal(career.playoffs?.threePct, null);
  assert.deepEqual(getPlayingDecades("george_gervin"), ["1970s","1980s"]);
  assert.ok(career.sourceCredits?.regular?.some(s => s.label.includes("DatabaseBasketball")));
  assert.ok(career.sourceCredits?.playoffs?.some(s => s.label === "BALLDONTLIE"));
});
