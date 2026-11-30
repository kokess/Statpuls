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