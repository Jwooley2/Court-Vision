import assert from "node:assert/strict";
import {test} from "node:test";
import {summarizeMatchup} from "./comparison-summary";
import {criteria, presets, rankPlayers, type RankingPlayer} from "./rankings";

function player(id:number,name:string, titles:number, blocks:number|null, elite:number) {
  return {id,name,position:null,values:{...Object.fromEntries(criteria.map(({key})=>[key,null])),titles,blocks,elite}} as RankingPlayer;
}
const a=player(1,"A",6,1,11),b=player(2,"B",4,3,10),c=player(3,"C",11,null,3);
const roster=[a,b,c];

test("comparison summary uses the roster-normalized Rankings scores and explains drivers",()=>{
  const mix=presets["Championships"];
  const actual=summarizeMatchup(roster,a,b,mix,0);
  const full=rankPlayers(roster,mix).ranked;
  assert.equal(actual.lhs.score,full.find(x=>x.player===a)?.score);
  assert.equal(actual.rhs.score,full.find(x=>x.player===b)?.score);
  assert.match(actual.answer,/A leads/);
  assert.equal(actual.drivers[0]?.label,"Championships");
  assert.match(summarizeMatchup(roster,a,b,{...presets["Clear weights"],blocks:5},0).answer,/B leads/);
});

test("changing eligibility or weighting unavailable stats does not declare a head-to-head winner",()=>{
  const partial=summarizeMatchup(roster,a,c,{...presets["Clear weights"],blocks:4,titles:1},0);
  assert.equal(partial.rhs.kind,"partial");
  assert.equal(partial.drivers.length,0);
  assert.match(partial.answer,/only complete match/);
  const below=summarizeMatchup(roster,a,b,presets["Championships"],11);
  assert.equal(below.rhs.kind,"below");
  assert.equal(below.rhs.score,null);
  assert.match(summarizeMatchup(roster,a,b,presets["Clear weights"],0).answer,/Choose at least one/);
});
