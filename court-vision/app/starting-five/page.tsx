import type { Metadata } from "next";
import { connection } from "next/server";
import { readPlayers } from "@/lib/player-data";
import { isPreviewFixtureMode } from "@/lib/preview-fixtures";
import { gradeStat } from "@/lib/lineup-grade";
import type { LineupPlayer } from "@/lib/starting-five";
import StartingFiveBoard from "./StartingFiveBoard";

export const metadata: Metadata = {
  title: "Starting Five | Court Vision",
  description: "Build a starting five from Court Vision’s player roster.",
};

export default async function StartingFivePage() {
  await connection();
  const rows = await readPlayers({}).catch(() => null);
  if (!rows) {
    return <section className="page"><h1 className="page-title">Starting Five</h1><p>The roster isn’t available right now. Try reloading this page.</p></section>;
  }
  const players: LineupPlayer[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    if (!Number.isSafeInteger(row.id) || row.id <= 0 || typeof row.name !== "string" || !row.name.trim()) continue;
    const key = typeof row.external_id === "string" && row.external_id ? row.external_id : `player:${row.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const stats = row.player_career_stats;
    const career = Array.isArray(stats) ? stats[0] : stats;
    players.push({
      key, id: row.id, name: row.name, position: row.position, hallOfFame: row.hall_of_fame === true,
      gradeStats: {
        points: gradeStat(career?.career_ppg),
        rebounds: gradeStat(career?.career_rpg),
        assists: gradeStat(career?.career_apg),
      },
    });
  }
  return <StartingFiveBoard players={players} fixtureMode={isPreviewFixtureMode()} />;
}
