import { rankingAwardNames } from "./rankings";
import { withPlayerRead } from "./supabase";
import { parsePlayingDecade, playerIdsActiveIn } from "./playing-decades";
import { isPreviewFixtureMode } from "./preview-fixtures";

export type PlayerFilters = { search?: string; position?: string; decade?: string };

export function readPlayers({ search, position, decade }: PlayerFilters) {
  const fixtures = isPreviewFixtureMode();
  const selectedDecade = parsePlayingDecade(decade, fixtures);
  return withPlayerRead(async (client) => {
    let query = client.from("players").select(`
      id, external_id, name, position, era, championships, mvps, hall_of_fame,
      player_career_stats (career_ppg, career_rpg, career_apg)
    `).order("name").retry(false);
    if (search) query = query.ilike("name", `%${search}%`);
    if (position) query = query.eq("position", position);
    if (selectedDecade) query = query.in("external_id", playerIdsActiveIn(selectedDecade, fixtures));
    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  });
}

export function isPlayerId(id: string) {
  return /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
}

export async function readPlayerProfile(id: string) {
  if (!isPlayerId(id)) return null;
  return withPlayerRead(async (client) => {
    const { data: player, error } = await client.from("players")
      .select("*").eq("id", id).maybeSingle().retry(false);
    if (error) throw error;
    if (!player) return null;
    const [career, accolades] = await Promise.all([
      client.from("player_career_stats").select("*").eq("player_id", id).maybeSingle().retry(false),
      client.from("player_accolades").select("*").eq("player_id", id)
        .order("season_year", { ascending: true, nullsFirst: false })
        .order("accolade_name", { ascending: true }).retry(false),
    ]);
    if (career.error || accolades.error) {
      throw career.error || accolades.error;
    }
    return {
      player,
      careerStats: career.data,
      accolades: accolades.data ?? [],
    };
  });
}

export function readRankingRoster() {
  return withPlayerRead(async (client) => {
    const { data, error } = await client.from("players").select(`
      id, external_id, name, position, championships, mvps,
      player_career_stats (games_played, seasons_played, career_ppg, career_rpg, career_apg,
        career_spg, career_bpg, career_ts_pct),
      player_accolades (league, accolade_name, season_label, season_year)
    `)
      .in("player_accolades.accolade_name", rankingAwardNames).order("name").retry(false);
    if (error) throw error;
    return data ?? [];
  });
}
