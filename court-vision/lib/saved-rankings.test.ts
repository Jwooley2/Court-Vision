import assert from "node:assert/strict";
import test from "node:test";
import { parseSavedPresets } from "./saved-rankings";
import { presets } from "./rankings";

test("a saved preset retains weights and eligibility without allowing public visibility", () => {
  const input = [
    { name: " Era Debate ", visibility: "private", minimumElite: 8, weights: presets["Built to Last"] },
    { name: "era debate", visibility: "private", minimumElite: 10, weights: presets["Built to Last"] },
    { name: "Public", visibility: "public", minimumElite: 0, weights: presets["Start here"] },
  ];
  assert.deepEqual(parseSavedPresets(JSON.stringify(input)), [{
    name: "Era Debate", visibility: "private", minimumElite: 8, weights: presets["Built to Last"],
  }]);
});

test("bad storage never hides the builder or supplies invalid weights", () => {
  assert.deepEqual(parseSavedPresets("{not JSON"), []);
  assert.deepEqual(parseSavedPresets(JSON.stringify([null, { name: "Nothing", visibility: "private", weights: {} }])), []);
  const [preset] = parseSavedPresets(JSON.stringify([{ name: "Test", visibility: "private", minimumElite: -1, weights: { blocks: 5, steals: 40, assists: "4" } }]));
  assert.equal(preset.minimumElite, 0);
  assert.deepEqual(preset.weights, { ...presets["Clear weights"], blocks: 5 });
});
