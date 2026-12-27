// Court Vision's editorial position-fit rubric, separate from statistical records.
// The percentages are grading credits, not measured career minutes or ability.
import { fitsPosition, positions, type LineupPlayer, type Position } from "./starting-five";

export const fitCredits = { core: 1, secondary: .8, limited: .6, unreviewed: .4 } as const;
export type FitTier = keyof typeof fitCredits;
export const fitLabels: Record<FitTier, string> = {
  core: "Core role", secondary: "Secondary role", limited: "Limited role", unreviewed: "Role not yet verified",
};
type Evidence = { tier: Exclude<FitTier, "unreviewed">; note: string; url: string; league?: "ABA" };
type Review = Partial<Record<Position, Evidence>>;
const role = (tier: Evidence["tier"], note: string, url: string, league?: "ABA"): Evidence => ({tier, note, url, ...(league ? {league} : {})});
export const positionReviews: Record<string, Review> = {
  lebron_james: {
    SF: role("core", "Career's main wing position; the Lakers describe his extensive forward role.", "https://www.nba.com/lakers/news/180929-lakers-committed-positionless-basketball"),
    PF: role("core", "Established championship-era and later starting forward role; multiple seasons in the role.", "https://www.nba.com/lakers/news/180929-lakers-committed-positionless-basketball"),
    PG: role("secondary", "Starting point guard on his 2019–20 championship team; confirmed by coach Frank Vogel.", "https://www.nba.com/game/0022100685"),
    SG: role("secondary", "Documented rookie-season shooting guard; independent career position check.", "https://www.basketball-reference.com/players/j/jamesle01.html"),
    C: role("limited", "Started at center in December 2021 and played small-ball center in later games.", "https://www.nba.com/game/0022100511"),
  },
  tim_duncan: {
    PF: role("core", "His longstanding Hall of Fame power-forward role.", "https://www.nba.com/news/all-time-all-nba-first-team-san-antonio-spurs"),
    C: role("core", "Longtime starting center after his earlier power-forward seasons; independently corroborated.", "https://www.nba.com/news/unspoken-bond-between-duncan-popovich-revealed-jersey-retirement-ceremony"),
  },
  jerry_west: {
    PG: role("core", "Established scoring and playmaking guard; career records document both guard roles.", "https://www.basketball-reference.com/players/w/westje01.html"),
    SG: role("core", "Established scoring guard; the Hall of Fame named its shooting-guard award for him.", "https://www.hoophall.com/news/naismith-basketball-hall-of-fame-announces-preseason-watch-list-for-the-2027-mens-and-womens-shooting-guard-of-the-year-awards"),
  },
  vince_carter: {
    SG: role("core", "Longstanding guard/forward career role, including New Jersey.", "https://www.nba.com/nets/news/carter121704.html"),
    SF: role("core", "Established wing role in Toronto and later NBA teams.", "https://www.nba.com/kings/blog/get-know-vince-carter"),
    PF: role("secondary", "Documented later-career backup power forward role in Atlanta.", "https://www.peachtreehoops.com/2019/8/5/20751033/vince-carter-atlanta-hawks-contract-return-signing-free-agency-nba-details"),
  },
  michael_jordan: {
    SF: role("secondary", "Documented NBA small-forward role during his Washington career.", "https://www.basketball-reference.com/players/j/jordami01.html"),
    PG: role("limited", "Documented stretch playing point guard for Chicago in 1989.", "https://www.washingtonpost.com/archive/sports/1989/04/03/jordan-continues-triple-double-duty/0fe7281c-0194-44b9-9cb6-7ae12d0ad56d/"),
  },
  magic_johnson: {
    PF: role("limited", "Played power forward during his 1996 comeback.", "https://www.nba.com/news/archive-75-magic-johnson"),
    SG: role("limited", "Documented positional switches, notably in the 1980 Finals.", "https://www.nba.com/news/history-finals-moments-magic-johnson-steps-in-at-center-in-1980"),
    SF: role("limited", "Documented positional switches, notably in the 1980 Finals.", "https://www.nba.com/news/history-finals-moments-magic-johnson-steps-in-at-center-in-1980"),
    C: role("limited", "Famous Game 6 center assignment in the 1980 Finals; not his main career role.", "https://www.nba.com/news/history-finals-moments-magic-johnson-steps-in-at-center-in-1980"),
  },
  kevin_durant: {
    PF: role("core", "Established starting power-forward role in Brooklyn after many years on the wing.", "https://www.nba.com/nuggets/news/nuggets-nets-20210111"),
    SG: role("secondary", "Documented shooting-guard rookie season in Seattle.", "https://www.basketball-reference.com/players/d/duranke01.html"),
  },
  kevin_garnett: {
    C: role("secondary", "Established late-career center role in Boston.", "https://www.boston.com/sports/boston-celtics/2012/09/19/roster_focus_ke_1/"),
    SF: role("secondary", "Documented early-career small-forward role in Minnesota.", "https://www.basketball-reference.com/players/g/garneke01.html"),
    PG: role("limited", "NBA retrospective documents stints across all five positions.", "https://www.nba.com/news/archive-75-kevin-garnett"),
    SG: role("limited", "NBA retrospective documents stints across all five positions.", "https://www.nba.com/news/archive-75-kevin-garnett"),
  },
  kobe_bryant: {SF: role("secondary", "The Lakers documented his switch from shooting guard to starting small forward.", "https://www.nba.com/lakers/news/151004_kobeoffball")},
  larry_bird: {PF: role("secondary", "Bird discussed moving from small forward to power forward later in his career.", "https://www.nba.com/pacers/george-hesitant-open-minded-about-position-change")},
  dirk_nowitzki: {C: role("secondary", "Documented Dallas starting center role later in his career.", "https://www.nba.com/heat/preview-dalmia-170119")},
  willis_reed: {PF: role("secondary", "Played power forward alongside Walt Bellamy before returning to center.", "https://www.nba.com/news/history-nba-legend-willis-reed")},
  charles_barkley: {SF: role("secondary", "Documented NBA small-forward periods as well as his dominant power-forward role.", "https://www.basketball-reference.com/players/b/barklch01.html")},
  scottie_pippen: {PG: role("secondary", "Started at point guard in his last Portland season.", "https://www.nba.com/news/history-nba-legend-scottie-pippen")},
  stephen_curry: {SG: role("limited", "Documented NBA shooting-guard minutes alongside another point guard in Golden State.", "https://morganhilltimes.com/warriors-routed-by-grizzlies/")},
  // Separate historical professional experience: ABA forward role, not NBA minutes.
  moses_malone: {PF: role("limited", "Documented early professional forward role in the ABA; not evidence of NBA power-forward minutes.", "https://www.nba.com/news/history-nba-legend-moses-malone", "ABA")},
  julius_erving: {SG: role("limited", "Retired Players Association lists guard/forward; career reference confirms SG alongside his main SF role.", "https://www.legendsofbasketball.com/alumni/julius-erving/")},
};
export type PositionFit = { tier: FitTier; credit: number; evidence?: Evidence };

export function positionFit(player: LineupPlayer, slot: Position): PositionFit | null {
  const review = Object.hasOwn(positionReviews, player.key) ? positionReviews[player.key] : undefined;
  const evidence = review?.[slot];
  if (evidence) return {tier: evidence.tier, credit: fitCredits[evidence.tier], evidence};
  if (fitsPosition(player.position, slot)) return {tier: "core", credit: fitCredits.core};
  // Missing any listed/reviewed role is not zero. A known player's other slot is
  // simply unreviewed rather than an assertion that they never played there.
  if (!review && !positions.some(([role]) => fitsPosition(player.position, role))) return null;
  return {tier: "unreviewed", credit: fitCredits.unreviewed};
}

export const documentedPosition = (player: LineupPlayer, slot: Position) => {
  const fit = positionFit(player, slot);
  return fit !== null && fit.tier !== "unreviewed";
};

export function roleList(player: LineupPlayer): string {
  const byTier = (tier: FitTier) => positions.filter(([slot]) => positionFit(player, slot)?.tier === tier).map(([slot]) => slot).join("/");
  const core = byTier("core"), secondary = byTier("secondary"), limited = byTier("limited");
  return [core && `Core: ${core}`, secondary && `Secondary: ${secondary}`, limited && `Limited: ${limited}`].filter(Boolean).join(" · ") || "Position unlisted";
}

// A profile keeps its signature position verbatim; only sourced, additional
// roles are exposed here (never the provisional fit fallback).
export function additionalRoles(externalId: unknown, signaturePosition: string | null) {
  if (typeof externalId !== "string" || !Object.hasOwn(positionReviews, externalId)) return [];
  const review = positionReviews[externalId];
  return (["core", "secondary", "limited"] as const).flatMap(tier =>
    positions.flatMap(([slot]) => {
      const evidence = review[slot];
      return evidence?.tier === tier && !fitsPosition(signaturePosition, slot)
        ? [{slot, ...evidence}]
        : [];
    }),
  );
}

export function additionalRoleLabel(externalId: unknown, signaturePosition: string | null): string {
  const roles = additionalRoles(externalId, signaturePosition);
  return (["core", "secondary", "limited"] as const).flatMap(tier => {
    const matching = roles.filter(role => role.tier === tier);
    return ([undefined, "ABA"] as const).flatMap(league => {
      const relevant = matching.filter(role => role.league === league);
      return relevant.length ? [`${relevant.map(role => role.slot).join("/")} (${tier}${league ? `, ${league}` : ""})`] : [];
    });
  }).join(" · ");
}
