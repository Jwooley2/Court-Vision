import type { Metadata } from "next";
import { connection } from "next/server";
import { readRankingRoster } from "@/lib/player-data";
import { isPreviewFixtureMode } from "@/lib/preview-fixtures";
import { toRankingPlayer } from "@/lib/ranking-roster";
import RankingsBoard from "./RankingsBoard";

export const metadata: Metadata = {
  title: "Custom Rankings | Court Vision",
  description: "Build NBA career rankings based on the stats and achievements that matter to you.",
};

export default async function RankingsPage() {
  await connection();
  const roster = await readRankingRoster().catch(() => null);
  if (!roster) {
    return <section className="page"><h1 className="page-title">Rankings</h1><p>Rankings are temporarily unavailable. Try reloading the page.</p></section>;
  }
  return <RankingsBoard players={roster.map(toRankingPlayer)} fixtureMode={isPreviewFixtureMode()} />;
}
