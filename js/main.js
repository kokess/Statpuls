import { qs, esc, alertMessage, loadHeaderFooter } from "./utils.mjs";
import * as API from "./ExternalSports.mjs";
import * as R from "./RosterProcess.mjs";
import { ensureStarterRoster } from "./RosterProcess.mjs";
import {
    addRecent,
    getParam,
    getRecent,
    renderChrome,
    showAlert
} from "./utils.mjs";

renderChrome();
ensureStarterRoster();

loadHeaderFooter();
const page = document.body.dataset.page;
const cache = {};
const pic = (u) => `<img src="${esc(u || "icon.svg")}" alt="" loading="lazy" onerror="this.src='icon.svg'">`;
const fail = (err) => alertMessage(err.message || "Something went wrong. Try again.");

const playerCard = (p) => `<article class="card" data-player="${esc(p.idPlayer)}" tabindex="0">
  ${pic(p.strCutout || p.strThumb)}<h3>${esc(p.strPlayer)}</h3>
  <span class="muted">${esc(p.strPosition || "Position unknown")} &bull; ${esc(p.strTeam || "No team listed")}</span>
  <span class="tag">${esc(p.strSport || "Sport")}</span>
  <button class="btn primary" data-add="${esc(p.idPlayer)}" type="button">Add to Dream Roster</button></article>`;
const teamCard = (t) => `<article class="card" data-team="${esc(t.idTeam)}" tabindex="0">
  ${pic(t.strBadge || t.strTeamBadge)}<h3>${esc(t.strTeam)}</h3>
  <span class="muted">${esc(t.strLeague || "")} &bull; ${esc(t.strStadium || "")}</span>
  <span class="tag">View roster and games</span></article>`;

function addPlayer(id) {
    const status = R.addToDream(cache[id]);
    if (status === "added") { alertMessage(`${cache[id].strPlayer} joined your Dream Roster.`, "success"); loadHeaderFooter(); }
    else if (status === "duplicate") alertMessage("That player is already on your Dream Roster.", "warn");
    else alertMessage("That player could not be added. Pick a player from the results.");
}
function wire(root) {
    root.onclick = (ev) => {
        const add = ev.target.closest("[data-add]");
        if (add) return addPlayer(add.dataset.add);
        const pl = ev.target.closest("[data-player]");
        if (pl) return (location.href = `player.html?id=${pl.dataset.player}`);
        const tm = ev.target.closest("[data-team]");
        if (tm) showTeam(tm.dataset.team, tm.querySelector("h3").textContent);
    };
    root.onkeydown = (ev) => { if (ev.key === "Enter" && ev.target.matches(".card")) ev.target.click(); };
}

async function showTeam(id, name) {
    const box = qs("#team-detail");
    box.innerHTML = `<h2>${esc(name)}</h2><p class="muted">Loading roster and fixtures...</p>`;
    box.scrollIntoView({ behavior: "smooth" });
    const [roster, games] = await Promise.allSettled([API.getTeamPlayers(id), API.getFixtures(id)]);
    let html = `<h2>${esc(name)}</h2><h3>Upcoming games</h3>`;
    if (games.status === "rejected") { fail(games.reason); html += `<p class="muted">Fixtures failed to load.</p>`; }
    else html += games.value.length ? games.value.map((g) => `<div class="fixture"><span>${esc(g.strEvent)}</span>
    <span class="muted">${esc(g.dateEvent)} ${esc(g.strTime || "")} &bull; ${esc(g.strVenue || "Venue TBA")}</span></div>`).join("")
        : `<p class="muted">No upcoming games are listed for this team.</p>`;
    html += `<h3 style="margin-top:1.5rem">Roster</h3>`;
    if (roster.status === "rejected") { fail(roster.reason); html += `<p class="muted">Roster failed to load.</p>`; }
    else if (!roster.value.length) html += `<p class="muted">No roster is listed for this team.</p>`;
    else { roster.value.forEach((p) => (cache[p.idPlayer] = p)); html += `<div class="grid">${roster.value.map(playerCard).join("")}</div>`; }
    box.innerHTML = html;
}

async function runSearch() {
    const q = qs("#q").value.trim(), sel = qs("#league"), sport = sel.value, results = qs("#results");
    qs("#team-detail").innerHTML = "";
    if (!q && !sport) return alertMessage("Type a player or team name, or choose a league.", "warn");
    results.innerHTML = `<p class="muted">Searching...</p>`;
    try {
        let teams, players = [];
        if (!q) teams = await API.teamsByLeague(sel.selectedOptions[0].dataset.league);
        else {
            [players, teams] = await Promise.all([API.searchPlayers(q), API.searchTeams(q)]);
            if (sport) { players = players.filter((p) => p.strSport === sport); teams = teams.filter((t) => t.strSport === sport); }
        }
        players.forEach((p) => (cache[p.idPlayer] = p));
        results.innerHTML = (teams.length ? `<h2>Teams</h2><div class="grid">${teams.map(teamCard).join("")}</div>` : "")
            + (players.length ? `<h2>Players</h2><div class="grid">${players.map(playerCard).join("")}</div>` : "");
        if (!teams.length && !players.length) alertMessage(`No results found${q ? ` for "${q}"` : ""}. Check the spelling or try another league.`, "info");
    } catch (err) { results.innerHTML = ""; fail(err); }
}

function renderRecent() {
    const recent = R.getRecent();
    qs("#recent").innerHTML = recent.length ? `<h2>Recently viewed</h2><div class="grid">${recent.map((p) =>
        `<article class="card" data-player="${esc(p.id)}" tabindex="0">${pic(p.thumb)}<h3>${esc(p.name)}</h3><span class="muted">${esc(p.team || "")}</span></article>`).join("")}</div>` : "";
}

async function playerPage() {
    const id = new URLSearchParams(location.search).get("id"), box = qs("#player");
    if (!id) return alertMessage("No player was selected. Go back and pick a player.");
    try {
        const p = await API.getPlayer(id);
        if (!p) return alertMessage("That player was not found.", "info");
        cache[p.idPlayer] = p; R.addRecent(p);
        const facts = [["Team", p.strTeam], ["Position", p.strPosition], ["Sport", p.strSport], ["Nationality", p.strNationality],
        ["Born", p.dateBorn], ["Birthplace", p.strBirthLocation], ["Height", p.strHeight], ["Weight", p.strWeight],
        ["Wage", p.strWage], ["Signed", p.dateSigned], ["Status", p.strStatus]].filter(([, v]) => v);
        box.innerHTML = `<div class="split">${pic(p.strCutout || p.strThumb)}<div><h1>${esc(p.strPlayer)}</h1>
      <dl class="facts" style="margin-top:1rem">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
      <div class="row"><button class="btn primary" data-add="${esc(p.idPlayer)}" type="button">Add to Dream Roster</button>
      <a class="btn" href="index.html">Back to search</a></div></div></div>
      <h2>Career notes</h2><p style="max-width:70ch">${esc(p.strDescriptionEN || "No career history is listed for this player.")}</p>`;
        wire(box);
    } catch (err) { fail(err); }
}

function rosterPage() {
    const list = R.getDream(), t = R.totals(list), box = qs("#roster");
    qs("#totals").innerHTML = [["Players", t.players], ["Teams", t.teams], ["Positions", t.positions], ["Countries", t.countries],
    ["Listed wages", t.wageCount ? t.wageTotal.toLocaleString() : "n/a"]].map(([k, v]) => `<div class="stat"><b>${v}</b>${k}</div>`).join("");
    box.innerHTML = list.length ? list.map((p) => `<article class="card" data-player="${esc(p.id)}" tabindex="0">${pic(p.thumb)}<h3>${esc(p.name)}</h3>
    <span class="muted">${esc(p.pos || "")} &bull; ${esc(p.team || "")}</span>
    <button class="btn danger" data-remove="${esc(p.id)}" type="button">Remove</button></article>`).join("")
        : `<p class="muted">Your Dream Roster is empty. <a href="index.html">Search for players</a> to build your squad.</p>`;
    box.onclick = (ev) => {
        const rm = ev.target.closest("[data-remove]");
        if (rm) { R.removeFromDream(rm.dataset.remove); alertMessage("Player removed.", "info"); loadHeaderFooter(); return rosterPage(); }
        const pl = ev.target.closest("[data-player]"); if (pl) location.href = `player.html?id=${pl.dataset.player}`;
    };
    qs("#clear").onclick = () => { if (list.length && confirm("Remove every player from your Dream Roster?")) { R.clearDream(); loadHeaderFooter(); rosterPage(); } };
}

if (page === "home") {
    qs("#search-form").onsubmit = (e) => { e.preventDefault(); runSearch(); };
    qs("#league").onchange = runSearch;
    wire(qs("#results")); wire(qs("#team-detail")); renderRecent();
    qs("#recent").onclick = (ev) => { const c = ev.target.closest("[data-player]"); if (c) location.href = `player.html?id=${c.dataset.player}`; };
} else if (page === "player") playerPage();
else if (page === "roster") rosterPage();