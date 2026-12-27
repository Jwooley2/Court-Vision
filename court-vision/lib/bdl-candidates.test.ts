import assert from "node:assert/strict";
import { test } from "node:test";
import { getCareerProfile } from "./profile-career";
import { getPlayingDecades } from "./playing-decades";
import { nbaAccoladeCategories, nbaAccoladeCount, getProfileIdentity } from "./player-profile-summary";
import { toRankingPlayer } from "./ranking-roster";

test("Tony Parker licensed pilot career and dated awards integrate with rankings", () => {
  const a = [{"league":"NBA","accolade_name":"NBA Champion","season_year":2003,"season_label":"2003"},{"league":"NBA","accolade_name":"NBA Champion","season_year":2005,"season_label":"2005"},{"league":"NBA","accolade_name":"NBA Champion","season_year":2007,"season_label":"2007"},{"league":"NBA","accolade_name":"NBA Champion","season_year":2014,"season_label":"2014"},{"league":"NBA","accolade_name":"NBA Finals MVP","season_year":2007,"season_label":"2007"},{"league":"NBA","accolade_name":"All-NBA","season_year":2009,"season_label":"2009"},{"league":"NBA","accolade_name":"All-NBA","season_year":2012,"season_label":"2012"},{"league":"NBA","accolade_name":"All-NBA","season_year":2013,"season_label":"2013"},{"league":"NBA","accolade_name":"All-NBA","season_year":2014,"season_label":"2014"},{"league":"NBA","accolade_name":"NBA All-Star","season_year":2006,"season_label":"2006"},{"league":"NBA","accolade_name":"NBA All-Star","season_year":2007,"season_label":"2007"},{"league":"NBA","accolade_name":"NBA All-Star","season_year":2009,"season_label":"2009"},{"league":"NBA","accolade_name":"NBA All-Star","season_year":2012,"season_label":"2012"},{"league":"NBA","accolade_name":"NBA All-Star","season_year":2013,"season_label":"2013"},{"league":"NBA","accolade_name":"NBA All-Star","season_year":2014,"season_label":"2014"},{"league":"NBA","accolade_name":"NBA All-Rookie Team","season_year":2002,"season_label":"2002"},{"league":"NBA","accolade_name":"Naismith Memorial Basketball Hall of Fame","season_year":2023,"season_label":"2023"},{"league":"NBA","accolade_name":"NBA Skills Challenge","season_year":2012,"season_label":"2012"},{"league":"FIBA","accolade_name":"EuroBasket","season_year":2005,"season_label":"2005"},{"league":"FIBA","accolade_name":"EuroBasket","season_year":2011,"season_label":"2011"},{"league":"FIBA","accolade_name":"EuroBasket","season_year":2013,"season_label":"2013"},{"league":"FIBA","accolade_name":"EuroBasket","season_year":2015,"season_label":"2015"},{"league":"FIBA","accolade_name":"EuroBasket MVP","season_year":2013,"season_label":"2013"},{"league":"FIBA","accolade_name":"U18 European Championship","season_year":2000,"season_label":"2000"}];
  const {career, bio} = getCareerProfile("tony_parker", null);
  assert.equal(career.regular?.games,1254);
  assert.equal(career.regular?.points,19473);
  assert.equal(career.playoffs?.games,226);
  assert.equal(career.playoffs?.points,4045);
  assert.equal(career.dataSourceLabel,"BALLDONTLIE");
  assert.equal(career.dataSourceLicense,"https://www.balldontlie.io/terms.html");
  for (const l of [career.regular,career.playoffs]) {
    assert.ok(l); for(const value of Object.values(l)) assert.notEqual(value,null);
  }
  assert.ok(bio && bio.length > 80);
  assert.deepEqual(getPlayingDecades("tony_parker"),["2000s","2010s"]);
  assert.equal(getProfileIdentity("tony_parker")?.jerseys,"#9");
  const total=nbaAccoladeCategories.reduce((sum, [,name])=>sum+(nbaAccoladeCount(a,name)??0),0);
  assert.equal(total,12);
  const r=toRankingPlayer({id:101,external_id:"tony_parker",name:"Tony Parker",position:"PG",championships:4,mvps:0,player_accolades:a});
  assert.equal(r.values.totalAccolades,12);
  assert.equal(r.values.titles,4);
  assert.equal(r.values.dpoys,0);
});
test("Vince Carter licensed pilot career and dated awards integrate with rankings", () => {
  const a = [{"league":"NBA","accolade_name":"NBA All-Star","season_year":2000,"season_label":"2000"},{"league":"NBA","accolade_name":"NBA All-Star","season_year":2001,"season_label":"2001"},{"league":"NBA","accolade_name":"NBA All-Star","season_year":2002,"season_label":"2002"},{"league":"NBA","accolade_name":"NBA All-Star","season_year":2003,"season_label":"2003"},{"league":"NBA","accolade_name":"NBA All-Star","season_year":2004,"season_label":"2004"},{"league":"NBA","accolade_name":"NBA All-Star","season_year":2005,"season_label":"2005"},{"league":"NBA","accolade_name":"NBA All-Star","season_year":2006,"season_label":"2006"},{"league":"NBA","accolade_name":"NBA All-Star","season_year":2007,"season_label":"2007"},{"league":"NBA","accolade_name":"All-NBA","season_year":2000,"season_label":"2000"},{"league":"NBA","accolade_name":"All-NBA","season_year":2001,"season_label":"2001"},{"league":"NBA","accolade_name":"NBA Rookie of the Year","season_year":1999,"season_label":"1999"},{"league":"NBA","accolade_name":"NBA All-Rookie Team","season_year":1999,"season_label":"1999"},{"league":"NBA","accolade_name":"Naismith Memorial Basketball Hall of Fame","season_year":2024,"season_label":"2024"},{"league":"NBA","accolade_name":"NBA Slam Dunk Contest","season_year":2000,"season_label":"2000"},{"league":"NBA","accolade_name":"Twyman-Stokes Teammate of the Year","season_year":2016,"season_label":"2016"},{"league":"NBA","accolade_name":"NBA Sportsmanship Award","season_year":2020,"season_label":"2020"},{"league":"Olympics","accolade_name":"Olympic gold medal","season_year":2000,"season_label":"2000"},{"league":"FIBA","accolade_name":"FIBA Americas Olympic Qualifying Tournament","season_year":2003,"season_label":"2003"},{"league":"NCAA","accolade_name":"Consensus All-America","season_year":1998,"season_label":"1998"},{"league":"NCAA","accolade_name":"All-ACC","season_year":1997,"season_label":"1997"},{"league":"NCAA","accolade_name":"All-ACC","season_year":1998,"season_label":"1998"},{"league":"NCAA","accolade_name":"ACC Tournament Champion","season_year":1997,"season_label":"1997"},{"league":"NCAA","accolade_name":"ACC Tournament Champion","season_year":1998,"season_label":"1998"}];
  const {career, bio} = getCareerProfile("vince_carter", null);
  assert.equal(career.regular?.games,1541);
  assert.equal(career.regular?.points,25728);
  assert.equal(career.playoffs?.games,88);
  assert.equal(career.playoffs?.points,1593);
  assert.equal(career.dataSourceLabel,"BALLDONTLIE");
  assert.equal(career.dataSourceLicense,"https://www.balldontlie.io/terms.html");
  for (const l of [career.regular,career.playoffs]) {
    assert.ok(l); for(const value of Object.values(l)) assert.notEqual(value,null);
  }
  assert.ok(bio && bio.length > 80);
  assert.deepEqual(getPlayingDecades("vince_carter"),["1990s","2000s","2010s","2020s"]);
  assert.equal(getProfileIdentity("vince_carter")?.jerseys,"#15, #25");
  const total=nbaAccoladeCategories.reduce((sum, [,name])=>sum+(nbaAccoladeCount(a,name)??0),0);
  assert.equal(total,12);
  const r=toRankingPlayer({id:101,external_id:"vince_carter",name:"Vince Carter",position:"SG",championships:0,mvps:0,player_accolades:a});
  assert.equal(r.values.totalAccolades,12);
  assert.equal(r.values.titles,0);
  assert.equal(r.values.dpoys,0);
});
