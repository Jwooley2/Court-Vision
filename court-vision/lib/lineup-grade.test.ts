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
  assert.equal(shifted.components[2], 0);
  assert.equal(shifted.tier[0], "S");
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
