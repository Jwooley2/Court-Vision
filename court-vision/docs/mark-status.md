# Court Vision — Mark's Project Status

_Last reviewed: 2026-12-12. This is a planning and coordination record, not a claim that any agent is running continuously._

## December 29, 2026
- Preview cohesive interior visual redesign and improved homepage basketball: charcoal, cream and gold palette and Oswald headings on all routes; original unbranded photorealistic basketball WebP, frame-rate independent scroll damping, stable layout anchors, rolling flight and landing squash. Founder requested only bounce and whiteboard marker sounds; the selection/swish recordings are omitted from active triggers and the proposed deployment while preserved in the previous release. No changes to data, player role/grade formulas, rankings, or comparison logic. Await release approval.
- Preview optional Court Vision sound effects using CC0 field recordings: bounce on feature landings, shoe squeak on player selection, net swish when completing a lineup, dry marker during intentional intro playback. Off by default; browser-local persistent control, locally bundled CC0 recordings with source and edit provenance in public/sounds/credits.json; no new dependencies, costs, data or grade changes. Await review and explicit production approval.

## December 28, 2026
- Founder approved the homepage redesign for publication **without any photo** while the Westbrook clearance inquiry is pending. Original vector court and dark gold gradients replace the photo; centered Oswald, scroll-linked basketball, transitions, accessibility and prior routing remain. Photo is excluded from the release public assets; earlier preview remains preserved. Verify production release before reporting live.
- Homepage revision 2: centered Oswald masthead, scroll-linked bouncing basketball visiting the four feature sections, stronger parallax, explicit per-page reduced-motion opt-in. Candidate real archival Westbrook action photo by Erik Drost (CC BY 2.0); attribution visible, [photo rights caveat](homepage-photo.md) documented. No production merge or photo-rights claim. Await founder review.
- Homepage visual redesign preview: classic-modern heritage arena photography (original generated decorative artwork), approved CV brand, gold/cream athletic typography, alternating feature sections, glass panels, modest parallax and micro-interactions. First slogan option: “See the game differently.” Mobile-first layouts, reduced motion respected; existing navigation, Replay intro, links, data, ranking and simulation logic unchanged. Era-card artwork shown as a concept, not an already released player-card feature. Await founder review.
- Browser favicon preview: the approved CV mark, simplified for 16px with a charcoal tile, cream monogram and gold X. SVG plus multi-size ICO replaces the default Next icon. No homepage, intro, data or scoring changes; awaiting founder approval.
- Replay follow-up: Jake’s Chrome reports reduced motion. Manual Replay explicitly plays the full intro; automatic playback still respects the preference. A short conditional homepage note explains skipped autoplay. No system settings or other production features changed. Await release approval.
- Brand direction approved by Jake: play-route CV monogram with tactical C arrow and X/O markers. Preserve prior eye concepts separately; seasonal variants remain concepts, not runtime changes.
- Approved opening reveal: native SVG whiteboard draws Xs, Os and routes, then resolves into the basic CV logo in about 4.6 seconds. First visit only per browser, directly dismissible via Skip or Escape, reduced-motion autoplay bypass, optional homepage Replay intro control. Existing routes, player records, ranking/comparison/lineup math and infrastructure unchanged. Release gated on build and browser verification.

## December 27, 2026
- Player cards additional-position preview: existing primary stays prominent; sourced alternate roles from the live Starting Five review appear on directory cards and profile headers, with expandable role references. ABA role explicitly labeled. Primary-only position filter clarified; no scoring or production data changes. Await founder review.
- Starting Five PR #48 published and verified on production commit 677d820657f8746b7afec236eb627c67a1c13012: scouting narrative, co-primary full fit, 27 profiles intact.
- Starting Five scouting-style summary revision (preview): replace the formula paraphrase with a conditional, player-specific game plan, scoring/creation/rebounding complements and plausible matchup questions. Actual grade math and position-fit tiers are unchanged and remain available in the collapsed details. Await founder review.
- Starting Five versatility revision (preview): replace binary position fit with 100/80/60/40% graded credit for core, secondary, limited and unreviewed roles. Recognize multiple core roles; preserve production, balance, grade thresholds and database. Source-backed role extensions recorded in the preview. Founder review pending.
- Starting Five summary: preview adds a deterministic team-dynamic paragraph under the earned letter, tied to statistical leaders, team balance, position fit and the largest scoring deduction. The grading rubric and data are unchanged; the optional math remains collapsed. See [methodology](starting-five-grade-preview.md). Awaiting founder review.
- Tony Parker and Vince Carter passed the Court Vision career intake checker using authenticated BALLDONTLIE NBA All-Star historical game data, not a runtime API dependency. Both regular-season and playoff aggregates matched the NBA records and Basketball-Reference. Carter’s playoff verification also uses the official team-authored 2017–18 Kings media guide (PDF p. 31): the 11 annual lines and shooting arithmetic resolve the printed playoff points typo to 1,593. The credited provider [terms](https://www.balldontlie.io/terms.html) allow retaining and publishing lawfully obtained data, subject to third-party rights. Each player has 12 counted individual NBA honors, with championships and international/collegiate honors separate. The 27-profile isolated mobile preview, 64 app tests, lint, build and guarded two-player import rehearsal passed. Founder approved the pair; confirm deployment and production roster before reporting live.

- Willis Reed: player release approved by founder; both career splits match the named DatabaseBasketball 2009 archive, NBA-hosted 2017–18 Knicks guide p. 126 and Basketball-Reference. Archive reuse terms credited; incomplete career steals/blocks and untracked three-pointers are unavailable, not zero. 18 standard dated individual NBA honors; two titles, Hall of Fame and the 1961 NAIA title are tracked separately. Isolated 25-profile render and guarded insert rehearsal passed; confirm active production deployment and roster before declaring publication complete.

## December 14, 2026

- Kevin Durant matched both career splits through the same completed 2025–26 cutoff as Curry, with 5,280 regular-season assists in all three checks. In his traded 2022–23 season, the combined total is counted once. Putting Up Numbers’ attributed CC BY 4.0 calculated totals are the release source.

- David Robinson and Kevin Garnett: matched both career splits field by field across Putting Up Numbers’ CC BY 4.0 computed results, NBA.com, and Basketball-Reference. The source confirms Robinson’s 1-for-10 playoff three-point line, and Garnett’s 174-for-632 regular and 15-for-55 postseason lines. No score or profile corrections for existing players.

- Stephen Curry’s regular-season and playoff figures through the end of 2025–26 agree across Putting Up Numbers calculated totals (CC BY 4.0), NBA.com, and Basketball-Reference. Both splits use the same completed season cutoff. This addition does not change existing profiles or scoring.

## December 13, 2026

- John Stockton: reviewed both career splits against NBA.com and Basketball-Reference. The credited DatabaseBasketball 2009 archive gives 845-for-2,202 from three in the regular season, matching NBA.com; Basketball-Reference reports 2,203 attempts. Both give the displayed 38.4%. Court Vision does not publish the raw attempt count or use 3P% in evaluation. Regular-season rebounds (4,051) are separately credited to the Putting Up Numbers calculation (CC BY 4.0). The import preserves all prior profiles.

- Dirk Nowitzki cleared both career splits using Putting Up Numbers’ CC BY 4.0 derived statistics, checked against NBA.com and Basketball-Reference. The six other candidates in this cohort remain held.

- Founder approved adding Karl Malone, Charles Barkley, and Scottie Pippen from ESPN’s 2016 ranks 16–25. Only those three passed the public data preflight. Historical totals credit DatabaseBasketball’s named archive; Malone’s regular-season rebound correction also credits the [Putting Up Numbers calculation](https://puttingupnumbers.com/nba/players/karl-malone/) under [CC BY 4.0](https://puttingupnumbers.com/nba/data/). NBA and Basketball-Reference are cross-check links. The other seven names stay staged pending coverage, discrepancies or reuse clearance.

## December 12, 2026

- The approved [Starting Five lineup grade](starting-five-grade-preview.md) displays one color-coded letter after all five slots are filled. Saved lineups, roster data, and the planned Simulator are unchanged.

- Homepage and mobile menu polish is live: the homepage leads with Comparisons and describes only working features. Simulator is marked as coming later, with a clear status and a Starting Five link for visitors who open the old URL. No scoring, roster, or database changes.

- [Rankings](https://court-vision-bice.vercel.app/rankings) is live. [All 15 profiles](https://court-vision-bice.vercel.app/players), including Duncan, O’Neal and Bryant, were verified live following PR #33.
- The approved release combines Starting Five (five positional slots, flexible position filtering and browser-local saves) with the [responsive iPhone menu and touch controls](iphone-usability.md). No simulation, database change, or rankings scoring change is included. See [Starting Five preview](starting-five-preview.md).

- Comparisons is live with any two available players, expandable honors, regular-season and playoff stats, and a preference-based Summary. The approved [shareable comparisons](shareable-comparisons.md) release restores the matchup and weights and lets recipients share a separate counter. Sharing does not change the scoring formula.

- The approved [ranking and comparison explanations](rankings-transparency-preview.md) replace numeric grades with rank positions or explained verdicts. Career totals are optional Longevity criteria. Defensive Rating remains in preview pending a reusable source.

## Previous verified milestone — November 6, 2026

Preview follow-up complete: founder authorized the test setup. No separate Supabase project/branch exists, so PR #12 now has an isolated synthetic adapter and visible sample-data notice. Thirteen tests, lint and production build pass. Vercel deployed commit `2c2b6ccc89578e133149fef06b8c85aaac96c970` successfully. Browser QA verified directory search, combined position/era filters, no-match results, career/season rendering, missing playoff data and incomplete profiles. **Try again** recovered the pre-existing error screen after the branch alias advanced to the repaired configuration; this is cross-deployment recovery, not a live Supabase outage simulation. Deployed HTTP checks returned 200 for sample profiles and 404 for absent/invalid IDs. The fixture flag is Preview-only and restricted to `forge/player-data-resilience`; production Supabase variables remain production-only with unchanged edit timestamps. Production still runs main `7dce44e8efc0851d0c5d59747833a37cf25aef68`. No production keys, imports, schema or records changed. PR #12 remains draft, unmerged, awaiting release review. See `docs/preview-data.md`.

This section supersedes older audit/startup status statements below.

- Supabase project `hflvhyzewmdvlfqzonbk` now reports `ACTIVE_HEALTHY` after the approved resume.
- Public production directory renders Jordan and LeBron. Jordan's profile renders career stats, seasons and accolades. LeBron's profile renders identity but lacks detailed data. No rebuild or application deployment was needed to recover these reads.
- Active engineering goal: Issue #8 player-read resilience. Founder approved proceeding in conversation after service recovery.
- Local branch `forge/player-data-resilience` contains a proposed patch: request-scoped 8-second read deadline, safe configuration/error categories, validated profile IDs, early identity guard, parallel detail reads, error and not-found boundaries, and explicit incomplete-data messaging.
- Verification: 10 credential-free fixture/render tests; ESLint; production build including TypeScript; local production HTTP renders using a disposable fixture service (valid/incomplete 200, invalid/absent 404, outage 500, no raw backend diagnostic). No production keys or database writes were used.
- Browser automation could not launch due to environment socket restrictions. Retry button interaction and visual review remain unverified. Next streaming may commit HTTP 200 before a later error; observed local statuses do not guarantee all streaming responses have 404/500.
- Founder approved publishing the tested branch and opening a draft PR after being told branch publication may trigger a Vercel preview. Publication is the current handoff; no merge or production deployment is authorized. Preview configuration remains separate work in #11.
- LeBron data import remains pending source verification, a concrete backup/rollback plan, and approval for the specific data changes. This patch does not supply or overwrite statistics.

## Mission
Build a trustworthy basketball analytics and opinion platform: objective player information, comparisons, user GOAT rankings, starting fives, and eventually user-driven simulations. Prioritize functionality and verified data.

## Ownership and workflow
- **Product director:** human founder. Determines basketball philosophy, feature priorities, spending, and production releases.
- **Project manager:** Mark (conversational role in the AI for $ ChatGPT project; repo instruction set in /AGENTS.md).
- **Engineering execution:** Forge is the configured coding-specialist role; an explicitly started ChatGPT Work/Codex task or connected development workflow is still required for independent execution. No continuous coding worker is currently running.
- **Source of truth:** GitHub code, issues, pull requests, this status file, and approved product/architecture docs.
- **Scheduled reporting:** Mark reports weekly Monday mornings (America/Chicago). Scout independently researches and reports weekly Thursday mornings; its GitHub handoff is issue #3 when tools permit. Neither recurrence initiates autonomous coding.

## Verified status
- GitHub repository: Jwooley2/Court-Vision, default branch main.
- Next.js application: court-vision/; its package.json lists Next.js, React, TypeScript, Supabase integration, and a Basketball Reference CSV import script.
- Historical product plan: court-vision/docs/product-plan.md; architecture decisions: court-vision/docs/architecture-decisions.md.
- The July plan describes player profiles and normalized stats with Jordan data, and identifies unfinished LeBron data and comparison work. **These database claims have not yet been reverified against the live Supabase database.**
- The importer script currently deletes matching season rows and reinserts them for per-game imports. This must not be run on production without explicit approval, backup, and verification.
- Vercel `court-vision` is connected to this GitHub repository, uses Next.js, and shows a READY production deployment at the Scout setup merge commit on 2026-11-06. Its project reports SSO protection enabled and `live=false`; public accessibility has **not** been verified. Some recent branch preview deployments are in ERROR state, which needs diagnosis.
- Build, lint, tests, public accessibility, live Supabase contents, and external data licensing are **not yet audited**.

## Current focus (P0)
Read-only revival audit; verify what actually works, what is incomplete, and whether to preserve/refactor/rebuild.

## Workflow board
| Item | State | Evidence / next step |
| --- | --- | --- |
| Define Mark's standing instructions | Merged | https://github.com/Jwooley2/Court-Vision/pull/1 — merged November 6, 2026 |
| Independent revival audit | GitHub issue #2, not started | Investigate code and produce court-vision/docs/revival-audit.md without production changes |
| LeBron data import | Planned (historical) | Validate DB state and safe import strategy before executing |
| Jordan vs. LeBron comparison | Planned (historical) | Build after integrity of comparison data is confirmed |
| User rankings, starting fives, simulations | Future | Require product scoping after basic comparison experience |
| Forge coding-specialist setup | Draft PR | New coding role and read-only audit handoff; not a running autonomous worker |
| ChatGPT Sites feasibility | Read-only assessment pending | Evaluate Next.js, Supabase, auth, preview/release and long-run costs vs Vercel, without migration |

## Research / opportunity feed
- Scout charter: `court-vision/docs/scout-research-charter.md` (merged in PR #4 on November 6, 2026).
- Research inbox: https://github.com/Jwooley2/Court-Vision/issues/3.
- Research task: “Scout’s Court Vision Brief,” weekly Thursday morning, first scheduled for November 12, 2026. Future runs and GitHub commenting depend on connector availability.
- Mark reviews credible Scout suggestions when prioritizing engineering work, without automatic acceptance.

## Decisions requiring approval
- Any production data import, deletion, migration, or deployment.
- Any new paid API, subscription, or infrastructure spend.
- Any substantial change to user-visible simulation formulas, weighting, or editorial ratings.
- Any decision to discard the current application and rebuild.

## Standard update from Mark
1. **Focus** — one sentence.
2. **Done** — verified progress.
3. **Waiting / blocked** — what is needed.
4. **Your decision** — short options, or 'none'.
5. **Next** — what Mark recommends.

Update this file after material verified milestones. Never silently mark planned work as complete.
