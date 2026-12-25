/* The download page: one tab per system, the visitor's own first. */
"use strict";
function downloadPage() {
  const tabs = [...document.querySelectorAll("[data-os]")], parts = [...document.querySelectorAll("[data-for]")];
  const pick = (os) => { tabs.forEach((t) => t.setAttribute("aria-selected", t.dataset.os === os)); parts.forEach((p) => { p.hidden = p.dataset.for !== os; }); };
  tabs.forEach((t) => t.addEventListener("click", () => pick(t.dataset.os)));
  const ua = navigator.userAgent;
  pick(/Mac/.test(ua) && !/iPhone|iPad/.test(ua) ? "mac" : /Linux|X11/.test(ua) && !/Android/.test(ua) ? "linux" : "win");
}
if (document.querySelector("[data-os]")) downloadPage();
