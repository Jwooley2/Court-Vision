import Link from "next/link";
import { notFound } from "next/navigation";
import { readPlayerProfile } from "@/lib/player-data";
import { JORDAN_EXTERNAL_ID } from "@/lib/jordan-career";
import JordanCareerPanel from "./JordanCareerPanel";
import SeasonStatsTable, { PlayerSeason } from "./SeasonStatsTable";

function formatStat(value: number | string | null | undefined, decimals = 1) {
  if (value === null || value === undefined) return "—";
  return Number(value).toFixed(decimals);
}

function formatPercent(value: number | string | null | undefined) {
  if (value === null || value === undefined) return "—";
  return `${(Number(value) * 100).toFixed(1)}%`;
}

type PlayerAccolade = {
  id: number;
  league: string | null;
  accolade_type: string;
  accolade_name: string;
  result: string | null;
  season_year: number | null;
  season_label: string | null;
  team: string | null;
  is_major: boolean | null;
  notes: string | null;
};

const ACCOLADE_TYPE_LABELS: Record<string, string> = {
  championship: "Championships",
  finals_mvp: "Finals MVPs",
  mvp: "MVPs",
  defensive_award: "Defensive Awards",
  rookie_award: "Rookie Honors",
  all_nba: "All-NBA",
  all_defense: "All-Defense",
  all_star: "All-Star",
  statistical_title: "Statistical Titles",
  skill_contest: "Skill Contests",
  anniversary_team: "Anniversary Teams",
  hall_of_fame: "Hall of Fame",
  international: "International",
  college: "College",
  other: "Other Honors",
};

const ACCOLADE_GROUP_ORDER = [
  "Championships",
  "Finals MVPs",
  "MVPs",
  "Defensive Awards",
  "All-NBA",
  "All-Defense",
  "All-Star",
  "Statistical Titles",
  "Rookie Honors",
  "Hall of Fame",
  "Anniversary Teams",
  "International",
  "College",
  "Skill Contests",
  "Other Honors",
];

function countAccolades(
  accolades: PlayerAccolade[],
  accoladeName: string,
  result?: string
) {
  return accolades.filter((accolade) => {
    const nameMatches = accolade.accolade_name === accoladeName;
    const resultMatches = result === undefined || accolade.result === result;

    return nameMatches && resultMatches;
  }).length;
}

function groupAccolades(
  accolades: PlayerAccolade[]
): Array<[string, PlayerAccolade[]]> {
  const grouped: Record<string, PlayerAccolade[]> = {};

  for (const accolade of accolades) {
    const groupName =
      ACCOLADE_TYPE_LABELS[accolade.accolade_type] || "Other Honors";

    if (!grouped[groupName]) {
      grouped[groupName] = [];
    }

    grouped[groupName].push(accolade);
  }

  return ACCOLADE_GROUP_ORDER.map(
    (groupName): [string, PlayerAccolade[]] => [
      groupName,
      grouped[groupName] || [],
    ]
  ).filter(([, groupItems]) => groupItems.length > 0);
}

function formatAccoladeDetails(accolade: PlayerAccolade) {
  const details = [
    accolade.result,
    accolade.season_label,
    accolade.team,
    accolade.league,
  ].filter(Boolean);

  return details.join(" • ");
}

export default async function PlayerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const profile = await readPlayerProfile(id);
  if (!profile) notFound();
  const { player, careerStats, accolades, seasons } = profile;

  const isJordan = player.external_id === JORDAN_EXTERNAL_ID;
  const typedAccolades = (accolades || []) as PlayerAccolade[];
  const groupedAccolades = groupAccolades(typedAccolades);
  const typedSeasons = (seasons || []) as PlayerSeason[];

  const accoladeHighlights = [
    {
      label: "Championships",
      value: countAccolades(typedAccolades, "NBA Champion"),
    },
    {
      label: "Finals MVPs",
      value: countAccolades(typedAccolades, "NBA Finals MVP"),
    },
    {
      label: "MVPs",
      value: countAccolades(typedAccolades, "NBA MVP"),
    },
    {
      label: "All-NBA 1st Team",
      value: countAccolades(typedAccolades, "All-NBA", "First Team"),
    },
    {
      label: "All-Defense 1st Team",
      value: countAccolades(
        typedAccolades,
        "NBA All-Defensive Team",
        "First Team"
      ),
    },
    {
      label: "All-Star",
      value: countAccolades(typedAccolades, "NBA All-Star"),
    },
    {
      label: "Scoring Titles",
      value: countAccolades(typedAccolades, "NBA Scoring Champion"),
    },
    {
      label: "Steals Titles",
      value: countAccolades(typedAccolades, "NBA Steals Leader"),
    },
  ];

  return (
    <main style={{ padding: "2rem", fontFamily: "Arial, sans-serif" }}>
      <Link href="/players">← Back to Players</Link>

      <h1 style={{ fontSize: "3rem", marginTop: "1rem" }}>
        {player.name}
      </h1>

      <p style={{ color: "var(--text-secondary)", marginBottom: "2rem" }}>
        {player.position} • {player.era}
      </p>

      {isJordan && (
        <p className="mb-8 max-w-2xl leading-relaxed">
          Left off his high school varsity team as a sophomore, Michael Jordan
          took rejection personally and made the basketball world pay for it.
          Fueled by an insatiable hunger to win and a ruthless competitive spirit,{" "}
          <strong>“Air Jordan”</strong> became the most feared man on the
          hardwood. Six championships, six Finals MVPs, and countless shattered
          dreams later, <strong>“His Airness”</strong> wasn’t just a legend.
          He was the standard by which greatness would be judged.
        </p>
      )}

      {(typedAccolades.length === 0 || (!isJordan && (!careerStats || typedSeasons.length === 0))) && (
        <p role="status">
          This profile is incomplete. Unavailable data is shown as —; it does not mean zero.
        </p>
      )}

      {isJordan ? <JordanCareerPanel /> : (
        <>
          <section style={{ marginBottom: "2rem" }}>
            <h2>Career Stats</h2>

            <p>Games Played: {careerStats?.games_played ?? "—"}</p>
            <p>Seasons Played: {careerStats?.seasons_played ?? "—"}</p>

            <p>PPG: {formatStat(careerStats?.career_ppg)}</p>
            <p>RPG: {formatStat(careerStats?.career_rpg)}</p>
            <p>APG: {formatStat(careerStats?.career_apg)}</p>
            <p>SPG: {formatStat(careerStats?.career_spg)}</p>
            <p>BPG: {formatStat(careerStats?.career_bpg)}</p>
          </section>

          <section style={{ marginBottom: "2rem" }}>
            <h2>Efficiency</h2>

            <p>FG%: {formatPercent(careerStats?.career_fg_pct)}</p>
            <p>3PT%: {formatPercent(careerStats?.career_3p_pct)}</p>
            <p>FT%: {formatPercent(careerStats?.career_ft_pct)}</p>
            <p>TS%: {formatPercent(careerStats?.career_ts_pct)}</p>
          </section>

          <section style={{ marginBottom: "2rem" }}>
            <h2>Advanced Stats</h2>

            <p>PER: {formatStat(careerStats?.career_per, 2)}</p>
            <p>Win Shares: {formatStat(careerStats?.career_ws, 2)}</p>
            <p>BPM: {formatStat(careerStats?.career_bpm, 2)}</p>
            <p>VORP: {formatStat(careerStats?.career_vorp, 2)}</p>
          </section>

          <SeasonStatsTable seasons={typedSeasons} />
        </>
      )}

      <section style={{ marginBottom: "2rem" }}>
        <h2>Accolade Summary</h2>
        <p>Counts reflect recorded accolades and may be incomplete.</p>

        <div
          style={{
            display: "grid",
            gap: "1rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          }}
        >
          {accoladeHighlights.map((highlight) => (
            <div
              key={highlight.label}
              style={{
                border: "1px solid var(--border)",
                borderRadius: "12px",
                padding: "1rem",
                background: "var(--surface)",
                color: "var(--text-primary)",
              }}
            >
              <p style={{ margin: 0, color: "var(--text-secondary)" }}>{highlight.label}</p>
              <p style={{ margin: 0, fontSize: "1.75rem", fontWeight: "bold" }}>
                {typedAccolades.length > 0 ? highlight.value : "—"}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Career Accolades</h2>

        {groupedAccolades.length === 0 ? (
          <p>Accolade data is not available for this profile yet.</p>
        ) : (
          groupedAccolades.map(
            ([groupName, groupItems]: [string, PlayerAccolade[]]) => {
              const title = `${groupName} (${groupItems.length})`;
              const list = (
                <ul>
                  {groupItems.map((accolade) => (
                    <li key={accolade.id}>
                      <strong>{accolade.accolade_name}</strong>
                      {formatAccoladeDetails(accolade)
                        ? ` — ${formatAccoladeDetails(accolade)}`
                        : ""}
                    </li>
                  ))}
                </ul>
              );
              return isJordan ? (
                <details key={groupName} className="mb-3">
                  <summary className="cursor-pointer font-semibold">{title}</summary>
                  {list}
                </details>
              ) : (
                <div key={groupName} style={{ marginBottom: "1.5rem" }}>
                  <h3>{title}</h3>
                  {list}
                </div>
              );
            }
          )
        )}
      </section>
    </main>
  );
}