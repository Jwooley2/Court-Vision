# NBA.com official-career cross-check — Hakeem Olajuwon and Oscar Robertson

**Date:** December 8, 2026. **Purpose:** advance the two most recent Scout candidate records toward source-verified career-only profiles. This is an **addendum to**, not a replacement for, the original December 4 staging ZIP. No live import authorized.

## Official NBA career total reconciliation

The independently fetched NBA.com all-time leaders tables show the following. All comparable **integer totals** match Scout's saved frozen data for both players. Source attribution must remain attached to each career scope, rather than treating a publisher echo as independent verification.

| Verified career total | Hakeem regular | Hakeem playoffs | Oscar regular | Oscar playoffs |
|---|---:|---:|---:|---:|
| GP | 1,238 | 145 | 1,040 | 86 |
| PTS | 26,946 | 3,755 | 26,710 | 1,910 |
| REB | 13,748 | 1,621 | 7,804 | 578 |
| AST | 3,058 | 458 | 9,887 | 769 |
| STL (full career) | 2,162 | 245 | **NULL** | **NULL** |
| BLK (full career) | 3,830 | 472 | **NULL** | **NULL** |
| FGM | 10,749 | 1,504 | 9,508 | 675 |
| FGA | 20,991 | 2,847 | 19,620 | 1,466 |
| 3PM | 25 | 4 | N/A | N/A |
| 3PA | 124 | 18 | N/A | N/A |
| FTM | 5,423 | 743 | 7,694 | 560 |
| FTA | 7,621 | 1,034 | 9,185 | 655 |

Official source links:
- Hakeem regular NBA all-time leaders, steals sorting: https://www.nba.com/stats/alltime-leaders?SeasonType=Regular+Season&StatCategory=STL
- Hakeem playoffs NBA all-time leaders: https://www.nba.com/stats/alltime-leaders?ActiveFlag=No&SeasonType=Playoffs
- Oscar regular NBA all-time leaders: https://www.nba.com/stats/alltime-leaders?ActiveFlag=No&PerMode=Totals&SeasonType=Regular+Season
- Oscar playoff NBA all-time leaders, FTM sort: https://www.nba.com/stats/alltime-leaders?SeasonType=Playoffs&StatCategory=FTM

**Important historical nuance:** NBA.com presents Oscar with 77 regular steals/4 blocks, and 15 postseason steals/4 blocks. These are from the **late-career tracked period only**, not a complete NBA career; comparison fields intentionally stay NULL for full career. Oscar retired before the NBA three-point line. The same historical coverage warning applies to earlier players such as Russell and Wilt; never treat unrecorded values as zero.

### Important cross-source caveats
- NBA.com indexed playoff pages disagree by **two minutes** on Hakeem's total career playoff minutes (5,749 vs 5,751); Court Vision does **not** show minutes on player cards. NBA.com numeric basketball measures listed in table above agree.
- The 2026-27 NBA Guide's printed historical playoffs list separately confirms **Bill Russell's 4,104 playoff rebounds**. A search extraction of the player row previously rendered this incorrectly as 1,044; the guide's own career-leader section and Basketball Reference both show 4,104. Preserve Scout's 4,104.
- Some NBA and publisher career tables use different date windows. These two players have **completed retired careers**, so there is no live-season cutoff ambiguity, but original recording-era coverage remains relevant.

## Award review and classification
**Hakeem**:
- Scout's distinct championship events in 1994 and 1995 match published records.
- 1994 regular MVP, 1994 and 1995 Finals MVP, and DPOY in **1993 and 1994** are supported; keep NBA team titles separate from the individual award total.
- NBA Rockets article confirms two rebounding-leading seasons and three blocks-leading seasons (years still to be verified for event-level data), previously absent from Scout selected counts.
- Relevant source: https://www.nba.com/news/all-time-all-nba-defensive-first-team-houston-rockets ; https://www.nba.com/news/defensive-player-of-the-year-houston-rockets

**Oscar**:
- 1971 champion, 1964 MVP, 1961 ROY.
- NBA All-Star Game MVP **1961, 1964 and 1969** confirmed individually by NBA's annual award list, not new count (Scout already had three).
- Nine consecutive All-NBA First selections **1961–1969** confirmed by NBA team history, and 11 total All-NBA in Scout data still require rest-of-team years review.
- **Unresolved assists title category: NBA Kings reporting says 7 seasons leading assists per game; NBA's historical six official assists-leader seasons include 1961, 1962, 1964, 1965, 1966, 1969 (season-ending years)**. Before 1969–70, the actual award was based on total assists, not per-game average. Court Vision must choose the official-title definition, preferably official credited leader, not merely per-game lead. The distinction is flagged `conflict_review` in the award addendum and **no assist-title count will be imported until verified**.
- Sources: https://www.nba.com/news/history-all-star-game-mvp ; https://www.nba.com/news/all-nba-first-team-players-sacramento-kings ; https://www.nba.com/news/history-nba-legend-oscar-robertson

## Confidence, remaining gates
- **4 of 20 Scout career summary records** (Hakeem regular+playoffs, Oscar regular+playoffs) have now had **every applicable displayed source integer total matched against official NBA.com source tables**, in addition to Scout's arithmetic checks. Their full numeric summary values are supported at the official source level; keep historic nulls.
- **Zero players** are import-ready. All award-event years and the complete accolade union, publication/redistribution rights and editorial copy approval remain open. This cross-check does not grant data usage rights.
- Even these two players require review of complete Olympic/NCAA honors, the chosen universal award accounting policy, and a safe offsite backup and scoped import rehearsal.
- Full-site release and ingestion are out of scope. No Supabase writes, player rows, season rows, migrations or GitHub merges.

**Next:** reconcile Hakeem's exact stat-leader years and Oscar's official six assist-title seasons, then finish the missing All-NBA/All-Defensive and medal events. Present Hakeem/Oscar as the first two import candidates only after all remaining gates pass.
