import { test } from "node:test";
import assert from "node:assert/strict";
import {comparisonRows, comparisonValue, comparisonLeader, awardPairWidths, pickComparison, startingPair, toComparisonPlayer} from "./player-comparison";

const make = (id:number, external_id:string, name:string, award?:string) => toComparisonPlayer({
  id, external_id, name, position:null, championships:null, mvps:null,
  player_accolades:award ? [{league:"NBA",accolade_name:award,season_year:1991,season_label:null}] : [],
});
const jordan=make(101,"michael_jordan","Michael Jordan","NBA Champion");
const lebron=make(202,"lebron_james","LeBron James");
const wilt=make(303,"wilt_chamberlain","Wilt Chamberlain");
const shaq=make(19,"shaquille_oneal","Shaquille O’Neal");

test("starts with Jordan and LeBron by stable identity; prevents self-comparisons", () => {
  assert.deepEqual(startingPair([wilt,lebron,jordan]),{left:101,right:202});
  assert.deepEqual(startingPair([wilt,lebron]),{left:303,right:202});
  assert.equal(startingPair([jordan]),null);
  const pair={left:jordan.id,right:lebron.id};
  assert.deepEqual(pickComparison(pair,"left",lebron.id,[jordan,lebron]),{left:202,right:101});
  assert.deepEqual(pickComparison(pair,"right",wilt.id,[jordan,lebron,wilt]),{left:101,right:303});
  assert.equal(pickComparison(pair,"right",-1,[jordan,lebron]),pair);
});

test("switches career splits without mixing them; averages and totals preserve shooting rates", () => {
  const rows=(scale:"total"|"average", view:"regular"|"playoffs") => comparisonRows(jordan,lebron,view,scale);
  assert.equal(rows("total","regular").find(r=>r.key==="points")?.left,32292);
  assert.equal(rows("total","playoffs").find(r=>r.key==="points")?.left,5987);
  assert.equal(rows("average","regular").find(r=>r.key==="points")?.left,32292/1072);
  assert.deepEqual(rows("total","playoffs").find(r=>r.key==="ts"),rows("average","playoffs").find(r=>r.key==="ts"));
});

test("preserves data gaps across eras and separates audited zero from unavailable", () => {
  const rows=comparisonRows(wilt,shaq,"playoffs","total");
  assert.equal(rows.find(r=>r.key==="blocks")?.left,null);
  assert.equal(rows.find(r=>r.key==="3p")?.right,null);
  assert.equal(comparisonValue(null,"count"),"—");
  assert.equal(comparisonValue(0,"count"),"0");
  assert.equal(comparisonValue(0,"percent"),"0.0%");
  assert.equal(comparisonValue(32292,"count"),"32,292");
  assert.equal(jordan.awards.titles,1);
  assert.deepEqual(jordan.awardSeasons?.titles,[1991]);
  assert.equal(jordan.awards.totalAccolades,0);
  assert.equal(wilt.awards.titles,null);
});

test("award emphasis compares only known, nonnegative counts", () => {
  assert.deepEqual(awardPairWidths(2,4),[50,100]);
  assert.deepEqual(awardPairWidths(4,0),[100,0]);
  assert.equal(awardPairWidths(null,4),null);
  assert.equal(awardPairWidths(0,0),null);
});


test("row leaders require known values and do not break displayed ties", () => {
  assert.equal(comparisonLeader(30.1, 26.8, "decimal"), "left");
  assert.equal(comparisonLeader(26.8, 30.1, "decimal"), "right");
  assert.equal(comparisonLeader(30.11, 30.14, "decimal"), null);
  assert.equal(comparisonLeader(55.34, 55.31, "percent"), null);
  assert.equal(comparisonLeader(56.8, 56.9, "percent"), "right");
  assert.equal(comparisonLeader(0, 2, "count"), "right");
  assert.equal(comparisonLeader(0, 0, "count"), null);
  assert.equal(comparisonLeader(5, null, "count"), null);
  assert.equal(comparisonLeader(null, 5, "count"), null);
  assert.equal(comparisonLeader(NaN, 5, "count"), null);
  assert.equal(comparisonLeader(-1, 2, "count"), null);
  assert.equal(comparisonLeader(Infinity, 3, "count"), null);
  const points = (view: "regular"|"playoffs", scale: "average"|"total") =>
    comparisonRows(jordan, lebron, view, scale).find(r=>r.key==="points")!;
  const av=points("regular","average"), tot=points("regular","total");
  assert.equal(comparisonLeader(av.left,av.right,av.format),"left");
  assert.equal(comparisonLeader(tot.left,tot.right,tot.format),"right");
  const missing=comparisonRows(wilt,shaq,"playoffs","total").find(r=>r.key==="blocks")!;
  assert.equal(comparisonLeader(missing.left,missing.right,missing.format),null);
});
