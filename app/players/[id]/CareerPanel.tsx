"use client";

import { useState } from "react";
import { averageFor, type CareerProfile } from "@/lib/career-line";

const statFields = [
  ["Points", "points"],
  ["Rebounds", "rebounds"],
  ["Assists", "assists"],
  ["Steals", "steals"],
  ["Blocks", "blocks"],
] as const;

const shootingFields = [
  ["FG%", "fgPct"],
  ["3PT%", "threePct"],
  ["FT%", "ftPct"],
  ["TS%", "tsPct"],
] as const;

const totalsFormat = new Intl.NumberFormat("en-US");

export default function CareerPanel({ profile }: { profile: CareerProfile }) {
  const [mode, setMode] = useState<"regular" | "playoffs">("regular");
  const line = profile[mode];
  const regular = mode === "regular";
  const statsSource = regular ? profile.statsSource : profile.playoffSource ?? profile.statsSource;

  return (
    <section aria-labelledby="career-stats-heading" className="mb-8 max-w-3xl">
      <h2 id="career-stats-heading">Career Stats</h2>
      <div role="group" aria-label="Career stats period" className="my-3 flex flex-wrap gap-2">
        {([["regular", "Regular Season"], ["playoffs", "Playoffs"]] as const).map(([key, label]) => {
          const active = mode === key;
          return (
            <button key={key} type="button" aria-pressed={active} onClick={() => setMode(key)}
              className="cursor-pointer min-h-11 rounded-lg px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                backgroundColor: active ? "var(--accent)" : "var(--surface)",
                color: active ? "var(--button-text)" : "var(--text-primary)",
                border: `1px solid var(${active ? "--accent" : "--text-secondary"})`,
              }}>
              {label}
            </button>
          );
        })}
      </div>
      {profile.scope && <p className="mb-3 text-sm" style={{ color: "var(--text-secondary)" }}>{profile.scope}</p>}
      {!line ? (
        <p role="status" style={{ color: "var(--text-secondary)" }}>
          {regular ? "Regular-season" : "Playoff"} career stats haven’t been verified for this profile yet.
        </p>
      ) : (<>
        <p role="status" className="mb-3" style={{ color: "var(--text-secondary)" }}>
          {regular ? "Regular season" : "Playoffs"}: {line.games === null ? "—" : totalsFormat.format(line.games)} games
          {" · "}{line.seasons ?? "—"} {regular ? "seasons" : "postseasons"}
        </p>

        <table className="w-full max-w-md border-collapse text-left">
          <caption className="sr-only">{regular ? "Regular season" : "Playoff"} career averages and totals</caption>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)" }}>
              <th scope="col" className="py-2 pr-3">Stat</th>
              <th scope="col" className="py-2 pr-3">Per game</th>
              <th scope="col" className="py-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {statFields.map(([label, key]) => (
              <tr key={key} style={{ borderBottom: "1px solid var(--border)" }}>
                <th scope="row" className="py-2 pr-3 font-normal">{label}</th>
                <td className="py-2 pr-3">{averageFor(line, key)?.toFixed(1) ?? "—"}</td>
                <td className="py-2">{line[key] === null ? "—" : totalsFormat.format(line[key])}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl aria-label="Career shooting percentages" className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          {shootingFields.map(([label, key]) => (
            <div key={key} className="flex gap-2">
              <dt style={{ color: "var(--text-secondary)" }}>{label}</dt>
              <dd className="font-semibold">{line[key] === null ? "—" : `${line[key].toFixed(1)}%`}</dd>
            </div>
          ))}
        </dl>

        {(statFields.some(([, key]) => line[key] === null || averageFor(line, key) === null) || shootingFields.some(([, key]) => line[key] === null)) && <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
          Dashes mean a career figure is unavailable or doesn’t apply, not zero.
        </p>}

      </>)}
      {(statsSource || profile.seasonSource) && (
        <p className="mt-3 text-sm" style={{ color: "var(--text-secondary)" }}>
          {statsSource && <>Career figures cross-checked with <a className="underline" href={statsSource}>NBA.com</a>. </>}
          {profile.seasonSource && <><a className="underline" href={profile.seasonSource}>See full season-by-season stats on Basketball-Reference</a>.</>}
        </p>
      )}
      {!regular && profile.playoffShootingSource && (
        <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
          Playoff shooting totals: <a className="underline" href={profile.playoffShootingSource}>DatabaseBasketball</a>.
        </p>
      )}
      {profile.sourceCredits?.[regular ? "regular" : "playoffs"]?.length ? (
        <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
          Career data: {profile.sourceCredits[regular ? "regular" : "playoffs"]!.map((credit, index) => (
            <span key={credit.url}>{index > 0 ? "; " : ""}<a className="underline" href={credit.url}>{credit.label}</a>{credit.licenseUrl && <> (<a className="underline" href={credit.licenseUrl}>{credit.licenseLabel}</a>)</>}</span>
          ))}. Averages and percentages calculated by Court Vision.
        </p>
      ) : null}
      {profile.dataSource && (
        <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
          Career data: <a className="underline" href={profile.dataSource}>{profile.dataSourceLabel ?? "DatabaseBasketball"}</a>{profile.dataSourceLicense && <> (<a className="underline" href={profile.dataSourceLicense}>{profile.dataSourceLicenseLabel ?? "CC BY 4.0"}</a>; career averages and percentages calculated by Court Vision)</>}.
          {!regular && profile.playoffAssistCorrectionSource && <> Playoff assists confirmed with <a className="underline" href={profile.playoffAssistCorrectionSource}>Associated Press reporting</a>.</>}
          {!regular && profile.playoffDefenseCorrectionSource && <> Playoff steals and blocks confirmed with <a className="underline" href={profile.playoffDefenseCorrectionSource}>the official record book</a>.</>}
          {regular && profile.regularDefenseCorrectionSource && <> Career blocks confirmed with <a className="underline" href={profile.regularDefenseCorrectionSource}>NBA team records</a>.</>}
          {regular && profile.regularReboundsCredit && <> Regular-season rebounds calculated by <a className="underline" href={profile.regularReboundsCredit.url}>{profile.regularReboundsCredit.label}</a> (<a className="underline" href={profile.regularReboundsCredit.licenseUrl}>{profile.regularReboundsCredit.licenseLabel}</a>).</>}
          {regular && profile.regularCorrectionSource && <> Regular-season rebounds confirmed with the <a className="underline" href={profile.regularCorrectionSource}>Naismith Hall of Fame</a>.</>}
        </p>
      )}
    </section>
  );
}
