const button = document.getElementById("theme-toggle");

// 1. Difini SVG hela malhela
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

// 2. Difini la funkcion, kiun uzos la svg ikonoj
function updateButtonText(theme) {
  if (!button) return;
  button.innerHTML = theme === "dark" ? SVG_SUN : SVG_MOON;
}

// 3. Plenumi komencan logikon
const currentTheme = document.documentElement.dataset.theme;
updateButtonText(currentTheme);

// 4. Agordo de la klaka evento
button.addEventListener("click", () => {
  const currentTheme = document.documentElement.dataset.theme;
  const newTheme = currentTheme === "dark" ? "light" : "dark";

  document.documentElement.dataset.theme = newTheme;
  localStorage.setItem("theme", newTheme);

  updateButtonText(newTheme);
});

// Detekti ŝanĝojn en la sistema prefero
const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
mediaQuery.addEventListener("change", (e) => {
  if (!localStorage.getItem("theme")) {
    const newTheme = e.matches ? "dark" : "light";
    document.documentElement.dataset.theme = newTheme;
    updateButtonText(newTheme);
  }
});

// Datumoj de la projektoj
const projectsData = [
  {
    id: 1,
    title: "Programo",
    subdomain: "printempe.retejo.org",
    url: "https://printempe.retejo.org/",
    description:
      "<strong>Sistemo por moderna administrado de programoj ĉe eventoj</strong><br><br>" +
      "Tiu ĉi projekto proponas novan fundamentan aliron al kiel oni kreas, distribuas kaj ĝisdatigas eventajn programojn. Anstataŭ la tradicia metodo (fiksi statikan tabelon en retejon, aŭ dissendi PDF-dosieron al partoprenantoj), la sistemo metas la kalendaron en la centron de la tuta procezo.<br><br>" +
      "<strong>Por organizantoj:</strong> Oni administras la programon rekte per sia kutima kalendara programo (Thunderbird, Outlook, Apple Calendar, Google Calendar aŭ simila). Ĉiu evento estas simpla kalendara ero: oni enmetas titolon, lokon, komencan kaj finan horaron, kaj priskribon. Se io ŝanĝiĝas (ekzemple, salono aŭ horo), oni ĝisdatigas la eventon en la kalendaro, kaj ĉio aŭtomate sinkroniĝas. Neniu bezonas krei novan PDF-dosieron aŭ resendi tabelon retpoŝte.<br><br>" +
      "<strong>Por partoprenantoj:</strong> La retejo aŭtomate legas la kalendaron kaj prezentas la programon en klara, homlegebla tabelo. La tabelo ĝisdatiĝas aŭtomate kiam la kalendaro ŝanĝiĝas. Ĝi estas same alirebla per komputilo aŭ poŝtelefono.<br><br>" +
      "Krome, oni povas <strong>aboni la kalendaron</strong> per sia preferata aplikaĵo (Google Calendar, Apple Calendar, Outlook, ktp). Tiel la tuta programo aperas rekte en la kalendara aplikaĵo (poŝtelefone aŭ komputile), kun aŭtomataj ĝisdatigoj kiam ajn okazas ŝanĝo.<br><br>" +
      "<strong>La avantaĝoj:</strong> Administrantoj ŝparas tempon, ĉar anstataŭ labori en pluraj iloj, ili uzas nur unu. Partoprenantoj ricevas fidindajn, ĉiam ĝisdatigitajn informojn rekte en siaj aparatoj. La sistemo forigas la bezonon mane aldoni eventojn al persona kalendaro kaj evitas la konfuzon kun pluraj versioj de la sama programo.<br><br>" +
      "La celo estas simpligi la organizan laboron kaj samtempe plibonigi la sperton de ĉiuj partoprenantoj.",
    image: "printempe/favicon/favicon.svg",
    imageEmoji: "📅",
  },
  {
    id: 2,
    title: "Konvertilo",
    subdomain: "konvertilo.retejo.org",
    url: "https://konvertilo.retejo.org/",
    description:
      "<strong>X-sistemo al Esperanto Konvertilo</strong><br><br>" +
      "Jen alia ilo por konverti X-sisteman tekston (cx, gx, hx, jx, sx, ux) al plena Esperanto kun ĉapeligitaj literoj.<br><br>" +
      "<strong>ĈEFAJ AVANTAĴOJ:</strong><br>" +
      "<strong>Realtempa konvertado</strong>: la teksto transformiĝas dinamike dum skribado<br>" +
      "<strong>Unu klako por malplenigi</strong>: tuj forigas la eniritan tekston<br>" +
      "<strong>Unu klako por kopii</strong>: facile kopias la rezulton al la tondujo<br><br>" +
      "Ĝi estas aparte utila kiam oni skribas per nepropra komputilo aŭ aparato, kiu ne havas Esperanto-klavaron. Simple malfermu la konvertilon, tajpu per X-sistemo, kaj kopiu la rezulton. Neniu instalado necesas.",
    image: "konvertilo/favicon/favicon.svg",
    imageEmoji: "🎨",
  },
];

function renderProjects() {
  const container = document.getElementById("projects-container");
  if (!container) return;

  const cardsHTML = projectsData
    .map((project) => {
      let imageHtml = project.image
        ? `<img class="project-image" src="${project.image}" alt="${project.title} bildo" loading="lazy">`
        : `<div class="image-placeholder">${project.imageEmoji || "🚀"}</div>`;

      return `
    <article class="project-card">
    ${imageHtml}
    <div class="project-content">
    <h2 class="project-title">${escapeHtml(project.title)}</h2>
    <a href="${project.url}" class="project-domain" target="_blank" rel="noopener noreferrer">
    ${escapeHtml(project.subdomain)}
    </a>
    <div class="project-description">${project.description}</div>
    </div>
    </article>
    `;
    })
    .join("");

  container.innerHTML = cardsHTML;
}

function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function updateYear() {
  const yearSpan = document.getElementById("current-year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderProjects();
  updateYear();
});
