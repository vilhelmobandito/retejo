// Datumoj de la projektoj
const projectsData = [
  {
    id: 1,
    title: "Programo",
    links: [
      {
        subdomain: "nr.retejo.org",
        url: "https://nr.retejo.org/",
      },
      {
        subdomain: "printempe.retejo.org",
        url: "https://printempe.retejo.org/",
      },
      {
        subdomain: "Kiel uzi la programon?",
        url: "https://retejo.org/programo/",
      },
    ],
    description:
      "<strong>Sistemo por moderna administrado de eventaj programoj</strong><br><br>" +
      "Tiu ĉi sistemo simpligas la kreadon, distribuadon kaj ĝisdatigadon de eventaj programoj. Anstataŭ administri statikajn tabelojn kaj plurajn PDF-dosierojn, oni uzas unu solan kalendaron kiel fonton de la tuta programo.<br><br>" +
      "<strong>Por organizantoj:</strong> La programo estas administrata rekte per kutima kalendara aplikaĵo, ekzemple Thunderbird, Outlook, Apple Calendar aŭ Google Calendar. Ĉiu programero estas kalendara ero kun titolo, loko, horaro kaj priskribo. Ĉiuj ŝanĝoj aŭtomate aperas en la reta programo.<br><br>" +
      "<strong>Por partoprenantoj:</strong> La programo aperas en klara, kolora kaj interaga tabelo, adaptebla al komputiloj, tabulkomputiloj kaj poŝtelefonoj. Oni povas faldi kaj malfaldi tagojn, legi plenajn priskribojn kaj elekti inter hela kaj malhela reĝimo.<br><br>" +
      "<strong>Persona programo:</strong> Per steligado de interesaj programeroj ĉiu partoprenanto povas krei propran programon. La elektoj konserviĝas en la retumilo sen bezono registriĝi.<br><br>" +
      "<strong>Retaplikaĵo:</strong> La programo estas instalebla en poŝtelefono kaj rekte alirebla de la hejma ekrano, simile al ordinara aplikaĵo.<br><br>" +
      "<strong>Kalendara abono:</strong> Oni povas aboni la programon per sia preferata kalendara aplikaĵo aŭ elŝuti ĝin kiel ICS-dosieron.<br><br>" +
      "<strong>Presado:</strong> La programo estas presebla en tri formatoj: nigrablanka A4, kolora A4 kaj kolora A3. La aranĝo aŭtomate adaptiĝas al la enhavo, kun unu tago sur ĉiu paĝo.<br><br>" +
      "La celo estas simpligi la organizan laboron kaj doni al la partoprenantoj praktikan, flekseblan kaj ĉiam ĝisdatigatan programon.",
    image: "printempe/favicon/favicon.svg",
    imageEmoji: "📅",
  },
  {
    id: 2,
    title: "Konvertilo",
    links: [
      {
        subdomain: "konvertilo.retejo.org",
        url: "https://konvertilo.retejo.org/",
      },
    ],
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
    ${project.links
      .map(
        (link) => `
      <a href="${link.url}" class="project-domain" target="_blank" rel="noopener noreferrer">
        ${escapeHtml(link.subdomain)}
      </a>
    `,
      )
      .join("<br>")}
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
