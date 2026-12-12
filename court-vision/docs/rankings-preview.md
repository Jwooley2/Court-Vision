# Custom Rankings preview

The Rankings route reads the existing player roster and the same reviewed career lines as player profiles. It makes no writes and needs no new infrastructure, sources, or accounts.

Fans choose 0–5 weights. A player's value in each selected metric is divided by the roster leader's value, then all selected metrics are combined using a weighted average. All-zero metrics contribute zero equally. Scores are rounded to one decimal before assigning ties. Metrics with a missing or invalid value are not treated as zero; see the separate partial-score rules below. A verified zero counts. The introductory weights are a starter, not a Court Vision rating. Presets let users see the result of changing a philosophy, and active criteria can be inspected for each player.

This is a draft methodology, not a published decision. Review on the 12-player snapshot before releasing with the fuller roster. Check playoff-only vs. championships-only ordering, zero vs. missing, keyboard controls, and phone contrast/overflow. Profile updates and simulations are outside this change.

## Longevity and selectable accolades

NBA seasons played and unique All-NBA seasons are independent scoring controls. The optional minimum number of All-NBA seasons is an eligibility filter, not an extra weight. First, Second, or Third Team counts the same, once per season. This is recognition-based, not a reconstruction of the top 25 or a measure of equal opportunity across eras. See the [NBA All-NBA team archive](https://www.nba.com/news/history-all-nba-teams).

Each selected individual award has its own weight; deselecting sets it to zero weight. Championships stay with career criteria. All-NBA selections appear only under longevity and there is no duplicate aggregate accolade criterion. Counts come from dated NBA events and use the reviewed career cutoff. Unchecked awards have no effect. If an award did not exist during a player's career or award history has not been checked, use an unavailable value, not a zero. Add new player award coverage to the reviewed cohort only after reconciling the dated records and verified absences against authoritative award histories. Partial-era results are not adjusted for opportunity. Sources: [NBA award histories](https://www.nba.com/news/history-all-time-awards), [NBA record book](https://cdn.nba.com/manage/2026/10/2026-27-NBA-Guide_v2.pdf).

Manual lists, saved weights, and any changes to production are outside this revision.

## Preset mixes

Postseason Performance weights playoff points per game, playoff true shooting, and Finals MVPs. Defense Matters weights blocks, steals and All-Defensive selections, so incomplete defensive records can put historical players in the partial-score section. Run the Offense emphasizes assists with scoring and efficiency; Built to Last emphasizes All-NBA seasons with career seasons played. All mixes are editable starting points, not official ratings.

Total Accolades is the raw count of dated individual NBA honors covered by the profile standard, including All-NBA selections and recognized statistical titles. It excludes championships and non-NBA awards and counts alternate names for the same honor only once. Selecting an individual award or an All-NBA weight disables the aggregate automatically. The formula also excludes overlapping aggregate weights if passed an inconsistent set. Different eras provided different opportunities to earn awards.

## Ranking with incomplete stats

Full matches appear first. If a player lacks some selected data, score them over the available weights only, still using the same roster-wide benchmarks. Their place number continues after the number of complete entries, not the last printed rank (complete scores can tie). Partial scores are sorted separately, by score then by covered weight, name and ID. Players with no available criteria do not get an invented score. A known failure to meet the optional All-NBA minimum remains ineligible; an unknown All-NBA count is flagged as unverified and can only appear below the full list. The divider explains that partial and full scores are not directly comparable.

## Defensive preset, award details, and private presets

Defense Matters weighs DPOY at 5, blocks and All-Defense at 4, steals and both statistical title counts at 3, and total rebounds at 1 since they include offense. Award counts in the ranking breakdown expand into the underlying NBA seasons; the aggregate expands by award category. Counts and breakdowns use the same audited events.

Named custom presets save the active weights and the optional All-NBA minimum in the current browser. They are not synced, shared, or published. The versioned format validates names, criteria, and weights on reload. Account-backed storage and an explicit public-sharing action are separate future work.
