import assert from "node:assert/strict";
import { test } from "node:test";
import { documentedPosition, positionFit, positionReviews, roleList } from "./position-fit";
import type { LineupPlayer } from "./starting-five";

const player = (key: string, position: string | null): LineupPlayer => ({ id:1,key,name:key,position,hallOfFame:true });
test("LeBron's core forward roles are full credit and documented alternatives get partial credit", () => {
  const lebron = player("lebron_james", "SF");
  assert.equal(positionFit(lebron,"SF")?.credit,1);
  assert.equal(positionFit(lebron,"PF")?.credit,1);
  assert.equal(positionFit(lebron,"PG")?.credit,.8);
  assert.equal(positionFit(lebron,"SG")?.credit,.8);
  assert.equal(positionFit(lebron,"C")?.credit,.6);
  assert.match(roleList(lebron), /Core: SF\/PF.*Secondary: PG\/SG.*Limited: C/);
  assert.equal(documentedPosition(lebron,"PG"),true);
});
test("co-primary roles are not penalized and documented limited roles stay selectable", () => {
  assert.equal(positionFit(player("tim_duncan","PF"),"C")?.credit,1);
  assert.equal(positionFit(player("jerry_west","PG"),"SG")?.credit,1);
  assert.equal(positionFit(player("vince_carter","SG"),"SF")?.credit,1);
  assert.equal(positionFit(player("magic_johnson","PG"),"C")?.credit,.6);
  assert.equal(documentedPosition(player("magic_johnson","PG"),"C"),true);
});
test("unreviewed roles receive provisional credit, missing positions remain unavailable", () => {
  const center = player("new_center","C");
  assert.deepEqual(positionFit(center,"C"),{tier:"core",credit:1});
  assert.deepEqual(positionFit(center,"PG"),{tier:"unreviewed",credit:.4});
  assert.equal(documentedPosition(center,"PG"),false);
  assert.equal(positionFit(player("unknown", null),"PG"),null);
  assert.equal(positionFit(player("constructor", null),"PG"),null);
  assert.equal(positionFit(player("dual", "PF/C"),"PF")?.credit,1);
  assert.equal(positionFit(player("dual", "PF/C"),"C")?.credit,1);
});
test("each explicit reviewed role has a rationale and an HTTPS reference", () => {
  for (const review of Object.values(positionReviews)) {
    for (const entry of Object.values(review)) {
      assert.ok(entry?.note);
      assert.match(entry?.url ?? "", /^https:\/\//);
    }
  }
});
