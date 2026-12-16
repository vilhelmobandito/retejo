// konvertilo.js
// Legas enhavo.md, konvertas ĝin per Showdown
// kaj enigas la rezulton en <main id="enhavo">.

(function () {
  "use strict";

  const DOSIERO = "enhavo.md";

  // Nomo de la dosierujo
  const DOSIERUJO = decodeURIComponent(
    window.location.pathname
      .replace(/\/index\.html$/, "/")
      .split("/")
      .filter(Boolean)
      .pop() || "dokumento",
  );

  // Aŭtomata titolo laŭ la dosierujo
  const AUTOMATA_TITOLO =
    DOSIERUJO.charAt(0).toUpperCase() + DOSIERUJO.slice(1);

  // Uzi la propran titolon, se ĝi ekzistas
  const TITOLO = document.title.trim() || AUTOMATA_TITOLO;

  document.title = TITOLO;

  // Dosiernomo por elŝutado
  const ELSHUTA_NOMO = TITOLO.toLowerCase() + ".md";

  // Aŭtomate agordi la elŝutbutonon
  const elshutButono = document.getElementById("download-md");

  if (elshutButono) {
    elshutButono.href = DOSIERO;
    elshutButono.download = ELSHUTA_NOMO;
    elshutButono.title =
      "Elŝuti la originalan Markdown-dosieron (" + ELSHUTA_NOMO + ")";
  }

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

  // Internaj ligiloj sen ŝanĝi la URL
  document.addEventListener("click", function (event) {
    const ligilo = event.target.closest('#enhavo a[href^="#"]');

    if (!ligilo) return;

    if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) {
      return;
    }

    const identigilo = decodeURIComponent(ligilo.hash.slice(1));
    const celo = document.getElementById(identigilo);

    if (!celo) return;

    event.preventDefault();
    celo.scrollIntoView({ block: "start" });
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", sxargiDokumenton);
  } else {
    sxargiDokumenton();
  }
})();
