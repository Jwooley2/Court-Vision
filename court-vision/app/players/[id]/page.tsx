import Link from "next/link";
import { notFound } from "next/navigation";
import { readPlayerProfile } from "@/lib/player-data";
import { getCareerProfile } from "@/lib/profile-career";
import CareerPanel from "./CareerPanel";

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
  const { player, careerStats, accolades } = profile;

  const content = getCareerProfile(player.external_id, careerStats);
  const typedAccolades = (accolades || []) as PlayerAccolade[];
  const groupedAccolades = groupAccolades(typedAccolades);

  const accoladeHighlights = [
    {
      label: "Championships",
      value: Math.max(countAccolades(typedAccolades, "NBA Champion"), Number(player.championships) || 0),
    },
    {
      label: "Finals MVPs",
      value: countAccolades(typedAccolades, "NBA Finals MVP"),
    },
    {
      label: "MVPs",
      value: Math.max(countAccolades(typedAccolades, "NBA MVP"), Number(player.mvps) || 0),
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

      {content.bio && (
        <p className="mb-8 max-w-2xl leading-relaxed">
          {content.bio.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
            part.startsWith("**") ? <strong key={index}>{part.slice(2, -2)}</strong> : part
          )}
        </p>
      )}

      {(typedAccolades.length === 0 || content.career.regular === null) && (
        <p role="status">
          This profile is incomplete. Unavailable data is shown as —; it does not mean zero.
        </p>
      )}

      <CareerPanel profile={content.career} />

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
                {highlight.value > 0 ? highlight.value : "—"}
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
              return (
                <details key={groupName} className="mb-3">
                  <summary className="cursor-pointer font-semibold">{title}</summary>
                  {list}
                </details>
              );
            }
          )
        )}
      </section>
    </main>
  );
}