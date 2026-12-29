import { test } from "node:test";
import assert from "node:assert/strict";
import { ballPose, contactSquash, crossedLanding, dampedStep } from "./home-ball-motion";

test("scroll easing is monotonic and frame-rate independent", () => {
  const a = dampedStep(0, 500, 16);
  const b = dampedStep(a, 500, 16);
  assert(a > 0 && a < b && b < 500);
  assert(Math.abs(b - dampedStep(0,500,32)) < .0001);
  assert(dampedStep(0,500,1000) < 400); // long pause can't teleport
  assert.equal(dampedStep(499.9,500,16),500);
  assert(dampedStep(500,0,16) < 500);
});

test("ball landings use exact stable anchors with smooth arcs between", () => {
  const anchors = [200,700,1200,1700];
  for (let i=0;i<anchors.length;i++) {
    const pose = ballPose(anchors,anchors[i],false);
    assert.equal(pose.y,anchors[i]); assert(Math.abs(pose.x)<.000001);
  }
  const mid=ballPose(anchors,450,false); assert(mid.y<450 && mid.arc===1);
  assert.equal(ballPose(anchors,-10,false).y,200);
  assert.equal(ballPose(anchors,2000,true).y,1700);
  assert.equal(crossedLanding(anchors,190,220),200);
  assert.equal(crossedLanding(anchors,699,1201),1200);
  assert.equal(crossedLanding(anchors,1210,695),700);
  assert.equal(crossedLanding(anchors,220,300),undefined);
  assert.equal(contactSquash(0),1); assert(contactSquash(70)<1); assert.equal(contactSquash(150),1);
});
