# Court Vision data discrepancy policy — approved December 30, 2026

## Source hierarchy
Prefer the lawfully obtained BALLDONTLIE NBA All-Star career aggregates. Reconcile the same league, split, completion cutoff, appearances and stat availability with NBA.com and Basketball-Reference. Both references remain visible; credit actual provider(s) for reusable data. Exact archived values may still be used when the archive's reusable scope has been reviewed and both references confirm them. Do not substitute data from reference sites merely because a value differs.

## Release gates (per career split)
1. **Exact** — all compared values match. Publish normally after identity, source-use and dated award checks.
2. **Minor** — preserve BALLDONTLIE values without mixing them with another provider. Both independent references are required, with identical seasons and games and identical missing-data coverage. At most two underlying count fields across the references may differ. Each difference must be at most two raw units and at most 2% of the larger number. Counting-stat per-game differences must be ≤0.05, and derived FG/3P/FT/TS changes ≤0.10 percentage points. Arithmetic must reconcile before applying tolerance. Exact-only remains the rule for unapproved sources, other archive feeds, identities, accolades, and appearance counts.
3. **Hold** — larger or systemic gaps, missing fields, incomplete seasons, uncertain identity, unapproved source, or inconsistent shooting arithmetic. Resolve with a reusable independently verified source or preserve a genuinely untracked value as unavailable; never use a made-up zero.

For minor differences, store source and reference values, field, cutoff, reference URL, date, and policy version in the internal checker JSON. Do not label a minor match "exact", or expose a warning per statistic. Keep a single standard sourcing note on each profile; actual historical unavailability remains visible. All rankings, comparisons and simulated inputs use the chosen canonical values consistently. Do not silently revise earlier verified profiles based on a different provider.

## Example from the 23-player intake
George Gervin's playoff blocks: BALLDONTLIE 50, NBA.com and Basketball-Reference 51; 59 playoff appearances. Difference = one count, 1.96%, ~0.017 blocks/game. Minor match. His regular NBA career uses the separately verified historical archive, which passed the exact gate. The new checker accepted the complete candidate and 23 dated honors. Baylor, Cousy and Mikan still fail material coverage gates and must be held.

Run locally:
```sh
python scripts/test-career-discrepancies.py
python scripts/validate-career-batch.py path/to/review
```
Checker reads the existing five CSVs (players, career, checks, awards, sources), produces a private JSON audit, and cannot write to production. Source-use approval remains independent of accuracy. Publication and production database changes still require Jake's approval. Jake approved this policy and Gervin's release on December 30, 2026.
