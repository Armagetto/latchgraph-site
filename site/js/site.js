/* latchgraph.com: the site's steps, the header and links of every page, the theme switch. (The welcome page's canvas: map.js.) */
"use strict";

const ICON = {
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  hand: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v1m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.2a6 6 0 0 1-4.7-2.3l-2.5-3.2a1.5 1.5 0 0 1 2.3-1.9L9 16"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
  download: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
  book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19"/>',
  git: '<circle cx="6" cy="5.5" r="2"/><circle cx="6" cy="18.5" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 7.5v9M18 10c0 4.5-6 3.5-10.6 7"/>',
  zoomin: '<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5M8 11h6M11 8v6"/>',
  zoomout: '<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5M8 11h6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  arrange: '<rect x="3" y="4" width="7" height="5" rx="1.5"/><rect x="14" y="4" width="7" height="5" rx="1.5"/><rect x="8.5" y="15" width="7" height="5" rx="1.5"/><path d="M6.5 9v3h11V9M12 12v3"/>',
  map: '<rect x="3" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="10" width="7" height="5" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/><path d="M10 5.5h2a2 2 0 0 1 2 2v5M10 18.5h2a2 2 0 0 0 2-2V15"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  cup: '<path d="M5 9h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 11h1.500a2.500 2.500 0 0 1 0 5H16M8.500 6V4M12.500 6V4"/>',
  memo: '<path d="M5 4h14v10l-5 5H5zM19 14h-5v5M8.500 8.500h7M8.500 12h4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  tab: '<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M19 12H5m6 6-6-6 6-6"/>',
};
const svgIcon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

const GITHUB = "";                                             // empty: "Coming soon". Set by tools/make_site.py

/* The site as a flow: its steps, in the order of the menu. badge / word: the small words on a step's card. */
const NODES = [
  { id: "start", href: "index.html", title: "LatchGraph", sub: "start here", kind: "start", c: "--c-start" },
  { id: "what", href: "what.html", title: "What it does", sub: "Sees, reads, decides", icon: "eye", c: "--c-action", badge: "CLICK", word: "Click Image" },
  { id: "ask", href: "try.html", title: "Ready to try?", kind: "ask", c: "--c-check" },
  { id: "try", href: "try.html", title: "Try it here", sub: "Build a flow and run it", icon: "play", c: "--c-check", badge: "TRY", word: "In your browser" },
  { id: "why", href: "why.html", title: "Why it's local", sub: "Free, private, lasting", icon: "lock", c: "--c-ai", badge: "AI", word: "On your computer" },
  { id: "code", href: "code.html", title: "Flowchart = code", sub: "Robot Framework files", icon: "code", c: "--c-sub", badge: "SUB-FLOW", word: "Robot code" },
  { id: "download", href: "download.html", title: "Download", sub: GITHUB ? "Windows, macOS, Linux" : "Coming soon", icon: "download", kind: "pill", c: "--c-start" },
  { id: "docs", href: "docs.html", title: "Docs", sub: "Guides", icon: "book", c: "--c-control", badge: "NOTE" },
  { id: "github", href: GITHUB, title: "GitHub", sub: GITHUB ? "Open source" : "Coming soon", icon: "git", c: "--c-control", badge: GITHUB ? "LINK" : "NOTE" },
];
/* where each page sends you next */
const NEXT = { what: ["try", "code"], try: ["download"], why: ["try", "download"], code: ["docs", "try"], download: ["docs", "github"], docs: ["github", "try"] };
const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));

/* ---------- theme ---------- */
function theme() { return document.documentElement.dataset.theme === "dark" ? "dark" : "light"; }
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  document.querySelectorAll("[data-theme-btn]").forEach((b) => { b.innerHTML = svgIcon(t === "dark" ? "sun" : "moon"); b.title = t === "dark" ? "Light look" : "Dark look"; });
  document.querySelectorAll("img[data-logo]").forEach((i) => { i.src = `img/logo-${t === "dark" ? "dark" : "light"}.svg`; });
}

/* What this browser remembers. Storage can be off or a saved value damaged: then the usual one is taken. */
const kept = (key) => { try { return localStorage.getItem(key); } catch (e) { return null; } };
const keep = (key, value) => { try { localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value)); } catch (e) { /* storage is off */ } };
function load(key, usual) {
  try { const v = JSON.parse(kept(key)); return v && typeof v === "object" && Array.isArray(v) === Array.isArray(usual) ? v : usual; } catch (e) { return usual; }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function softDiamond(w, h) {                                   // the app's YES / NO shape: tips a little rounded
  const pts = [[w / 2, 0], [w, h / 2], [w / 2, h], [0, h / 2]], r = 0.13;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  let d = "";
  pts.forEach((p, i) => {
    const prev = pts[(i + 3) % 4], next = pts[(i + 1) % 4], a = lerp(p, prev, r), b = lerp(p, next, r);
    d += (i ? "L" : "M") + a.join(" ") + "Q" + p.join(" ") + " " + b.join(" ");
  });
  return d + "Z";
}

/* ---------- every other page: the small map, and where to go next ---------- */
function pageBits(here) {
  const pages = document.querySelector(".pages");      // the header's page links: a dot in each page's map color
  if (pages) {
    pages.innerHTML = NODES.filter((n) => n.href && n.id !== "start" && n.id !== "ask").map((n) =>
      `<a href="${n.href}"${n.href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}`
      + `${n.id === here ? ' class="here" aria-current="page"' : ""} style="--c:var(${n.c})">${n.title}</a>`).join("");
    const btn = document.getElementById("mapbtn");
    if (btn) {
      btn.innerHTML = svgIcon("menu");
      btn.addEventListener("click", () => btn.setAttribute("aria-expanded", pages.classList.toggle("open")));
      document.addEventListener("click", (e) => {
        if (!pages.contains(e.target) && !btn.contains(e.target) && pages.classList.contains("open")) {
          pages.classList.remove("open"); btn.setAttribute("aria-expanded", "false");
        }
      });
    }
  }
  const nx = document.querySelector(".next");
  if (nx) nextLinks(nx, here);
  copyButtons(document);
}
function nextLinks(nx, here) {
  let s = `<span class="lbl">Where next</span>`;
  for (const t of NEXT[here] || []) {
    const n = byId[t];
    if (n.href) s += `<a class="go" style="--c:var(${n.c})" href="${n.href}"${n.href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${svgIcon(n.icon || "arrow")}${n.title}</a>`;
  }
  nx.innerHTML = s + `<a class="go" href="index.html">${svgIcon("map")}Back to the map</a>`;
}
function copyButtons(root) {
  root.querySelectorAll("pre.code").forEach((pre) => {
    const b = document.createElement("button");
    b.className = "btn copy"; b.textContent = "Copy";
    b.addEventListener("click", () => {
      navigator.clipboard.writeText(pre.querySelector("code").textContent).then(() => { b.textContent = "Copied"; setTimeout(() => { b.textContent = "Copy"; }, 1400); });
    });
    pre.appendChild(b);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-theme-btn]").forEach((b) => b.addEventListener("click", () => {
    const t = theme() === "dark" ? "light" : "dark";
    keep("lg-theme", t);                         // only a choice is kept; without one the system decides
    setTheme(t);
  }));
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => { if (!kept("lg-theme")) setTheme(e.matches ? "dark" : "light"); });
  setTheme(theme());
  if (document.getElementById("board")) board();
  else pageBits(document.body.dataset.page);
});
