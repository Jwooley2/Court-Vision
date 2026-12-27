import Link from "next/link";
import { notFound } from "next/navigation";
import { readPlayerProfile } from "@/lib/player-data";
import { additionalRoleLabel, additionalRoles } from "@/lib/position-fit";
import { getCareerProfile } from "@/lib/profile-career";
import { getProfileIdentity, nbaAccoladeCategories, nbaAccoladeCount } from "@/lib/player-profile-summary";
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
    accolade.season_label || accolade.season_year,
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

  const identity = getProfileIdentity(player.external_id);
  const otherRoles = additionalRoleLabel(player.external_id, player.position);
  const roleEvidence = additionalRoles(player.external_id, player.position);
  const championships = Math.max(nbaAccoladeCount(typedAccolades, "NBA Champion") ?? 0, Number(player.championships) || 0) || null;
  const individualAccolades = nbaAccoladeCategories.map(([label, name]) => ({
    label,
    value: nbaAccoladeCount(typedAccolades, name),
  }));
  const recordedTotal = individualAccolades.reduce((sum, { value }) => sum + (value ?? 0), 0);
  const accoladeHighlights = [
    { label: "Championships", value: championships },
    { label: "Total Individual NBA Accolades", value: recordedTotal || null },
    ...individualAccolades.map((entry) => entry.label === "MVPs"
      ? { ...entry, value: Math.max(entry.value ?? 0, Number(player.mvps) || 0) || null }
      : entry),
  ];

  return (
    <article className="players-page" aria-labelledby="player-title">
      <Link className="players-back" href="/players">← Back to Players</Link>

      <header className="my-4 max-w-3xl rounded-xl border p-4" style={{
        borderColor: player.hall_of_fame === true ? "var(--gold)" : "var(--border)",
        background: "var(--surface)",
      }}>
      <h1 id="player-title" className="players-profile-title">
        {player.name}
      </h1>

      <div className="players-position-block">
        <p style={{ color: "var(--text-secondary)" }}>
          <strong style={{ color: "var(--text-primary)" }}>{player.position ? `Primary position: ${player.position}` : "Position not listed"}</strong>{player.era ? ` · Signature era: ${player.era}` : ""}
        </p>
        {otherRoles && <>
          <p className="players-other-roles"><span>Other roles:</span> {otherRoles}</p>
          <details className="players-role-sources">
            <summary>Position references</summary>
            <p>Role labels reflect Court Vision’s documented career-role review, not measured playing-time percentages.</p>
            <ul>
              {roleEvidence.map(({slot, tier, note, url, league}) => <li key={slot}>
                <strong>{slot} ({tier}{league ? `, ${league}` : ""})</strong>: {note}{" "}
                <a href={url} target="_blank" rel="noreferrer">Reference</a>
              </li>)}
            </ul>
          </details>
        </>}
      </div>

      <dl className="flex flex-wrap gap-x-5 gap-y-2">
        {identity && <>
          <div><dt>{identity.currentTeam ? "Teams in career stats" : "NBA Teams"}</dt><dd>{identity.teams}</dd></div>
          <div><dt>Signature Jersey Numbers</dt><dd>{identity.jerseys}</dd></div>
          {identity.currentTeam && <div><dt>Current Team</dt><dd>{identity.currentTeam}</dd></div>}
        </>}
        <div><dt>NBA Seasons</dt><dd>{content.career.regular?.seasons ?? "—"}</dd></div>
        <div><dt>NBA Championships</dt><dd>{championships ?? "—"}</dd></div>
        {player.hall_of_fame === true && <div><dt>Hall of Fame</dt><dd>Inducted</dd></div>}
      </dl>
      </header>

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
        <p>Total Individual NBA Accolades counts recorded awards and selections in the categories below, plus NBA statistical titles. It excludes championships, Olympic and college honors, and exhibition or commemorative honors. A dash means no verified count is shown.</p>

        <div
          style={{
            display: "grid",
            gap: "1rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(160px, 100%), 1fr))",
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
                {highlight.value ?? "—"}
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
                  <summary className="players-accolade-toggle">{title}</summary>
                  {list}
                </details>
              );
            }
          )
        )}
      </section>
    </article>
  );
}