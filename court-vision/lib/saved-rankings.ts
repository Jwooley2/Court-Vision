import { activeCriteria, criteria, presets, type Weights } from "./rankings";

export type SavedPreset = {
  name: string;
  weights: Weights;
  minimumElite: number;
  visibility: "private";
};

export const SAVED_PRESET_KEY = "court-vision:ranking-presets:v1";
export const MAX_SAVED_PRESETS = 20;
export const MAX_PRESET_NAME = 48;

export function parseSavedPresets(raw: string): SavedPreset[] {
  if (!raw || raw.length > 64_000) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const result: SavedPreset[] = [];
    const seen = new Set<string>();
    for (const item of data.slice(0, MAX_SAVED_PRESETS)) {
      if (typeof item !== "object" || item === null || item.visibility !== "private" || typeof item.name !== "string") continue;
      const name = item.name.trim();
      if (!name || name.length > MAX_PRESET_NAME || seen.has(name.toLowerCase())) continue;
      if (typeof item.weights !== "object" || item.weights === null) continue;
      const weights = { ...presets["Clear weights"] };
      for (const { key } of criteria) {
        const v: unknown = item.weights[key];
        if (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 5) weights[key] = v;
      }
      if (activeCriteria(weights).length === 0) continue;
      const minimumElite = Number.isInteger(item.minimumElite) && item.minimumElite >= 0 && item.minimumElite <= 100 ? item.minimumElite : 0;
      seen.add(name.toLowerCase());
      result.push({ name, visibility: "private", minimumElite, weights });
    }
    return result;
  } catch {
    return [];
  }
}
