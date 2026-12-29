import Link from "next/link";
import { readPlayers } from "@/lib/player-data";
import { availablePlayingDecades, getPlayingDecades, parsePlayingDecade } from "@/lib/playing-decades";
import { additionalRoleLabel } from "@/lib/position-fit";
import { isPreviewFixtureMode } from "@/lib/preview-fixtures";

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
  external_id: string | null;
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
    decade?: string;
    era?: string; // Support older bookmarked filter links.
  }>;
}) {
  const { search, position, decade, era } = await searchParams;
  const fixtures = isPreviewFixtureMode();
  const playedIn = parsePlayingDecade(decade ?? era, fixtures);
  const decadeOptions = availablePlayingDecades(fixtures);
  const players = await readPlayers({ search, position, decade: playedIn });

  return (
    <section className="players-page" aria-labelledby="players-title">
      <h1 id="players-title" className="players-directory-title">
        Players
      </h1>

      <p style={{ marginBottom: "2rem", color: "var(--text-secondary)" }}>
        Search and explore the Court Vision player database.
      </p>

      <form
        action="/players"
        aria-describedby="playing-decades-help"
        className="players-filters"
      >
        <input
          type="text"
          name="search"
          aria-label="Search players"
          placeholder="Search players..."
          defaultValue={search || ""}
          className="players-search-box"
          style={filterStyle}
        />

        <select
          name="position"
          aria-label="Filter by primary position"
          defaultValue={position || ""}
          style={filterStyle}
        >
          <option value="">All Primary Positions</option>
          <option value="PG">Point Guard</option>
          <option value="SG">Shooting Guard</option>
          <option value="SF">Small Forward</option>
          <option value="PF">Power Forward</option>
          <option value="C">Center</option>
        </select>

        <label className="flex flex-col gap-1 text-sm">
          <span style={{ color: "var(--text-secondary)" }}>Played in</span>
          <select
            name="decade"
            defaultValue={playedIn ?? ""}
            style={filterStyle}
          >
            <option value="">Any decade</option>
            {decadeOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>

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

        {(search || position || playedIn) && (
          <Link
            href="/players"
            className="players-clear"
          >
            Clear filters
          </Link>
        )}
      </form>

      <p id="playing-decades-help" className="mb-5 text-sm" style={{ color: "var(--text-secondary)" }}>
        Players appear in every decade they played NBA games. The position filter uses their primary position.
      </p>
      <p style={{ marginBottom: "1rem", color: "var(--text-secondary)" }}>
        Showing {players?.length || 0} player
        {players?.length === 1 ? "" : "s"}
        {search ? ` for "${search}"` : ""}
        {position ? ` (${position})` : ""}
        {playedIn ? ` who played in the ${playedIn}` : ""}
      </p>

      {players.length === 0 && (
        <p>No players match these filters. <Link className="underline" href="/players">See all players</Link>.</p>
      )}
      <div
        style={{
          display: "grid",
          gap: "1rem",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))",
        }}
      >
        {players?.map((player) => {
          const typedPlayer = player as PlayerWithCareerStats;
          const careerStats = getCareerStats(typedPlayer);
          const decades = getPlayingDecades(typedPlayer.external_id, fixtures);
          const otherRoles = additionalRoleLabel(typedPlayer.external_id, typedPlayer.position);

          return (
            <Link
              key={typedPlayer.id}
              href={`/players/${typedPlayer.id}`}
              prefetch={false}
              data-cv-player-select
              style={{
                display: "block",
                border: typedPlayer.hall_of_fame === true ? "1px solid var(--gold)" : "1px solid var(--border)",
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

              <p style={{ color: "var(--text-secondary)" }}>
                <strong style={{ color: "var(--text-primary)" }}>{typedPlayer.position ?? "Position not listed"}</strong>{typedPlayer.era ? ` · Signature era: ${typedPlayer.era}` : ""}
              </p>
              {otherRoles && <p className="players-other-roles"><span>Other roles:</span> {otherRoles}</p>}
              <p style={{ marginBottom: "1rem", color: "var(--text-secondary)" }}>
                {decades.length > 0 ? `Played in: ${decades.join(" · ")}` : "Played in: not yet verified"}
              </p>

              <p>
                {formatStat(careerStats?.career_ppg)} PPG /{" "}
                {formatStat(careerStats?.career_rpg)} RPG /{" "}
                {formatStat(careerStats?.career_apg)} APG
              </p>

              <p>
                {typedPlayer.championships} Championships • {typedPlayer.mvps} MVPs
              </p>

              <p>Hall of Fame: {typedPlayer.hall_of_fame === true ? "Yes" : typedPlayer.hall_of_fame === false ? "No" : "Not yet verified"}</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
