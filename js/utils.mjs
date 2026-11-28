export const qs = (s, p = document) => p.querySelector(s);
export const qsa = (s, p = document) => [...p.querySelectorAll(s)];
export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function getLocalStorage(key, fallback = []) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
export function setLocalStorage(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch { alertMessage("Could not save to this browser. Check that storage is enabled."); }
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
    close.setAttribute("aria-label", "Dismiss message");
    close.innerHTML = "&times;";
    close.onclick = () => el.remove();
    el.append(text, close);
    box.prepend(el);
    setTimeout(() => el.remove(), 7000);
}

export function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    setLocalStorage("sp-theme", theme);
}

export function loadHeaderFooter() {
    applyTheme(getLocalStorage("sp-theme", "dark"));
    const count = getLocalStorage("sp-roster").length;
    qs("#site-header").innerHTML = `<header class="bar"><div class="wrap">
    <a class="brand" href="index.html"><img src="icon.svg" alt="">StatPulse</a>
    <nav><a class="btn" href="index.html">Explore</a>
    <a class="btn" href="roster.html">Dream Roster<span class="count">${count}</span></a>
    <button class="btn" id="theme" type="button">Switch theme</button></nav></div></header>`;
    qs("#site-footer").innerHTML = `<footer><div class="wrap">StatPulse &copy; ${new Date().getFullYear()}. Data from TheSportsDB.</div></footer>`;
    qs("#theme").onclick = () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
}