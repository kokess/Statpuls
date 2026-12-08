const TSDB_BASE = "https://www.thesportsdb.com/api/v1/json/3";
const TSDB_ALT_BASE = "https://www.thesportsdb.com/api/v1/json/123";
const ESPN_NEWS_BASE = "https://site.api.espn.com/apis/site/v2/sports";

async function fetchJson(url, fallbackMessage) {
    const res = await fetch(url);
    if (!res.ok) {
        throw new Error(`${fallbackMessage} (HTTP ${res.status})`);
    }
    return res.json();
}

export async function searchPlayers(query) {
    const data = await fetchJson(
        `${TSDB_BASE}/searchplayers.php?p=${encodeURIComponent(query)}`,
        "Could not search players"
    );
    return Array.isArray(data.player) ? data.player : [];
}

export async function searchTeams(query) {
    const data = await fetchJson(
        `${TSDB_BASE}/searchteams.php?t=${encodeURIComponent(query)}`,
        "Could not search teams"
    );
    return Array.isArray(data.teams) ? data.teams : [];
}

export async function teamsByLeague(leagueName) {
    const data = await fetchJson(
        `${TSDB_BASE}/search_all_teams.php?l=${encodeURIComponent(leagueName)}`,
        "Could not load league teams"
    );
    return Array.isArray(data.teams) ? data.teams : [];
}

export async function getPlayer(id) {
    for (const base of [TSDB_BASE, TSDB_ALT_BASE]) {
        try {
            const data = await fetchJson(
                `${base}/lookupplayer.php?id=${encodeURIComponent(id)}`,
                "Could not load player profile"
            );
            if (Array.isArray(data.players) && data.players.length) {
                return data.players[0];
            }
        } catch {
            // Try next endpoint or let main.js fall back to saved roster data
        }
    }
    return null;
}

export async function getTeamPlayers(teamId) {
    const data = await fetchJson(
        `${TSDB_BASE}/lookup_all_players.php?id=${encodeURIComponent(teamId)}`,
        "Could not load team roster"
    );
    return Array.isArray(data.player) ? data.player : [];
}

export async function getFixtures(teamId) {
    const data = await fetchJson(
        `${TSDB_BASE}/eventsnext.php?id=${encodeURIComponent(teamId)}`,
        "Could not load upcoming fixtures"
    );
    return Array.isArray(data.events) ? data.events : [];
}

// Second External API: ESPN Public Sports News API
export async function getSportsNews(sport = "soccer", league = "eng.1", limit = 4) {
    const data = await fetchJson(
        `${ESPN_NEWS_BASE}/${encodeURIComponent(sport)}/${encodeURIComponent(league)}/news?limit=${limit}`,
        "Could not load live sports headlines"
    );
    return Array.isArray(data.articles) ? data.articles : [];
}