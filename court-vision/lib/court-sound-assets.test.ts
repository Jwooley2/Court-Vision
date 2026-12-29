import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { COURT_SOUND_ASSETS, type CourtSound } from "./court-sound-assets";

const credits = JSON.parse(readFileSync("public/sounds/credits.json", "utf8")) as {
  sounds: { effect: CourtSound; file: string; author: string; license: string; source: string; sha256: string; durationSeconds: number }[];
};
assert.equal(credits.sounds.length, Object.keys(COURT_SOUND_ASSETS).length);
for (const kind of Object.keys(COURT_SOUND_ASSETS) as CourtSound[]) {
  test(`recorded ${kind} cue matches licensed asset, duration and PCM bounds`, () => {
    const { path, duration } = COURT_SOUND_ASSETS[kind];
    const record = credits.sounds.find((entry) => entry.effect === kind);
    assert(record && record.author && record.source.startsWith("https://freesound.org/people/"));
    assert.equal(record.license, "CC0-1.0");
    const bytes = readFileSync("public" + path);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), record.sha256);
    assert.equal(bytes.toString("ascii",0,4), "RIFF");
    assert.equal(bytes.toString("ascii",8,12), "WAVE");
    assert.equal(bytes.readUInt16LE(20), 1);
    assert.equal(bytes.readUInt16LE(22), 1);
    assert.equal(bytes.readUInt32LE(24), 32000);
    assert.equal(bytes.readUInt16LE(34), 16);
    assert.equal(bytes.toString("ascii",36,40), "data");
    assert.equal(bytes.readUInt32LE(40) / 64000, duration);
    assert.equal(record.durationSeconds, duration);
    assert.equal(bytes.readInt16LE(44), 0);
    assert.equal(bytes.readInt16LE(bytes.length-2), 0);
    let max = 0;
    for (let offset=44; offset<bytes.length; offset+=2) max=Math.max(max,Math.abs(bytes.readInt16LE(offset))/32767);
    assert(max > .4 && max < .9);
  });
}
