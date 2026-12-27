import { test } from "node:test";
import assert from "node:assert/strict";
import { getCareerProfile } from "./profile-career";
import { getPlayingDecades } from "./playing-decades";
import { nbaAccoladeCount } from "./player-profile-summary";
import { toRankingPlayer } from "./ranking-roster";
test("Reed's career and awards map into all ranking criteria, without fake zeros", () => {
  const a = [
    {
      "league": "NBA",
      "accolade_name": "All-NBA",
      "season_year": 1971,
      "season_label": "1971"
    },
    {
      "league": "NBA",
      "accolade_name": "All-NBA",
      "season_year": 1970,
      "season_label": "1970"
    },
    {
      "league": "NBA",
      "accolade_name": "All-NBA",
      "season_year": 1969,
      "season_label": "1969"
    },
    {
      "league": "NBA",
      "accolade_name": "All-NBA",
      "season_year": 1968,
      "season_label": "1968"
    },
    {
      "league": "NBA",
      "accolade_name": "All-NBA",
      "season_year": 1967,
      "season_label": "1967"
    },
    {
      "league": "NBA",
      "accolade_name": "NBA All-Defensive Team",
      "season_year": 1970,
      "season_label": "1970"
    },
    {
      "league": "NBA",
      "accolade_name": "NBA All-Rookie Team",
      "season_year": 1965,
      "season_label": "1965"
    },
    {
      "league": "NBA",
      "accolade_name": "NBA MVP",
      "season_year": 1970,
      "season_label": "1970"
    },
    {
      "league": "NBA",
      "accolade_name": "NBA Finals MVP",
      "season_year": 1973,
      "season_label": "1973"
    },
    {
      "league": "NBA",
      "accolade_name": "NBA Finals MVP",
      "season_year": 1970,
      "season_label": "1970"
    },
    {
      "league": "NBA",
      "accolade_name": "NBA Rookie of the Year",
      "season_year": 1965,
      "season_label": "1965"
    },
    {
      "league": "NBA",
      "accolade_name": "NBA All-Star",
      "season_year": 1965,
      "season_label": "1965"
    },
    {
      "league": "NBA",
      "accolade_name": "NBA All-Star",
      "season_year": 1966,
      "season_label": "1966"
    },
    {
      "league": "NBA",
      "accolade_name": "NBA All-Star",
      "season_year": 1967,
      "season_label": "1967"
    },
    {
      "league": "NBA",
      "accolade_name": "NBA All-Star",
      "season_year": 1968,
      "season_label": "1968"
    },
    {
      "league": "NBA",
      "accolade_name": "NBA All-Star",
      "season_year": 1969,
      "season_label": "1969"
    },
    {
      "league": "NBA",
      "accolade_name": "NBA All-Star",
      "season_year": 1970,
      "season_label": "1970"
    },
    {
      "league": "NBA",
      "accolade_name": "NBA All-Star",
      "season_year": 1971,
      "season_label": "1971"
    },
    {
      "league": "NBA",
      "accolade_name": "NBA Champion",
      "season_year": 1970,
      "season_label": "1970"
    },
    {
      "league": "NBA",
      "accolade_name": "NBA Champion",
      "season_year": 1973,
      "season_label": "1973"
    },
    {
      "league": "NBA",
      "accolade_name": "Naismith Memorial Basketball Hall of Fame",
      "season_year": 1982,
      "season_label": "1982"
    },
    {
      "league": "NAIA",
      "accolade_name": "National Championship",
      "season_year": 1961,
      "season_label": "1961"
    }
  ];
  const { career } = getCareerProfile("willis_reed",null);
  assert.equal(career.regular?.points,12183);
  assert.equal(career.playoffs?.points,1358);
  for (const line of [career.regular,career.playoffs]) {
    assert.equal(line?.steals,null); assert.equal(line?.blocks,null); assert.equal(line?.threePct,null);
  }
  assert.deepEqual(getPlayingDecades("willis_reed"),["1960s","1970s"]);
  assert.equal(nbaAccoladeCount(a,"All-NBA"),5);
  assert.equal(nbaAccoladeCount(a,"NBA All-Defensive Team"),1);
  const r=toRankingPlayer({id:99,external_id:"willis_reed",name:"Willis Reed",position:"C",championships:2,mvps:1,player_accolades:a});
  assert.equal(r.values.totalAccolades,18); assert.equal(r.values.titles,2);
  assert.equal(r.values.steals,null); assert.equal(r.values.blocks,null); assert.equal(r.values.dpoys,null);
});
