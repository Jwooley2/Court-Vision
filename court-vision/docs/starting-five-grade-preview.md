# Starting Five lineup grade

Draft rubric for founder review. Produces one color-coded letter (F, D, C, B, A, S, S+) for five distinct picks. Only the lineup’s earned grade is displayed; the explanation is optional. The letter is an evaluation of the lineup on three limited dimensions, not a percentage of player quality, cross-era proof, or a simulated game result.

- Production (55 points): mean of position-weighted player career points, rebounds and assists per game, scaled against fixed 30/13/10 targets, capped per input at one. PG 35/10/55; SG 60/15/25; SF 50/25/25; PF 40/45/15; C 35/55/10.
- Balance (30): equal-weight mean of the three lineup averages divided by 24/9/6 targets, capped per input.
- Position fit (15): fraction of picks in a position listed in the current roster. The builder still accepts an out-of-position pick. This is a bonus based on listed positions, not a judgment about real-world versatility.
- Thresholds: F below 50, D 50, C 60, B 69, A 78, S 85, S+ 89. These are design choices, not percentiles. In the 15-player preview snapshot, S+ is attainable even with all five players in listed positions, but that roster skews heavily toward legends. Recheck distribution as the roster grows before implying broad coverage.
- Pending on a partial lineup; no grade if a selected player lacks a needed career input or listed position. The core fields cover older eras better than steals/blocks; this draft does not adjust for pace or claim to measure defense, chemistry, spacing, or playoff performance.

The existing browser-local lineup remains the source of truth, keyed by stable player identifiers. Grade is computed on demand and not stored with picks. A future simulator can accept those same IDs/slots, but will need a separately approved simulation method. No changes to the Simulator, database, Rankings, or Compare in this branch.


## December 27, 2026: team-dynamic summary (preview)

The letter, formula, weights, thresholds, inputs and missing-data rules are unchanged. After five distinct players with complete grade inputs are picked, a deterministic client-side summary appears below the letter. It names the leaders (or co-leaders) in career scoring, rebounding and assists, describes the biggest shortfall among the three capped team-average target ratios, identifies listed-position fit, and explains which component lost the most points (maximums 55/30/15 minus earned points, including ties). Full-credit lineups explicitly say so. All-equal inputs do not invent leaders. A partial or ungradable lineup receives no summary. No new AI service, cost, data access, or simulator dependency.

The team description is limited to recorded career averages and assigned slots; it does not infer chemistry, defense, spacing, or predicted game results. "How we graded it" and "Show me the math" remain collapsed by default.
