/* For whoever zooms the welcome page's canvas far out: one of three little things waits near an edge, another one and
   another edge every time. Used by map.js. */
"use strict";

const FAR_W = 260, FAR_H = 330;
const FAR = [
  { name: "A mouse pointer on a small island", says: ["After 10,000 clicks I let the app do it.", "Shh. It runs at nine, without me.", "Still here? Pull up a chair."],
    art: `<ellipse cx="130" cy="176" rx="118" ry="23" fill="#2f6fb5"/><path d="M12 176q14 -7 28 0t28 0M170 186q12 -6 24 0t24 0" stroke="#7db6e0" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M42 170Q130 124 218 170Q130 192 42 170Z" fill="#e8c27a"/><path d="M178 156Q190 104 170 62" stroke="#8a5a2b" stroke-width="9" fill="none" stroke-linecap="round"/>
      <g class="palm" fill="#3fa56b"><path d="M170 62Q138 40 116 66Q146 56 170 62Z"/><path d="M170 62Q206 36 230 64Q198 54 170 62Z"/><path d="M170 62Q156 26 126 26Q154 40 170 62Z"/><path d="M170 62Q186 24 216 30Q188 42 170 62Z"/></g>
      <g class="bob"><path d="M86 86v60l15 -13l11 22l11 -5l-11 -22l20 -2z" fill="#fff" stroke="#1d2330" stroke-width="3" stroke-linejoin="round"/><g class="shades" stroke-linecap="round"><path d="M84 112h12M106 116h12" stroke="#e8447f" stroke-width="14"/><path d="M96 111l10 3" stroke="#e8447f" stroke-width="4"/><path d="M84 112h12M106 116h12" stroke="#1d2330" stroke-width="9"/><path d="M84 110l4 0M106 114l4 0" stroke="#fff" stroke-width="2.500"/></g></g>
      <g class="drink"><path d="M56 132l6 24h13l6 -24z" fill="#f2ad3d"/><path d="M70 132l11 -22" stroke="#e57fae" stroke-width="3.500" stroke-linecap="round"/></g>` },
  { name: "A coffee cup with legs", says: ["The test expects 2. You never saw me.", "Not again!", "All right, you win. Make it 3."],
    art: `<g class="cupman" stroke="var(--text)" stroke-linecap="round" stroke-linejoin="round"><g class="legs" fill="none" stroke-width="5"><path class="l1" d="M112 142l-8 32h-12"/><path class="l2" d="M146 142l8 32h12"/></g>
      <path d="M92 66h74v52a24 24 0 0 1 -24 24h-26a24 24 0 0 1 -24 -24z" fill="#e8b264" stroke-width="4.500"/><path d="M166 80h9a14 14 0 0 1 0 28h-9" fill="none" stroke-width="4.500"/>
      <path d="M114 50q-5 -9 0 -18M140 50q-5 -9 0 -18" fill="none" stroke-width="4" class="steam"/></g>
      <g class="cupman"><circle cx="115" cy="94" r="5.500" fill="#1d2330"/><circle cx="142" cy="94" r="5.500" fill="#1d2330"/><path class="mouth" d="M120 116q8 -8 17 0" stroke="#1d2330" stroke-width="3.500" fill="none" stroke-linecap="round"/></g>` },
  { name: "A step nobody connected", says: ["Please connect me. Anyone?", "Passed! After all these years."],
    art: `<path class="loose" d="M130 134V150Q130 174 152 170Q174 164 166 148" stroke="var(--edge)" stroke-width="3" fill="none"/><path class="fixed" d="M130 0V44M130 134V186" stroke="var(--passed)" stroke-width="3.500" fill="none"/>
      <rect class="cardbox" x="14" y="46" width="232" height="86" rx="9" fill="var(--panel)" stroke="var(--box)" stroke-width="2"/><path d="M23 46a9 9 0 0 0 -9 9v68a9 9 0 0 0 9 9z" fill="var(--c-control)"/>
      <text x="38" y="84" font-size="19" font-weight="600" fill="var(--text)">Fix this later</text><text x="38" y="108" font-size="14.500" fill="var(--muted)">since 2019</text>
      <g class="web"><g stroke="var(--muted)" stroke-width="1.300" fill="none"><path d="M246 46L186 46M246 46V106M246 46L202 90M200 46Q208 62 212 80Q230 84 246 92M218 46Q224 56 226 66Q236 70 246 74M200 46V20"/></g><circle cx="200" cy="16" r="6.500" fill="#a98bf0"/></g>
      <g class="tickmark"><circle cx="228" cy="64" r="12" fill="#1c7a4b"/><path d="M222 64l4.500 4.500l8 -9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>` },
];

/* world: where it is put. place(): a new free spot far away. near(): is the visitor close enough to read it?
   visit(): bring the visitor there. back(): to the flow. won(): the third coffee was caught. */
function faraway({ world, before, place, near, visit, back, won, calm }) {
  let last = -1;
  try { last = +(localStorage.getItem("lg-far") ?? -1); } catch (e) { /* storage is off */ }
  const all = [0, 1, 2].filter((i) => i !== last), kind = all[Math.floor(Math.random() * all.length)];
  try { localStorage.setItem("lg-far", kind); } catch (e) { /* storage is off */ }
  const it = FAR[kind], box = document.createElement("div");
  box.className = "far far" + kind;
  box.innerHTML = `<p role="status"></p><button class="it" aria-label="${it.name}"><svg viewBox="0 0 260 200" aria-hidden="true">${it.art}</svg></button><button class="btn">${svgIcon("back")}Back to the flow</button>`;
  const words = box.querySelector("p"), me = box.querySelector(".it"), at = { x: 0, y: 0 };
  let n = 0, busy = false;
  const say = (i) => { words.textContent = it.says[i]; };
  const sit = () => { Object.assign(at, place()); box.style.left = at.x + "px"; box.style.top = at.y + "px"; };
  say(0); sit(); world.insertBefore(box, before);
  box.querySelector(".btn").addEventListener("click", back);
  me.addEventListener("click", async () => {
    if (busy) return;
    if (!near()) return visit(at);
    if (kind === 0) { n = (n + 1) % 3; say(n); box.classList.toggle("cool", n > 0); }
    if (kind === 1 && n < 2) {                                 // it runs; the third time it gives up
      busy = true; n++; words.textContent = "Bye!"; box.classList.add("runs");
      const was = { ...at }; Object.assign(at, place());
      const far = Math.hypot(at.x - was.x, at.y - was.y), ms = calm ? 10 : 2200;
      box.style.setProperty("--way", at.x < was.x ? -1 : 1);
      box.animate([{ left: was.x + "px", top: was.y + "px" }, { left: was.x + (at.x - was.x) * 500 / far + "px", top: was.y + (at.y - was.y) * 500 / far + "px", offset: .4 }, { left: at.x + "px", top: at.y + "px" }], { duration: ms, easing: "ease-in" });
      box.style.left = at.x + "px"; box.style.top = at.y + "px";
      setTimeout(() => { box.classList.remove("runs"); say(n); if (n === 2) box.classList.add("caught"); busy = false; }, ms);
      return "ran";
    }
    if (kind === 1) won();
    if (kind === 2 && !n) {
      n = 1; say(1); box.classList.add("done");
      if (!calm) for (let i = 0; i < 34; i++) {
        const c = document.createElement("i"), a = Math.random() * 6.283, d = 90 + Math.random() * 130;
        c.className = "bit"; c.style.background = ["#6f9cf2", "#4ec58a", "#f2ad3d", "#e57fae", "#a98bf0"][i % 5]; box.append(c);
        c.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d - 60}px) rotate(${a * 200}deg)`, opacity: 1, offset: .5, easing: "ease-in" },
          { transform: `translate(${Math.cos(a) * d * 1.2}px, ${Math.sin(a) * d + 150}px) rotate(${a * 400}deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 500, easing: "ease-out", fill: "forwards" });
        setTimeout(() => c.remove(), 1900);
      }
    }
  });
  return { at, box };
}
