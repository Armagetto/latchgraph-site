/* latchgraph.com: a small LatchGraph in the browser. A flow of steps drawn as a flowchart, its Robot Framework
   code, and the Coffee Counter (the demo project's app) to run it on. The code it writes is the demo project's:
   saved in Documents/LatchGraph/Demo/suites it runs in LatchGraph as it is. */
"use strict";

/* ---------- the flow ---------- */
let uid = 0;
const nid = () => "n" + (++uid);
const step = (k, more = {}) => ({ id: nid(), k, ...more });
const ask = (n, yes, no) => ({ id: nid(), k: "ask", n, yes, no });
function example() {
  return [step("click", { t: "coffee" }), step("click", { t: "coffee" }), step("read"),
    ask(2, [step("click", { t: "pay" }), step("check")], [step("click", { t: "croissant" })])];
}
const TARGET = { coffee: "Add a coffee", croissant: "Add a croissant", pay: "Pay" };
const KIND = {
  click: { c: "--c-action", chip: "Click a picture", icon: "click" },
  read: { c: "--c-control", chip: "Read the total", icon: "read" },
  ask: { c: "--c-check", chip: "YES / NO question", icon: "ask" },
  check: { c: "--c-start", chip: "Check it's paid", icon: "check" },
};
const KI = {
  click: '<path d="M9 9l10.5 4.2-4.4 1.7-1.7 4.4z"/><path d="M6.2 3.5l.9 2.2M3.5 6.2l2.2.9M3.6 11l2-1.1M11 3.6 9.9 5.6"/>',
  read: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10v4M10 10h2v4M15 10h2v2h-2v2h2"/>',
  ask: '<path d="M12 3l9 9-9 9-9-9z"/><path d="M10 10a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.2M12 15.5v.01"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.6 2.5L16 9.5"/>',
  start: '<path d="M8 5v14l11-7z"/>', end: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
};
const ki = (k) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${KI[k]}</svg>`;
function words(it) {
  if (it.k === "click") return [TARGET[it.t], "Click the picture"];
  if (it.k === "read") return ["Read the total", "into ${total}"];
  if (it.k === "check") return ["Check it's paid", "the green check shows"];
  if (it.k === "ask") return [`Total ${it.n} or more?`, "${total} ≥ " + it.n];
  return ["", ""];
}
function* walk(list) { for (const it of list) { yield [it, list]; if (it.k === "ask") { yield* walk(it.yes); yield* walk(it.no); } } }
const find = (flow, id) => { for (const [it, list] of walk(flow)) if (it.id === id) return [it, list]; return [null, null]; };

/* ---------- the code ---------- */
const IMG = (n) => "image=${CURDIR}/../images/" + n + ".png";
function robot(flow) {
  const L = [];
  const add = (text, id) => L.push({ text, id });
  add("*** Settings ***");
  add("Documentation     Made on latchgraph.com. Save it in the demo project's suites folder");
  add("...               (Documents/LatchGraph/Demo/suites) and run it in LatchGraph.");
  add("Library           latchgraph.libraries.LatchOCR");
  add("Library           latchgraph.libraries.LatchDesktop");
  add("Library           latchgraph.demo.CoffeeCounter");
  add("Resource          ../resources/demo.resource");
  add("");
  add("*** Test Cases ***");
  add("My Flow");
  add("    Start Demo App    # Open the Coffee Counter", "start");
  const body = (list, pad) => {
    for (const it of list) {
      const [t] = words(it);
      if (it.k === "click") add(`${pad}Click Image    ${IMG(it.t)}    # ${t}`, it.id);
      else if (it.k === "read") add(`${pad}\${total}=    Read Total    # Read the total`, it.id);
      else if (it.k === "check") add(`${pad}Verify Element    ${IMG("paid")}    timeout=5s    # Check it's paid`, it.id);
      else if (it.k === "ask") {
        add(`${pad}IF    \${total} >= ${it.n}    # ${t}`, it.id);
        if (it.yes.length) body(it.yes, pad + "    "); else add(pad + "    No Operation", it.id);
        if (it.no.length) { add(pad + "ELSE", it.id); body(it.no, pad + "    "); }
        add(pad + "END", it.id);
      }
    }
  };
  body(flow, "    ");
  add("    [Teardown]    Close Demo App", "end");
  return L;
}
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function paintLine(s) {
  if (/^\*\*\*/.test(s)) return `<span class="h">${esc(s)}</span>`;
  const [code, ...cm] = s.split("    # ");
  let h = esc(code)
    .replace(/(\$\{\w+\})/g, '<span class="v">$1</span>')
    .replace(/^(\s*)(IF|ELSE|END)\b/, '$1<span class="ctl">$2</span>')
    .replace(/^(\s{4})([A-Z][A-Za-z ]+?)(?=\s{4}|$)/, '$1<span class="kw">$2</span>');
  if (cm.length) h += `    <span class="cm"># ${esc(cm.join("    # "))}</span>`;
  return h;
}
function showCode(pre, flow, onPick) {
  pre.innerHTML = robot(flow).map((l) => `<span class="ln"${l.id ? ` data-id="${l.id}"` : ""}>${paintLine(l.text) || " "}</span>`).join("");
  pre.querySelectorAll(".ln[data-id]").forEach((ln) => ln.addEventListener("click", () => onPick(ln.dataset.id)));
}

/* ---------- the flowchart ---------- */
const SW = 214, SH = 50, AW = 214, AH = 94, GAP = 46, BG = 30, PW = 226, EW = 120, PH = 40;
const width = (list) => list.reduce((w, it) => Math.max(w, it.k === "ask" ? askW(it) : SW), SW);
const askW = (it) => Math.max(AW, width(it.yes) + BG + width(it.no));
function layout(flow) {
  const out = { nodes: [], edges: [], joins: [] };
  const cx = 0;
  out.nodes.push({ id: "start", x: cx - PW / 2, y: 0, w: PW, h: PH, pill: "start" });
  const r = lay(flow, cx, PH, { pts: [[cx, PH]], from: "start" }, out);
  const top = r.y + GAP;
  out.edges.push({ pts: [...r.pend.pts, [cx, top]], from: r.pend.from, to: "end", slot: { list: flow, i: flow.length, x: cx, y: top - GAP / 2 }, label: r.pend.label });
  out.nodes.push({ id: "end", x: cx - EW / 2, y: top, w: EW, h: PH, pill: "end" });
  return out;
}
function lay(list, cx, y, pend, out) {
  list.forEach((it, i) => {
    const isAsk = it.k === "ask", w = isAsk ? AW : SW, h = isAsk ? AH : SH, top = y + GAP;
    out.edges.push({ pts: [...pend.pts, [cx, top]], from: pend.from, to: it.id, slot: { list, i, x: cx, y: top - GAP / 2 }, label: pend.label });
    out.nodes.push({ id: it.id, x: cx - w / 2, y: top, w, h, it });
    if (!isAsk) { pend = { pts: [[cx, top + h]], from: it.id }; y = top + h; return; }
    const wy = width(it.yes), wn = width(it.no), tot = wy + BG + wn, L = cx - tot / 2;
    const yx = L + wy / 2, nx = L + wy + BG + wn / 2, ty = top + AH / 2;
    const yb = lay(it.yes, yx, top + AH, { pts: [[cx - AW / 2, ty], [yx, ty]], from: it.id, label: "YES" }, out);
    const nb = lay(it.no, nx, top + AH, { pts: [[cx + AW / 2, ty], [nx, ty]], from: it.id, label: "NO" }, out);
    const jy = Math.max(yb.y, nb.y) + GAP, jid = "j" + it.id;
    for (const [b, x, lst] of [[yb, yx, it.yes], [nb, nx, it.no]]) {
      out.edges.push({ pts: [...b.pend.pts, [x, jy], [cx, jy]], from: b.pend.from, to: jid, label: b.pend.label, slot: { list: lst, i: lst.length, x, y: (b.y + jy) / 2 }, nohead: true });
    }
    out.joins.push({ id: jid, x: cx, y: jy });
    pend = { pts: [[cx, jy]], from: jid };
    y = jy - GAP * 0.35;
  });
  return { y, pend };
}
function roundPath(pts, r = 9) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i];
    if (i < pts.length - 1) {
      const [px, py] = pts[i - 1], [nx, ny] = pts[i + 1];
      const a = Math.min(r, Math.hypot(x - px, y - py) / 2), b = Math.min(r, Math.hypot(nx - x, ny - y) / 2);
      const ux = Math.sign(x - px), uy = Math.sign(y - py), vx = Math.sign(nx - x), vy = Math.sign(ny - y);
      d += `L${x - ux * a} ${y - uy * a}Q${x} ${y} ${x + vx * b} ${y + vy * b}`;
    } else d += `L${x} ${y}`;
  }
  return d;
}

/* draws the flow into box; opts: {edit, sel, onPick, onSlot} */
function drawChart(box, flow, opts = {}) {
  const g = layout(flow), keep = box.dataset.drawn ? [box.scrollLeft, box.scrollTop] : null;
  let minX = Infinity, maxX = -Infinity, maxY = 0;
  for (const n of g.nodes) { minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x + n.w); maxY = Math.max(maxY, n.y + n.h); }
  const pad = 24, ox = pad - minX, W = maxX - minX + pad * 2, H = maxY + 16;
  box.innerHTML = "";
  const inner = document.createElement("div");
  inner.className = "inner"; inner.style.width = W + "px"; inner.style.height = H + "px";
  box.appendChild(inner);
  let s = `<svg class="edges" width="${W}" height="${H}"><defs><marker id="fh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--edge)" stroke="none"/></marker><marker id="fhh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--running)" stroke="none"/></marker></defs>`;
  for (const e of g.edges) {
    const pts = e.pts.map(([x, y]) => [x + ox, y]);
    s += `<path d="${roundPath(pts)}" data-from="${e.from}" data-to="${e.to}"${e.nohead ? "" : ' marker-end="url(#fh)"'}/>`;
    if (e.label) {
      const [x, y] = pts[0], yes = e.label === "YES";
      s += `<text class="${yes ? "y" : "n"}" x="${x + (yes ? -8 : 8)}" y="${y - 7}" text-anchor="${yes ? "end" : "start"}">${e.label}</text>`;
    }
  }
  for (const j of g.joins) s += `<circle class="join" cx="${j.x + ox}" cy="${j.y}" r="4"/>`;
  inner.innerHTML = s + "</svg>";
  for (const n of g.nodes) {
    const d = document.createElement("div");
    d.dataset.id = n.id;
    d.style.left = n.x + ox + "px"; d.style.top = n.y + "px"; d.style.width = n.w + "px"; d.style.height = n.h + "px";
    if (n.pill) {
      d.className = "fn pill"; d.style.setProperty("--c", n.pill === "start" ? "var(--c-start)" : "var(--c-end)");
      d.innerHTML = n.pill === "start" ? `<b>Open the Coffee Counter</b>` : `<b>End</b>`;
    } else if (n.it.k === "ask") {
      const [t, sub] = words(n.it);
      d.className = "fn ask"; d.style.setProperty("--c", "var(--c-check)");
      d.innerHTML = `<svg class="dia" viewBox="0 0 ${n.w} ${n.h}" preserveAspectRatio="none"><path d="${softDiamond(n.w, n.h)}"/></svg><span><b>${t}</b><small>${sub}</small></span>`;
    } else {
      const [t, sub] = words(n.it);
      d.className = "fn"; d.style.setProperty("--c", `var(${KIND[n.it.k].c})`);
      const th = n.it.k === "click" ? thumb(n.it.t) : ki(KIND[n.it.k].icon);
      d.innerHTML = `<span class="th">${th}</span><span><b>${t}</b><small>${sub}</small></span>`;
    }
    if (n.id === opts.sel) d.classList.add("sel");
    d.addEventListener("click", (ev) => { ev.stopPropagation(); opts.onPick && opts.onPick(n.id); });
    inner.appendChild(d);
  }
  if (opts.edit) for (const e of g.edges) {
    const b = document.createElement("button");
    b.className = "slot"; b.type = "button"; b.textContent = "+"; b.title = "Put a step here"; b.setAttribute("aria-label", "Put a step here");
    b.style.left = e.slot.x + ox + "px"; b.style.top = e.slot.y + "px";
    b._slot = e.slot;
    b.addEventListener("click", (ev) => { ev.stopPropagation(); opts.onSlot && opts.onSlot(e.slot); });
    inner.appendChild(b);
  }
  box.dataset.drawn = "1";
  if (keep) [box.scrollLeft, box.scrollTop] = keep;
  else box.scrollLeft = ox - box.clientWidth / 2;                        // the flow's middle column in view
  return { inner, ox, g };
}
function lightEdge(box, a, b) { box.querySelectorAll(`path[data-from="${a}"][data-to="${b}"]`).forEach((p) => { p.classList.add("hot"); p.setAttribute("marker-end", p.getAttribute("marker-end") ? "url(#fhh)" : ""); }); }

/* ---------- the Coffee Counter (drawn like the real one: src/latchgraph/demo/app.py) ---------- */
const INK = "#3b2a20", CREAM = "#e9b872", EDGE = "#c9b8a6";
const BUTTONS = { coffee: [16, 140, 68, 60], croissant: [96, 140, 68, 60], reset: [176, 140, 68, 60], pay: [256, 140, 68, 60] };
function cup(cx, cy, s = 1) {
  return `<g stroke="${INK}" stroke-width="${3 * s}" stroke-linecap="round" stroke-linejoin="round"><path fill="${CREAM}" d="M${cx - 13 * s} ${cy - 8 * s}L${cx + 11 * s} ${cy - 8 * s}L${cx + 8 * s} ${cy + 12 * s}L${cx - 10 * s} ${cy + 12 * s}Z"/>`
    + `<circle fill="none" cx="${cx + 13 * s}" cy="${cy + 1 * s}" r="${5 * s}"/><path fill="none" d="M${cx - 6 * s} ${cy - 13 * s}L${cx - 4 * s} ${cy - 19 * s}M${cx + 1 * s} ${cy - 13 * s}L${cx + 3 * s} ${cy - 19 * s}"/></g>`;
}
function croissant(cx, cy, s = 1) {
  const ecx = cx, ecy = cy + 5 * s, rx = 18 * s, ry = 17 * s, at = (a) => [ecx + rx * Math.cos(a * Math.PI / 180), ecy - ry * Math.sin(a * Math.PI / 180)];
  const [x1, y1] = at(20), [x2, y2] = at(160);
  let l = "";
  for (const dx of [-8, 0, 8]) l += `M${cx + dx * s} ${cy - 10 * s}L${cx + dx * 0.6 * s} ${cy + 2 * s}`;
  return `<g stroke="${INK}" stroke-width="${3 * s}" stroke-linejoin="round"><path fill="${CREAM}" d="M${ecx} ${ecy}L${x1} ${y1}A${rx} ${ry} 0 0 0 ${x2} ${y2}Z"/><path d="${l}"/></g>`;
}
function resetIcon(cx, cy) {
  return `<g><path d="M${cx + 7} ${cy - 12.1}A14 14 0 1 0 ${cx + 14} ${cy}" fill="none" stroke="${INK}" stroke-width="4"/><path fill="${INK}" d="M${cx + 6} ${cy - 19}L${cx + 15} ${cy - 11}L${cx + 4} ${cy - 7}Z"/></g>`;
}
function card(cx, cy) {
  return `<g stroke="${INK}" stroke-width="3"><rect x="${cx - 18}" y="${cy - 12}" width="36" height="24" rx="4" fill="#8fc1e3"/><rect x="${cx - 18}" y="${cy - 6}" width="36" height="5" fill="${INK}" stroke="none"/></g>`;
}
const ICONS = { coffee: (x, y) => cup(x, y + 2), croissant, reset: resetIcon, pay: card };
function thumb(t) {                                                  // the picture a Click step looks for
  const [, , w, h] = BUTTONS[t];
  return `<svg viewBox="0 0 ${w} ${h}"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="10" fill="#fff" stroke="${EDGE}" stroke-width="2"/>${ICONS[t](w / 2, h / 2)}</svg>`;
}
const SEG = { a: [6, 0, 14, 6], b: [20, 6, 6, 18], c: [20, 24, 6, 18], d: [6, 42, 14, 6], e: [0, 24, 6, 18], f: [0, 6, 6, 18], g: [6, 21, 14, 6] };
const DIG = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
function digit(ch, x, y) {
  let s = "";
  for (const [k, [sx, sy, w, h]] of Object.entries(SEG)) s += `<rect x="${x + sx}" y="${y + sy}" width="${w}" height="${h}" rx="2" fill="${ch !== " " && DIG[ch].includes(k) ? "#7ee0a1" : "#2b3330"}"/>`;
  return s;
}
function counterSvg(st) {
  const total = st.coffee + st.croissant;
  let s = `<rect width="340" height="300" fill="#f4efe8"/><rect width="340" height="36" fill="${INK}"/>${cup(24, 20, .7)}`;
  for (let i = 0; i < 3; i++) s += `<ellipse cx="${51 + i * 16}" cy="20" rx="5" ry="6" fill="${CREAM}" stroke="${CREAM}" stroke-width="3"/>`;
  s += `<path d="M313 12l12 12M313 24l12-12" stroke="${CREAM}" stroke-width="3"/>`;
  s += `<rect x="16" y="50" width="308" height="76" rx="10" fill="#20242b"/>${cup(50, 90)}`;
  [...String(total).padStart(3, " ")].forEach((ch, i) => { s += digit(ch, 216 + i * 34, 64); });
  for (const [name, [x, y, w, h]] of Object.entries(BUTTONS)) {
    s += `<g class="btnz" data-b="${name}"><rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="10" fill="#fff" stroke="${EDGE}" stroke-width="2"/>${ICONS[name](x + w / 2, y + h / 2)}`
      + `<text x="${x + w / 2}" y="${y + h + 14}" text-anchor="middle" font-size="11" fill="${INK}" font-family="Segoe UI, sans-serif">${name[0].toUpperCase() + name.slice(1)}</text></g>`;
  }
  s += `<rect x="17" y="227" width="306" height="60" rx="8" fill="#fffaf2" stroke="${EDGE}" stroke-width="2"/>`;
  const items = [...Array(st.coffee).fill("c"), ...Array(st.croissant).fill("r")].slice(0, 9);
  items.forEach((it, i) => { s += it === "c" ? cup(38 + i * 26, 256, .6) : croissant(38 + i * 26, 256, .6); });
  if (st.paid) s += `<path d="M268 258l12 12 24-28" fill="none" stroke="#2e9e5b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (st.tip) {
    s += `<g><rect x="17" y="47" width="306" height="198" rx="10" fill="#fff4c2" stroke="${INK}" stroke-width="2"/><rect x="16" y="46" width="308" height="36" rx="10" fill="#ffe27a"/>`
      + `<circle cx="38" cy="61" r="8" fill="#ffd84d" stroke="${INK}" stroke-width="2"/><rect x="34" y="70" width="8" height="5" fill="${INK}"/>`
      + `<rect x="60" y="56" width="150" height="6" rx="3" fill="#d8b84a"/><rect x="60" y="66" width="110" height="6" rx="3" fill="#d8b84a"/>`
      + `<g class="btnz" data-b="tipx"><rect x="288" y="52" width="26" height="24" fill="transparent"/><path d="M295 58l12 12M295 70l12-12" stroke="${INK}" stroke-width="3"/></g>`
      + `<text x="32" y="112" font-size="14" font-weight="600" fill="${INK}" font-family="Segoe UI, sans-serif">Tip of the day</text>`
      + `<text font-size="13" fill="${INK}" font-family="Segoe UI, sans-serif"><tspan x="32" y="138">A popup like this one can show at any time.</tspan><tspan x="32" y="158">A trigger in LatchGraph closes it and</tspan><tspan x="32" y="178">the flow goes on. Close it with the × above.</tspan></text></g>`;
  }
  return s;
}

/* ---------- the code page: a flow and its code, side by side ---------- */
function pairPage() {
  const flow = example(), chart = document.getElementById("pairChart"), pre = document.getElementById("pairCode");
  let sel = null;
  const pick = (id) => {
    sel = sel === id ? null : id;
    chart.querySelectorAll(".fn").forEach((n) => n.classList.toggle("sel", n.dataset.id === sel));
    pre.querySelectorAll(".ln").forEach((l) => l.classList.toggle("sel", l.dataset.id === sel));
    const ln = pre.querySelector(`.ln[data-id="${sel}"]`);
    if (ln && innerWidth < 900) ln.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  drawChart(chart, flow, { onPick: pick });
  showCode(pre, flow, pick);
}

/* ---------- the demo ---------- */
function demoPage() {
  const root = document.getElementById("demo");
  root.innerHTML = `
  <div class="demo">
    <div class="left">
      <svg class="cc" viewBox="0 0 340 300" role="img" aria-label="The Coffee Counter app"><g class="app"></g><g class="fx"></g>
        <g class="ptr" style="transform:translate(300px,270px)"><path d="M0 0L0 22L6 16L10 25L14 23L10 15L18 15Z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></g></svg>
      <div class="runbar">
        <button class="btn main" data-do="run">${ki("start")}Run</button>
        <button class="btn" data-do="undo">Undo</button>
        <button class="btn" data-do="example">Example</button>
        <button class="btn" data-do="clear">Clear</button>
      </div>
      <div class="status" aria-live="polite">Press Run to watch the flow click through the app. You can click the app too.</div>
      <div class="marks"></div>
      <label class="switch"><input type="checkbox" data-opt="tip"> A surprise popup shows during the run</label>
      <label class="switch"><input type="checkbox" data-opt="trigger"> Trigger: when the popup shows, close it</label>
    </div>
    <div class="right">
      <div class="tools"><span class="muted" style="font-size:14px">Add a step:</span></div>
      <div class="props"></div>
      <div class="chart" aria-label="The flow"></div>
      <div class="codehead"><h3>The same flow as code</h3><button class="btn" data-do="save"${GITHUB ? "" : " hidden"}>${svgIcon("download")}Save for LatchGraph</button></div>
      <pre class="robot" aria-label="The flow as Robot Framework code"></pre>
    </div>
  </div>`;
  const $ = (q) => root.querySelector(q);
  const chartBox = $(".chart"), pre = $("pre.robot"), props = $(".props"), status = $(".status"), app = $(".app"), fx = $(".fx"), ptr = $(".ptr");
  let flow, sel = null, armed = null, running = false, stopNow = false, slotAsk = null;
  const undo = [];
  const st = { coffee: 0, croissant: 0, paid: false, tip: false };
  const opt = load("lg-demo-opt", { tip: false, trigger: false });
  const runs = load("lg-demo-runs", []);

  const sound = (list) => Array.isArray(list) && list.every((it) => it && KIND[it.k] && (it.k !== "click" || TARGET[it.t]) && (it.k !== "ask" || (Number.isFinite(it.n) && sound(it.yes) && sound(it.no))));
  const saved = load("lg-demo-flow", [null]);                  // nothing or something damaged: the example
  flow = sound(saved) ? revive(saved) : example();
  function revive(list) { return Array.isArray(list) ? list.map((it) => it.k === "ask" ? { ...it, id: nid(), yes: revive(it.yes), no: revive(it.no) } : { ...it, id: nid() }) : null; }
  const save = () => keep("lg-demo-flow", flow);
  const change = (fn) => { undo.push(JSON.stringify(flow)); if (undo.length > 40) undo.shift(); fn(); save(); render(); };

  for (const [k, v] of Object.entries(KIND)) {
    const c = document.createElement("button");
    c.className = "chip"; c.type = "button"; c.dataset.k = k; c.style.setProperty("--c", `var(${v.c})`);
    c.innerHTML = ki(v.icon) + v.chip;
    chipDrag(c, k);
    $(".tools").appendChild(c);
  }
  root.querySelectorAll("[data-opt]").forEach((b) => { b.checked = !!opt[b.dataset.opt]; b.addEventListener("change", () => { opt[b.dataset.opt] = b.checked; keep("lg-demo-opt", opt); }); });

  function render() {
    drawChart(chartBox, flow, { edit: true, sel, onPick: pickNode, onSlot: (s) => { if (armed) put(s, armed); else { slotAsk = s; sel = null; render(); } } });
    if (slotAsk) [...chartBox.querySelectorAll(".slot")].forEach((b) => { if (b._slot.list === slotAsk.list && b._slot.i === slotAsk.i) b.classList.add("over"); });
    chartBox.classList.toggle("armed", !!armed);
    showCode(pre, flow, pickNode);
    if (sel) pre.querySelectorAll(`.ln[data-id="${sel}"]`).forEach((l) => l.classList.add("sel"));
    root.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c.dataset.k === armed));
    $(".tools").hidden = !!slotAsk;                            // the same choices are in "Put here"
    showProps();
    showApp();
    $(".marks").innerHTML = runs.length ? "Last runs " + runs.map((r) => `<i style="background:var(--${r ? "passed" : "failed"})" title="${r ? "passed" : "failed"}"></i>`).join("") : "";
  }
  function showApp() {
    app.innerHTML = counterSvg(st);
    app.querySelectorAll(".btnz").forEach((b) => b.addEventListener("click", () => { if (!running) press(b.dataset.b); }));
  }
  function press(b) {
    if (b === "tipx") st.tip = false;
    else if (st.tip) return false;
    else if (b === "coffee" || b === "croissant") { st[b]++; st.paid = false; }
    else if (b === "reset") Object.assign(st, { coffee: 0, croissant: 0, paid: false });
    else if (b === "pay" && st.coffee + st.croissant) st.paid = true;
    showApp();
    return true;
  }
  function pickNode(id) {
    if (running) return;
    armed = null; slotAsk = null;
    sel = sel === id ? null : id;
    render();
  }
  function showProps() {
    const [it] = sel ? find(flow, sel) : [null];
    props.classList.toggle("has", !!(it || armed || slotAsk));
    if (slotAsk) {
      props.innerHTML = "<b>Put here:</b> " + Object.entries(KIND).map(([k, v]) => `<button class="btn" data-p="put" data-v="${k}">${v.chip}</button>`).join("") + ` <button class="btn" data-p="cancel">Cancel</button>`;
    } else if (armed) { props.innerHTML = `Tap a <b>+</b> on an arrow to put <b>${KIND[armed].chip}</b> there. <button class="btn" data-p="cancel">Cancel</button>`; }
    else if (sel === "start") props.innerHTML = "<b>Open the Coffee Counter</b>: every run starts the app fresh, and closes it at the End.";
    else if (sel === "end") props.innerHTML = "<b>End</b>: the run passed if it gets here.";
    else if (!it) { props.innerHTML = "Tap a step to change it. Tap a <b>+</b> on an arrow to add one there."; return; }
    else if (it.k === "click") props.innerHTML = "<b>Click:</b> " + Object.keys(TARGET).map((t) => `<button class="btn" data-p="t" data-v="${t}" aria-pressed="${it.t === t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join("") + del();
    else if (it.k === "ask") props.innerHTML = `<b>YES when the total is</b> <input type="number" min="1" max="9" value="${it.n}" data-p="n"> <b>or more</b>` + del();
    else props.innerHTML = `<b>${words(it)[0]}</b>` + del();
    props.querySelectorAll("[data-p]").forEach((b) => {
      const p = b.dataset.p;
      if (p === "cancel") b.onclick = () => { armed = null; slotAsk = null; render(); };
      if (p === "put") b.onclick = () => { const s = slotAsk; slotAsk = null; put(s, b.dataset.v); };
      if (p === "del") b.onclick = () => change(() => { const [x, list] = find(flow, sel); list.splice(list.indexOf(x), 1); sel = null; });
      if (p === "t") b.onclick = () => change(() => { find(flow, sel)[0].t = b.dataset.v; });
      if (p === "n") b.onchange = () => { const v = Math.max(1, Math.min(9, Math.round(+b.value) || 1)); change(() => { find(flow, sel)[0].n = v; }); };
    });
  }
  const del = () => ` <span class="grow" style="flex:1"></span><button class="btn" data-p="del">Remove</button>`;
  function fresh(k) { return k === "click" ? step("click", { t: "coffee" }) : k === "ask" ? ask(2, [], []) : step(k); }
  function put(slot, k) {
    const it = fresh(k);
    change(() => { slot.list.splice(slot.i, 0, it); armed = null; sel = it.id; });
  }
  function chipDrag(c, k) {
    let sx = null, sy, ghost = null, over = null;
    c.addEventListener("pointerdown", (e) => { if (running) return; sx = e.clientX; sy = e.clientY; c.setPointerCapture(e.pointerId); });
    c.addEventListener("pointermove", (e) => {
      if (sx === null) return;
      if (!ghost && Math.hypot(e.clientX - sx, e.clientY - sy) < 7) return;
      if (!ghost) { ghost = c.cloneNode(true); ghost.classList.add("ghost"); document.body.appendChild(ghost); armed = k; chartBox.classList.add("armed"); }
      ghost.style.left = e.clientX + "px"; ghost.style.top = e.clientY + "px";
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const s = hit && hit.closest && hit.closest(".slot");
      if (over && over !== s) over.classList.remove("over");
      over = s; if (s) s.classList.add("over");
    });
    const up = () => {
      if (sx === null) return;
      sx = null;
      if (ghost) {
        ghost.remove(); ghost = null;
        if (over) { put(over._slot, k); over = null; } else { armed = null; render(); }
        c._dragged = true;
      }
    };
    c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    c.addEventListener("click", () => {
      if (c._dragged) { c._dragged = false; return; }
      if (running) return;
      armed = armed === k ? null : k; sel = null; slotAsk = null; render();
      if (armed && innerWidth < 900) chartBox.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }

  /* ---- a run ---- */
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function say(html, kind = "") { status.className = "status " + kind; status.innerHTML = html; }
  function mark(id, cls) {
    chartBox.querySelectorAll(".fn.run").forEach((n) => { n.classList.remove("run"); n.classList.add("ok"); });
    pre.querySelectorAll(".ln.run").forEach((l) => l.classList.remove("run"));
    const n = chartBox.querySelector(`.fn[data-id="${id}"]`);
    if (n) { n.classList.add(cls); n.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" }); }
    pre.querySelectorAll(`.ln[data-id="${id}"]`).forEach((l) => l.classList.add("run"));
  }
  async function moveTo(name) {
    const [x, y, w, h] = name === "tipx" ? [288, 52, 26, 24] : BUTTONS[name];
    ptr.style.transform = `translate(${x + w / 2}px, ${y + h / 2}px)`;
    await sleep(480);
    fx.innerHTML = `<circle class="ripple" cx="${x + w / 2}" cy="${y + h / 2}" r="4"/>`;
  }
  function valueOn(id, text) {
    const e = chartBox.querySelector(`path[data-from="${id}"]`);
    if (!e) return;
    const btn = [...chartBox.querySelectorAll(".slot")].find((b) => b._slot && b._slot.list && b._slot.list[b._slot.i - 1] && b._slot.list[b._slot.i - 1].id === id);
    if (!btn) return;
    const v = document.createElement("span");
    v.className = "val"; v.textContent = text; v.style.left = btn.style.left; v.style.top = btn.style.top;
    btn.parentNode.appendChild(v);
  }
  async function run() {
    if (running) { stopNow = true; return; }
    running = true; stopNow = false; armed = null; sel = null; slotAsk = null; render();
    const runBtn = $('[data-do="run"]');
    runBtn.innerHTML = ki("end") + "Stop";
    Object.assign(st, { coffee: 0, croissant: 0, paid: false, tip: false }); showApp();
    ptr.style.transform = "translate(300px, 270px)";
    const vars = {};
    let prev = "start", clicks = 0, tipShown = false, fail = null;
    const SPEED = 620;
    mark("start", "run"); say("Opening the Coffee Counter…");
    await sleep(SPEED);
    const go = (to) => { lightEdge(chartBox, prev, to); prev = to; };
    async function doList(list) {
      for (const it of list) {
        if (stopNow || fail) return;
        go(it.id); mark(it.id, "run");
        const [t] = words(it);
        if (it.k === "click") {
          if (opt.tip && !tipShown && clicks === 1) { st.tip = true; tipShown = true; showApp(); await sleep(450); }
          if (st.tip) {
            if (opt.trigger) {
              say(`<b style="color:var(--trigger-text)">Trigger:</b> the Tip of the day popup showed, so the trigger closed it. The flow goes on.`, "trig");
              await moveTo("tipx"); press("tipx"); await sleep(SPEED);
            } else { fail = [it.id, `Couldn't find <b>${it.t}.png</b> on the screen: a popup covers it. Turn on the trigger and run it again.`]; return; }
          }
          say(`${t}: clicking the picture`);
          await moveTo(it.t); press(it.t); clicks++;
        } else if (it.k === "read") {
          vars.total = st.coffee + st.croissant;
          say(`Read the total: <code>\${total} = ${vars.total}</code>`);
          valueOn(it.id, "${total} = " + vars.total);
        } else if (it.k === "check") {
          say("Checking that the green check shows…");
          await sleep(SPEED / 2);
          if (!st.paid) { fail = [it.id, "The green check didn't show within 5 s: nothing was paid."]; return; }
        } else if (it.k === "ask") {
          if (vars.total === undefined) { fail = [it.id, "<code>${total}</code> has no value yet: put <b>Read the total</b> before this question."]; return; }
          const yes = vars.total >= it.n;
          say(`${t} The total is ${vars.total}, so <b style="color:var(--${yes ? "passed" : "failed"})">${yes ? "YES" : "NO"}</b>.`);
          await sleep(SPEED);
          const branch = yes ? it.yes : it.no;
          if (!branch.length) { lightEdge(chartBox, it.id, "j" + it.id); prev = "j" + it.id; continue; }
          await doList(branch);
          if (stopNow || fail) return;
          lightEdge(chartBox, prev, "j" + it.id); prev = "j" + it.id;
          continue;
        }
        await sleep(SPEED);
      }
    }
    await doList(flow);
    let passed = false;
    if (fail && !stopNow) {
      const n = chartBox.querySelector(`.fn[data-id="${fail[0]}"]`);
      n.classList.remove("run", "ok"); n.classList.add("bad");
      say("<b style='color:var(--failed)'>Failed.</b> " + fail[1], "bad");
    }
    chartBox.querySelectorAll(".fn.run").forEach((n) => { n.classList.remove("run"); n.classList.add("ok"); });
    if (stopNow) say("Stopped. Press Run to start again.");
    else if (fail) { /* said above */ }
    else { go("end"); mark("end", "ok"); passed = true; say("<b style='color:var(--passed)'>Passed.</b> <a href='download.html'>LatchGraph</a> does the same on your own programs.", "ok"); }
    if (!stopNow) { runs.push(passed); while (runs.length > 12) runs.shift(); keep("lg-demo-runs", runs); }
    running = false;
    runBtn.innerHTML = ki("start") + "Run";
    $(".marks").innerHTML = runs.length ? "Last runs " + runs.map((r) => `<i style="background:var(--${r ? "passed" : "failed"})" title="${r ? "passed" : "failed"}"></i>`).join("") : "";
  }
  function download() {
    const text = robot(flow).map((l) => l.text).join("\n") + "\n";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = "06 My flow.robot";
    document.body.appendChild(a); a.click(); a.remove();
    say("Saved <b>06 My flow.robot</b>. Put it in <code>Documents/LatchGraph/Demo/suites</code>, open the demo project in LatchGraph and press Run this.");
  }
  root.querySelectorAll("[data-do]").forEach((b) => b.addEventListener("click", () => {
    const d = b.dataset.do;
    if (d === "run") return run();
    if (running) return;
    if (d === "save") return download();
    if (slotAsk) { slotAsk = null; render(); }                 // its arrow may be gone after these
    if (d === "undo") { if (undo.length) { flow = revive(JSON.parse(undo.pop())); sel = null; save(); render(); } return; }
    if (d === "example") change(() => { flow = example(); sel = null; });
    if (d === "clear") change(() => { flow = []; sel = null; });
  }));
  chartBox.addEventListener("click", () => { if (!running && (sel || armed || slotAsk)) { sel = null; armed = null; slotAsk = null; render(); } });
  render();
}

if (document.getElementById("pairChart")) pairPage();
if (document.getElementById("demo")) demoPage();
