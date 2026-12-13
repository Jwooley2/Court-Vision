import styles from "./rankings.module.css";

export default function RankingMethod() {
  return <details id="ranking-method" className={`${styles.details} ${styles.method}`}>
    <summary>How rankings work</summary>
    <p>Your weights decide what matters. A 0 leaves a category out; a 4 gives it twice the influence of a 2. Since points, seasons, and awards use different units, we first compare each stat with the best verified value on the current Court Vision roster. Adding a player can change those benchmarks and your order.</p>
    <p>Players with every selected stat are ranked first. If a player is missing a stat, we use what’s available and list them below the divider. Missing isn’t zero. If nothing you weighted is available, we don’t rank that player. A known result below your All-NBA minimum is ineligible; an unverified minimum is flagged.</p>
    <p>Career totals are NBA regular season only. Each year with at least one All-NBA selection counts as one season. Total Accolades counts individual NBA honors, not championships, and does not count alongside its individual components. Check each player’s profile for stat sources and coverage.</p>
    <details className={styles.math}>
      <summary>Show me the math</summary>
      <p>For each weighted category, divide the player’s value by the highest verified value on the full roster (even if that leader is below your All-NBA minimum). Multiply that fraction by the category’s weight. If the roster maximum is zero, that category contributes zero. A verified zero still uses its weight.</p>
      <p><strong>Internal ranking value:</strong> 100 × sum of weighted fractions ÷ sum of available weights, rounded to one decimal. We use it to sort; it isn’t a grade.</p>
      <p><strong>Example:</strong> A player averages 9 rebounds and 6 assists. The roster highs are 12 and 10. With weights of 4 and 2, the calculation is 100 × [(9 ÷ 12 × 4) + (6 ÷ 10 × 2)] ÷ (4 + 2) = 70.0. If assists are unavailable, the result uses only rebounds and goes below the divider.</p>
      <p>Complete results that tie after rounding share a rank. Below the divider, ties use the greater sum of available weights first, then name. The All-NBA minimum filters eligibility separately from the weight.</p>
    </details>
  </details>;
}
