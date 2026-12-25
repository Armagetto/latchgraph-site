/* The welcome page's steps open here: a window over the canvas, grown out of the step, with the page of that step in it
   (PAGE_BODY, js/pages.js). Its address is the page's real one, so Back closes it, and a reload or a shared link shows
   the page by itself. Closing: X, Esc, Back, a click beside it, on a phone a pull down. Used by map.js.
   Privacy has no step: its window grows out of the small link in the corner. */
"use strict";

function popups(root, el) {
  const TRAIL = ["what", "code", "try", "why", "download", "docs"].filter((id) => PAGE_BODY[id]);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, home = document.title;
  const veil = document.createElement("div"), corner = document.querySelector(".corner"), legal = document.querySelector(".legal"), made = {};
  const from = (id) => el[id] || legal, color = (id) => byId[id]?.c || "--c-control";
  veil.id = "veil"; veil.hidden = true;
  veil.innerHTML = `<article id="sheet" role="dialog" aria-modal="true" tabindex="-1"><header><nav class="trail" aria-label="Pages">${TRAIL.map((id) =>
    `<a href="${id}.html" data-hop="${id}" style="--c:var(${byId[id].c})" title="${byId[id].title}">${svgIcon(byId[id].icon)}<span>${byId[id].title}</span></a>`).join("")}</nav>`
    + `<button class="iconbtn" data-close title="Back to the graph (Esc)" aria-label="Back to the graph">${svgIcon("x")}</button></header><div class="body"></div></article>`;
  document.body.append(veil);
  const sheet = veil.querySelector("#sheet"), body = veil.querySelector(".body"), head = veil.querySelector("header");
  let now = null, gone = 0;

  function fill(id) {                                          // made once: the demo and the tabs stay as they were left
    const s = made[id] = document.createElement("section");
    s.innerHTML = PAGE_BODY[id].body + '<nav class="next"></nav>';
    body.append(s);
    nextLinks(s.querySelector(".next"), id); copyButtons(s);
    s.querySelectorAll('a[href^="http"]').forEach((a) => { a.target = "_blank"; a.rel = "noopener"; });
    if (id === "try") demoPage();
    if (id === "code") pairPage();
    if (id === "download") downloadPage();
  }
  function fromStep(id) {                                      // the window, as small as its step and in its place
    const n = from(id).getBoundingClientRect(), s = sheet.getBoundingClientRect(), k = Math.max(.12, Math.min(.6, n.width / s.width));
    return { transform: `translate(${n.x + n.width / 2 - s.x - s.width / 2}px, ${n.y + n.height / 2 - s.y - s.height / 2}px) scale(${k})`, opacity: 0 };
  }
  function show(id) {
    const was = now; now = id; clearTimeout(gone); sheet.style.transform = "";
    veil.hidden = false; veil.classList.remove("off"); root.inert = corner.inert = legal.inert = true;
    for (const k in made) made[k].hidden = k !== id;
    if (!made[id]) fill(id);
    body.scrollTop = 0; sheet.style.setProperty("--c", `var(${color(id)})`); sheet.setAttribute("aria-label", PAGE_BODY[id].title);
    head.querySelectorAll("[data-hop]").forEach((a) => a.dataset.hop === id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    for (const k in el) el[k].classList.toggle("open", k === id);
    document.title = `${PAGE_BODY[id].title} · LatchGraph`;
    if (!was) { sheet.focus({ preventScroll: true }); if (!calm) sheet.animate([fromStep(id), { transform: "none", opacity: 1 }], { duration: 270, easing: "cubic-bezier(.2, .8, .3, 1)" }); }
    else if (!calm && was !== id) made[id].animate([{ transform: `translateX(${TRAIL.indexOf(id) > TRAIL.indexOf(was) ? 34 : -34}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 190, easing: "ease-out" });
  }
  function hide() {
    if (!now) return;
    const id = now; now = null; document.title = home; root.inert = corner.inert = legal.inert = false;
    const end = () => { veil.hidden = true; veil.classList.remove("off"); sheet.style.transform = ""; from(id).classList.remove("open"); };
    from(id).focus({ preventScroll: true, focusVisible: false });
    if (calm) return end();
    veil.classList.add("off");
    sheet.animate([{ transform: sheet.style.transform || "none", opacity: 1 }, fromStep(id)], { duration: 200, easing: "ease-in", fill: "forwards" }).id = "out";
    gone = setTimeout(() => { sheet.getAnimations().forEach((a) => a.cancel()); end(); }, 190);
  }
  const close = () => history.state?.page ? history.back() : hide();
  function open(id) {                                          // from step to step the address is swapped: Back always leads to the graph
    if (now === id) return;
    sheet.getAnimations().forEach((a) => a.cancel());
    history[history.state?.page ? "replaceState" : "pushState"]({ page: id }, "", `${id}.html`);
    show(id);
  }
  addEventListener("popstate", () => { const id = history.state?.page; id && PAGE_BODY[id] ? show(id) : hide(); });

  veil.addEventListener("click", (e) => {
    if (e.target === veil || e.target.closest("[data-close]")) return close();
    const a = e.target.closest("a[href]"), id = a?.getAttribute("href").replace(/\.html$/, "");
    if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (id[0] === "#") { e.preventDefault(); sheet.querySelector(id)?.scrollIntoView({ behavior: calm ? "auto" : "smooth" }); }   // (a new address would close the window)
    else if (id === "index") { e.preventDefault(); close(); } else if (PAGE_BODY[id]) { e.preventDefault(); open(id); }
  });
  veil.addEventListener("contextmenu", (e) => { if (e.target === veil) { e.preventDefault(); close(); } });
  addEventListener("keydown", (e) => {
    if (!now || e.target.closest?.("input, textarea, select")) return;
    if (e.key === "Escape") { e.preventDefault(); close(); }
    const to = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (to && !e.altKey && !e.ctrlKey && !e.metaKey && !e.target.closest?.("pre")) { e.preventDefault(); const i = TRAIL.indexOf(now); open(TRAIL[i < 0 ? (to > 0 ? 0 : TRAIL.length - 1) : (i + to + TRAIL.length) % TRAIL.length]); }
  });
  legal.addEventListener("click", (e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); open("privacy"); } });
  let y0 = null, id0 = 0, pulled = false;                      // a phone: pull the top down to close
  head.addEventListener("pointerdown", (e) => { pulled = false; if (e.pointerType === "touch") { y0 = e.clientY; id0 = e.pointerId; } });
  head.addEventListener("pointermove", (e) => {
    if (y0 === null || e.pointerId !== id0 || (!pulled && e.clientY - y0 < 8)) return;
    if (!pulled) { pulled = true; try { head.setPointerCapture(id0); } catch (err) { /* gone already */ } }
    sheet.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`;
  });
  const drop = (e) => {
    if (y0 === null) return;
    const far = e.clientY - y0; y0 = null;
    if (pulled && far > 100 && e.type === "pointerup") close(); else sheet.style.transform = "";
  };
  head.addEventListener("pointerup", drop); head.addEventListener("pointercancel", drop);
  head.addEventListener("click", (e) => { if (pulled) { e.preventDefault(); e.stopPropagation(); pulled = false; } }, true);
  return { open, has: (id) => !!PAGE_BODY[id] };
}
