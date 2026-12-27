import assert from "node:assert/strict";
import { test } from "node:test";
import { scoutLineup, type ScoutingPick } from "./lineup-scouting";
import { positions } from "./starting-five";

const targets = [24,9,6] as const;
function scout(rows: Array<[string,number,number,number]>, fit?: ScoutingPick["fit"]) {
  const picks: ScoutingPick[] = rows.map(([name,p,r,a],i) => ({
    player:{name,id:i+1,key:name,position:positions[i][0],hallOfFame:false},
    slot:positions[i][0],values:[p,r,a],fit:i===4 && fit ? fit : {tier:"core",credit:1},
  }));
  const avg = [0,1,2].map(i => picks.reduce((sum,p)=>sum+p.values[i],0)/5);
  return scoutLineup(picks,avg,targets);
}
test("scouting take describes distinct creation, scoring options, rebounders and hypothetical matchup", () => {
  const result = scout([["Magic Johnson",19.5,7.2,11.2],["Michael Jordan",30.1,6.2,5.3],["Kevin Durant",27.1,6.9,4.4],["LeBron James",26.8,7.5,7.4],["Tim Duncan",19,10.8,3]]);
  assert.match(result,/Picture Magic Johnson pulling the strings, finding Michael Jordan as the first scoring option and Kevin Durant as another outlet/);
  assert.match(result,/Against a team that pounds the boards, Tim Duncan may need help from LeBron James/);
  assert.doesNotMatch(result,/grade|target|deduction|credit/i);
});
test("big-heavy lineup gets a different plan and playmaking concern", () => {
  const result = scout([["A",12,14,2],["B",14,12,2.1],["C",16,11,1],["D",19,17,1.5],["E",23,19,1.2]]);
  assert.match(result,/make its living on the glass, with E and D/);
  assert.match(result,/pressures B, can A keep the offense moving/);
});
test("all-around single engine and documented unconventional roles are described conditionally", () => {
  const result = scout([["A",30,12,10],["B",24,5,3],["C",15,4,2],["D",14,6,1],["E",13,7,2]],{tier:"limited",credit:.6});
  assert.match(result,/one-star engine: A/);
  assert.match(result,/B could take some of the scoring burden/);
  assert.match(result,/E at center: a documented but less-established role/);
});
test("all-zero and all-tied inputs never invent an outstanding player or chemistry", () => {
  const zero = scout(["A","B","C","D","E"].map(n=>[n,0,0,0]));
  assert.match(zero,/isn't enough positive production/);
  assert.doesNotMatch(zero,/lead on the glass|scoring option/);
  const tied = scout(["A","B","C","D","E"].map(n=>[n,30,13,10]));
  assert.match(tied,/share the workload/);
  assert.match(tied,/real test would be sharing touches/);
});
test("not-yet-reviewed role is an experiment, not an assertion of incapacity",()=>{
  const result = scout([["A",20,5,9],["B",24,4,3],["C",25,5,2],["D",20,10,1],["E",22,12,2]],{tier:"unreviewed",credit:.4});
  assert.match(result,/E at center is an experiment without verified role history in our data/);
});
