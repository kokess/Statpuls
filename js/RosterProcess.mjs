import { getRoster, saveRoster, showAlert } from "./utils.mjs";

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