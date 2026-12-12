import { activeCriteria, rankPlayers, type RankingPlayer, type Weights } from "./rankings";

export function summarizeMatchup(roster: RankingPlayer[], left: RankingPlayer, right: RankingPlayer, weights: Weights, minimumElite: number) {
  const result = rankPlayers(roster, weights, minimumElite);
  const lookup = (p: RankingPlayer) => {
    const full = result.ranked.find(r => r.player.id === p.id);
    if (full) return { kind:"full", score:full.score, name:p.name, missing:[] } as const;
    const partial = result.partial.find(r => r.player.id === p.id);
    if (partial) return {
      kind:"partial", score:partial.score, name:p.name,
      missing:partial.missing.map<string>(x=>x.label).concat(partial.minimumUnverified && !partial.missing.some(x=>x.key==="elite") ? ["All-NBA minimum not verified"] : []),
    } as const;
    const below = result.belowMinimum.some(r => r.id === p.id);
    const unranked = result.unranked.find(r => r.player.id === p.id);
    return {kind:below ? "below" : "no-score", score:null, name:p.name, missing:unranked?.missing.map(x=>x.label) ?? []} as const;
  };
  const lhs=lookup(left), rhs=lookup(right);
  const active = activeCriteria(weights);
  const total = active.reduce((sum,c)=>sum+weights[c.key],0);
  if (!result.active) return {lhs,rhs,answer:"Choose at least one weight.",drivers:[]};
  if (lhs.kind !== "full" || rhs.kind !== "full") {
    const match = lhs.kind === "full" ? lhs : rhs.kind === "full" ? rhs : null;
    return { lhs,rhs,answer:match ? `${match.name} is the only complete match.` : "No directly comparable scores.", drivers:[] };
  }
  const answer=lhs.score === rhs.score ? "It’s a tie at these weights." : `${lhs.score > rhs.score ? left.name : right.name} leads with these weights.`;
  const drivers=active.flatMap((c)=>{
    const a=left.values[c.key], b=right.values[c.key];
    if (a === null || b === null || a === b) return [];
    const max=roster.reduce((v,p)=>Math.max(v,p.values[c.key] ?? 0),0);
    if (max <= 0) return [];
    return [{key:c.key,label:c.label,unit:c.unit,left:a,right:b,weight:weights[c.key],leading:a>b?left.name:right.name,points:Math.abs(a-b)/max*weights[c.key]/total*100}];
  }).sort((a,b)=>b.points-a.points).slice(0,3);
  return {lhs,rhs,answer,drivers};
}
