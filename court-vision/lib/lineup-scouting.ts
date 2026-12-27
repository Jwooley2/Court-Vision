import type { PositionFit } from "./position-fit";
import { positions, type LineupPlayer, type Position } from "./starting-five";

export type ScoutingPick = {
  slot: Position;
  player: LineupPlayer;
  values: readonly [number, number, number]; // career PPG, RPG, APG
  fit: PositionFit;
};

const list = (items: readonly string[]) => new Intl.ListFormat("en", { style: "long", type: "conjunction" }).format(items);
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const name = (pick: ScoutingPick) => pick.player.name;
const roleName = (slot: Position) => positions.find(([key]) => key === slot)![1].toLowerCase();

function leaders(picks: readonly ScoutingPick[], index: number) {
  const max = Math.max(...picks.map(p => p.values[index]));
  return max > 0 ? picks.filter(p => close(p.values[index], max)) : [];
}

function nextOption(picks: readonly ScoutingPick[], index: number, exclude: readonly ScoutingPick[]) {
  const available = picks.filter(p => !exclude.includes(p) && p.values[index] > 0);
  if (!available.length) return undefined;
  const max = Math.max(...available.map(p => p.values[index]));
  const tied = available.filter(p => close(p.values[index], max));
  // Do not invent a unique second option when several players have equal data.
  return tied.length === 1 ? tied[0] : undefined;
}

// Conditional basketball analysis, not a simulation. The numeric rubric is
// untouched; only observed box-score strengths and reviewed role experience
// inform the possible game plan and matchup questions.
export function scoutLineup(picks: readonly ScoutingPick[], averages: readonly number[], targets: readonly number[]): string {
  const scoring = leaders(picks, 0), boards = leaders(picks, 1), creators = leaders(picks, 2);
  const scorer = scoring.length === 1 ? scoring[0] : undefined;
  const creator = creators.length === 1 ? creators[0] : undefined;
  const rebounder = boards.length === 1 ? boards[0] : undefined;
  const ratios = averages.map((value, i) => Math.min(value / targets[i], 1));
  const min = Math.min(...ratios), max = Math.max(...ratios);
  const weak = ratios.flatMap((ratio, i) => close(ratio, min) ? [i] : []);
  const strong = ratios.flatMap((ratio, i) => close(ratio, max) ? [i] : []);
  const boardsAreConcern = min < .95 && weak.length === 1 && weak[0] === 1;
  const secondScorer = scorer ? nextOption(picks, 0, [scorer]) : undefined;
  const secondBoard = rebounder ? nextOption(picks, 1, [rebounder]) : undefined;
  const secondCreator = creator ? nextOption(picks, 2, [creator]) : undefined;
  // Naming a secondary contributor is useful only when there is meaningful
  // observed production, and avoids manufacturing a leader out of a tie.
  const scoringHelp = secondScorer && scorer && secondScorer.values[0] >= scorer.values[0] * .65 ? secondScorer : undefined;
  const boardHelp = secondBoard && rebounder && secondBoard.values[1] >= rebounder.values[1] * .65 ? secondBoard : undefined;

  let gamePlan: string;
  if (averages.every(value => close(value, 0))) {
    gamePlan = "There isn't enough positive production in these career lines to imagine a convincing offensive plan yet.";
  } else if (strong.length === 1 && strong[0] === 1 && rebounder) {
    gamePlan = `This five could make its living on the glass, with ${name(rebounder)}${boardHelp ? ` and ${name(boardHelp)}` : ""} securing rebounds and giving the offense more chances. ${scorer ? `${name(scorer)}${scoringHelp ? ` and ${name(scoringHelp)}` : ""} could supply the scoring.` : "The group could then look for scoring by committee."}`;
  } else if (scorer && creator === scorer && rebounder === scorer) {
    gamePlan = `This could be a one-star engine: ${name(scorer)} offers the clearest scoring, passing and rebounding outlet. ${scoringHelp ? `${name(scoringHelp)} could take some of the scoring burden off that engine.` : "The supporting cast would need to share the workload so not every possession runs through the same player."}`;
  } else if (scorer && creator && scorer !== creator) {
    const creation = creator.slot === "C" || creator.slot === "PF"
      ? `${name(creator)} operating as a passing hub`
      : `${name(creator)} pulling the strings`;
    gamePlan = `Picture ${creation}, finding ${name(scorer)} as the first scoring option${scoringHelp && scoringHelp !== creator ? ` and ${name(scoringHelp)} as another outlet when the defense loads up` : ""}.`;
    if (!boardsAreConcern && rebounder && rebounder !== scorer && rebounder !== creator && rebounder !== scoringHelp) {
      gamePlan += ` ${name(rebounder)} could take the lead on the glass.`;
    } else if (!boardsAreConcern && rebounder) {
      gamePlan += ` ${name(rebounder)} could also shoulder much of the work on the boards.`;
    }
  } else if (scorer && creator === scorer) {
    gamePlan = `The offense could run through ${name(scorer)} as both initiator and finisher${scoringHelp ? `, with ${name(scoringHelp)} taking turns as another scoring option` : ""}.`;
    if (!boardsAreConcern && rebounder && rebounder !== scorer) gamePlan += ` ${name(rebounder)} could lead the battle for rebounds.`;
  } else if (scorer) {
    const shared = creators.length === 2 ? ` ${list(creators.map(name))} could share the creation duties.` : " The group could share the creation duties.";
    gamePlan = `The attack could lean on ${name(scorer)}${scoringHelp ? ` and ${name(scoringHelp)}` : ""} for points.${shared}`;
    if (!boardsAreConcern && rebounder && rebounder !== scorer) gamePlan += ` ${name(rebounder)} could handle much of the work on the glass.`;
  } else if (creator) {
    gamePlan = `With ${name(creator)} orchestrating, this five could look for scoring by committee rather than relying on a single standout scorer.`;
    if (!boardsAreConcern && rebounder) gamePlan += ` ${name(rebounder)} offers a natural focal point on the boards.`;
  } else if (rebounder) {
    gamePlan = `The group could spread the scoring and passing workload, while ${name(rebounder)} takes the lead on the glass.`;
  } else {
    gamePlan = "This looks like a five that could share the workload rather than needing one clear centerpiece.";
  }

  let challenge: string;
  if (averages.every(value => close(value, 0))) {
    challenge = "The first question would be how the five create shots, move the ball and secure possessions.";
  } else if (min >= .95) {
    challenge = "There's no obvious scoring, rebounding or passing hole on paper. The real test would be sharing touches and making all those pieces work together.";
  } else if (weak.length > 1) {
    const labels = ["finding reliable scoring", "winning rebounds", "creating good looks for teammates"];
    challenge = `The matchup question would be ${list(weak.map(i => labels[i]))} under pressure, especially when the opponent disrupts the first option.`;
  } else if (weak[0] === 1) {
    challenge = rebounder && secondBoard
      ? `Against a team that pounds the boards, ${name(rebounder)} may need help from ${name(secondBoard)} to finish possessions.`
      : "The glass could be the swing factor against a strong rebounding team; the whole five may need to get involved in securing possessions.";
  } else if (weak[0] === 2) {
    challenge = creator && secondCreator
      ? `If the defense pressures ${name(creator)}, can ${name(secondCreator)} keep the offense moving and create good looks for everyone else?`
      : "Against a defense that takes away the first option, the question would be whether this group can keep the ball moving and create quality looks.";
  } else {
    challenge = scorer && secondScorer
      ? `The test comes if an opponent takes away ${name(scorer)}: can ${name(secondScorer)} and the rest of the five generate enough points?`
      : "The matchup question would be where the team finds reliable points when the opponent takes away its first option.";
  }

  const unreviewed = picks.filter(p => p.fit.tier === "unreviewed");
  const limited = picks.filter(p => p.fit.tier === "limited");
  const experiments = [...unreviewed, ...limited];
  let wildcard = "";
  if (experiments.length) {
    const pick = experiments[0];
    wildcard = pick.fit.tier === "unreviewed"
      ? ` ${name(pick)} at ${roleName(pick.slot)} is an experiment without verified role history in our data${experiments.length > 1 ? ", alongside other unconventional picks" : ""}.`
      : ` The twist is ${name(pick)} at ${roleName(pick.slot)}: a documented but less-established role${experiments.length > 1 ? " among several unconventional picks" : ""}.`;
  }
  return `${gamePlan} ${challenge}${wildcard}`;
}
