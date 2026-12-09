# Scout's first 10 retired-player candidates — source and publication checkpoint

**Review date:** 2026-12-08  
**Input:** Scout's actual `court-vision-career-batch-2026-12-04.zip`, retrieved from the project owner's ChatGPT Library (73 KB; SHA-256 `5aba7863f7d7b5306839121f6e78b9b4859c6dcd9f3c3217868d7576ea3f437c`).  
**Original package:** https://chatgpt.com/library?file_id=libfile_3958b455cff88191b6691d0fbe976997&account_id=personal  
**Authoritative original data:** Within that ZIP, `scout-career-2026-12-04/staging.json` (8 carried + 2 newly collected), plus `source_access_review.json`, `held_manifest.json`, `validation.json`, and the evidence subfolder. **Do not mistake this checkpoint for replacement original stats evidence.**

## Data contract

All 10 players have separate, frozen NBA regular-season and playoff **career** aggregates; no season-by-season rows are required, imported, or proposed. Basketball-reference-style PER, WS, BPM, and VORP remain outside the product scope; TS% is computed from career PTS/FGA/FTA with explicit 0.44 coefficient. Honors are separate events by category and year. Historic unrecorded steals, blocks, and/or NBA 3P statistics remain NULL/not applicable, **never zero**. Official NBA source numbers should be preferred on documented conflicts, but a different publisher repeating NBA data is not independent verification of every field.

## Actual ten players and mathematical snapshot

These are **inherited Scout staging figures** checked for mathematical consistency on Dec 8; **they are not newly or fully verified with all independent primary career sources**. Every HOF status is an existing, sourced player-induction claim from Scout's earlier packages, with its original verification date.

| Player | Regular GP / PTS / PPG / TS% | Playoff GP / PTS / PPG / TS% | HOF class |
|---|---|---|---|
| Kareem Abdul-Jabbar | 1,560 / 38,387 / 24.6 / 59.2% | 237 / 5,762 / 24.3 / 57.1% | 1995 |
| Magic Johnson | 906 / 17,707 / 19.5 / 61.0% | 190 / 3,701 / 19.5 / 59.5% | 2002 |
| Larry Bird | 897 / 21,791 / 24.3 / 56.4% | 164 / 3,897 / 23.8 / 55.1% | 1998 |
| Wilt Chamberlain | 1,045 / 31,419 / 30.1 / 54.7% | 160 / 3,607 / 22.5 / 52.4% | 1979 |
| Bill Russell | 963 / 14,522 / 15.1 / 47.1% | 165 / 2,673 / 16.2 / 47.4% | 1975 |
| Kobe Bryant | 1,346 / 33,643 / 25.0 / 55.0% | 220 / 5,640 / 25.6 / 54.1% | 2020 |
| Shaquille O'Neal | 1,207 / 28,596 / 23.7 / 58.6% | 216 / 5,250 / 24.3 / 56.5% | 2016 |
| Tim Duncan | 1,392 / 26,496 / 19.0 / 55.1% | 251 / 5,172 / 20.6 / 54.8% | 2020 |
| Hakeem Olajuwon | 1,238 / 26,946 / 21.8 / 55.3% | 145 / 3,755 / 25.9 / 56.9% | 2008 |
| Oscar Robertson | 1,040 / 26,710 / 25.7 / 56.4% | 86 / 1,910 / 22.2 / 54.4% | 1980 |

### Fresh reproducible structural reconciliation

Against the actual unmodified ZIP, the reviewer independently recomputed all 20 career summaries:

- **20/20 points identities**: `PTS = 2*FGM + 3PM + FTM` (historically inapplicable three-point field contributes 0 only to this arithmetic identity, not to a displayed historical 3-point percentage).
- **84/84 available per-game career averages** matched numerator/games; **16/16 historical steal/block fields remained NULL**, with their associated average also NULL.
- **53/53 available FG%, 3P%, FT% fractions** matched made/attempted; **7/7 unrecorded or zero-attempt denominators** correctly produced NULL instead of 0%.
- **20/20 TS%** values matched the declared `PTS/[2*(FGA+0.44*FTA)]` formula.
- **20/20 total-range checks and 20/20 shooting constraints** passed.
- Distinct `external_id` for each of the ten; none is Jordan or LeBron. No new source credentials, data scraping, database writes, or automatic publications attempted.

These checks prove internal arithmetic consistency, **not** external correctness, data license permission, full prize inventory, or UI suitability.

### Targeted official NBA/FIBA/USA corrections

The machine-readable review-only addendum is `data/staging/ten-player-official-award-addendum-2026-12-08.json`; it is not yet merged into the original Scout JSON.

1. **Kobe Bryant:** NBA official records show exactly **2 PPG scoring titles**, 2005–06 and 2006–07. The Scout source omitted the count after seeing a contradictory informal source phrase. Verified event years are 2006 and 2007 using season-ending-year convention.
   - https://www.nba.com/news/nba-players-with-multiple-scoring-titles
   - https://www.nba.com/news/history-season-review-2005-06
   - https://www.nba.com/news/history-season-review-2006-07
2. **Bill Russell:** His **1956 Melbourne Olympic gold medal** was absent from the saved Olympic record list; FIBA, USA Basketball, and Celtics sources confirm it. It is a separate Olympic team medal, not an NBA individual award or NBA title. He was also inducted separately as a coach in 2021, distinct from his 1975 player induction.
   - https://www.usab.com/news/2023/02/bill-russell-feature
   - https://www.fiba.basketball/en/news/Olympic-Legends-1956-Melbourne-Games
   - https://www.nba.com/celtics/russell
3. **Hakeem Olajuwon:** NBA Rockets historical articles confirm **2 rebounding and 3 blocks statistical-leader titles** missing from the Scout selected-count categories. Year-by-year event evidence not fully reconciled; do not invent award years.
   - https://www.nba.com/news/houston-rockets-single-season-blocks-per-game-leaders
   - https://www.nba.com/news/all-time-all-nba-defensive-first-team-houston-rockets
4. **Kareem Abdul-Jabbar:** Official NBA history confirms **2 scoring titles** missing from the selected-count set; award years are pending explicit cross-check.
   - https://www.nba.com/news/history-nba-legend-kareem-abdul-jabbar
5. **Magic Johnson:** NBA history confirms **10,141 career assists**, including the 1995–96 return; an older Lakers alumni page's 9,921 describes an earlier career milestone and must NOT supersede final career totals. Official NBA history also confirms 17,707 points, 6,559 rebounds, 1,724 steals.
   - https://www.nba.com/news/history-nba-legend-magic-johnson
6. **Hakeem regular official totals:** Current NBA all-time leaders list 26,946 points; 13,748 rebounds; 3,058 assists; 2,162 steals; 3,830 blocks; FGM/FGA 10,749/20,991; 3PM/3PA 25/124; FTM/FTA 5,423/7,621, consistent with Scout's resolved conflicts. Do **not** substitute Rockets-only franchise figures for his NBA full career.
   - https://www.nba.com/stats/alltime-leaders?PerMode=Totals&SeasonType=Regular+Season
7. **Oscar Robertson:** NBA all-time leaders support 1,040 games, 26,710 points, 7,804 rebounds, 9,887 assists, 9,508/19,620 FG and 7,694/9,185 FT. The modern index's 77 steals/4 blocks are **recorded late-career subtotals**, not full-career figures, hence NULL in career comparisons. The 3-point line was not available during his NBA career.
   - https://www.nba.com/stats/alltime-leaders?PerMode=Totals&SeasonType=Regular+Season

**Era fairness:** Wilt/Bill/Oscar careers ended before full steals and blocks recording. Kareem's career started before the tracked era and his published 1,160 steals and 3,189 blocks are recorded-era subtotals, not complete-career measures. Neither should be displayed as a comparable full-career total without coverage disclosure. No retroactive Russell Finals MVP awards: the Finals MVP award only began in 1969.

### Editorial work

`data/staging/ten-player-bios-2026-12-08.json` contains **10 original 3–4 sentence bios**, individually anchored in official NBA/Naismith facts, with source links and editable text. They are **unapproved drafts**, not yet rendered as live player content. The founder should review writing voice and exact factual assertions per player before any `player-bios.ts` registration.

### Publication gates (all held)

- **Full independent NBA regular+playoff career reconciliation** by all displayed fields—not merely a numerical sum or cross-publisher repetition. Record source/version/cutoff.
- **Complete selected award-category and event-year inventory** (championship team honors separate from MVP/FMV/DPOY/ROY/All-NBA/All-Defense/All-Star/scoring/statistical titles; Olympics and college separate). Do not infer absent awards are zero.
- **Source use/redistribution compliance**: current package says publisher redistribution permissions are unresolved. Raw numeric facts must be independently and lawfully sourced; cite official data and don't reproduce protected databases wholesale.
- **Founder editorial approval** for each distinct biography.
- **Practical backup, rollback, and unique-identity import rehearsal** followed by specific founder approval before a production Supabase write. Current Free plan has no confirmed automatic full DB backups.

**Status:** 10 collected / 20 numeric summary shapes reconciled / 10 biography drafts written / 6 official award-category/additional-honor review notes / **0 fully accepted or import-ready players**. Preserve every source and prior archive without destructive rewrite. Do not move any player out of held status on arithmetic checks alone.

**Suggested implementation order:** Finish **Hakeem and Oscar** official playoff and all honor event verification first, because recent Scout work already resolved some official regular-career source disagreements; in parallel reconcile Kobe's scoring titles and Russell's Olympic medal into the event taxonomy. Once two players have complete category-level evidence, dry-run the SQL and confirm backup posture before first small import. Do not block on season-by-season data.
