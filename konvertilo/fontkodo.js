// Aŭtomate agordi la ligilon al la fontkodo
(function () {
  "use strict";

  const BAZA_URL = "https://github.com/vilhelmobandito/retejo";
  const gastiganto = window.location.hostname;

  const vojo = window.location.pathname
    .replace(/\/index\.html$/, "/")
    .split("/")
    .filter(Boolean);

  let projekto = "";

  if (gastiganto.endsWith(".retejo.org") && gastiganto !== "www.retejo.org") {
    projekto = gastiganto.split(".")[0];
  } else {
    projekto = vojo[0] || "";
  }

  const fontkodo = document.getElementById("fontkodo");

  if (fontkodo) {
    fontkodo.href = projekto
      ? BAZA_URL + "/tree/main/" + encodeURIComponent(projekto)
      : BAZA_URL;
  }
})();
