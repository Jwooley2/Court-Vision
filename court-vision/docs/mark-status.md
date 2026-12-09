# Court Vision — Mark's Project Status

## December 8, 2026 — Founder-requested development restart

**Product direction:** career-summary-first basketball comparisons; no season-by-season imports or PER/WS/BPM/VORP. TS% stays, individual honors and team titles remain distinct, and each profile gets an original reviewed story.

**Live inspections:**
- Supabase project `hflvhyzewmdvlfqzonbk` is `ACTIVE_HEALTHY`; Michael Jordan and LeBron James each have a regular and playoff career summary and complete currently selected core-accolade records. Jordan HOF true; LeBron HOF false. No live production DB records/schema changed during this December session.
- Vercel project `court-vision` was unpaused and preview builds reenabled by founder request. A fresh **development preview** from `forge/comparisons-player-bios` was deployed and HTTP tested on directory, both profiles, and comparison. It works; a production/main release is still held until the draft-PR chain is reviewed.
- The GitHub **main** branch remains at the November 2026 state. Draft PRs #17–#21 are still open; PR #21 carries the distinctive bios, real source-backed Jordan/LeBron head-to-head comparisons, and the approved career-only plan.
- Scout issue #13 shows **10 partially collected new retired players**, as of Dec 4, zero fully verified/import-ready. Do **not** treat locally passing manifests or numerical checks as approval to publish, and do not import into production without source rights, backups and founder approval.
- The existing daily Supabase check, weekly Scout collection, weekly Mark report and weekly Scout research schedules were already configured. No duplicate task was created in December.

**Current engineering milestone:**
- New incremental **draft PR #23** `forge/career-totals-pilot-20261208` adds a small source-reviewed Jordan/LeBron **career-totals read-only pilot** in the profiles and selectable head-to-head comparison. Points, rebounds, assists, steals and blocks totals are from official career records with freeze date, separate from playoff summaries; a game-count guard prevents mixing LeBron's 2025–26 snapshot with live 2026–27 values.
- Added arithmetic/range/cutoff regression tests and `docs/regular-career-totals-migration-plan-2026-12-08.md` proposing a nullable one-row-per-player Supabase extension only after a genuine offsite backup, rollback and explicit founder approval. No migration executed and no paid project/branch created.
- Preview and CI status must be read from the final GitHub/Vercel run; do not claim passed until actually verified. Source snapshots are temporary; before scaling, replace them with fully backed up per-player career totals in Supabase.

**Next practical step:** review stacked PRs #18→#20→#21→#23; finalize the offsite backup/data-source-use approach, approve a narrow career-summary totals migration, and then graduate Scout's vetted 10 held player candidates. Browser interactions (metric toggles, reset and mobile UI) still need a real end-user test. Do not silently merge or release unreviewed code.

_Last reviewed: 2026-11-06. This is a planning and coordination record, not a claim that any agent is running continuously._

## Latest verified milestone — November 6, 2026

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
