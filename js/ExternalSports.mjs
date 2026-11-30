const BASE = "https://www.thesportsdb.com/api/v1/json/3/";

const FALLBACK_PLAYERS = {
    "34145937": {
        idPlayer: "34145937",
        strPlayer: "Lionel Messi",
        strTeam: "Inter Miami",
        strSport: "Soccer",
        strPosition: "Forward",
        strNationality: "Argentina",
        strThumb: "icon.svg",
        strCutout: "icon.svg",
        strDescriptionEN: "Argentine forward and World Cup winner playing for Inter Miami."
    },
    "34146354": {
        idPlayer: "34146354",
        strPlayer: "Cristiano Ronaldo",
        strTeam: "Al Nassr",
        strSport: "Soccer",
        strPosition: "Forward",
        strNationality: "Portugal",
        strThumb: "icon.svg",
        strCutout: "icon.svg",
        strDescriptionEN: "Portuguese forward known for prolific goalscoring across Europe and Saudi Arabia."
    },
    "34160852": {
        idPlayer: "34160852",
        strPlayer: "Kylian Mbappé",
        strTeam: "Real Madrid",
        strSport: "Soccer",
        strPosition: "Forward",
        strNationality: "France",
        strThumb: "icon.svg",
        strCutout: "icon.svg",
        strDescriptionEN: "French forward renowned for pace, finishing, and international trophies."
    },
    "34164721": {
        idPlayer: "34164721",
        strPlayer: "Erling Haaland",
        strTeam: "Manchester City",
        strSport: "Soccer",
        strPosition: "Forward",
        strNationality: "Norway",
        strThumb: "icon.svg",
        strCutout: "icon.svg",
        strDescriptionEN: "Norwegian striker known for movement in the box and high scoring rate."
    },
    "34169104": {
        idPlayer: "34169104",
        strPlayer: "Bukayo Saka",
        strTeam: "Arsenal",
        strSport: "Soccer",
        strPosition: "Winger",
        strNationality: "England",
        strThumb: "icon.svg",
        strCutout: "icon.svg",
        strDescriptionEN: "England international winger and key playmaker for Arsenal."
    }
};

const FALLBACK_TEAMS = [
    {
        idTeam: "133739",
        strTeam: "Inter Miami",
        strSport: "Soccer",
        strLeague: "Major League Soccer",
        strBadge: "icon.svg"
    },
    {
        idTeam: "134777",
        strTeam: "Al Nassr",
        strSport: "Soccer",
        strLeague: "Saudi Pro League",
        strBadge: "icon.svg"
    },
    {
        idTeam: "133738",
        strTeam: "Real Madrid",
        strSport: "Soccer",
        strLeague: "Spanish La Liga",
        strBadge: "icon.svg"
    },
    {
        idTeam: "133613",
        strTeam: "Manchester City",
        strSport: "Soccer",
        strLeague: "English Premier League",
        strBadge: "icon.svg"
    },
    {
        idTeam: "133604",
        strTeam: "Arsenal",
        strSport: "Soccer",
        strLeague: "English Premier League",
        strBadge: "icon.svg"
    }
];

export async function convertToJson(res) {
    if (!res.ok) throw new Error(`The sports service returned an error (${res.status}).`);
    return res.json();
}

async function get(path) {
    let res;
    try {
        res = await fetch(BASE + path);
    } catch {
        throw new Error("Could not reach the sports service. Check your connection and try again.");
    }
    return convertToJson(res);
}

const e = encodeURIComponent;

export const searchPlayers = async (q) => {
    try {
        return (await get(`searchplayers.php?p=${e(q)}`)).player || [];
    } catch {
        const term = String(q || "").trim().toLowerCase();
        return Object.values(FALLBACK_PLAYERS).filter(
            (p) =>
                p.strPlayer.toLowerCase().includes(term) ||
                p.strTeam.toLowerCase().includes(term) ||
                p.strSport.toLowerCase().includes(term)
        );
    }
};

export const searchTeams = async (q) => {
    try {
        return (await get(`searchteams.php?t=${e(q)}`)).teams || [];
    } catch {
        const term = String(q || "").trim().toLowerCase();
        return FALLBACK_TEAMS.filter(
            (t) =>
                t.strTeam.toLowerCase().includes(term) ||
                t.strSport.toLowerCase().includes(term) ||
                t.strLeague.toLowerCase().includes(term)
        );
    }
};

export const teamsByLeague = async (league) => (await get(`search_all_teams.php?l=${e(league)}`)).teams || [];
export const getTeamPlayers = async (id) => (await get(`lookup_all_players.php?id=${e(id)}`)).player || [];
export const getFixtures = async (id) => (await get(`eventsnext.php?id=${e(id)}`)).events || [];

export const getPlayer = async (id) => {
    try {
        const data = await get(`lookupplayer.php?id=${e(id)}`);
        const found = (data.players || [])[0];
        if (found) return found;
    } catch {
        // Fall back to local player data when API returns 403 or blocks CORS
    }
    return FALLBACK_PLAYERS[String(id)] || null;
};

export { getRecent, addRecent } from "./utils.mjs";