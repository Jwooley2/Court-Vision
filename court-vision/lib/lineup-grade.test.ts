import assert from "node:assert/strict";
import { test } from "node:test";
import { gradeLineup, gradeStat, gradeTiers, tierForScore } from "./lineup-grade";
import { positions, type Lineup, type LineupPlayer } from "./starting-five";

const players: LineupPlayer[] = positions.map(([slot], index) => ({
  id: index + 1, key: slot, name: slot, position: slot, hallOfFame: false,
  gradeStats: { points: 30, rebounds: 13, assists: 10 },
}));
const lineup: Lineup = Object.fromEntries(positions.map(([slot]) => [slot, slot]));
const grade = (rows: LineupPlayer[], picks = lineup) => gradeLineup(picks, new Map(rows.map(x => [x.key, x])));

test("all seven grade tiers use fixed lower bounds", () => {
  const scores = [0, 49.99, 50, 60, 69, 78, 85, 89, 100];
  assert.deepEqual(scores.map(x => tierForScore(x)[0]), ["F", "F", "D", "C", "B", "A", "S", "S+", "S+"]);
  assert.equal(new Set(gradeTiers.map(x => x[2])).size, 7);
});
test("a lineup needs five distinct available picks", () => {
  assert.equal(grade(players, {PG: "PG"}).status, "incomplete");
  assert.equal(grade(players, {...lineup, SG: "PG"}).status, "incomplete");
  assert.equal(grade(players.slice(0, 4)).status, "incomplete");
});
test("role and balance components are capped and unrelated roster growth does not change the grade", () => {
  const result = grade(players);
  assert.equal(result.status, "graded");
  if (result.status !== "graded") return;
  assert.equal(result.tier[0], "S+");
  assert.deepEqual(result.components.map(Math.round), [55, 30, 15]);
  assert.deepEqual(grade([...players, {...players[0], key: "extra", id: 10}]), result);
  const veryHigh = players.map(p => ({...p, gradeStats: { points: 300, rebounds: 130, assists: 100 }}));
  const stronger = grade(veryHigh);
  assert.equal(stronger.status, "graded");
  if (stronger.status === "graded") assert.deepEqual(stronger.components, result.components);
});
test("moving everyone out of position changes the grade without rejecting their picks", () => {
  const shifted = grade(players, { PG:"C", SG:"PG", SF:"SG", PF:"SF", C:"PF" });
  assert.equal(shifted.status, "graded");
  if (shifted.status !== "graded") return;
  assert.equal(shifted.positionFits, 0);
  assert.equal(shifted.components[2], 6);
  assert.equal(shifted.tier[0], "S+");
});
test("known zero is valid but missing, invalid or unlisted data is never treated as zero", () => {
  assert.equal(gradeStat(0), 0);
  for (const bad of [null, undefined, "", -1, NaN, Infinity]) assert.equal(gradeStat(bad), null);
  const zeroes = players.map(p => ({...p, gradeStats: {points: 0, rebounds: 0, assists: 0}}));
  const result = grade(zeroes);
  assert.equal(result.status, "graded");
  if (result.status === "graded") assert.equal(result.tier[0], "F");
  assert.deepEqual(grade(players.map(p => p.key === "PG" ? {...p, gradeStats: undefined} : p)), {status: "unavailable", names: ["PG"]});
  assert.deepEqual(grade(players.map(p => p.key === "PF" ? {...p, position: null} : p)), {status: "unavailable", names: ["PF"]});
});

test("summary explains complete, balanced picks without inventing leaders", () => {
  const result = grade(players);
  assert.equal(result.status, "graded");
  if (result.status !== "graded") return;
  assert.match(result.summary, /share the workload/);
  assert.match(result.summary, /no obvious scoring, rebounding or passing hole on paper/);
  assert.doesNotMatch(result.summary, /grade|points|target|credit/i);
});

test("summary names the actual leaders, including ties, and the biggest balance shortfall", () => {
  const rows = players.map((p, i) => ({...p, gradeStats: {
    points: i === 1 ? 30 : 24, rebounds: i === 4 ? 6 : 2, assists: i < 2 ? 10 : 6,
  }}));
  const result = grade(rows);
  assert.equal(result.status, "graded");
  if (result.status !== "graded") return;
  assert.match(result.summary, /attack could lean on SG for points/);
  assert.match(result.summary, /PG and SG could share the creation duties/);

  assert.match(result.summary, /glass could be the swing factor/);
  const maxDeduction = Math.max(...result.components.map((v, i) => [55, 30, 15][i] - v));
  assert.equal(maxDeduction, 55 - result.components[0]);
  assert.doesNotMatch(result.summary, /grade deduction|target|fit credit/i);
});

test("summary updates after an out-of-position swap and is absent for incomplete inputs", () => {
  const result = grade(players, { PG:"C", SG:"SG", SF:"SF", PF:"PF", C:"PG" });
  assert.equal(result.status, "graded");
  if (result.status !== "graded") return;
  assert.match(result.summary, /C at point guard is an experiment without verified role history/);
  assert.match(result.summary, /alongside other unconventional picks/);
  const oneMismatch = grade(players.map(p => p.key === "PG" ? {...p, position: "SG"} : p));
  assert.equal(oneMismatch.status, "graded");
  if (oneMismatch.status === "graded") assert.match(oneMismatch.summary, /PG at point guard is an experiment without verified role history/);
  assert.equal("summary" in grade(players, {PG: "PG"}), false);
  assert.equal("summary" in grade(players.map(p => p.key === "PG" ? {...p, gradeStats: undefined} : p)), false);
});

test("graded fit credits are additive without changing production or balance", () => {
  const rows = players.map(p => p.key === "PG" ? {...p, key:"lebron_james", position:"SF"} :
    p.key === "PF" ? {...p, key:"dirk_nowitzki", position:"PF"} : p);
  const result = grade(rows,{...lineup,PG:"lebron_james",PF:"dirk_nowitzki"});
  assert.equal(result.status,"graded");
  if (result.status !== "graded") return;
  assert.deepEqual(result.components.slice(0,2).map(Math.round),[55,30]);
  assert.ok(Math.abs(result.components[2] - 14.4) < 1e-9);
  assert.equal(result.fitBreakdown[0].tier,"secondary");
  assert.equal(result.positionFits,4);
  assert.doesNotMatch(result.summary,/penalty|deduction|credit/i);
});
