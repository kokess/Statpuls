import {
    getRoster,
    saveRoster,
    showAlert,
    getRecent,
    addRecent
} from "./utils.mjs";

export { getRoster, saveRoster, showAlert, getRecent, addRecent };
export const getDream = getRoster;

const STARTER_ROSTER = [
    {
        id: "34145937",
        name: "Lionel Messi",
        team: "Inter Miami",
        sport: "Soccer",
        position: "Forward",
        nationality: "Argentina",
        thumb: "icon.svg"
    },
    {
        id: "34146354",
        name: "Cristiano Ronaldo",
        team: "Al Nassr",
        sport: "Soccer",
        position: "Forward",
        nationality: "Portugal",
        thumb: "icon.svg"
    },
    {
        id: "34160852",
        name: "Kylian Mbappé",
        team: "Real Madrid",
        sport: "Soccer",
        position: "Forward",
        nationality: "France",
        thumb: "icon.svg"
    },
    {
        id: "34164721",
        name: "Erling Haaland",
        team: "Manchester City",
        sport: "Soccer",
        position: "Forward",
        nationality: "Norway",
        thumb: "icon.svg"
    },
    {
        id: "34169104",
        name: "Bukayo Saka",
        team: "Arsenal",
        sport: "Soccer",
        position: "Winger",
        nationality: "England",
        thumb: "icon.svg"
    }
];

export function ensureStarterRoster() {
    if (localStorage.getItem("statpulse_roster_seeded") === null) {
        localStorage.setItem("statpulse_roster_seeded", "true");
        if (getRoster().length === 0) {
            saveRoster(STARTER_ROSTER);
        }
    }
}

export function isOnRoster(id) {
    return getRoster().some((player) => String(player.id) === String(id));
}

export function removeFromRoster(id) {
    const updated = getRoster().filter((player) => String(player.id) !== String(id));
    saveRoster(updated);
    return updated;
}

export function toggleRosterPlayer(player) {
    if (!player || !player.id) return getRoster();
    const current = getRoster();
    const exists = current.some((item) => String(item.id) === String(player.id));

    if (exists) {
        const updated = current.filter((item) => String(item.id) !== String(player.id));
        saveRoster(updated);
        showAlert(`${player.name} removed from Dream Roster.`, "status");
        return updated;
    }

    const entry = {
        id: String(player.id),
        name: player.name || "Unknown Player",
        team: player.team || "",
        sport: player.sport || "",
        position: player.position || "",
        nationality: player.nationality || "",
        thumb: player.thumb || "icon.svg"
    };
    const updated = [...current, entry];
    saveRoster(updated);
    showAlert(`${entry.name} added to Dream Roster.`, "status");
    return updated;
}

export function addToDream(player) {
    if (!player) return getRoster();
    const id = String(player.id ?? player.idPlayer ?? "");
    if (!id) return getRoster();

    const name = player.name || player.strPlayer || "Unknown Player";
    const current = getRoster();
    const exists = current.some((item) => String(item.id) === id);

    if (exists) {
        showAlert(`${name} is already in Dream Roster.`, "status");
        return current;
    }

    const entry = {
        id,
        name,
        team: player.team || player.strTeam || "",
        sport: player.sport || player.strSport || "",
        position: player.position || player.strPosition || "",
        nationality: player.nationality || player.strNationality || "",
        thumb: player.thumb || player.strThumb || player.strCutout || "icon.svg"
    };

    const updated = [...current, entry];
    saveRoster(updated);
    showAlert(`${entry.name} added to Dream Roster.`, "status");
    return updated;
}

export function removeFromDream(id) {
    return removeFromRoster(id);
}

export function toggleDream(player) {
    return toggleRosterPlayer(player);
}

export function totals(list = getRoster()) {
    const items = Array.isArray(list) ? list : [];
    const teams = new Set(items.map((p) => p.team || p.strTeam).filter(Boolean));
    const sports = new Set(items.map((p) => p.sport || p.strSport).filter(Boolean));
    const positions = new Set(items.map((p) => p.position || p.strPosition).filter(Boolean));

    return {
        count: items.length,
        total: items.length,
        players: items.length,
        teams: teams.size,
        sports: sports.size,
        positions: positions.size
    };
}