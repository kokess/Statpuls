const ESPN_SITE_BASE = "https://site.api.espn.com/apis/site/v2/sports";
const ESPN_WEB_BASE = "https://site.web.api.espn.com/apis/common/v3";

const LEAGUE_MAP = {
    NBA: { sport: "basketball", league: "nba", label: "NBA", sportLabel: "Basketball" },
    NFL: { sport: "football", league: "nfl", label: "NFL", sportLabel: "American Football" },
    "English Premier League": {
        sport: "soccer",
        league: "eng.1",
        label: "English Premier League",
        sportLabel: "Soccer"
    },
    MLB: { sport: "baseball", league: "mlb", label: "MLB", sportLabel: "Baseball" }
};

const FALLBACK_PLAYERS = [
    {
        idPlayer: "45843",
        strPlayer: "Lionel Messi",
        strTeam: "Inter Miami CF",
        strSport: "Soccer",
        strPosition: "Forward",
        strNationality: "Argentina",
        dateBorn: "1987-06-24",
        strHeight: "1.70 m",
        strWeight: "72 kg",
        strThumb: "icon.svg",
        strDescriptionEN:
            "Argentine professional footballer who plays as a forward for and captains both Major League Soccer club Inter Miami and the Argentina national team."
    },
    {
        idPlayer: "22774",
        strPlayer: "Cristiano Ronaldo",
        strTeam: "Al Nassr",
        strSport: "Soccer",
        strPosition: "Forward",
        strNationality: "Portugal",
        dateBorn: "1985-02-05",
        strHeight: "1.87 m",
        strWeight: "83 kg",
        strThumb: "icon.svg",
        strDescriptionEN:
            "Portuguese professional footballer who plays as a forward for and captains both Saudi Pro League club Al Nassr and the Portugal national team."
    },
    {
        idPlayer: "231392",
        strPlayer: "Kylian Mbappé",
        strTeam: "Real Madrid",
        strSport: "Soccer",
        strPosition: "Forward",
        strNationality: "France",
        dateBorn: "1998-12-20",
        strHeight: "1.78 m",
        strWeight: "75 kg",
        strThumb: "icon.svg",
        strDescriptionEN:
            "French professional footballer who plays as a forward for La Liga club Real Madrid and captains the France national team."
    },
    {
        idPlayer: "253989",
        strPlayer: "Erling Haaland",
        strTeam: "Manchester City",
        strSport: "Soccer",
        strPosition: "Forward",
        strNationality: "Norway",
        dateBorn: "2000-07-21",
        strHeight: "1.95 m",
        strWeight: "88 kg",
        strThumb: "icon.svg",
        strDescriptionEN:
            "Norwegian professional footballer who plays as a striker for Premier League club Manchester City and the Norway national team."
    },
    {
        idPlayer: "280555",
        strPlayer: "Bukayo Saka",
        strTeam: "Arsenal",
        strSport: "Soccer",
        strPosition: "Winger",
        strNationality: "England",
        dateBorn: "2001-09-05",
        strHeight: "1.78 m",
        strWeight: "72 kg",
        strThumb: "icon.svg",
        strDescriptionEN:
            "English professional footballer who plays as a right winger for Premier League club Arsenal and the England national team."
    },
    {
        idPlayer: "1966",
        strPlayer: "LeBron James",
        strTeam: "Los Angeles Lakers",
        strSport: "Basketball",
        strPosition: "Small Forward",
        strNationality: "United States",
        dateBorn: "1984-12-30",
        strHeight: "2.06 m",
        strWeight: "113 kg",
        strThumb: "icon.svg",
        strDescriptionEN:
            "American professional basketball player for the Los Angeles Lakers of the NBA and the all-time leading scorer in NBA history."
    },
    {
        idPlayer: "3975",
        strPlayer: "Stephen Curry",
        strTeam: "Golden State Warriors",
        strSport: "Basketball",
        strPosition: "Point Guard",
        strNationality: "United States",
        dateBorn: "1988-03-14",
        strHeight: "1.88 m",
        strWeight: "84 kg",
        strThumb: "icon.svg",
        strDescriptionEN:
            "American professional basketball player for the Golden State Warriors of the NBA, widely regarded as the greatest shooter in basketball history."
    }
];

const FALLBACK_TEAMS = [
    {
        idTeam: "soccer:eng.1:359",
        strTeam: "Arsenal",
        strLeague: "English Premier League",
        strSport: "Soccer",
        strStadium: "Emirates Stadium",
        strBadge: "icon.svg"
    },
    {
        idTeam: "soccer:eng.1:382",
        strTeam: "Manchester City",
        strLeague: "English Premier League",
        strSport: "Soccer",
        strStadium: "Etihad Stadium",
        strBadge: "icon.svg"
    },
    {
        idTeam: "basketball:nba:13",
        strTeam: "Los Angeles Lakers",
        strLeague: "NBA",
        strSport: "Basketball",
        strStadium: "Crypto.com Arena",
        strBadge: "icon.svg"
    },
    {
        idTeam: "basketball:nba:9",
        strTeam: "Golden State Warriors",
        strLeague: "NBA",
        strSport: "Basketball",
        strStadium: "Chase Center",
        strBadge: "icon.svg"
    }
];

const playerCache = new Map(FALLBACK_PLAYERS.map((p) => [String(p.idPlayer), p]));

async function fetchJson(url, fallbackMessage) {
    const res = await fetch(url);
    if (!res.ok) {
        throw new Error(`${fallbackMessage} (HTTP ${res.status})`);
    }
    return res.json();
}

function mapSportName(rawSport) {
    const s = String(rawSport || "").toLowerCase();
    if (s === "basketball") return "Basketball";
    if (s === "football") return "American Football";
    if (s === "baseball") return "Baseball";
    return "Soccer";
}

function normalizeEspnAthlete(item) {
    const id = String(item.id || "");
    const sport = mapSportName(item.sport);
    const thumb = item.headshot?.href || "icon.svg";

    const normalized = {
        idPlayer: id,
        strPlayer: item.displayName || item.fullName || "Unknown Athlete",
        strTeam: item.team?.displayName || item.teamRelationships?.[0]?.core?.displayName || "Pro Athlete",
        strSport: sport,
        strPosition: item.position?.displayName || item.position?.abbreviation || "Player",
        strNationality: item.citizenship || item.birthPlace?.country || "International",
        dateBorn: item.dateOfBirth ? item.dateOfBirth.slice(0, 10) : "N/A",
        strHeight: item.displayHeight || "N/A",
        strWeight: item.displayWeight || "N/A",
        strThumb: thumb,
        strDescriptionEN: `${item.displayName || "Athlete"} competes in ${item.league?.abbreviation || sport}.`
    };
    if (id) playerCache.set(id, normalized);
    return normalized;
}

export async function searchPlayers(query) {
    const q = query.trim();
    if (!q) return [];

    const localMatches = FALLBACK_PLAYERS.filter(
        (p) =>
            p.strPlayer.toLowerCase().includes(q.toLowerCase()) ||
            p.strTeam.toLowerCase().includes(q.toLowerCase())
    );

    try {
        const data = await fetchJson(
            `${ESPN_WEB_BASE}/search?query=${encodeURIComponent(q)}&limit=12&type=player`,
            "Could not search players"
        );
        const items = Array.isArray(data.items) ? data.items : [];
        const live = items.map(normalizeEspnAthlete);

        const seen = new Set(localMatches.map((p) => p.strPlayer.toLowerCase()));
        return [
            ...localMatches,
            ...live.filter((p) => !seen.has(p.strPlayer.toLowerCase()))
        ];
    } catch {
        return localMatches;
    }
}

export async function searchTeams(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    return FALLBACK_TEAMS.filter(
        (t) =>
            t.strTeam.toLowerCase().includes(q) ||
            t.strLeague.toLowerCase().includes(q)
    );
}

export async function teamsByLeague(leagueName) {
    const cfg = LEAGUE_MAP[leagueName];
    if (!cfg) return [];

    try {
        const data = await fetchJson(
            `${ESPN_SITE_BASE}/${cfg.sport}/${cfg.league}/teams`,
            "Could not load league teams"
        );
        const rawTeams = data?.sports?.[0]?.leagues?.[0]?.teams || [];
        return rawTeams.map(({ team }) => ({
            idTeam: `${cfg.sport}:${cfg.league}:${team.id}`,
            strTeam: team.displayName,
            strLeague: cfg.label,
            strSport: cfg.sportLabel,
            strStadium: team.venue?.fullName || team.location || "",
            strBadge: team.logos?.[0]?.href || "icon.svg"
        }));
    } catch {
        return FALLBACK_TEAMS.filter((t) => t.strLeague === cfg.label);
    }
}

export async function getPlayer(id) {
    const key = String(id);
    if (playerCache.has(key)) {
        return playerCache.get(key);
    }
    return FALLBACK_PLAYERS.find((p) => String(p.idPlayer) === key) || null;
}

export async function getTeamPlayers(teamId) {
    const [sport, league, rawId] = String(teamId).split(":");
    if (!sport || !league || !rawId) return [];

    try {
        const data = await fetchJson(
            `${ESPN_SITE_BASE}/${sport}/${league}/teams/${rawId}/roster`,
            "Could not load team roster"
        );

        const flatAthletes = Array.isArray(data.athletes)
            ? data.athletes.flatMap((group) => (Array.isArray(group.items) ? group.items : [group]))
            : [];

        return flatAthletes.slice(0, 12).map((a) =>
            normalizeEspnAthlete({
                ...a,
                sport,
                team: data.team
            })
        );
    } catch {
        return FALLBACK_PLAYERS.slice(0, 5);
    }
}

export async function getFixtures(teamId) {
    const [sport, league, rawId] = String(teamId).split(":");
    if (!sport || !league || !rawId) return [];

    try {
        const data = await fetchJson(
            `${ESPN_SITE_BASE}/${sport}/${league}/teams/${rawId}/schedule`,
            "Could not load upcoming fixtures"
        );
        const events = Array.isArray(data.events) ? data.events : [];
        const upcoming = events.filter((ev) => !ev.competitions?.[0]?.status?.type?.completed);
        const list = upcoming.length ? upcoming : events.slice(-5);

        return list.slice(0, 5).map((ev) => ({
            strEvent: ev.name || ev.shortName || "Scheduled Match",
            dateEvent: ev.date ? ev.date.slice(0, 10) : "",
            strTime: ev.date ? ev.date.slice(11, 16) + " UTC" : ""
        }));
    } catch {
        return [];
    }
}

// Second External API: ESPN Public Sports News API
export async function getSportsNews(sport = "soccer", league = "eng.1", limit = 4) {
    const data = await fetchJson(
        `${ESPN_SITE_BASE}/${encodeURIComponent(sport)}/${encodeURIComponent(league)}/news?limit=${limit}`,
        "Could not load live sports headlines"
    );
    return Array.isArray(data.articles) ? data.articles : [];
}