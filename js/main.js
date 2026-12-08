import * as API from "./ExternalSports.mjs";
import * as Roster from "./RosterProcess.mjs";
import {
    qs,
    qsa,
    esc,
    getParam,
    loadHeaderFooter,
    alertMessage,
    getRecent,
    addRecent,
    updateRosterCount
} from "./utils.mjs";

const pic = (src, alt = "") =>
    `<img src="${esc(src || "icon.svg")}" alt="${esc(alt)}" loading="lazy" onerror="this.src='icon.svg'">`;

function renderRecent() {
    const box = qs("#recent");
    if (!box) return;
    const items = getRecent();
    if (!items.length) {
        box.innerHTML = "";
        return;
    }
    box.innerHTML = `<h2>Recently Viewed</h2><div class="grid">${items
        .map(
            (item) => `<a class="card" href="player.html?id=${esc(item.id)}">
        ${pic(item.thumb, item.name)}
        <span class="tag">${esc(item.sport || "Player")}</span>
        <h3>${esc(item.name)}</h3>
        <span class="muted">${esc(item.team || "")}</span>
      </a>`
        )
        .join("")}</div>`;
}

async function renderNews() {
    const newsBox = qs("#news");
    if (!newsBox) return;
    newsBox.innerHTML = `<h2>Latest Sports Headlines</h2><p class="muted">Loading live headlines from ESPN...</p>`;
    try {
        const articles = await API.getSportsNews("soccer", "eng.1", 4);
        if (!articles.length) {
            newsBox.innerHTML = "";
            return;
        }
        newsBox.innerHTML = `<h2>Latest Sports Headlines</h2><div class="grid">${articles
            .map((a) => {
                const img = a.images?.[0]?.url || "icon.svg";
                const link = a.links?.web?.href || "#";
                const published = a.published
                    ? new Date(a.published).toLocaleDateString(undefined, { month: "short", day: "numeric" })
                    : "ESPN";
                return `<a class="card news-card" href="${esc(link)}" target="_blank" rel="noopener noreferrer">
          ${pic(img, a.headline)}
          <span class="tag">ESPN &bull; ${esc(published)}</span>
          <h3>${esc(a.headline || "Sports Update")}</h3>
          <span class="muted">${esc(a.description || "")}</span>
        </a>`;
            })
            .join("")}</div>`;
    } catch {
        newsBox.innerHTML = `<p class="muted">Live ESPN headlines are temporarily unavailable.</p>`;
    }
}

function playerCard(p) {
    const img = p.strThumb || p.strCutout || "icon.svg";
    const saved = Roster.isOnRoster(p.idPlayer);
    return `<article class="card">
    <a href="player.html?id=${esc(p.idPlayer)}" style="text-decoration:none;color:inherit">
      ${pic(img, p.strPlayer)}
      <span class="tag">${esc(p.strSport || "Sport")}</span>
      <h3>${esc(p.strPlayer)}</h3>
      <p class="muted">${esc(p.strTeam || "Free Agent")}${p.strPosition ? ` &bull; ${esc(p.strPosition)}` : ""}</p>
    </a>
    <div class="row" style="margin-top:auto">
      <a class="btn" href="player.html?id=${esc(p.idPlayer)}">Profile</a>
      <button class="btn primary save-btn" type="button" data-id="${esc(p.idPlayer)}">
        ${saved ? "Saved" : "+ Roster"}
      </button>
    </div>
  </article>`;
}

function teamCard(t) {
    const img = t.strBadge || t.strLogo || "icon.svg";
    return `<article class="card">
    ${pic(img, t.strTeam)}
    <span class="tag">${esc(t.strLeague || t.strSport || "Team")}</span>
    <h3>${esc(t.strTeam)}</h3>
    <p class="muted">${esc(t.strStadium || t.strCountry || "")}</p>
    <button class="btn team-btn" type="button" data-team-id="${esc(t.idTeam)}" data-team-name="${esc(t.strTeam)}">
      View Squad &amp; Fixtures
    </button>
  </article>`;
}

async function showTeamDetail(teamId, teamName) {
    const box = qs("#team-detail");
    if (!box) return;
    box.innerHTML = `<h2>${esc(teamName)}</h2><p class="muted">Loading squad and upcoming fixtures...</p>`;
    try {
        const [players, fixtures] = await Promise.all([
            API.getTeamPlayers(teamId),
            API.getFixtures(teamId)
        ]);

        const fixturesHtml = fixtures.length
            ? fixtures
                .slice(0, 5)
                .map(
                    (f) => `<div class="fixture">
              <strong>${esc(f.strEvent)}</strong>
              <span class="muted">${esc(f.dateEvent || "")} ${esc(f.strTime || "")}</span>
            </div>`
                )
                .join("")
            : `<p class="muted">No upcoming fixtures listed.</p>`;

        const playersHtml = players.length
            ? `<div class="grid">${players.slice(0, 12).map(playerCard).join("")}</div>`
            : `<p class="muted">No squad members found.</p>`;

        box.innerHTML = `<h2>${esc(teamName)} &mdash; Upcoming Fixtures</h2>
      ${fixturesHtml}
      <h2>${esc(teamName)} &mdash; Squad</h2>
      ${playersHtml}`;
        bindPlayerSaveButtons(box, players);
        box.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
        alertMessage(err.message || "Could not load team details.");
    }
}

function bindPlayerSaveButtons(container, playersList) {
    qsa(".save-btn", container).forEach((btn) => {
        btn.onclick = () => {
            const p = playersList.find((item) => String(item.idPlayer) === String(btn.dataset.id));
            if (!p) return;
            Roster.toggleRosterPlayer({
                id: p.idPlayer,
                name: p.strPlayer,
                team: p.strTeam,
                sport: p.strSport,
                position: p.strPosition,
                nationality: p.strNationality,
                thumb: p.strThumb || p.strCutout || "icon.svg"
            });
            btn.textContent = Roster.isOnRoster(p.idPlayer) ? "Saved" : "+ Roster";
        };
    });
}

async function initHomePage() {
    const form = qs("#search-form");
    const qInput = qs("#q");
    const leagueSelect = qs("#league");
    const resultsBox = qs("#results");
    const teamDetail = qs("#team-detail");

    async function runSearch() {
        const query = qInput.value.trim();
        const sport = leagueSelect.value;
        const leagueName = leagueSelect.selectedOptions[0]?.dataset.league || "";

        if (!query && !leagueName) {
            alertMessage("Enter a player or team name, or choose a league.", "status");
            return;
        }

        if (teamDetail) teamDetail.innerHTML = "";
        resultsBox.innerHTML = `<p class="muted">Searching...</p>`;

        try {
            if (query) {
                const [players, teams] = await Promise.all([
                    API.searchPlayers(query),
                    API.searchTeams(query)
                ]);
                const filteredPlayers = sport
                    ? players.filter((p) => (p.strSport || "").toLowerCase() === sport.toLowerCase())
                    : players;
                const filteredTeams = sport
                    ? teams.filter((t) => (t.strSport || "").toLowerCase() === sport.toLowerCase())
                    : teams;

                if (!filteredPlayers.length && !filteredTeams.length) {
                    resultsBox.innerHTML = `<p class="muted">No players or teams found for "${esc(query)}".</p>`;
                    return;
                }

                let html = "";
                if (filteredPlayers.length) {
                    html += `<h2>Players (${filteredPlayers.length})</h2><div class="grid">${filteredPlayers
                        .slice(0, 12)
                        .map(playerCard)
                        .join("")}</div>`;
                }
                if (filteredTeams.length) {
                    html += `<h2>Teams (${filteredTeams.length})</h2><div class="grid">${filteredTeams
                        .slice(0, 8)
                        .map(teamCard)
                        .join("")}</div>`;
                }
                resultsBox.innerHTML = html;
                bindPlayerSaveButtons(resultsBox, filteredPlayers);
                qsa(".team-btn", resultsBox).forEach((btn) => {
                    btn.onclick = () => showTeamDetail(btn.dataset.teamId, btn.dataset.teamName);
                });
            } else if (leagueName) {
                const teams = await API.teamsByLeague(leagueName);
                if (!teams.length) {
                    resultsBox.innerHTML = `<p class="muted">No teams found for ${esc(leagueName)}.</p>`;
                    return;
                }
                resultsBox.innerHTML = `<h2>${esc(leagueName)} Teams</h2><div class="grid">${teams
                    .map(teamCard)
                    .join("")}</div>`;
                qsa(".team-btn", resultsBox).forEach((btn) => {
                    btn.onclick = () => showTeamDetail(btn.dataset.teamId, btn.dataset.teamName);
                });
            }
        } catch (err) {
            resultsBox.innerHTML = "";
            alertMessage(err.message || "Search failed. Please try again.");
        }
    }

    if (form) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            runSearch();
        });
    }

    if (leagueSelect) {
        leagueSelect.addEventListener("change", () => {
            if (leagueSelect.value || qInput.value.trim()) {
                runSearch();
            }
        });
    }

    renderRecent();
    renderNews();
}

async function initPlayerPage() {
    const box = qs("#player");
    const id = getParam("id");
    if (!box || !id) {
        if (box) {
            box.innerHTML = `<p class="muted">No player selected. <a href="index.html">Go back to search</a>.</p>`;
        }
        return;
    }

    const cached =
        Roster.getRoster().find((item) => String(item.id) === String(id)) ||
        getRecent().find((item) => String(item.id) === String(id));

    const fallbackFromCache = (note = "Showing saved roster profile details.") =>
        cached
            ? {
                idPlayer: cached.id,
                strPlayer: cached.name,
                strTeam: cached.team || "Free Agent",
                strSport: cached.sport || "Player",
                strPosition: cached.position || "Player",
                strNationality: cached.nationality || "N/A",
                dateBorn: cached.dateBorn || "N/A",
                strHeight: cached.strHeight || "N/A",
                strWeight: cached.strWeight || "N/A",
                strThumb: cached.thumb || "icon.svg",
                strDescriptionEN: note
            }
            : null;

    try {
        let p = await API.getPlayer(id);

        if (cached?.name && p?.strPlayer) {
            const expectedFirst = cached.name.toLowerCase().split(" ")[0];
            const returnedName = p.strPlayer.toLowerCase();
            if (!returnedName.includes(expectedFirst)) {
                try {
                    const matches = await API.searchPlayers(cached.name);
                    const exactOrClose =
                        matches.find((m) => (m.strPlayer || "").toLowerCase().includes(expectedFirst)) ||
                        matches[0];
                    p = exactOrClose || fallbackFromCache("Showing saved roster profile details.");
                } catch {
                    p = fallbackFromCache("Showing saved roster profile details.");
                }
            }
        }

        if (!p) {
            p = fallbackFromCache("Showing saved roster profile details while live API data is unreachable.");
        }

        if (!p) {
            box.innerHTML = `<p class="muted">Player not found. <a href="index.html">Return home</a>.</p>`;
            return;
        }

        const img = p.strThumb || p.strCutout || "icon.svg";
        const rosterId = cached?.id || p.idPlayer || id;

        addRecent({
            type: "player",
            id: rosterId,
            name: p.strPlayer,
            team: p.strTeam,
            sport: p.strSport,
            thumb: img
        });

        const saved = Roster.isOnRoster(rosterId);
        box.innerHTML = `<div class="profile">
      <div>${pic(img, p.strPlayer)}</div>
      <div>
        <span class="tag">${esc(p.strSport || "Athlete")}</span>
        <h1 style="margin-top:0.5rem">${esc(p.strPlayer)}</h1>
        <p class="muted">${esc(p.strTeam || "Free Agent")} &bull; ${esc(p.strPosition || "Player")}</p>
        <div class="meta">
          <div><strong>Nationality</strong><br><span class="muted">${esc(p.strNationality || "N/A")}</span></div>
          <div><strong>Born</strong><br><span class="muted">${esc(p.dateBorn || "N/A")}</span></div>
          <div><strong>Height</strong><br><span class="muted">${esc(p.strHeight || "N/A")}</span></div>
          <div><strong>Weight</strong><br><span class="muted">${esc(p.strWeight || "N/A")}</span></div>
        </div>
        <div class="row" style="margin:1rem 0">
          <button id="toggle-roster" class="btn primary" type="button">
            ${saved ? "Remove from Dream Roster" : "+ Add to Dream Roster"}
          </button>
          <a class="btn" href="index.html">&larr; Back to Search</a>
        </div>
        <p class="muted">${esc(p.strDescriptionEN || "No biography available.")}</p>
      </div>
    </div>`;

        const toggleBtn = qs("#toggle-roster");
        if (toggleBtn) {
            toggleBtn.onclick = () => {
                Roster.toggleRosterPlayer({
                    id: rosterId,
                    name: p.strPlayer,
                    team: p.strTeam,
                    sport: p.strSport,
                    position: p.strPosition,
                    nationality: p.strNationality,
                    thumb: img
                });
                toggleBtn.textContent = Roster.isOnRoster(rosterId)
                    ? "Remove from Dream Roster"
                    : "+ Add to Dream Roster";
            };
        }
    } catch (err) {
        const fallback = fallbackFromCache("Showing saved roster profile details while live API data is unreachable.");
        if (fallback) {
            box.innerHTML = `<div class="profile">
        <div>${pic(fallback.strThumb, fallback.strPlayer)}</div>
        <div>
          <span class="tag">${esc(fallback.strSport)}</span>
          <h1 style="margin-top:0.5rem">${esc(fallback.strPlayer)}</h1>
          <p class="muted">${esc(fallback.strTeam)} &bull; ${esc(fallback.strPosition)}</p>
          <p class="muted" style="margin-top:1rem">${esc(fallback.strDescriptionEN)}</p>
          <div class="row" style="margin-top:1rem">
            <a class="btn" href="index.html">&larr; Back to Search</a>
          </div>
        </div>
      </div>`;
        } else {
            box.innerHTML = `<p class="muted">Could not load player profile. <a href="index.html">Return home</a>.</p>`;
        }
        alertMessage(err.message || "Failed to load player.");
    }
}

function initRosterPage() {
    const rosterBox = qs("#roster");
    const totalsBox = qs("#totals");
    const clearBtn = qs("#clear");

    function render() {
        const list = Roster.getRoster();
        const stats = Roster.totals(list);

        if (totalsBox) {
            totalsBox.innerHTML = `<div class="meta">
        <div><strong>Total Players</strong><br><span class="muted">${stats.players}</span></div>
        <div><strong>Teams Represented</strong><br><span class="muted">${stats.teams}</span></div>
        <div><strong>Sports</strong><br><span class="muted">${stats.sports}</span></div>
        <div><strong>Positions</strong><br><span class="muted">${stats.positions}</span></div>
      </div>`;
        }

        if (!rosterBox) return;
        if (!list.length) {
            rosterBox.innerHTML = `<p class="muted">Your Dream Roster is empty. <a href="index.html">Search players to add them!</a></p>`;
            return;
        }

        rosterBox.innerHTML = list
            .map(
                (p) => `<article class="card">
          ${pic(p.thumb, p.name)}
          <span class="tag">${esc(p.sport || "Player")}</span>
          <h3>${esc(p.name)}</h3>
          <p class="muted">${esc(p.team || "")}${p.position ? ` &bull; ${esc(p.position)}` : ""}</p>
          <div class="row" style="margin-top:auto">
            <a class="btn" href="player.html?id=${esc(p.id)}">Profile</a>
            <button class="btn danger remove-btn" type="button" data-id="${esc(p.id)}">Remove</button>
          </div>
        </article>`
            )
            .join("");

        qsa(".remove-btn", rosterBox).forEach((btn) => {
            btn.onclick = () => {
                Roster.removeFromRoster(btn.dataset.id);
                alertMessage("Player removed from Dream Roster.", "status");
                render();
            };
        });
    }

    if (clearBtn) {
        clearBtn.onclick = () => {
            Roster.saveRoster([]);
            alertMessage("Dream Roster cleared.", "status");
            render();
        };
    }

    render();
}

// Initialize App
Roster.ensureStarterRoster();
loadHeaderFooter();
updateRosterCount();

const page = document.body.dataset.page;
if (page === "home") initHomePage();
if (page === "player") initPlayerPage();
if (page === "roster") initRosterPage();