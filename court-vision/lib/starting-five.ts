export const positions = [
  ["PG", "Point guard"], ["SG", "Shooting guard"], ["SF", "Small forward"],
  ["PF", "Power forward"], ["C", "Center"],
] as const;

export type Position = typeof positions[number][0];

export type LineupPlayer = {
  key: string;
  id: number;
  name: string;
  position: string | null;
  hallOfFame: boolean;
  gradeStats?: { points: number | null; rebounds: number | null; assists: number | null };
};

export type Lineup = Partial<Record<Position, string>>;

export const lineupStorageKey = "court-vision:starting-five:v1";

export function parseLineup(raw: string, players: readonly LineupPlayer[]): Lineup {
  if (!raw || raw.length > 4000) return {};
  let value: unknown;
  try { value = JSON.parse(raw); } catch { return {}; }
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const keys = new Set(players.map((p) => p.key));
  const used = new Set<string>();
  const lineup: Lineup = {};
  for (const [slot] of positions) {
    const key = Object.hasOwn(value, slot) ? (value as Record<string, unknown>)[slot] : null;
    if (typeof key === "string" && keys.has(key) && !used.has(key)) {
      used.add(key);
      lineup[slot] = key;
    }
  }
  return lineup;
}

export function assignPlayer(lineup: Lineup, slot: Position, key: string, players: readonly LineupPlayer[]): Lineup {
  if (!players.some((p) => p.key === key) || Object.entries(lineup).some(([role, existing]) => role !== slot && existing === key)) return lineup;
  return { ...lineup, [slot]: key };
}

export function nextOpenSlot(lineup: Lineup, after: Position): Position | null {
  const index = positions.findIndex(([slot]) => slot === after);
  const order = [...positions.slice(index + 1), ...positions.slice(0, index + 1)];
  return order.find(([slot]) => lineup[slot] === undefined)?.[0] ?? null;
}

function normalized(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/\p{Diacritic}/gu, "").replace(/[^a-z\d]/g, "");
}

export function matchesName(name: string, search: string) {
  return normalized(name).includes(normalized(search));
}

export function fitsPosition(listed: string | null, slot: Position): boolean {
  if (!listed) return false;
  return listed.toUpperCase().split(/[\/,;-]+/).some((part) => {
    const p = part.trim().replace(/\s+/g, " ");
    return p === slot || (p === "G" && (slot === "PG" || slot === "SG")) ||
      (p === "F" && (slot === "SF" || slot === "PF")) ||
      positions.some(([key, label]) => key === slot && p === label.toUpperCase());
  });
}
