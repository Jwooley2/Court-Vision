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

## December 27, 2026: graded positional versatility (revision to preview)

Jake requested primary and genuinely co-primary positions without a positional penalty, with partial credit for less familiar positions. The position-fit component remains capped at 15 points but is no longer binary. Each filled slot earns 3 times its role credit:

| Role | Fit credit | Slot points | Deduction from max |
| --- | ---: | ---: | ---: |
| Core / shared primary | 100% | 3.0 | 0.0 |
| Documented secondary | 80% | 2.4 | 0.6 |
| Documented limited | 60% | 1.8 | 1.2 |
| Other, not yet verified | 40% provisional | 1.2 | 1.8 |

These percentages are **Court Vision design judgments**, not positional playing-time fractions, measured efficiency or a verdict on the player's ability to play a position. Core can include a genuinely established additional primary/major career role. Secondary covers recurring or substantial periods in another role; limited covers isolated starts, brief stretches, or other limited documented professional role experience (explicitly distinguish ABA from NBA, no non-NBA stat import). Unreviewed positions retain provisional credit; this does not claim the player never played that spot. Missing all listed/reviewed positions still makes a grade unavailable, not zero. Original career statistical values, production/role weights, balance, thresholds and saved five picks remain unchanged. Changing slots may also change the independent role-weighted production score, even where both slots earn full position-fit credit. No player database or simulator changes.

The builder now includes documented roles in its default position filter and displays core/secondary/limited role labels. The existing "Show all positions" option still allows any player anywhere. The team dynamic uses actual role tiers, and the collapsed math displays each slot's points and source where reviewed. The single-letter grade remains visible without expanding anything.

**Review process:** `lib/position-fit.ts` contains a small, stable-identity keyed, sourced set of 17 existing players' role extensions. The remaining 10 retain their established profile label and are provisional in other slots. Do not interpret missing additional role evidence as no experience; add a source-backed classification to this file as each player is reviewed/imported. No positional-minute percentages are invented or copied from external datasets. Review the grades and thresholds after broader coverage. A few examples:

- LeBron: SF/PF core, PG/SG secondary, C limited. [Lakers positionless basketball](https://www.nba.com/lakers/news/180929-lakers-committed-positionless-basketball), [Vogel on championship point guard and center](https://www.nba.com/game/0022100685), [BRef rookie SG and career positions](https://www.basketball-reference.com/players/j/jamesle01.html), [NBA starts at center](https://www.nba.com/game/0022100511).
- Duncan: PF/C core (NBA team's [retirement coverage](https://www.nba.com/news/unspoken-bond-between-duncan-popovich-revealed-jersey-retirement-ceremony), [BRef position check](https://www.basketball-reference.com/players/d/duncati01.html)).
- West: PG/SG core ([career verification](https://www.basketball-reference.com/players/w/westje01.html), [Hall of Fame SG award](https://www.hoophall.com/news/naismith-basketball-hall-of-fame-announces-preseason-watch-list-for-the-2027-mens-and-womens-shooting-guard-of-the-year-awards)).
- Carter: SG/SF core, PF secondary ([Nets guard/forward](https://www.nba.com/nets/news/carter121704.html), [Kings SF](https://www.nba.com/kings/blog/get-know-vince-carter), [BRef positions](https://www.basketball-reference.com/players/c/cartevi01.html)).
- Jordan: SG core, SF secondary, PG limited (Washington role and contemporaneous 1989 point-guard reporting). Magic: PG core and other documented limited roles, including center in the 1980 Finals. Moses's limited PF note is specifically early ABA experience and does not modify NBA-only statistics.

## December 27, 2026: scouting-style team dynamic (third preview revision)

Jake clarified that the always-visible summary should creatively imagine how the team might operate, not restate the formula. The new rule-based scouting writer (`lib/lineup-scouting.ts`) uses the five selected players' career scoring, rebounding and assists plus documented role assignments. It builds a hypothetical game plan around complementary creators, scoring outlets and rebounders, identifies a plausible matchup question and, where relevant, acknowledges limited/unverified role experiments. It handles tied/zero inputs without inventing a leader or claiming chemistry. A near-balanced lineup gets a question about managing touches rather than a manufactured large statistical weakness.

The summary is conditional basketball analysis, not a prediction of game outcomes, defensive effectiveness, spacing, or measured chemistry. No extra metrics, AI API calls, money, or scoring changes. The explicit formula, per-slot fit evidence and largest point deduction remain inside the collapsed math. The summary updates on each lineup change; incomplete/missing-data lineups remain ungraded. This supersedes only the visible narrative rules in the earlier two preview revisions, not the agreed versatile fit formula.
