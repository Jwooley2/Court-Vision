# ESPN Top 100 expansion — December 30, 2026

23 missing ESPN 2016 ranks reviewed. 19 validated for release (27 -> 46): Isiah Thomas, Dwyane Wade, John Havlicek, Chris Paul, Steve Nash, Kevin McHale, Patrick Ewing, Bob Pettit, Jason Kidd, Clyde Drexler, Rick Barry, Walt Frazier, Elvin Hayes, Gary Payton, Bill Walton, James Worthy, Dominique Wilkins, Paul Pierce, Allen Iverson.

Both career splits independently matched NBA PlayerCareerStats and Basketball-Reference, completed 2025–26 cutoff. 534 dated honors recorded; core NBA badge counts and statistical titles checked against NBA guide and Basketball-Reference. NBA-only totals; incomplete era statistics remain null. BALLDONTLIE authenticated API (298 requests), attributed DatabaseBasketball historical archive, and PUN CC BY 4.0 derived stats for Ewing rebounds and Paul steals. Walton playoff rebounds from the historical archive; other playoff fields from BALLDONTLIE. Nash five explicit zero-stat games match official season appearance counts. Ewing name returned two API identities; used the already verified archive. Raw game rows and credentials are not included in the repository.

Held: Baylor playoff rebounds/FGA/FTA disagree; Mikan early rebounds untracked and totals conflict; Cousy playoff FTA 779 archive / 793 API vs 799 NBA/BRef; Gervin playoff blocks 50 archive/API vs 51 official/BRef. Never fill unknowns or mismatches with guesses.

Capacity: database measured ~13 MB at 27 profiles, projected 30–75 MB at 5,000 compact career profiles (planning estimate; current Free limit 500 MB). Add pagination and efficient ranking reads before 1,000 and load-test 5,000 fixture profiles. Images and traffic are the larger concerns. Review Vercel Hobby noncommercial terms before monetization.

85 tests, lint, TypeScript and production build passed. Isolated transaction rehearsal passed: 19 inserts, 38 career splits, 534 awards, original records unchanged, duplicate transaction rejected. Production unchanged until owner approval.
