// Temo-ŝanĝilo: hela - malhela
(function () {
  "use strict";

  const butono = document.getElementById("theme-toggle");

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

  // Enmetu AMBAŬN ikonojn ĉiam en la butonon
  butono.innerHTML = `
    <span class="ikono ikono-suno" aria-hidden="true">${SVG_SUN}</span>
    <span class="ikono ikono-luno" aria-hidden="true">${SVG_MOON}</span>
  `;

  // Legu konservitan preferon, aŭ sekvu la sisteman preferon
  const konservita = localStorage.getItem("temo");
  const preferasMalhela = window.matchMedia(
    "(prefers-color-scheme: dark)",
  ).matches;
  const komencaTemo = konservita || (preferasMalhela ? "malhela" : "hela");

  aplikiTemon(komencaTemo);

  butono.addEventListener("click", function () {
    const nuna = document.documentElement.getAttribute("data-temo");
    const nova = nuna === "malhela" ? "hela" : "malhela";
    aplikiTemon(nova);
    localStorage.setItem("temo", nova);
  });

  function aplikiTemon(temo) {
    document.documentElement.setAttribute("data-temo", temo);
    // Ne plu ŝanĝu innerHTML — la du ikonoj restas, nur la koloroj ŝanĝiĝas per CSS
  }
})();
