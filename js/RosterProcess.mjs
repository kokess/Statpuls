import { getLocalStorage, setLocalStorage } from "./utils.mjs";
const ROSTER = "sp-roster", RECENT = "sp-recent";

const slim = (p) => ({
    id: p.idPlayer, name: p.strPlayer, team: p.strTeam, pos: p.strPosition,
    nation: p.strNationality, thumb: p.strCutout || p.strThumb, wage: p.strWage, sport: p.strSport
});

export const getDream = () => getLocalStorage(ROSTER);
export function addToDream(player) {
    if (!player || !player.idPlayer) return "invalid";
    const list = getDream();
    if (list.some((p) => p.id === player.idPlayer)) return "duplicate";
    list.push(slim(player));
    setLocalStorage(ROSTER, list);
    return "added";
}
export const removeFromDream = (id) => setLocalStorage(ROSTER, getDream().filter((p) => p.id !== id));
export const clearDream = () => setLocalStorage(ROSTER, []);

export const getRecent = () => getLocalStorage(RECENT);
export function addRecent(player) {
    const list = getRecent().filter((p) => p.id !== player.idPlayer);
    list.unshift(slim(player));
    setLocalStorage(RECENT, list.slice(0, 6));
}

function wageNumber(text) {
    const m = /(\d[\d,.]*)\s*(million|m\b)?/i.exec(text || "");
    if (!m) return 0;
    const n = parseFloat(m[1].replace(/,/g, ""));
    return m[2] ? n * 1e6 : n;
}
export function totals(list) {
    const uniq = (key) => new Set(list.map((p) => p[key]).filter(Boolean)).size;
    const wages = list.map((p) => wageNumber(p.wage)).filter(Boolean);
    return {
        players: list.length, teams: uniq("team"), positions: uniq("pos"), countries: uniq("nation"),
        wageTotal: wages.reduce((a, b) => a + b, 0), wageCount: wages.length
    };
}