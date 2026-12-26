// Datumoj de la projektoj
const projectsData = [
  {
    id: "programo",
    category: "programaro",
    title: "Programo",
    source: "https://github.com/vilhelmobandito/retejo/tree/main/printempe",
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
        url: "https://dok.retejo.org/programo",
      },
      {
        subdomain: "Dokumentaro",
        url: "https://github.com/vilhelmobandito/retejo/tree/main/printempe#readme",
      },
    ],
    description:
      "<strong>Sistemo por moderna administrado de eventaj programoj</strong><br><br>" +
      "Tiu ĉi sistemo simpligas la kreadon, distribuadon kaj ĝisdatigadon de eventaj programoj. Anstataŭ administri statikajn tabelojn kaj plurajn PDF-dosierojn, oni uzas unu solan kalendaron kiel fonton de la tuta programo.<br><br>" +
      "<strong>Por organizantoj:</strong> La programeroj estas administrataj rekte per kutima kalendara aplikaĵo, ekzemple Thunderbird, Outlook, Apple Calendar aŭ Google Calendar. Ĉiu programero estas kalendara ero kun titolo, loko, horaro kaj priskribo. Ĉiuj ŝanĝoj aŭtomate aperas en la reta programo.<br><br>" +
      "Rajtigitaj uzantoj povas per la administra interfaco agordi la kalendaran fonton, datojn, horzonon, lingvojn, kategoriojn, kolorojn, bildsimbolon kaj aliajn prezentajn parametrojn, sen bezono modifi la fontkodon.<br><br>" +
      "<strong>Por partoprenantoj:</strong> La programo aperas en klara, kolora kaj interaga tabelo, adaptebla al komputiloj, tabulkomputiloj kaj poŝtelefonoj. Oni povas faldi kaj malfaldi tagojn, serĉi programerojn laŭ titolo, nomo de la preleganto aŭ enhavo, legi plenajn priskribojn kaj elekti inter hela kaj malhela reĝimo.<br><br>" +
      "<strong>Persona programo:</strong> Per steligado de interesaj programeroj ĉiu partoprenanto povas krei propran programon. La elektoj konserviĝas en la retumilo sen bezono registriĝi.<br><br>" +
      "<strong>Retaplikaĵo:</strong> La programo estas instalebla en poŝtelefono kaj rekte alirebla de la hejma ekrano, simile al ordinara aplikaĵo.<br><br>" +
      "<strong>Kalendara abono:</strong> Oni povas aboni la programon per sia preferata kalendara aplikaĵo aŭ elŝuti ĝin kiel ICS-dosieron.<br><br>" +
      "<strong>Presado:</strong> La programo estas presebla en tri formatoj: nigrablanka A4, kolora A4 kaj kolora A3. La aranĝo aŭtomate adaptiĝas al la enhavo, kun unu tago sur ĉiu paĝo.<br><br>" +
      "La celo estas simpligi la organizan laboron kaj doni al la partoprenantoj praktikan, flekseblan kaj ĉiam ĝisdatigatan programon.",
    image: "printempe/favicon/favicon.svg",
    imageEmoji: "📅",
  },
  {
    id: "publikigilo",
    category: "programaro",
    title: "Publikigilo",
    source: "https://github.com/vilhelmobandito/retejo/tree/main/dok",
    links: [
      {
        subdomain: "dok.retejo.org",
        url: "https://dok.retejo.org/",
      },
    ],
    description:
      "<strong>Sistemo por aŭtomate publikigi Markdown-dokumentojn en la reto</strong><br><br>" +
      "Publikigilo ebligas publikigi dokumentojn verkitajn en Markdown kiel HTML-paĝojn, sen bezono de datumbazo.<br><br>" +
      "Sufiĉas alŝuti Markdown-dosieron en la dosierujon. La dokumento aŭtomate ricevas propran retadreson laŭ la dosiernomo kaj aperas en la ĝenerala listo de dokumentoj.<br><br>" +
      "<strong>Simpla publikigado:</strong> ne necesas skribi HTML-kodon nek permane ĝisdatigi la liston de dokumentoj.<br>" +
      "<strong>Facila prizorgado:</strong> unu sola instalaĵo administras ĉiujn dokumentojn.<br>" +
      "<strong>Propra retadreso:</strong> ĉiu dokumento havas rektan ligilon, kiun oni povas facile kundividi.<br>" +
      "<strong>Elŝutado:</strong> oni povas elŝuti la originalan Markdown-dosieron.<br>" +
      "<strong>Aspekto:</strong> oni povas elekti inter hela kaj malhela reĝimo kaj atribui propran bildsimbolon al ĉiu dokumento.",
    image: "images/publikigilo/favicon/favicon.svg",
    imageEmoji: "📝",
    related: {
      id: "truko",
      category: "verkoj",
      prefix: "Ekzemplo de praktika uzo: ",
      label: "Truko",
    },
  },
  {
    id: "konvertilo",
    category: "programaro",
    title: "Konvertilo",
    source: "https://github.com/vilhelmobandito/retejo/tree/main/konvertilo",
    links: [
      {
        subdomain: "konvertilo.retejo.org",
        url: "https://konvertilo.retejo.org/",
      },
    ],
    description:
      "<strong>X-sistemo al Esperanto Konvertilo</strong><br><br>" +
      "Jen alia ilo por konverti X-sisteman tekston (cx, gx, hx, jx, sx, ux) al plena Esperanto kun ĉapeligitaj literoj.<br><br>" +
      "<strong>Realtempa konvertado</strong>: la teksto transformiĝas dinamike dum skribado<br>" +
      "<strong>Unu klako por malplenigi</strong>: tuj forigas la eniritan tekston<br>" +
      "<strong>Unu klako por kopii</strong>: facile kopias la rezulton al la tondujo<br><br>" +
      "Ĝi estas aparte utila kiam oni skribas per nepropra komputilo aŭ aparato, kiu ne havas Esperanto-klavaron. Simple malfermu la konvertilon, tajpu per X-sistemo, kaj kopiu la rezulton. Neniu instalado necesas.",
    image: "konvertilo/favicon/favicon.svg",
    imageEmoji: "🎨",
  },
  {
    id: "truko",
    category: "verkoj",
    title: "Truko",
    links: [
      {
        subdomain: "Legi la verkon",
        url: "https://dok.retejo.org/truko",
      },
    ],
    description:
      "<strong>Tradicia argentina kartludo</strong><br><br>Tiu ĉi verko prezentas la ludregulojn de la argentina truko en Esperanto kaj celas konigi la ludon al la esperantlingva publiko.",
    image: "dok/dokumentoj/truko/favicon/favicon.svg",
    imageEmoji: "🃏",
    related: {
      id: "publikigilo",
      category: "programaro",
      prefix: "Publikigita per ",
      label: "Publikigilo",
    },
  },
];

const categories = ["programaro", "verkoj"];
const narrowScreen = window.matchMedia("(max-width: 1099px)");
let activeCategory = "programaro";
try {
  const saved = localStorage.getItem("retejo-category");
  if (categories.includes(saved)) activeCategory = saved;
} catch (_) {}

function renderProjects() {
  for (const category of categories) {
    const panel = document.getElementById(`panel-${category}`);
    panel.innerHTML = projectsData
      .filter((p) => p.category === category)
      .map((project) => {
        const imageHtml = project.image
          ? `<img class="project-image" src="${project.image}" alt="" loading="lazy">`
          : `<span class="image-placeholder" aria-hidden="true">${project.imageEmoji}</span>`;
        return `<article class="project-card" id="${project.id}">
   <header class="project-header">
  ${imageHtml}
  <h3 class="project-title" tabindex="-1">${escapeHtml(project.title)}</h3>
  ${
    project.source
      ? `
    <a
      class="project-source"
      href="${escapeHtml(project.source)}"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Fontkodo de ${escapeHtml(project.title)}"
    >
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>
      </svg>
      Fontkodo
    </a>
  `
      : ""
  }
</header>
        ${project.links.length ? `<div class="project-links">${project.links.map((link) => `<a href="${escapeHtml(link.url)}" class="project-domain" target="_blank" rel="noopener noreferrer">${escapeHtml(link.subdomain)}</a>`).join("")}</div>` : ""}
        <div class="project-description">${project.description}</div>
        ${project.related ? `<p class="project-related">${project.related.prefix}<a href="#${project.related.id}" data-related="${project.related.category}">${project.related.label}</a>.</p>` : ""}
      </article>`;
      })
      .join("");
  }
}

function updateCategories() {
  const narrow = narrowScreen.matches;
  const headings = document.getElementById("category-headings");
  if (narrow) {
    headings.setAttribute("role", "tablist");
    headings.setAttribute("aria-label", "Projektkategorioj");
  } else {
    headings.removeAttribute("role");
    headings.removeAttribute("aria-label");
  }
  for (const category of categories) {
    const heading = document.getElementById(`heading-${category}`);
    const tab = document.getElementById(`tab-${category}`);
    const panel = document.getElementById(`panel-${category}`);
    const selected = category === activeCategory;
    panel.hidden = narrow && !selected;
    tab.classList.toggle("active", !narrow || selected);
    if (narrow) {
      heading.setAttribute("role", "presentation");
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(selected));
      tab.setAttribute("aria-controls", panel.id);
      tab.tabIndex = selected ? 0 : -1;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
    } else {
      heading.removeAttribute("role");
      tab.removeAttribute("role");
      tab.removeAttribute("aria-selected");
      tab.removeAttribute("aria-controls");
      tab.tabIndex = -1;
      panel.removeAttribute("role");
      panel.setAttribute("aria-labelledby", heading.id);
    }
  }
}

function selectCategory(category) {
  activeCategory = category;
  try {
    localStorage.setItem("retejo-category", category);
  } catch (_) {}
  updateCategories();
}

function revealHash() {
  const project = projectsData.find((p) => `#${p.id}` === location.hash);
  if (!project) return;
  selectCategory(project.category);
  document.getElementById(project.id).scrollIntoView({ block: "start" });
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

document.addEventListener("DOMContentLoaded", () => {
  renderProjects();
  updateCategories();
  for (const category of categories) {
    const tab = document.getElementById(`tab-${category}`);
    tab.addEventListener("click", () => {
      if (narrowScreen.matches) selectCategory(category);
    });
    tab.addEventListener("keydown", (event) => {
      if (
        !narrowScreen.matches ||
        !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
      )
        return;
      event.preventDefault();
      const next =
        event.key === "Home"
          ? categories[0]
          : event.key === "End"
            ? categories[1]
            : categories.find((c) => c !== category);
      selectCategory(next);
      document.getElementById(`tab-${next}`).focus();
    });
  }
  document
    .getElementById("projects-container")
    .addEventListener("click", (event) => {
      const link = event.target.closest("a[data-related]");
      if (
        !link ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      event.preventDefault();

      selectCategory(link.dataset.related);

      const target = document.getElementById(link.hash.slice(1));

      target.querySelector(".project-title").focus({ preventScroll: true });

      target.scrollIntoView({ block: "start" });
    });
  narrowScreen.addEventListener("change", updateCategories);
  window.addEventListener("hashchange", revealHash);
  revealHash();
});
