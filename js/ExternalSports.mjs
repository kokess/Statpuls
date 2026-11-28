const BASE = "https://www.thesportsdb.com/api/v1/json/3/";

export async function convertToJson(res) {
    if (!res.ok) throw new Error(`The sports service returned an error (${res.status}).`);
    return res.json();
}
async function get(path) {
    let res;
    try { res = await fetch(BASE + path); }
    catch { throw new Error("Could not reach the sports service. Check your connection and try again."); }
    return convertToJson(res);
}
const e = encodeURIComponent;
export const searchPlayers = async (q) => (await get(`searchplayers.php?p=${e(q)}`)).player || [];
export const searchTeams = async (q) => (await get(`searchteams.php?t=${e(q)}`)).teams || [];
export const teamsByLeague = async (league) => (await get(`search_all_teams.php?l=${e(league)}`)).teams || [];
export const getTeamPlayers = async (id) => (await get(`lookup_all_players.php?id=${e(id)}`)).player || [];
export const getFixtures = async (id) => (await get(`eventsnext.php?id=${e(id)}`)).events || [];
export const getPlayer = async (id) => ((await get(`lookupplayer.php?id=${e(id)}`)).players || [])[0];