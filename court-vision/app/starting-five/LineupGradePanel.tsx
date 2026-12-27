import type { LineupGrade } from "../../lib/lineup-grade";
import styles from "./starting-five.module.css";

export default function LineupGradePanel({ grade }: { grade: LineupGrade }) {
  return (
    <section className={styles.grade} aria-labelledby="lineup-grade-title">
      <div className={styles.gradeHeader}>
        <h3 id="lineup-grade-title">Lineup grade</h3>
        <div className={styles.gradeStatus} role="status">
          {grade.status === "graded" ? (
            <span className={styles.gradeBadge} data-color={grade.tier[2]}>
              <span className={styles.sr}>Grade </span>{grade.tier[0]}
            </span>
          ) : grade.status === "incomplete" ? (
            <p>Fill all five spots to see your grade.</p>
          ) : (
            <p>Not graded yet. Career stats or positions are missing for {grade.names.join(", ")}.</p>
          )}
        </div>
      </div>
      {grade.status === "graded" && (
        <div className={styles.teamSummary} aria-live="polite">
          <h4>Team dynamic</h4>
          <p>{grade.summary}</p>
          <small>Based on career production and listed positions, not a prediction of chemistry or wins.</small>
        </div>
      )}
      <details className={styles.gradeDetails}>
        <summary>How we graded it</summary>
        <dl>
          <div><dt>Production · 55%</dt><dd>Career points, rebounds and assists per game, weighted by the position you picked.</dd></div>
          <div><dt>Balance · 30%</dt><dd>How well the five cover scoring, rebounding and playmaking together.</dd></div>
          <div><dt>Position fit · 15%</dt><dd>Players can play anywhere, but matching a listed position helps the grade.{grade.status === "graded" && ` This lineup has ${grade.positionFits} of 5 in a listed position.`}</dd></div>
        </dl>
        <p>This is a lineup-building grade, not a win prediction. It does not measure defense, chemistry, or pace by era. Missing data is never counted as zero.</p>
        <details>
          <summary>Show me the math</summary>
          <p>Production compares each player with fixed targets of 30 points, 13 rebounds and 10 assists per game. Each comparison is capped at its target. The slot weights below are listed in points / rebounds / assists order.</p>
          <p>PG 35/10/55 · SG 60/15/25 · SF 50/25/25 · PF 40/45/15 · C 35/55/10.</p>
          <p>Balance uses the average across your five, split equally between fixed targets of 24 points, 9 rebounds and 6 assists. Position fit is the fraction of slots that match a listed position.</p>
          {grade.status === "graded" && <p>For this five: {grade.components[0].toFixed(1)} of 55 for production, {grade.components[1].toFixed(1)} of 30 for balance, and {grade.components[2].toFixed(1)} of 15 for fit.</p>}
          <p>Final score = production + balance + position fit. F &lt; 50; D ≥ 50; C ≥ 60; B ≥ 69; A ≥ 78; S ≥ 85; S+ ≥ 89. Grade cutoffs are fixed. Adding players to the roster does not change your grade.</p>
          <p>The team summary uses the same career averages and listed positions. It identifies the statistical leaders, the biggest team-average shortfall, the positional matches, and the largest deduction from the three maximum component scores (55, 30, 15). No AI-generated guesses or extra scoring criteria are used.</p>
        </details>
      </details>
    </section>
  );
}
