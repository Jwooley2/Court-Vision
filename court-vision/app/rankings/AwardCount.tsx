import { awardCriteria, type Criterion, type RankingPlayer } from "../../lib/rankings";
import styles from "./rankings.module.css";

function seasonList(years: number[]) {
  return years.map((year) => `${year - 1}–${String(year % 100).padStart(2, "0")}`).join(", ");
}

export default function AwardCount({ player, metric, label, formatted }: {
  player: RankingPlayer;
  metric: Criterion;
  label: string;
  formatted: string;
}) {
  const seasons = player.awardSeasons?.[metric];
  const aggregate = metric === "totalAccolades" && player.values.totalAccolades !== null && player.awardSeasons;
  if (!aggregate && seasons === undefined) return <>{formatted}</>;
  const groups = aggregate
    ? [{ key: "elite" as const, label: "All-NBA selections" }, ...awardCriteria]
        .map(({ key, label: name }) => ({ name, years: aggregate[key] ?? [] }))
        .filter(({ years }) => years.length > 0)
    : [];
  return (
    <details className={styles.awardCount}>
      <summary aria-label={`${formatted}: show ${label} breakdown`}>{formatted}</summary>
      {aggregate ? (
        groups.length ? <ul>{groups.map(({ name, years }) => <li key={name}><strong>{name} ({years.length}):</strong> {seasonList(years)}</li>)}</ul>
          : <p>No individual NBA awards in the reviewed record.</p>
      ) : seasons?.length ? <p><strong>NBA seasons:</strong> {seasonList(seasons)}</p> : <p>No awards in the reviewed record.</p>}
    </details>
  );
}
