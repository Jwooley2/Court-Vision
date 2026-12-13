import assert from "node:assert/strict";
import test from "node:test";
import { comparisonLinkQuery, readComparisonLink } from "./comparison-link";
import { criteria, presets } from "./rankings";

const players = [{ id: 7, externalId: "lebron_james" }, { id: 1, externalId: "michael_jordan" }];

test("a share round-trips weights, minimum and column order using stable player IDs", () => {
  const weights = { ...presets["Built to Last"], assists: 4 };
  const params = comparisonLinkQuery("lebron_james", "michael_jordan", weights, 12);
  assert.ok(params);
  const query = Object.fromEntries(params);
  assert.deepEqual(Object.keys(query).sort(), ["a", "b", "cv", "m", "w"]);
  assert.deepEqual(readComparisonLink(query, players), {
    kind: "shared", comparison: { left: 7, right: 1, weights, minimum: 12 },
  });
  assert.deepEqual(readComparisonLink(query, [{ ...players[0], id: 42 }, players[1]]), {
    kind: "shared", comparison: { left: 42, right: 1, weights, minimum: 12 },
  });
});

test("private metadata never serializes; empty and maximum weight sets round-trip", () => {
  for (const weight of [0, 5]) {
    const weights = Object.fromEntries(criteria.map(({ key }) => [key, weight])) as typeof presets["Clear weights"];
    const extras = { ...weights, name: "my secret preset" };
    const params = comparisonLinkQuery("michael_jordan", "lebron_james", extras, 0)!;
    assert.doesNotMatch(params.toString(), /secret|preset/);
    assert.deepEqual(readComparisonLink(Object.fromEntries(params), players), {
      kind: "shared", comparison: { left: 1, right: 7, weights, minimum: 0 },
    });
  }
});

test("incomplete, duplicate, removed and malformed comparison parameters are not applied", () => {
  const good = { cv: "1", a: "michael_jordan", b: "lebron_james", w: "titles:5", m: "0" };
  assert.deepEqual(readComparisonLink({ utm_source: "test" }, players), { kind: "empty" });
  for (const patch of [
    { cv: "2" }, { b: undefined }, { b: "michael_jordan" }, { a: "unknown_player" },
    { a: ["michael_jordan", "lebron_james"] }, { w: ["titles:5", "titles:4"] },
    { w: "titles:4,titles:5" }, { w: "titles:6" }, { w: "titles:1:2" }, { w: "titles:05" },
    { w: "__proto__:5" }, { w: "x".repeat(1000) }, { m: "-1" }, { m: "1e1" }, { m: "101" },
  ]) assert.deepEqual(readComparisonLink({ ...good, ...patch }, players), { kind: "invalid" });
  assert.equal(comparisonLinkQuery(null, "lebron_james", presets.Championships, 0), null);
  assert.equal(comparisonLinkQuery("lebron_james", "lebron_james", presets.Championships, 0), null);
  assert.equal(comparisonLinkQuery("michael_jordan", "lebron_james", { ...presets.Championships, titles: Infinity }, 0), null);
});

test("career totals round-trip, and pre-totals share links default them to off", () => {
  const old = readComparisonLink({ cv: "1", a: "michael_jordan", b: "lebron_james", w: "titles:5", m: "0" }, players);
  assert.equal(old.kind === "shared" && old.comparison.weights.careerPoints, 0);
  const weights = { ...presets["Built to Last"], careerPoints: 5, careerBlocks: 2 };
  const query = comparisonLinkQuery("michael_jordan", "lebron_james", weights, 0)!;
  const decoded = readComparisonLink(Object.fromEntries(query), players);
  assert.deepEqual(decoded.kind === "shared" && decoded.comparison.weights, weights);
});
