# Regular-season career totals — proposed production storage (NOT applied)

**Status: review-only.** The founder's career-only strategy explicitly excludes season-by-season imports.

The current preview uses two source-reviewed, read-only snapshot entries in `lib/career-totals.ts`. It renders them only when the stored `games_played` count exactly matches the source cutoff, so an active player's numbers are never silently mixed with a newer season. These two editorially maintained records are a temporary pilot, NOT a scalable publication strategy.

## Proposed database shape

The simplest mature model is to extend existing **one-row-per-player** `public.player_career_stats` with nullable cumulative NBA regular-season totals. Do **not** add season rows, duplicate existing career records, or restore old advanced stats.

```sql
-- REVIEW ONLY, do not run until an off-site backup and founder approval.
BEGIN;
ALTER TABLE public.player_career_stats
  ADD COLUMN IF NOT EXISTS points_total bigint,
  ADD COLUMN IF NOT EXISTS rebounds_total bigint,
  ADD COLUMN IF NOT EXISTS assists_total bigint,
  ADD COLUMN IF NOT EXISTS steals_total bigint,
  ADD COLUMN IF NOT EXISTS blocks_total bigint,
  ADD COLUMN IF NOT EXISTS field_goals_made bigint,
  ADD COLUMN IF NOT EXISTS field_goals_attempted bigint,
  ADD COLUMN IF NOT EXISTS three_pointers_made bigint,
  ADD COLUMN IF NOT EXISTS three_pointers_attempted bigint,
  ADD COLUMN IF NOT EXISTS free_throws_made bigint,
  ADD COLUMN IF NOT EXISTS free_throws_attempted bigint,
  ADD COLUMN IF NOT EXISTS totals_source_cutoff text,
  ADD COLUMN IF NOT EXISTS totals_verified_at timestamptz;
COMMIT;
```

After migration, use a guarded **update of only the corresponding existing one-player career record**, first capturing that record outside Supabase. Update must assert the player external ID, unchanged games count and frozen source cutoff, and `NULL` existing totals. Do not fabricate totals by multiplying per-game rates. Set values from verified official career totals, cross-check arithmetic (`PTS = 2*FGM + 3PM + FTM`) and games. Verification should confirm exactly 1 record/player updated, all unrelated records unchanged, and database-to-preview parity. Do not silently overwrite non-null existing totals. Prefer an idempotent dry-run and a complete SQL transaction with a failing guard if anything diverges.

After that migration is approved, retire the two-player code-side pilot and change the UI to read career totals from the database. Preserve the game-count/cutoff guard and distinct NBA official/statistical source URLs.

## Why the schema hasn't been applied yet

Court Vision is currently on **Supabase Free**, so no automatic full-database restore point has been confirmed. Review an **offsite database backup** and tested restoration procedure, then obtain the founder's **specific production migration/import approval** before executing any DDL or DML. Github version history is not a database backup. Do not purchase a paid plan or create a billable Supabase development branch without explicit approval.

## Data snapshot and sources (reviewed 2026-12-08)

| Player | Cutoff | GP | PTS | REB | AST | STL | BLK | FGM/FGA | 3PM/3PA | FTM/FTA |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Michael Jordan | retired | 1072 | 32292 | 6672 | 5633 | 2514 | 893 | 12192/24537 | 581/1778 | 7327/8772 |
| LeBron James | end 2025-26 | 1622 | 43440 | 12095 | 12016 | 2417 | 1185 | 15961/31502 | 2636/7565 | 8882/12051 |

- Primary Jordan: https://www.nba.com/stats/alltime-leaders?PerMode=Totals&SeasonType=Regular+Season
- Jordan cross-check: https://www.basketball-reference.com/players/j/jordami01.html
- Primary LeBron frozen cutoff: https://www.nba.com/news/19-playoff-stats-lebron-james-2026-playoffs
- LeBron original cutoff staging: `data/staging/lebron-james-through-2025-26.json` in PR #19 (individual shooting totals and documented sources).
- Additional official historical guide: https://cdn.nba.com/manage/2026/10/2026-27-NBA-Guide_v2.pdf (NBA 2026-27 history before the new season).
- LeBron cross-check: https://www.basketball-reference.com/players/j/jamesle01.html (NOTE: live page now includes partial **2026-27**; compare only frozen records).

The latest Scout batch has **10 held, partial new players** as of 2026-12-04; no new records are independently complete, cleared for source use or ready to import. Future rows must preserve real historical nulls, never convert missing steals/blocks or historical 3PT data into zero.

## Product boundaries

Only points, rebounds, assists, steals and blocks totals are shown in the profile's compact summary. Made/attempted shot totals are retained for percentage validation and future metrics but are not rendered as reference-style tables. The compare page makes this group independently selectable. TS% remains visible. Career-only snapshots may be compared subject to era limitations and explicit cutoffs. No automatic GOAT verdict, no hidden weighting.
