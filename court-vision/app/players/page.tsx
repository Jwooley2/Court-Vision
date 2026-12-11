import Link from "next/link";
import { readPlayers } from "@/lib/player-data";

function formatStat(value: number | string | null | undefined, decimals = 1) {
  if (value === null || value === undefined) return "—";
  return Number(value).toFixed(decimals);
}

type CareerStats = {
  career_ppg: number | string | null;
  career_rpg: number | string | null;
  career_apg: number | string | null;
};

type PlayerWithCareerStats = {
  id: number;
  name: string;
  position: string | null;
  era: string | null;
  championships: number | null;
  mvps: number | null;
  hall_of_fame: boolean | null;
  player_career_stats?: CareerStats[] | CareerStats | null;
};

function getCareerStats(player: PlayerWithCareerStats) {
  const stats = player.player_career_stats;

  if (Array.isArray(stats)) {
    return stats[0];
  }

  return stats;
}

const filterStyle = {
  padding: "0.75rem",
  borderRadius: "8px",
  border: "1px solid var(--text-secondary)",
};

export default async function PlayersPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    position?: string;
    era?: string;
  }>;
}) {
  const { search, position, era } = await searchParams;

  const players = await readPlayers({ search, position, era });

  return (
    <main style={{ padding: "2rem", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>
        Players
      </h1>

      <p style={{ marginBottom: "2rem", color: "var(--text-secondary)" }}>
        Search and explore the Court Vision player database.
      </p>

      <form
        action="/players"
        style={{
          display: "flex",
          gap: "0.75rem",
          alignItems: "center",
          flexWrap: "wrap",
          marginBottom: "2rem",
          colorScheme: "light dark",
        }}
      >
        <input
          type="text"
          name="search"
          aria-label="Search players"
          placeholder="Search players..."
          defaultValue={search || ""}
          style={{
            ...filterStyle,
            width: "300px",
          }}
        />

        <select
          name="position"
          aria-label="Filter by position"
          defaultValue={position || ""}
          style={filterStyle}
        >
          <option value="">All Positions</option>
          <option value="PG">Point Guard</option>
          <option value="SG">Shooting Guard</option>
          <option value="SF">Small Forward</option>
          <option value="PF">Power Forward</option>
          <option value="C">Center</option>
        </select>

        <select
          name="era"
          aria-label="Filter by era"
          defaultValue={era || ""}
          style={filterStyle}
        >
          <option value="">All Eras</option>
          <option value="1960s">1960s</option>
          <option value="1970s">1970s</option>
          <option value="1980s">1980s</option>
          <option value="1990s">1990s</option>
          <option value="2000s">2000s</option>
          <option value="2010s">2010s</option>
          <option value="2020s">2020s</option>
        </select>

        <button
          type="submit"
          style={{
            padding: "0.75rem 1rem",
            borderRadius: "8px",
            border: "1px solid transparent",
            cursor: "pointer",
          }}
        >
          Search
        </button>

        {(search || position || era) && (
          <Link
            href="/players"
            style={{ color: "inherit", textDecoration: "none" }}
          >
            Clear
          </Link>
        )}
      </form>

      <p style={{ marginBottom: "1rem", color: "var(--text-secondary)" }}>
        Showing {players?.length || 0} player
        {players?.length === 1 ? "" : "s"}
        {search ? ` for "${search}"` : ""}
        {position ? ` (${position})` : ""}
        {era ? ` in the ${era}` : ""}
      </p>

      <div
        style={{
          display: "grid",
          gap: "1rem",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        }}
      >
        {players?.map((player) => {
          const typedPlayer = player as PlayerWithCareerStats;
          const careerStats = getCareerStats(typedPlayer);

          return (
            <a
              key={typedPlayer.id}
              href={`/players/${typedPlayer.id}`}
              style={{
                display: "block",
                border: "1px solid var(--border)",
                borderRadius: "12px",
                padding: "1rem",
                textDecoration: "none",
                color: "var(--text-primary)",
                background: "var(--surface)",
                cursor: "pointer",
                position: "relative",
                zIndex: 1,
              }}
            >
              <h2 style={{ marginBottom: "0.25rem" }}>{typedPlayer.name}</h2>

              <p style={{ marginBottom: "1rem", color: "var(--text-secondary)" }}>
                {typedPlayer.position} • {typedPlayer.era}
              </p>

              <p>
                {formatStat(careerStats?.career_ppg)} PPG /{" "}
                {formatStat(careerStats?.career_rpg)} RPG /{" "}
                {formatStat(careerStats?.career_apg)} APG
              </p>

              <p>
                {typedPlayer.championships} Championships • {typedPlayer.mvps} MVPs
              </p>

              <p>Hall of Fame: {typedPlayer.hall_of_fame ? "Yes" : "No"}</p>
            </a>
          );
        })}
      </div>
    </main>
  );
}
