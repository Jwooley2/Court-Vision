import { test } from "node:test";
import assert from "node:assert/strict";
import { assignPlayer, fitsPosition, matchesName, nextOpenSlot, parseLineup, type LineupPlayer } from "./starting-five";

const players: LineupPlayer[] = [
  {id:1,key:"first",name:"Shaquille O’Neal",position:"C",hallOfFame:true},
  {id:2,key:"second",name:"Magic Johnson",position:"PG",hallOfFame:true},
];

test("position matches the roster labels without treating an unknown as a match", () => {
  assert.equal(fitsPosition("PG / SG", "SG"), true);
  assert.equal(fitsPosition("Small Forward", "SF"), true);
  assert.equal(fitsPosition("F-C", "C"), true);
  assert.equal(fitsPosition("G", "PF"), false);
  assert.equal(fitsPosition(null, "C"), false);
  assert.equal(fitsPosition("SF", "PF"), false);
});

test("search ignores casing, accent marks, apostrophes and spacing", () => {
  assert.equal(matchesName("Shaquille O’Neal", "O'neal"), true);
  assert.equal(matchesName("Nikola Jokić", "jokic"), true);
  assert.equal(matchesName("Magic Johnson", "magicjohn"), true);
  assert.equal(matchesName("Magic Johnson", "Larry"), false);
});

test("a player cannot occupy two slots but all positions can be chosen", () => {
  const selected = assignPlayer({}, "PG", "first", players);
  assert.deepEqual(selected, {PG:"first"});
  assert.equal(assignPlayer(selected, "C", "first", players), selected);
  assert.equal(assignPlayer(selected, "C", "missing", players), selected);
  assert.deepEqual(assignPlayer(selected, "PG", "second", players), {PG:"second"});
});

test("restoring a lineup drops stale IDs, duplicates and mismatched storage formats", () => {
  assert.deepEqual(parseLineup('{"PG":"second","SG":"second","SF":"missing","C":"first","other":"second"}', players), {PG:"second",C:"first"});
  for(const raw of ["undefined","{}",'["first"]',"null",'{"PG":1}']) assert.deepEqual(parseLineup(raw, players), {});
});

test("progress selects the next open slot and wraps without replacing filled spots", () => {
  assert.equal(nextOpenSlot({SG:"1",PF:"2",SF:"3"}, "SG"), "C");
  assert.equal(nextOpenSlot({SG:"1",PF:"2",SF:"3",C:"4"}, "C"), "PG");
  assert.equal(nextOpenSlot({PG:"1",SG:"2",PF:"3",SF:"4",C:"5"}, "C"), null);
});
