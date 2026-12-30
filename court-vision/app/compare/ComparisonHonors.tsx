import { comparisonAwards, comparisonValue, comparisonLeader, awardPairWidths, type ComparisonPlayer } from "../../lib/player-comparison";
import styles from "./compare.module.css";

const headline = ["titles", "mvps", "finalsMvps", "dpoys"] as const;
const groups = [
  { title: "Career honors", keys: ["totalAccolades", "elite", "allDefense", "allStar", "rookie", "allRookie"] },
  { title: "Statistical titles", keys: ["scoringTitles", "reboundingTitles", "assistTitles", "stealsTitles", "blocksTitles"] },
] as const;

type Award = typeof comparisonAwards[number]["key"];

export default function ComparisonHonors({ left, right }: { left: ComparisonPlayer; right: ComparisonPlayer }) {
  const headers = <thead><tr><th scope="col">Honor</th><th scope="col" data-side="left">{left.name}</th><th scope="col" data-side="right">{right.name}</th></tr></thead>;
  const columns = <colgroup><col className={styles.labelColumn} /><col /><col /></colgroup>;
  function row(key: Award, featured = false) {
    const label = comparisonAwards.find((item) => item.key === key)?.label ?? key;
    const widths = featured ? awardPairWidths(left.awards[key],right.awards[key]) : null;
    const leader = comparisonLeader(left.awards[key], right.awards[key], "count");
    return <tr key={key}>
      <th scope="row">{label}</th>
      {([["left",left],["right",right]] as const).map(([side,p],i) => {
        const count = p.awards[key];
        const years = p.awardSeasons?.[key];
        const value = comparisonValue(count,"count");
        const leads = leader === side;
        return <td key={side} data-side={side} data-missing={count === null} data-leading={leads}>
          {count !== null && count > 0 && years?.length === count && key !== "totalAccolades" ?
            <details className={styles.awardDates} key={p.id}>
              <summary aria-label={`${p.name}, ${label}: ${value}.${leads ? " Higher value." : ""} Show award seasons`}>
                <span data-award-count>{value}</span>
              </summary>
              <p>{years.map((year) => `${year - 1}–${String(year % 100).padStart(2,"0")}`).join(", ")}</p>
            </details> : <span data-award-count aria-label={leads ? `${value}, higher value` : undefined}>{value}</span>}
          {widths && <span className={styles.awardBar} aria-hidden="true"><span style={{width:`${widths[i]}%`}} /></span>}
        </td>;
      })}
    </tr>;
  }

  return <section className={styles.panel} aria-labelledby="honors-title">
    <div className={styles.sectionTop}>
      <p className={styles.eyebrow}>NBA career résumé</p>
      <h2 id="honors-title">Honors &amp; accolades</h2>
      <p>Pick a count to see the seasons behind it. Green marks the higher verified count.</p>
    </div>
    <table className={styles.table} aria-label="Championships and major NBA awards">
      {columns}{headers}
      <tbody>{headline.map((key) => row(key,true))}</tbody>
    </table>
    <details className={styles.allHonors}>
      <summary>All-NBA, All-Star &amp; more</summary>
      <table className={styles.table} aria-label="More NBA honors and statistical titles">
        {columns}{headers}
        {groups.map(({title,keys}) => <tbody key={title}>
          <tr className={styles.groupHeading}><th scope="rowgroup" colSpan={3}>{title}</th></tr>
          {keys.map((key) => row(key))}
        </tbody>)}
      </table>
    </details>
    <div className={styles.notes}>
      <p>— means unavailable or not applicable. Individual accolades exclude NBA championships, exhibition honors, and awards outside the NBA.</p>
    </div>
  </section>;
}
