# Starting Five — approval preview

Starting Five replaces the placeholder with a five-slot half-court and a player picker. Use the listed positions by default or show all positions for an unconventional lineup. One player can occupy only one slot; picking automatically advances to the next empty position. Select a filled slot to replace or remove its player. Clear is reversible until the next lineup edit. Player names link to their existing profiles.

The page reads the existing directory source and sends only a minimal identity list to the interactive component. Picks are keyed by stable player IDs, stay in one browser, and do not modify the roster or rankings. No account, paid service, database write, scoring rule, or simulated matchup is part of this preview. A future Simulator can reuse the five-slot lineup type without assuming that combined career stats predict the outcome.

The attached interactive preview contains a snapshot of the 15 current public player identities and has its own browser storage. Its profile links open the live site. The approved release includes the separate mobile navigation improvements; the Starting Five page content keeps its own responsive layout.

Acceptance checks: fill all five slots via the suggested positions, make an out-of-position selection, prevent duplicate players, replace/remove, persist through reload, clear/undo, handle bad saved values and an unavailable roster, and fit the narrow viewport without clipping the court.
