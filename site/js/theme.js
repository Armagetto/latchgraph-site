/* Light or dark, set before the page is drawn: the visitor's own choice, else what the system uses. */
"use strict";
(() => {
  let own = null;
  try { own = localStorage.getItem("lg-theme"); } catch (e) { /* storage is off: follow the system */ }
  document.documentElement.dataset.theme = own || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
})();
