// Temo-ŝanĝilo: hela - malhela
(function () {
  "use strict";

  const butono = document.getElementById("theme-toggle");
  if (!butono) return;

  const SVG_SUN = `
<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" xmlns="http://www.w3.org/2000/svg">
<circle cx="12" cy="12" r="5" fill="currentColor"/>
<line x1="12" y1="1" x2="12" y2="4" stroke-width="2" stroke-linecap="round"/>
<line x1="12" y1="20" x2="12" y2="23" stroke-width="2" stroke-linecap="round"/>
<line x1="4.22" y1="4.22" x2="6.34" y2="6.34" stroke-width="2" stroke-linecap="round"/>
<line x1="17.66" y1="17.66" x2="19.78" y2="19.78" stroke-width="2" stroke-linecap="round"/>
<line x1="1" y1="12" x2="4" y2="12" stroke-width="2" stroke-linecap="round"/>
<line x1="20" y1="12" x2="23" y2="12" stroke-width="2" stroke-linecap="round"/>
<line x1="4.22" y1="19.78" x2="6.34" y2="17.66" stroke-width="2" stroke-linecap="round"/>
<line x1="17.66" y1="6.34" x2="19.78" y2="4.22" stroke-width="2" stroke-linecap="round"/>
</svg>`;

  const SVG_MOON = `
<svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
</svg>`;

  butono.innerHTML = `
    <span class="ikono ikono-suno" aria-hidden="true">${SVG_SUN}</span>
    <span class="ikono ikono-luno" aria-hidden="true">${SVG_MOON}</span>
  `;

  const konservaKlavo = butono.dataset.themeStorage || "theme";
  const konservita = localStorage.getItem(konservaKlavo);
  const preferasMalhela = window.matchMedia(
    "(prefers-color-scheme: dark)",
  ).matches;
  const komencaTemo =
    konservita ||
    localStorage.getItem("theme") ||
    (preferasMalhela ? "dark" : "light");

  aplikiTemon(komencaTemo);

  if (!konservita && konservaKlavo !== "theme") {
    localStorage.setItem(konservaKlavo, komencaTemo);
  }

  butono.addEventListener("click", function () {
    const nuna = document.documentElement.getAttribute("data-theme");
    const nova = nuna === "dark" ? "light" : "dark";
    aplikiTemon(nova);
    localStorage.setItem(konservaKlavo, nova);
  });

  function aplikiTemon(temo) {
    document.documentElement.setAttribute("data-theme", temo);

    // Adapti la sistemajn kolorojn de la retaplikaĵo
    const themeColor = document.querySelector('meta[name="theme-color"]');

    if (themeColor) {
      themeColor.setAttribute(
        "content",
        temo === "dark" ? "#19061f" : "#dadcde",
      );
    }

    document.documentElement.style.colorScheme = temo;
  }
})();
