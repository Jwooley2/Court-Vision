# Retired roster expansion — Duncan, O’Neal, Bryant

This batch adds the three remaining approved ESPN 2016 selections. It does not include the separate mobile preview or change Rankings scoring.

## Provenance

- Primary numbers: [Putting Up Numbers, NBA data](https://puttingupnumbers.com/nba/data/). Their CC BY 4.0 grant covers their computed aggregates only; Court Vision does not import or republish any raw upstream feed, game logs, prose, images, or marks. Court Vision computes per-game rates/percentages from those totals and credits the derived source and license alongside its NBA.com/Basketball-Reference cross-check links.
- Use the public builder’s NBA career **regular season** and **playoffs only** scopes separately. For low ranks, use “through their first” exact game count and the completed cohort, not a smaller game window. Verified both split game counts and calendar coverage: Duncan 1,392/251, O’Neal 1,207/216, Bryant 1,346/220. The intake checked all six lines against the NBA and Basketball-Reference audit.
- Regular-season shooting example: [free-throw attempts](https://puttingupnumbers.com/nba/build/?stat=fta&span=career). O’Neal’s 11,252 FTA and [22 3PA](https://puttingupnumbers.com/nba/build/?stat=tpa&n=1207) agree with the cross-checks, not the old mirror. [His 216 playoff games contain zero three-point attempts](https://puttingupnumbers.com/nba/build/?stat=tpa&n=216&scope=post&dir=fewest), so his 3P% is not applicable, not 0%.
- Independent URLs: NBA and Basketball-Reference links appear on each card. Dated awards use official NBA year lists, Hall of Fame, LSU, FIBA and USA Basketball as appropriate. College, international and exhibition honors do not add to NBA individual ranking counts.

## Release checks
- Verify all six CSV lines with the standalone checker. Rehearse the insert-only transaction on local Postgres-compatible fixtures, including a duplicate attempt that must abort, and compare existing rows before/after.
- Release the exact tested application tree first; the new profiles are not listed until insertion. Only insert the three verified identities/career and dated-award rows, with a guard for exactly the existing 12 identities. Do not run a schema migration or replace existing data.
- After release confirm 15 directory entries, NBA and Basketball-Reference references, player pages, 1990s–2010s filters, and ranking coverage for the three new profiles. No new third-party charges, account, or outreach.
