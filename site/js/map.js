/* The welcome page: the site drawn on LatchGraph's own canvas. It works as in the app (gui/canvas.py): drag on
   empty space selects, drag a step moves it (and every selected one), the middle button or Space moves the canvas,
   The wheel zooms, Ctrl + wheel scrolls. On a phone: a finger moves the canvas, two zoom it, hold a step to move that step.
   A right click (or holding a finger still) opens a menu: on a step, or on the empty canvas.
   When the page opens, the flow runs once by itself. Loaded after site.js (NODES, byId, svgIcon, wait, softDiamond). */
"use strict";

/* side: leaves on the right. pass: the run goes this way */
const WIRES = [
  { f: "start", t: "what", pass: true }, { f: "what", t: "code", side: true, pass: true },
  { f: "what", t: "ask", pass: true }, { f: "ask", t: "try", label: "yes", pass: true },
  { f: "ask", t: "why", label: "no", side: true }, { f: "try", t: "download", pass: true },
  { f: "why", t: "download" }, { f: "download", t: "docs", side: true }, { f: "docs", t: "github", side: true },
];

const CUP = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#3b2a20" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path fill="#e9b872" d="M-13 -8L11 -8L8 12L-10 12Z"/><circle fill="none" cx="13" cy="1" r="5"/><path fill="none" d="M-6 -13L-4 -19M1 -13L3 -19"/></g>`;
const KEY = (x, y, w, h, c = "") => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff" stroke="#c9b8a6" stroke-width="1.5"/>`;
const PIC = {
  what: `<rect x="33" y="5" width="160" height="60" rx="6" fill="#f4efe8"/><path d="M33 11a6 6 0 0 1 6-6h148a6 6 0 0 1 6 6v5H33z" fill="#3b2a20"/>
    ${KEY(43, 24, 40, 34)}<circle cx="63" cy="41" r="8" fill="none" stroke="#3b2a20" stroke-width="2.5"/>
    ${KEY(93, 24, 40, 34, "hit")}${CUP(112, 44, .62)}
    ${KEY(143, 24, 40, 34)}<rect x="153" y="34" width="20" height="14" rx="2.5" fill="#8fc1e3" stroke="#3b2a20" stroke-width="2"/>
    <g class="scan"><path d="M-23 -11v-9h9M14 -20h9v9M23 11v9h-9M-14 20h-9v-9"/></g>`,
  code: `<g class="lines"><rect x="16" y="10" width="62" height="7" rx="3.5" fill="var(--c-sub)"/><rect x="28" y="25" width="56" height="7" rx="3.5" fill="var(--c-action)"/><rect x="92" y="25" width="86" height="7" rx="3.5" fill="var(--edge)"/>
    <rect x="28" y="40" width="42" height="7" rx="3.5" fill="var(--c-check)"/><rect x="78" y="40" width="54" height="7" rx="3.5" fill="var(--edge)"/><rect x="28" y="55" width="70" height="7" rx="3.5" fill="var(--c-action)"/></g>`,
  try: `<rect x="23" y="4" width="180" height="62" rx="7" fill="#f4efe8"/><rect x="31" y="12" width="80" height="46" rx="6" fill="#20242b"/>
    ${CUP(50, 38, .55)}<text class="total" x="98" y="46" text-anchor="end">0</text>
    ${KEY(121, 12, 74, 46, "hit")}${CUP(156, 39, .85)}`,
  why: `<rect x="70" y="5" width="86" height="50" rx="6" fill="none" stroke="var(--edge)" stroke-width="2.5"/><path d="M96 65h34M113 55v10" stroke="var(--edge)" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="93" y="16" width="40" height="28" rx="5" fill="color-mix(in srgb, var(--c-ai) 25%, transparent)" stroke="var(--c-ai)" stroke-width="2"/><text class="ai" x="113" y="35" text-anchor="middle">AI</text>`,
};

function board() {
  const root = document.getElementById("board"), world = document.getElementById("world"), wires = document.getElementById("wires");
  const ports = document.getElementById("ports"), hero = document.querySelector(".hero"), pointer = document.getElementById("pointer");
  const chip = document.getElementById("run"), code = document.getElementById("source"), band = document.getElementById("band"), corner = document.querySelector(".corner");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phone = () => innerWidth <= 720;                       // names and pictures only, the buttons in a bar at the bottom
  const H = () => root.clientHeight;                           // the canvas ends above that bar
  const wide = () => innerWidth >= 1000 && innerWidth > innerHeight * 1.1;
  const el = {}, at = {}, size = {}, chosen = new Set();
  const view = { x: 0, y: 0, k: 1 };
  let whole = { w: 1, h: 1 }, touched = false;                 // touched: the visitor moved the canvas

  /* ---------- the steps ---------- */
  for (const n of NODES) {
    const a = document.createElement("a");
    if (n.href) a.href = n.href;
    a.draggable = false; a.dataset.id = n.id;
    a.className = `node ${n.kind || "step"}${n.href ? "" : " soon"}`; a.style.setProperty("--c", `var(${n.c})`);
    if (n.href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
    const name = n.title + (n.href.startsWith("http") ? " ↗" : "");
    if (n.kind === "ask") {
      a.tabIndex = -1;                                         // the step after it opens the same page
      a.innerHTML = `<svg class="dia" viewBox="0 0 200 104" preserveAspectRatio="none"><path d="${softDiamond(200, 104)}"/></svg><span class="in"><i class="badge">YES / NO</i><b>${name}</b></span>`;
    } else if (n.kind === "start") {
      a.innerHTML = `<img data-logo alt="" src="img/logo-${theme()}.svg"><span><b>${name}</b><small>${n.sub}</small></span>`;
    } else if (n.kind === "pill") {
      a.innerHTML = `${svgIcon(n.icon)}<span><b>${name}</b><small>${n.sub}</small></span>`;
    } else {
      a.innerHTML = `<span class="head"><i class="badge">${n.badge}</i>${n.word ? `<i class="word">${n.word}</i>` : ""}</span><b>${name}</b><small>${n.sub}</small>`
        + (PIC[n.id] ? `<span class="pic"><svg viewBox="0 0 226 70" aria-hidden="true">${PIC[n.id]}</svg></span>` : "");
    }
    world.insertBefore(a, ports);
    el[n.id] = a;
  }

  /* ---------- where they are: columns and rows, as Arrange does it in the app ---------- */
  const across = () => wide() ? 1230 : Math.max(340, Math.min(innerWidth, 620));
  const key = () => (phone() ? "lg-pos5-" : "lg-pos4-") + across();                     // a phone held upright and sideways: places of their own
  function arrange() {
    const w = wide(), small = phone(), W = across(), side = w ? 40 : small ? 16 : 14, aisle = small ? 28 : 34;
    world.className = w ? "wide" : "tall";
    world.style.width = W + "px";
    const col = w ? 250 : Math.floor((W - side * 2 - aisle) / 2), none = small && !byId.github.href;      // none: GitHub has nothing to open yet, a phone leaves it out
    let gap = w ? 34 : 30;
    if (small) { if (chip.parentElement !== corner) corner.prepend(chip); } else if (chip.parentElement !== hero) hero.insertBefore(chip, code);
    for (const e of [el.github, ...WIRES.filter((l) => l.t === "github").flatMap((l) => [l.g, l.a, l.b])]) e.style.display = none ? "none" : "";
    world.style.setProperty("--col", col + "px");
    const B = w ? 560 : side, C = w ? B + col + 80 : side + col + aisle;
    world.style.setProperty("--right", C + "px");
    for (const n of NODES) size[n.id] = { w: el[n.id].offsetWidth, h: el[n.id].offsetHeight };
    const mid = (id, x) => x + (col - size[id].w) / 2;
    let y = w ? 40 : hero.offsetHeight + (small ? 24 : 16);
    if (small) {                                               // room left on the screen becomes air between the steps
      const rows = size.start.h + Math.max(size.what.h, size.code.h) + size.ask.h + Math.max(size.try.h, size.why.h) + size.download.h;
      gap = Math.round(Math.max(30, Math.min(52, (H() * W / innerWidth - y - rows - 14 - 22) / 4)));
    }
    at.start = [mid("start", B), y]; y += size.start.h + gap;
    at.what = [B, y]; at.code = [C, y]; y += (small ? Math.max(size.what.h, size.code.h) : size.what.h) + gap;
    at.ask = [mid("ask", B), y]; y += size.ask.h + gap;
    at.try = [B, y]; at.why = [C, y]; y += Math.max(size.try.h, size.why.h) + gap + 14;
    at.download = [mid("download", B), y];
    at.docs = [C, y + (size.download.h - size.docs.h) / 2];
    at.github = w ? [C + size.docs.w + 40, at.docs[1]] : [C, at.docs[1] + size.docs.h + gap];
    whole = { w: W, h: Math.max(...NODES.filter((n) => !none || n.id !== "github").map((n) => at[n.id][1] + size[n.id].h)) + (w ? 40 : small ? 22 : 78) };
    if (w) hero.style.top = Math.max(40, (whole.h - hero.offsetHeight) / 2) + "px"; else hero.style.top = "0";
    const own = load(key(), {});
    for (const id in own) if (at[id] && own[id]?.length === 2 && own[id].every(Number.isFinite)) at[id] = own[id];
    draw(); showMemos();
  }
  const keepPlaces = () => keep(key(), at);
  function fit() {
    if (wide()) {                                              // all of it, moved steps too, with air around
      const ids = Object.keys(at), l = Math.min(hero.offsetLeft, ...ids.map((i) => at[i][0])), t = Math.min(hero.offsetTop, ...ids.map((i) => at[i][1]));
      const w = Math.max(hero.offsetLeft + hero.offsetWidth, ...ids.map((i) => at[i][0] + size[i].w)) - l, h = Math.max(hero.offsetTop + hero.offsetHeight, ...ids.map((i) => at[i][1] + size[i].h)) - t;
      view.k = Math.max(.6, Math.min(innerWidth * .92 / w, H() * .84 / h, 1.1));                                         // (never too small to read)
      view.x = Math.max(24, (innerWidth - w * view.k) / 2) - l * view.k;
      view.y = Math.max(24, (H() - h * view.k) / 2) - t * view.k;
    } else {
      view.k = Math.min(innerWidth / whole.w, innerWidth > 720 ? Math.max(.8, H() / whole.h) : 9, 1.3);
      view.x = (innerWidth - whole.w * view.k) / 2;
      view.y = Math.max(0, (H() - whole.h * view.k) / 2);
    }
    touched = false; away?.box.remove(); away = null; look();
  }
  function look() {
    const keepIn = 140;                                        // never lose the flow out of sight
    const a = away ? away.at : { x: 0, y: 0 };                 // or what waits far away
    const l = Math.min(0, a.x), t = Math.min(0, a.y), r = Math.max(whole.w, a.x + FAR_W), b = Math.max(whole.h, a.y + FAR_H);
    view.x = Math.min(innerWidth - keepIn - l * view.k, Math.max(keepIn - r * view.k, view.x));
    view.y = Math.min(H() - keepIn - t * view.k, Math.max(keepIn - b * view.k, view.y));
    world.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.k})`;
    root.classList.toggle("tiny", view.k < .45); root.style.backgroundPosition = `${view.x}px ${view.y}px`;
    let g = 24 * view.k; while (g < 13) g *= 2;                // far out the lines get fewer, not denser
    root.style.backgroundSize = `${g}px ${g}px`;
  }
  function zoom(f, x = innerWidth / 2, y = H() / 2) {
    const out = f < 1, k = Math.min(2.5, Math.max(farthest(), view.k * f)); f = k / view.k;
    view.x = x - (x - view.x) * f; view.y = y - (y - view.y) * f; view.k = k;
    if (out && k < .55) {                                      // far out: the flow drifts to the middle
      view.x += ((innerWidth - whole.w * k) / 2 - view.x) * .3; view.y += ((H() - whole.h * k) / 2 - view.y) * .3;
      if (k < .5 && !away) away = faraway({ world, before: pointer, place: farSpot, near: () => view.k > .55, visit: flyTo, back: () => { glide(fit); }, won: () => { total().textContent = "3"; glide(fit); tell("Three coffees. The test will be surprised"); }, calm });
    }
    touched = true; look();
  }

  /* ---------- far away (js/far.js) ---------- */
  const EGG_W = FAR_W * .75, EGG_H = FAR_H * .75;              // half of it, as large as it is drawn from far out
  let away = null, side = -1;
  /* how far out it goes: about a third of the size, less only where nothing would fit beside the flow */
  const farthest = () => Math.min(.3, Math.max((innerWidth / 2 - 12) / (whole.w / 2 + 2 * EGG_W + 20), (H() / 2 - 12) / (whole.h / 2 + 2 * EGG_H + 20)));
  function farSpot() {                                         // a little way from the flow, each time on another side of it
    const k = farthest(), w = (innerWidth / 2 - 12) / k - EGG_W, h = (H() / 2 - 12) / k - EGG_H;      // as far as it is seen whole
    const nx = whole.w / 2 + EGG_W + 20, ny = whole.h / 2 + EGG_H + 20;                             // as near as it is clear of the flow
    const free = [0, 1, 2, 3].filter((i) => (i < 2 ? w >= nx - 1 : h >= ny - 1)), bar = document.querySelector("#arrange").parentElement.getBoundingClientRect();
    for (let i = 0, x, y; ; i++) {
      const go = free.filter((j) => j !== side), s = (side = go[Math.floor(Math.random() * go.length)]) % 2 ? 1 : -1, a = (Math.random() - .5) * 1.2;
      [x, y] = side < 2 ? [s * Math.min(w, nx + 350), a * h] : [a * w, s * Math.min(h, ny + 250)];
      const sx = innerWidth / 2 + x * k, sy = H() / 2 + y * k, over = sx + EGG_W * k > bar.left && sx - EGG_W * k < bar.right && sy + EGG_H * k > bar.top && sy - EGG_H * k < bar.bottom;
      if (!over || i > 20) return { x: whole.w / 2 + x - FAR_W / 2, y: whole.h / 2 + y - FAR_H / 2 };   // not behind the buttons
    }
  }
  function glide(move) { world.classList.add("glide"); move(); setTimeout(() => world.classList.remove("glide"), 450); }
  function flyTo(p) {
    glide(() => { view.k = 1; view.x = innerWidth / 2 - p.x - FAR_W / 2; view.y = H() / 2 - p.y - FAR_H / 2; touched = true; look(); });
  }

  /* ---------- the arrows, squared as in the app: out of a dot, into a dot, the tip in the line's own direction and color ---------- */
  const DOT = 5, TIP = 9;
  function route(wire) {
    const [ax, ay] = at[wire.f], [bx, by] = at[wire.t], a = size[wire.f], b = size[wire.t];
    const A = { x: ax + a.w / 2, y: ay + a.h / 2 }, B = { x: bx + b.w / 2, y: by + b.h / 2 };
    const down = by - (ay + a.h), up = ay - (by + b.h), right = bx - (ax + a.w), left = ax - (bx + b.w);
    const free = 2 * DOT + TIP + 4, beside = Math.max(right, left), over = Math.max(down, up);
    const along = over >= free || over > beside, across = beside >= free || beside >= over;
    const s = B.x > A.x ? 1 : -1, v = along ? (up > down ? -1 : 1) : (B.y >= A.y ? 1 : -1);
    if (wire.side && along && B.x * s > (A.x + s * a.w / 2) * s + 30)        // out of the side, into the top
      return { x1: A.x + s * a.w / 2, y1: A.y, out: [s, 0], x2: B.x, y2: B.y - v * b.h / 2, into: [0, v] };
    if (across && (wire.side || !along))
      return { x1: A.x + s * a.w / 2, y1: A.y, out: [s, 0], x2: B.x - s * b.w / 2, y2: B.y, into: [s, 0] };
    return { x1: A.x, y1: A.y + v * a.h / 2, out: [0, v], x2: B.x, y2: B.y - v * b.h / 2, into: [0, v] };
  }
  const svg = (name, attrs) => { const e = document.createElementNS("http://www.w3.org/2000/svg", name); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  for (const w of WIRES) {
    w.g = svg("g", { class: "wire" }); w.line = svg("path", { class: "line" }); w.tip = svg("path", { class: "tip" });
    w.g.append(w.line, w.tip); w.pass ? wires.append(w.g) : wires.prepend(w.g);     // the run's way on top
    w.a = svg("circle", { r: DOT }); w.b = svg("circle", { r: DOT }); ports.append(w.a, w.b);
    if (w.label) { w.word = svg("text", {}); w.word.textContent = w.label; w.g.append(w.word); }
  }
  function draw() {
    for (const n of NODES) { el[n.id].style.left = at[n.id][0] + "px"; el[n.id].style.top = at[n.id][1] + "px"; }
    for (const w of WIRES) {
      const r = route(w), [ox, oy] = r.out, [ix, iy] = r.into;
      const x1 = r.x1 + ox * DOT, y1 = r.y1 + oy * DOT, tx = r.x2 - ix * DOT, ty = r.y2 - iy * DOT;   // from dot edge to dot edge
      const x2 = tx - ix * (TIP - 1), y2 = ty - iy * (TIP - 1);                                         // the line stops inside the tip
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const bends = ox && iy ? [[x2, y1]] : ox ? (Math.abs(y2 - y1) < 1 ? [] : [[mx, y1], [mx, y2]]) : Math.abs(x2 - x1) < 1 ? [] : [[x1, my], [x2, my]];
      w.line.setAttribute("d", roundPath([[x1, y1], ...bends, [x2, y2]]));
      w.tip.setAttribute("d", `M${tx} ${ty}L${tx - ix * TIP - iy * 4.5} ${ty - iy * TIP - ix * 4.5}L${tx - ix * TIP + iy * 4.5} ${ty - iy * TIP + ix * 4.5}Z`);
      w.a.setAttribute("cx", r.x1); w.a.setAttribute("cy", r.y1); w.b.setAttribute("cx", r.x2); w.b.setAttribute("cy", r.y2);
      if (w.word) { w.word.setAttribute("x", x1 + (ox ? 6 * ox : 9)); w.word.setAttribute("y", y1 + (ox ? -8 : 15 * oy)); w.word.setAttribute("text-anchor", ox < 0 ? "end" : "start"); }
    }
  }

  /* ---------- select, move the steps, move the canvas ---------- */
  function choose(ids) { chosen.clear(); ids.forEach((i) => chosen.add(i)); for (const id in el) el[id].classList.toggle("sel", chosen.has(id)); }
  const fingers = new Map();
  let act = null, space = false, swallow = false, hold = 0;
  const spot = (e) => [(e.clientX - view.x) / view.k, (e.clientY - view.y) / view.k];
  const grab = (id, e) => {
    if (!chosen.has(id)) choose([id]);
    act = { kind: "steps", x: e.clientX, y: e.clientY, from: Object.fromEntries([...chosen].map((i) => [i, [...at[i]]])) };
  };
  root.addEventListener("pointerdown", (e) => {
    const id = e.target.closest?.(".node")?.dataset.id;
    swallow = false;
    const memo = e.target.closest?.(".memo");
    if (memo && e.button === 0 && (e.pointerType !== "touch" || e.target.closest(".grip"))) {
      if (e.target.closest(".grip") && !e.target.closest("button")) act = { kind: "memo", memo, x: e.clientX, y: e.clientY, mx: memo.offsetLeft, my: memo.offsetTop };
      return;
    }
    if (e.pointerType === "touch") {
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      clearTimeout(hold);
      if (fingers.size === 2) { act = { kind: "pinch" }; swallow = true; return; }
      if (fingers.size > 2) return;
      act = { kind: "pan", x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, wait: true };
      if (id) hold = setTimeout(() => { grab(id, e); act.held = true; el[id].classList.add("held"); swallow = true; navigator.vibrate?.(12); }, 380);
      else if (!e.target.closest("button, .memo")) hold = setTimeout(() => { act = null; swallow = true; navigator.vibrate?.(12); menu(e.clientX, e.clientY, e.target.closest("[data-id]")?.dataset.id); }, 480);
      return;
    }
    if (e.button === 1 || (e.button === 0 && space)) act = { kind: "pan", x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, wait: true };
    else if (e.button !== 0 || e.target.closest("button, #source a")) return;
    else if (id && e.shiftKey) { swallow = true; const s = new Set(chosen); s.has(id) ? s.delete(id) : s.add(id); choose([...s]); }
    else if (id) act = { kind: "press", id, x: e.clientX, y: e.clientY };
    else { const [x, y] = spot(e); act = { kind: "band", x: e.clientX, y: e.clientY, wx: x, wy: y, had: e.shiftKey ? [...chosen] : [], wait: true }; }
  });
  root.addEventListener("mousedown", (e) => { if (e.button === 1 || (e.button === 0 && !e.target.closest("a, button, .memo"))) e.preventDefault(); });
  addEventListener("pointermove", (e) => {
    if (fingers.has(e.pointerId)) {
      const [ox, oy] = fingers.get(e.pointerId);
      if (act?.kind === "pinch" && fingers.size >= 2) {
        const other = [...fingers].find(([i]) => i !== e.pointerId)[1];
        const was = Math.hypot(ox - other[0], oy - other[1]), now = Math.hypot(e.clientX - other[0], e.clientY - other[1]);
        view.x += (e.clientX - ox) / 2; view.y += (e.clientY - oy) / 2;
        fingers.set(e.pointerId, [e.clientX, e.clientY]);
        zoom(now / Math.max(1, was), (e.clientX + other[0]) / 2, (e.clientY + other[1]) / 2);
        return;
      }
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
    }
    if (!act || act.kind === "pinch") return;
    const dx = e.clientX - act.x, dy = e.clientY - act.y;
    if ((act.wait || act.kind === "press") && Math.hypot(dx, dy) < (e.pointerType === "touch" ? 8 : 5)) return;
    clearTimeout(hold);
    if (act.kind === "press") { const { x, y } = act; grab(act.id, { clientX: x, clientY: y }); }
    if (act.wait || !swallow) { act.wait = false; swallow = true; try { root.setPointerCapture(e.pointerId); } catch (err) { /* gone already */ } }
    if (act.kind === "pan") { root.classList.add("moving"); view.x = act.vx + dx; view.y = act.vy + dy; touched = true; look(); }
    else if (act.kind === "memo") { act.memo.style.left = act.mx + dx / view.k + "px"; act.memo.style.top = act.my + dy / view.k + "px"; }
    else if (act.kind === "steps") {
      act.moved = true;
      for (const id in act.from) { at[id] = [act.from[id][0] + dx / view.k, act.from[id][1] + dy / view.k]; el[id].classList.add("drag"); }
      draw();
    } else {
      const [x, y] = spot(e), l = Math.min(x, act.wx), t = Math.min(y, act.wy), r = Math.max(x, act.wx), b = Math.max(y, act.wy);
      band.hidden = false; band.style.cssText = `left:${l}px;top:${t}px;width:${r - l}px;height:${b - t}px`;
      choose([...act.had, ...NODES.map((n) => n.id).filter((i) => at[i][0] < r && at[i][0] + size[i].w > l && at[i][1] < b && at[i][1] + size[i].h > t)]);
    }
  });
  const release = (e) => {
    clearTimeout(hold);
    if (fingers.delete(e.pointerId)) shownAt = performance.now();      // the finger that opened the menu does not close it as it lifts
    if (!act) return;
    if (act.kind === "memo") keepMemos();
    if (act.kind === "steps") {
      if (act.moved) keepPlaces();
      if (act.held) { choose([]); if (!act.moved && e.type === "pointerup" && fingers.size === 0) menu(e.clientX, e.clientY, Object.keys(act.from)[0]); }
    }
    if (act.kind === "band" && act.wait) choose([]);           // a click on empty space
    Object.values(el).forEach((n) => n.classList.remove("drag", "held"));
    root.classList.remove("moving"); band.hidden = true; act = null;
    if (fingers.size === 1) { const [x, y] = [...fingers.values()][0]; act = { kind: "pan", x, y, vx: view.x, vy: view.y }; }
  };
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
  for (const kind of ["click", "auxclick"])                    // the end of a drag opens nothing
    root.addEventListener(kind, (e) => { if (swallow) { e.preventDefault(); e.stopPropagation(); swallow = false; } }, true);
  root.addEventListener("dragstart", (e) => e.preventDefault());
  root.addEventListener("contextmenu", (e) => {
    if (e.target.closest(".memo") || (e.shiftKey && !fingers.size)) return;                  // Shift: the browser's own menu
    e.preventDefault();
    if (!act && !fingers.size && e.pointerType !== "touch") menu(e.clientX, e.clientY, e.target.closest("[data-id]")?.dataset.id);
  });
  root.addEventListener("wheel", (e) => {
    e.preventDefault();
    const m = e.deltaMode ? 30 : 1, pinch = e.ctrlKey && !ctrl;      // two fingers on a touchpad come as Ctrl + wheel, without the key
    const side = e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (pinch || !(ctrl || e.metaKey || side)) return zoom(Math.exp(-e.deltaY * m * (pinch ? .01 : .0015)), e.clientX, e.clientY);
    view.x -= (e.shiftKey ? e.deltaX || e.deltaY : e.deltaX) * m; view.y -= (e.shiftKey ? 0 : e.deltaY) * m; touched = true; look();
  }, { passive: false });
  let ctrl = false;
  for (const kind of ["keydown", "keyup"]) addEventListener(kind, (e) => { if (e.key === "Control") ctrl = kind === "keydown"; });
  addEventListener("blur", () => { ctrl = false; });
  addEventListener("keydown", (e) => {
    if (root.inert) return;                                    // a page is open over it
    if (e.key === "Escape") choose([]);
    if (e.key === " " && !e.target.closest?.("a, button, textarea")) { e.preventDefault(); space = true; root.classList.add("hand"); }
  });
  addEventListener("keyup", (e) => { if (e.key === " ") { space = false; root.classList.remove("hand"); } });
  addEventListener("blur", () => { space = false; root.classList.remove("hand"); });
  world.addEventListener("focusin", (e) => {                   // Tab: bring the step into sight
    root.scrollLeft = root.scrollTop = 0;
    if (!e.target.matches(":focus-visible")) return;
    const r = e.target.getBoundingClientRect(), m = 20;
    view.x += Math.max(0, m - r.left) - Math.max(0, r.right + m - innerWidth);
    view.y += Math.max(0, m - r.top) - Math.max(0, r.bottom + m - H()); look();
  });

  /* ---------- the run ---------- */
  let turn = 0, live = false;                                  // live: a run is on, so the button stops it
  const wire = (f, t) => WIRES.find((w) => w.f === f && w.t === t);
  function mark(id, state) {
    el[id].classList.remove("run", "ok"); if (state) el[id].classList.add(state);
    code.querySelectorAll(`[data-id="${id}"]`).forEach((l) => { l.classList.remove("run", "ok"); if (state) l.classList.add(state); });
  }
  const total = () => el.try.querySelector(".total");
  function say(kind, text, icon) {
    chip.className = kind; chip.innerHTML = `${icon ? svgIcon(icon) : '<i class="sq"></i>'}<span>${text}</span>`;
    if (kind === "run") chip.setAttribute("aria-label", "Stop the run"); else chip.removeAttribute("aria-label");
  }
  function aim(target) {                                       // the mouse over something in a step, wherever that step is now
    const r = target.getBoundingClientRect();
    pointer.style.transform = `translate(${(r.left + r.width / 2 - view.x) / view.k}px, ${(r.top + r.height / 2 - view.y) / view.k}px)`;
  }
  async function press(target) {
    pointer.classList.add("press"); target.classList.add("down");
    await wait(130); pointer.classList.remove("press"); target.classList.remove("down");
  }
  const WAY = ["start", "what", "code", "ask", "try", "download"];
  const wayFrom = (id) => id === "why" ? ["why", "download"] : WAY.includes(id) ? WAY.slice(WAY.indexOf(id)) : null;
  function passed(ids = WAY) {
    live = false;
    for (const n of NODES) mark(n.id, "");
    ids.forEach((id) => mark(id, "ok"));
    WIRES.forEach((w) => w.g.classList.toggle("ok", ids.includes(w.f) && ids.includes(w.t) && (!!w.pass || w.f === "why")));
    total().textContent = ids.includes("try") ? "2" : "0";
    say("ok", "Passed. Run again", "play");
  }
  function follow(id) {                                        // a small screen: the canvas moves along with the run
    if (wide() || touched || act) return;
    const low = id ? view.y + (at[id][1] + size[id].h) * view.k + 24 - H() : 0;
    if (id && low <= 0) return;
    world.classList.add("glide"); view.y = id ? view.y - low : Math.max(0, (H() - whole.h * view.k) / 2); look();
    setTimeout(() => world.classList.remove("glide"), 450);
  }
  function stop() {                                            // what is done stays green, the step it was in does not
    turn++; live = false; oops?.remove(); pointer.classList.remove("on");
    for (const n of NODES) if (el[n.id].classList.contains("run")) mark(n.id, "");
    WIRES.forEach((w) => w.g.classList.remove("hot"));
    say("off", "Run again", "play"); follow();
  }
  /* A popup lands on a step and the run waits; a trigger closes it (or the visitor does) and the run goes on. */
  let oops = null;
  async function surprise(id, stopped) {
    const x = document.createElement("button"), box = document.createElement("div");
    box.className = "oops"; box.innerHTML = `<b>Rate this app!</b><span>★★★★★</span><i class="shield">${svgIcon("bolt")}</i>`;
    x.innerHTML = svgIcon("x"); x.setAttribute("aria-label", "Close the popup"); box.append(x); oops = box;
    box.style.left = Math.max(128, Math.min(across() - 112, at[id][0] + size[id].w / 2)) + "px"; box.style.top = at[id][1] + size[id].h / 2 + "px";
    world.insertBefore(box, pointer);
    const closed = new Promise((done) => x.addEventListener("click", done, { once: true })), or = (ms) => Promise.race([wait(ms), closed.then(() => true)]);
    say("run", "A popup!");
    let byHand = await or(1000);
    if (!byHand && !stopped()) {
      box.classList.add("caught"); say("run", "Trigger closes it");
      if (!calm) { pointer.classList.add("on"); aim(x); }
      byHand = await or(800);
      if (!byHand && !stopped()) await press(x);
    }
    box.classList.add("gone"); await wait(220); box.remove();
    if (!stopped()) { say("run", "Stop"); await wait(250); }
  }
  async function run(first = "start", popupAt = null) {
    const mine = ++turn, stopped = () => mine !== turn, ids = wayFrom(first);
    live = true;
    oops?.remove(); pointer.classList.remove("on");
    for (const n of NODES) mark(n.id, "");
    WIRES.forEach((w) => w.g.classList.remove("hot", "ok")); total().textContent = "0";
    say("run", "Stop");
    const cupOf = (id) => el[id].querySelector(".hit");
    const mouse = async (id, ms) => { if (!calm) { pointer.classList.add("on"); aim(cupOf(id)); } await wait(ms); };
    const before = { what: "start", code: "what", ask: "what", try: "ask", download: first === "why" ? "why" : "try" };
    const doing = {
      what: async () => { await wait(420); if (stopped()) return; await mouse("what", 420); await press(cupOf("what")); },
      code: () => wait(520), ask: () => wait(380), why: () => wait(700), download: () => wait(380),
      try: async () => {
        await mouse("try", 430);
        for (const n of [1, 2]) { if (stopped()) return; await press(cupOf("try")); if (stopped()) return; total().textContent = n; await wait(230); }
      },
    };
    aim(el[first]);
    for (const id of ids) {
      const w = ids.includes(before[id]) && wire(before[id], id);
      if (w) { w.g.classList.add("hot"); await wait(230); if (stopped()) return; w.g.classList.replace("hot", "ok"); }
      mark(id, "run"); follow(id);
      if (id === popupAt) { await wait(300); if (!stopped()) await surprise(id, stopped); if (stopped()) return; }
      if (id === "download") aim(el.download);
      await (doing[id] ? doing[id]() : wait(260));
      if (stopped()) return;
      mark(id, "ok");
    }
    pointer.classList.remove("on"); passed(ids);
    await wait(900); if (!stopped()) { follow(); hint(); }
  }

  /* ---------- the menu of a right click, or of a finger held still ---------- */
  const shade = document.createElement("div"), list = document.createElement("div"), toast = document.createElement("div");
  shade.id = "shade"; shade.hidden = true; list.id = "menu"; list.setAttribute("role", "menu"); list.tabIndex = -1;
  toast.id = "toast"; toast.setAttribute("role", "status");
  shade.append(list); document.body.append(shade, toast);
  let shownAt = 0, cameFrom = null, fade = 0;
  function tell(text) { toast.textContent = text; toast.classList.add("on"); clearTimeout(fade); fade = setTimeout(() => toast.classList.remove("on"), 3200); }
  function shut() { if (shade.hidden) return; shade.hidden = true; list.textContent = ""; cameFrom?.focus?.({ preventScroll: true }); }
  function menu(x, y, id) {
    const n = byId[id], line = n && code.querySelector(`[data-id="${id}"]`), way = n && wayFrom(id), here = spot({ clientX: x, clientY: y });
    const items = n ? [
      way && ["play", "Run from here", () => run(id)],
      way && ["bolt", "Throw a popup at it", () => run(id, id)],
      line && ["copy", "Copy its code", () => { const t = line.textContent.split("#")[0].trim(); navigator.clipboard.writeText(t).then(() => tell("Copied: " + t.replace(/ {2,}/g, "  ")), () => tell("The browser did not allow copying")); }],
      n.href && ["tab", "Open in a new tab", () => window.open(n.href, "_blank", "noopener")],
    ].filter(Boolean) : [
      ["play", "Run it", () => run()],
      ["bolt", "Run it with a surprise", () => run("start", ["what", "ask", "try"][Math.floor(Math.random() * 3)])],
      ["cup", "Add a coffee", () => coffee(...here)],
      ["memo", "Write a note", () => note(...here)],
    ];
    if (!items.length) return;
    cameFrom = document.activeElement?.closest?.(".node, #source a") || null;
    list.setAttribute("aria-label", n ? n.title : "Canvas"); list.style.setProperty("--c", n ? `var(${n.c})` : "var(--accent)");
    list.innerHTML = `<b>${n ? n.title : "Canvas"}</b>`;
    for (const [icon, words, go] of items) {
      const b = document.createElement("button");
      b.setAttribute("role", "menuitem"); b.innerHTML = svgIcon(icon) + `<span>${words}</span>`;
      b.addEventListener("click", () => { cameFrom = null; shut(); go(); });
      list.append(b);
    }
    shade.hidden = false; shownAt = performance.now();
    list.style.left = Math.max(8, Math.min(x, innerWidth - list.offsetWidth - 8)) + "px";
    list.style.top = Math.max(8, Math.min(y, innerHeight - list.offsetHeight - 8)) + "px";
    list.focus({ preventScroll: true });
  }
  shade.addEventListener("click", (e) => { if (e.target === shade && performance.now() - shownAt > 120) shut(); });
  shade.addEventListener("contextmenu", (e) => {               // a right click somewhere else: the menu of that place
    e.preventDefault();
    if (e.target !== shade || e.pointerType === "touch") return;
    shut(); const t = document.elementFromPoint(e.clientX, e.clientY);
    if (root.contains(t) && !t.closest(".memo")) menu(e.clientX, e.clientY, t.closest("[data-id]")?.dataset.id);
  });
  shade.addEventListener("wheel", shut, { passive: true });
  shade.addEventListener("keydown", (e) => {
    const all = [...list.querySelectorAll("button")], i = all.indexOf(document.activeElement), last = all.length - 1;
    const to = { ArrowDown: i < last ? i + 1 : 0, ArrowUp: i > 0 ? i - 1 : last, Home: 0, End: last }[e.key];
    if (to !== undefined) { e.preventDefault(); all[to].focus(); }
    if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); shut(); }
  });
  addEventListener("resize", shut);
  function hint() {                                            // once, after the first run
    try { if (localStorage.getItem("lg-hint")) return; localStorage.setItem("lg-hint", "1"); } catch (e) { return; }
    tell(matchMedia("(pointer: coarse)").matches ? "Hold a step, or the empty canvas" : "Right-click a step, or the empty canvas");
  }

  /* coffees: a click on a cup brings one more; after ten, as a Repeat does, it gives up */
  let cups = [];
  function coffee(x, y) {
    const b = document.createElement("button");
    b.className = "coffee"; b.setAttribute("aria-label", "One more coffee"); b.style.left = x + "px"; b.style.top = y + "px";
    b.innerHTML = `<svg viewBox="-20 -24 42 40" aria-hidden="true">${CUP(0, 0, 1)}</svg>`;
    b.addEventListener("click", () => { if (cups.length) coffee(x + (Math.random() - .5) * 190, y + (Math.random() - .5) * 130); });
    world.insertBefore(b, pointer); cups.push(b);
    if (cups.length < 10) return tell(`Coffee ${cups.length} of 10` + (cups.length === 1 ? ". Click the cup for more" : ""));
    tell("Ten rounds: a Repeat gives up here, so nothing runs forever");
    const all = cups; cups = [];
    wait(1300).then(() => { all.forEach((c, i) => { c.style.animationDelay = i * 50 + "ms"; c.classList.add("off"); }); return wait(1100); }).then(() => all.forEach((c) => c.remove()));
  }

  /* notes: they stay in this browser, nobody else sees them */
  let memosOf = "";
  const memoKey = () => "lg-notes-" + across();
  const memos = () => [...world.querySelectorAll(".memo")];
  function keepMemos() {
    keep(memosOf, memos().map((m) => [m.offsetLeft, m.offsetTop, m.querySelector("textarea").value]));
  }
  function memo(x, y, text) {
    const m = document.createElement("div"), t = document.createElement("textarea"), g = document.createElement("div"), b = document.createElement("button");
    m.className = "memo"; g.className = "grip"; m.style.left = x + "px"; m.style.top = y + "px";
    t.value = text; t.maxLength = 300; t.placeholder = "Only you see this"; t.setAttribute("aria-label", "Note");
    b.innerHTML = svgIcon("x"); b.setAttribute("aria-label", "Delete the note");
    t.addEventListener("focus", () => { touched = true; }); t.addEventListener("input", keepMemos);
    t.addEventListener("keydown", (e) => { if (e.key === "Escape") t.blur(); });
    b.addEventListener("click", () => { m.remove(); keepMemos(); });
    g.append(b); m.append(g, t); world.insertBefore(m, pointer);
    return t;
  }
  function note(x, y) {
    if (memos().length >= 12) return tell("Twelve notes are enough for one canvas");
    const inside = (p, from, room, w) => Math.max((8 - from) / view.k, Math.min(p, (room - 8 - from) / view.k - w));
    memo(inside(x, view.x, innerWidth, 206), inside(y, view.y, H(), 116), "").focus(); keepMemos();
  }
  function showMemos() {
    if (memosOf === memoKey()) return;
    memos().forEach((m) => m.remove()); memosOf = memoKey();
    for (const [x, y, text] of load(memosOf, []).filter(Array.isArray)) memo(+x || 0, +y || 0, String(text));
  }

  chip.addEventListener("click", () => live ? stop() : run());
  document.getElementById("arrange").innerHTML = svgIcon("arrange");
  document.getElementById("arrange").addEventListener("click", () => { try { localStorage.removeItem(key()); } catch (e) { /* storage is off */ } choose([]); arrange(); fit(); });
  for (const [id, f] of [["zoomin", 1.2], ["zoomout", 1 / 1.2]]) {
    document.getElementById(id).innerHTML = svgIcon(id); document.getElementById(id).addEventListener("click", () => zoom(f));
  }
  code.querySelectorAll("[data-id]").forEach((l) => {          // a line and its step belong together
    const n = el[l.dataset.id];
    for (const [a, b] of [[l, n], [n, l]]) { a.addEventListener("pointerenter", () => b.classList.add("near")); a.addEventListener("pointerleave", () => b.classList.remove("near")); }
  });
  const pages = popups(root, el);                              // a step opens its page in a window over the canvas
  root.addEventListener("click", (e) => {
    const id = e.target.closest("a[data-id]")?.dataset.id, page = id && byId[id].href.replace(/\.html$/, "");
    if (!id || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (id === "start") { e.preventDefault(); run(); } else if (pages.has(page)) { e.preventDefault(); pages.open(page); }
  });
  let width = innerWidth;
  addEventListener("resize", () => { if (touched && innerWidth === width) return; width = innerWidth; arrange(); fit(); });
  arrange(); fit();
  document.fonts?.ready.then(() => { arrange(); if (!touched) fit(); });
  if (calm) return passed();
  live = true; say("run", "Stop");
  const begin = () => { if (!document.hidden) { document.removeEventListener("visibilitychange", begin); wait(350).then(() => { if (!turn) run(); }); } };
  document.addEventListener("visibilitychange", begin);        // opened in a background tab: it runs once it is looked at
  begin();
}
