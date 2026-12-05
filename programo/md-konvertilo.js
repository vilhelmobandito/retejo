// konvertilo.js
// Legas truko.md, konvertas ĝin per Showdown
// kaj enigas la rezulton en <main id="enhavo">.

(function () {
  "use strict";

  const DOSIERO = "programo.md";

  const KONVERTILO = new showdown.Converter({
    tables: true,
    strikethrough: true,
    tasklists: true,
    ghCodeBlocks: true,
    simpleLineBreaks: true,
    emoji: true,
    ghCompatibleHeaderId: true, // ← ĈI TIO estas la ŝlosilo
  });

  function sxargiDokumenton() {
    fetch(DOSIERO)
      .then(function (respondo) {
        if (!respondo.ok) {
          throw new Error("Ne povis ŝargi " + DOSIERO);
        }
        return respondo.text();
      })
      .then(function (markdown) {
        document.getElementById("enhavo").innerHTML =
          KONVERTILO.makeHtml(markdown);
      })
      .catch(function (eraro) {
        document.getElementById("enhavo").innerHTML =
          '<p class="eraro">Eraro: ' + eraro.message + "</p>";
        console.error(eraro);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", sxargiDokumenton);
  } else {
    sxargiDokumenton();
  }
})();
