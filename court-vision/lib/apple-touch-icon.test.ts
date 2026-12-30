import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("Home Screen icon is an opaque 180px PNG and the Apple fallback has identical bytes", () => {
  const icon = readFileSync(new URL("../app/apple-icon.png", import.meta.url));
  const fallback = readFileSync(new URL("../public/apple-touch-icon.png", import.meta.url));
  assert.deepEqual(icon, fallback);
  assert.equal(icon.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(icon.subarray(12, 16).toString("ascii"), "IHDR");
  assert.equal(icon.readUInt32BE(16), 180);
  assert.equal(icon.readUInt32BE(20), 180);
  assert.equal(icon[25], 2); // RGB instead of transparent RGBA.
});
