import type { Metadata } from "next";
import { connection } from "next/server";
import { readRankingRoster } from "@/lib/player-data";
import { toComparisonPlayer } from "@/lib/player-comparison";
import { isPreviewFixtureMode } from "@/lib/preview-fixtures";
import ComparisonBoard from "./ComparisonBoard";

export const metadata: Metadata = {
  title: "Compare Players | Court Vision",
  description: "Compare two NBA careers side by side: regular season, playoffs, and accolades.",
};

export default async function ComparePage() {
  await connection();
  const rows = await readRankingRoster().catch(() => null);
  if (!rows) {
    return <section className="page"><h1 className="page-title">Compare Players</h1><p>The roster isn’t available right now. Try reloading this page.</p></section>;
  }
  return <ComparisonBoard players={rows.map(toComparisonPlayer)} fixtureMode={isPreviewFixtureMode()} />;
}
