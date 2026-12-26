// md-konvertilo.js
// Legas la elektitan Markdown-dosieron, konvertas ĝin
// per Showdown kaj enigas la rezulton en <main id="enhavo">.

(function () {
  "use strict";

  // Ricevi la dosieradreson difinitan de PHP
  const elshutButono = document.getElementById("download-md");
  const DOSIERO = elshutButono.getAttribute("href");

  // Akiri la originalan dosiernomon
  const ELSHUTA_NOMO = decodeURIComponent(DOSIERO.split("/").pop());

  // Dokumentnomo sen la finaĵo .md
  const DOKUMENTO = ELSHUTA_NOMO.replace(/\.md$/i, "");

  // Aŭtomata titolo laŭ la dokumentnomo
  const AUTOMATA_TITOLO =
    DOKUMENTO.charAt(0).toUpperCase() + DOKUMENTO.slice(1);

  // Uzi la propran titolon, se ĝi ekzistas
  const TITOLO = document.title.trim() || AUTOMATA_TITOLO;

  document.title = TITOLO;

  // Agordi la elŝutbutonon
  elshutButono.download = ELSHUTA_NOMO;
  elshutButono.title =
    "Elŝuti la originalan Markdown-dosieron (" + ELSHUTA_NOMO + ")";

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
        // Konverti Markdown al HTML
        const sxablono = document.createElement("template");
        sxablono.innerHTML = KONVERTILO.makeHtml(markdown);

        // Determini la bazan adreson de la Markdown-dosiero
        const bazaAdreso = new URL(DOSIERO, window.location.href);

        // Adapti la relativajn adresojn de bildoj kaj ligiloj
        sxablono.content
          .querySelectorAll("img[src], a[href]")
          .forEach(function (elemento) {
            const atributo = elemento.tagName === "IMG" ? "src" : "href";
            const adreso = elemento.getAttribute(atributo);

            if (adreso && !/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(adreso)) {
              elemento.setAttribute(atributo, new URL(adreso, bazaAdreso).href);
            }
          });

        // Enmeti la enhavon en la paĝon
        document.getElementById("enhavo").replaceChildren(sxablono.content);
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
