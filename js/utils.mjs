export const qs = (s, p = document) => p.querySelector(s);
export const qsa = (s, p = document) => [...p.querySelectorAll(s)];
export const esc = (v) =>
    String(v ?? "").replace(
        /[&<>"']/g,
        (c) =>
            ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[c]
    );

const ROSTER_KEY = "sp-roster";
const THEME_KEY = "sp-theme";
const RECENT_KEY = "sp-recent";

export function getLocalStorage(key, fallback = []) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

export function setLocalStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        alertMessage("Could not save to this browser. Check that storage is enabled.");
    }
}

export function getParam(name) {
    return new URLSearchParams(window.location.search).get(name) || "";
}

export function getRecent() {
    const recent = getLocalStorage(RECENT_KEY, []);
    if (!Array.isArray(recent)) return [];
    return recent.map((item) => ({
        ...item,
        thumb: item.thumb && !item.thumb.includes("a.espncdn.com") ? item.thumb : "icon.svg"
    }));
}

export function addRecent(item) {
    const cleanItem = {
        ...item,
        thumb: item.thumb && !item.thumb.includes("a.espncdn.com") ? item.thumb : "icon.svg"
    };
    const existing = getRecent().filter(
        (entry) => !(entry.type === cleanItem.type && entry.id === cleanItem.id)
    );
    const updated = [cleanItem, ...existing].slice(0, 6);
    setLocalStorage(RECENT_KEY, updated);
}

export function getRoster() {
    const roster = getLocalStorage(ROSTER_KEY, []);
    if (!Array.isArray(roster)) return [];
    return roster.map((p) => ({
        ...p,
        thumb: p.thumb && !p.thumb.includes("a.espncdn.com") ? p.thumb : "icon.svg"
    }));
}

export function saveRoster(list) {
    setLocalStorage(ROSTER_KEY, list);
    updateRosterCount();
}

export function updateRosterCount() {
    const badge = qs(".count");
    if (badge) {
        badge.textContent = String(getRoster().length);
    }
}

export function alertMessage(message, type = "error") {
    const box = qs("#alerts");
    if (!box) return;
    const el = document.createElement("div");
    el.className = `alert ${type}`;
    el.setAttribute("role", type === "error" ? "alert" : "status");
    const text = document.createElement("span");
    text.textContent = message;
    const close = document.createElement("button");
    close.type = "button";
    close.setAttribute("aria-label", "Dismiss message");
    close.innerHTML = "&times;";
    close.onclick = () => el.remove();
    el.append(text, close);
    box.prepend(el);
    setTimeout(() => el.remove(), 7000);
}

export const showAlert = alertMessage;

export function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    setLocalStorage(THEME_KEY, theme);
}

export function loadHeaderFooter() {
    applyTheme(getLocalStorage(THEME_KEY, "dark"));
    const count = getRoster().length;
    const header = qs("#site-header");
    const footer = qs("#site-footer");

    if (header) {
        header.innerHTML = `<header class="bar"><div class="wrap">
    <a class="brand" href="index.html"><img src="icon.svg" alt="">StatPulse</a>
    <nav><a class="btn" href="index.html">Explore</a>
    <a class="btn" href="roster.html">Dream Roster<span class="count">${count}</span></a>
    <button class="btn" id="theme" type="button">Switch theme</button></nav></div></header>`;
    }

    if (footer) {
        footer.innerHTML = `<footer><div class="wrap">StatPulse &copy; ${new Date().getFullYear()}. Live sports data &amp; news from ESPN.</div></footer>`;
    }

    const themeBtn = qs("#theme");
    if (themeBtn) {
        themeBtn.onclick = () =>
            applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    }
}

export const renderChrome = loadHeaderFooter;