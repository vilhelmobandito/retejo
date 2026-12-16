// ================================
// --- ĈEFA AGORDO
const BASE_URL = new URL("../", document.currentScript.src);

let EVENT_TIMEZONE;
let ICS_PUBLIC_URL;
let REFRESH_INTERVAL;
let EVENT_START;
let EVENT_END;

// Maksimuma longeco de mallongigitaj priskriboj
const MAX_DESCRIPTION_LENGTH = window.matchMedia(
  "(max-width: 992px), (pointer: coarse)",
).matches
  ? 200
  : 270;

async function loadConfig() {
  const response = await fetch(new URL("config.json", BASE_URL), {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Ne eblis ŝarĝi la agordon");
  }

  const config = await response.json();

  EVENT_TIMEZONE = config.event_timezone;
  ICS_PUBLIC_URL = config.ics_url;
  REFRESH_INTERVAL = config.refresh_interval;
  EVENT_START = config.event_start;
  EVENT_END = config.event_end;
}

// ================================
// --- ŜARĜI ICS
// ================================
async function loadDefaultICS() {
  try {
    const response = await fetch(new URL("ics.php", BASE_URL), {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Ne eblis ŝarĝi la ICS-dosieron");
    }

    const text = await response.text();
    parseICS(text);
  } catch (error) {
    console.error("Eraro ŝarĝante la eventojn:", error);

    const container = document.getElementById("calendar");

    if (container) {
      container.textContent = "Eraro: la eventoj ne povis esti ŝarĝitaj";
    }
  }
}

// ================================
// --- KOMENCA ŜARĜADO KAJ REFREŜIGO
// ================================
document.addEventListener("DOMContentLoaded", async () => {
  try {
    await loadConfig();

    initStarredEvents();
    initEventSearch();

    updateSubscribeLink();
    await loadDefaultICS();

    setInterval(loadDefaultICS, REFRESH_INTERVAL);
  } catch (error) {
    console.error("Eraro ŝarĝante la agordon:", error);

    const container = document.getElementById("calendar");

    if (container) {
      container.textContent = "Eraro: la agordo ne povis esti ŝarĝita";
    }
  }
});

// ================================
// --- ĜISDATIGI ABONLIGILON “ELŜUTI KALENDARON”
// ================================
function updateSubscribeLink() {
  const subscribeBtn = document.getElementById("subscribeICS");
  if (subscribeBtn) {
    //  Ligo ankoraŭ publika
    subscribeBtn.href = ICS_PUBLIC_URL;
  }
}

// ================================
// --- PRILABORI RIPETIĜANTAJN EVENTOJN
// ================================

function expandRecurringEvents(text) {
  const calendar = new ICAL.Component(ICAL.parse(text));

  // Registri horzonojn
  calendar.getAllSubcomponents("vtimezone").forEach((component) => {
    const timezone = new ICAL.Timezone(component);
    ICAL.TimezoneService.register(timezone);
  });

  const components = calendar.getAllSubcomponents("vevent");

  const result = new ICAL.Component("vcalendar");
  result.updatePropertyWithValue("version", "2.0");

  function dateKey(time) {
    // Tuttaga evento: konservi la kalendaran daton
    if (time.isDate) {
      return `${time.year}-${String(time.month).padStart(2, "0")}-${String(time.day).padStart(2, "0")}`;
    }

    return time.toJSDate().toLocaleDateString("en-CA", {
      timeZone: EVENT_TIMEZONE,
    });
  }

  function addEvent(component, start, end, occurrence = null) {
    if (component.getFirstPropertyValue("status") === "CANCELLED") {
      return;
    }

    const key = dateKey(start);

    if (start.isDate) {
      const endKey = dateKey(end);
      if (key > EVENT_END || endKey <= EVENT_START) return;
    } else {
      if (key < EVENT_START || key > EVENT_END) return;
    }

    const copy = new ICAL.Component(JSON.parse(JSON.stringify(component.jCal)));

    ["rrule", "rdate", "exdate", "recurrence-id", "duration"].forEach((name) =>
      copy.removeAllProperties(name),
    );

    copy.updatePropertyWithValue(
      "dtstart",
      start.isDate ? start : start.convertToZone(ICAL.Timezone.utcTimezone),
    );

    copy.updatePropertyWithValue(
      "dtend",
      end.isDate ? end : end.convertToZone(ICAL.Timezone.utcTimezone),
    );

    // Konservi la identigilon de la origina ripetiĝo
    if (occurrence) {
      copy.updatePropertyWithValue("x-nr-occurrence", occurrence.toString());
    }

    result.addSubcomponent(copy);
  }

  components.forEach((component) => {
    const event = new ICAL.Event(component);

    if (event.isRecurrenceException()) return;

    if (component.getFirstPropertyValue("status") === "CANCELLED") {
      return;
    }

    if (!event.isRecurring()) {
      addEvent(component, event.startDate, event.endDate);
      return;
    }

    // Rilatigi esceptojn de la sama evento
    components.forEach((exception) => {
      if (
        exception.hasProperty("recurrence-id") &&
        exception.getFirstPropertyValue("uid") === event.uid
      ) {
        event.relateException(new ICAL.Event(exception));
      }
    });

    const iterator = event.iterator();
    let occurrence;

    while ((occurrence = iterator.next())) {
      if (dateKey(occurrence) > EVENT_END) break;

      const details = event.getOccurrenceDetails(occurrence);

      addEvent(
        details.item.component,
        details.startDate,
        details.endDate,
        occurrence,
      );
    }
  });

  return result.toString();
}

// ================================
// --- PARSADO DE ICS
// ================================
function parseICS(text) {
  try {
    text = expandRecurringEvents(text);

    const rawLines = text.split(/\r?\n/);
    const lines = [];
    rawLines.forEach((line) => {
      if ((line.startsWith(" ") || line.startsWith("\t")) && lines.length) {
        lines[lines.length - 1] += line.slice(1);
      } else {
        lines.push(line);
      }
    });

    const events = [];
    let current = null;

    for (let line of lines) {
      if (line === "BEGIN:VEVENT") {
        current = {};
      } else if (line === "END:VEVENT") {
        if (current) events.push(current);
        current = null;
      } else if (current) {
        if (line.startsWith("SUMMARY")) current.summary = cleanValue(line);

        if (line.startsWith("UID:")) current.uid = cleanValue(line);

        if (line.startsWith("X-NR-OCCURRENCE:"))
          current.occurrence = cleanValue(line);

        if (line.startsWith("DTSTART")) {
          current.start = cleanValue(line);
          current.allDay = /^\d{8}$/.test(current.start);
        }
        if (line.startsWith("DTEND")) current.end = cleanValue(line);
        if (line.startsWith("LOCATION")) current.location = cleanValue(line);

        if (line.startsWith("DESCRIPTION")) {
          let description = cleanValue(line);
          const quoteIndex = description.indexOf('":');
          if (quoteIndex !== -1) {
            description = description.substring(0, quoteIndex);
          }
          if (description.includes("%")) {
            try {
              description = decodeURIComponent(description);
            } catch (e) {
              console.warn("Ne povis decodigi URL:", e);
            }
          }
          if (description.startsWith("text/html,")) {
            description = description.substring("text/html,".length);
          }

          // ================================
          // --- KONVERTI KAJ PURIGI PRISKRIBON
          // ================================
          let krudaHTML = description;

          // Konverti markdown al HTML se necese
          if (!(description.includes("<") && description.includes(">"))) {
            const formatitaTeksto = description.replace(/\n/g, "\n\n");

            try {
              krudaHTML = marked.parse(formatitaTeksto);
            } catch (e) {
              console.warn("Eraro dum markdown-konverto:", e);
              krudaHTML = description.replace(/\n/g, "<br>");
            }
          }

          // Purigi HTML por sekureco
          current.description = DOMPurify.sanitize(krudaHTML, {
            ALLOWED_TAGS: [
              "p",
              "br",
              "strong",
              "b",
              "em",
              "i",
              "u",
              "code",
              "pre",
              "ul",
              "ol",
              "li",
              "a",
              "span",
              "div",
            ],
            ALLOWED_ATTR: ["href", "target", "rel"],
          });
        }
      }
    }

    allCalendarEvents = events;
    renderEventView();
  } catch (e) {
    console.error("Eraro en parseICS:", e);
    const container = document.getElementById("calendar");
    if (container)
      container.innerHTML =
        '<p style="color:red; padding:20px;">Eraro dum prilaborado de la .ics: kontrolu la konzolon.</p>';
  }
}

// ================================
// --- PURIGADO DE VALOROJ DE ICS
// ================================
function cleanValue(line) {
  const index = line.indexOf(":");
  if (index === -1) return "";
  let value = line.substring(index + 1);

  const replacements = [
    [/\\\\/g, "\\"],
    [/\\,/g, ","],
    [/\\;/g, ";"],
    [/\\:/g, ":"],
    [/\\n/g, "\n"],
    [/\\r/g, "\r"],
    [/\\t/g, "\t"],
  ];
  replacements.forEach(([pattern, replacement]) => {
    value = value.replace(pattern, replacement);
  });
  return value;
}

// ================================
// --- PARSADO DE DATUMOJ ICS
// ================================
function parseDate(ics) {
  if (!ics) return null;

  // forigi TZID se ĝi ekzistas
  ics = ics.replace(/^.*:/, "");

  //  konverti al ISO-formato
  const iso = ics
    .replace(
      /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z?$/,
      "$1-$2-$3T$4:$5:$6Z",
    )
    .replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");

  const d = new Date(iso);
  return isNaN(d) ? null : d;
}

// ================================
// --- DECIMALAN HORON
// en la horzono de la evento
// ================================
function getHourDecimal(date) {
  if (!date) return 0;
  const options = {
    hour12: false,
    hour: "numeric",
    minute: "numeric",
    timeZone: EVENT_TIMEZONE,
  };
  const [h, m] = date
    .toLocaleTimeString("en-US", options)
    .split(":")
    .map(Number);
  return h + m / 60;
}

// ================================
// --- FORMATO DE HORO
// ================================
function formatTime(date) {
  if (!date || !(date instanceof Date) || isNaN(date)) return "";
  try {
    return date.toLocaleTimeString("eo", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: EVENT_TIMEZONE,
    });
  } catch (e) {
    return `${String(date.getHours()).padStart(2, "0")}:${String(
      date.getMinutes(),
    ).padStart(2, "0")}`;
  }
}

// ================================
// --- FORMATO DE DATO EN ESPERANTO
// ================================
const weekdaysEO = [
  "dimanĉo",
  "lundo",
  "mardo",
  "merkredo",
  "ĵaŭdo",
  "vendredo",
  "sabato",
];

function formatDateEO(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIMEZONE,
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(date);

  const weekday =
    weekdaysEO[
      new Date(
        date.toLocaleString("en-US", { timeZone: EVENT_TIMEZONE }),
      ).getDay()
    ];

  const day = parts.find((p) => p.type === "day").value;
  const month = parts.find((p) => p.type === "month").value;
  const year = parts.find((p) => p.type === "year").value;

  return `${weekday} ${day}.${month}.${year}`;
}

// ================================
// --- FALDADO DE PASINTAJ TAGOJ
// ================================

const dayFoldStates = new Map();

function getTodayKey() {
  const params = new URLSearchParams(window.location.search);
  const testDate = params.get("testdate");

  // Testdato nur en la loka evolumedio
  if (
    window.location.hostname === "localhost" &&
    testDate &&
    /^\d{4}-\d{2}-\d{2}$/.test(testDate)
  ) {
    return testDate;
  }

  // Aktuala dato en la horzono de la evento
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year").value;
  const month = parts.find((p) => p.type === "month").value;
  const day = parts.find((p) => p.type === "day").value;

  return `${year}-${month}-${day}`;
}

function setupDayFolding(table, key) {
  // Aktivigi nur en la ĉefa kalendaro
  if (!document.body.classList.contains("faldebla-kalendaro")) {
    return;
  }

  const today = getTodayKey();
  const header = table.querySelector("thead th");

  if (!header) return;

  // Konservi la staton elektitan de la uzanto
  const searching = Boolean(getEventSearchPattern());
  let folded =
    !searching &&
    (dayFoldStates.has(key) ? dayFoldStates.get(key) : key < today);

  // Krei butonon por faldi kaj malfaldi la tagon
  const button = document.createElement("button");
  button.type = "button";
  button.className = "day-toggle";
  button.textContent = header.textContent;

  header.replaceChildren(button);

  function updateFoldState() {
    table.classList.toggle("faldita", folded);
    button.setAttribute("aria-expanded", String(!folded));
  }

  button.addEventListener("click", () => {
    folded = !folded;
    if (!searching) dayFoldStates.set(key, folded);
    updateFoldState();
  });

  updateFoldState();
}

// ================================
// --- MONTRI PLENAN PRISKRIBON
// ================================

function showEventDescription(item, trigger) {
  const dialog = document.createElement("dialog");
  dialog.className = "event-dialog";
  dialog.setAttribute("aria-labelledby", "event-dialog-title");

  const header = document.createElement("div");
  header.className = "event-dialog-header";

  const title = document.createElement("h2");
  title.id = "event-dialog-title";
  title.textContent = item.ev.summary || "(Sen titolo)";

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "event-dialog-close";
  closeButton.textContent = "×";
  closeButton.setAttribute("aria-label", "Fermi");

  header.append(title, closeButton);

  const info = document.createElement("div");
  info.className = "event-dialog-info";
  info.textContent =
    (item.ev.allDay
      ? "Tuttaga evento"
      : `${formatTime(item.s)} – ${formatTime(item.e)}`) +
    (item.ev.location ? ` · ${item.ev.location}` : "");

  const description = document.createElement("div");
  description.className = "event-dialog-description";
  description.innerHTML = item.ev.description;

  dialog.append(header, info, description);

  closeButton.addEventListener("click", () => {
    dialog.close();
  });

  dialog.addEventListener("close", () => {
    dialog.remove();

    if (trigger.isConnected) {
      trigger.focus();
    }
  });

  document.body.appendChild(dialog);
  dialog.showModal();
}

// ================================
// --- MALLONGIGI PRISKRIBON
// ================================

function shortenDescription(descDiv, item) {
  // Nur en la ĉefa kalendaro
  if (
    !document.body.classList.contains("faldebla-kalendaro") ||
    getEventSearchPattern()
  ) {
    return;
  }

  // Eltiri legeblan tekston el la HTML
  const copy = descDiv.cloneNode(true);

  copy.querySelectorAll("br").forEach((br) => {
    br.replaceWith(" ");
  });

  copy.querySelectorAll("p, div, li, pre").forEach((el) => {
    el.append(" ");
  });

  const text = copy.textContent.replace(/\s+/g, " ").trim();

  if (text.length <= MAX_DESCRIPTION_LENGTH) {
    return;
  }

  // Eviti tranĉi vorton en la mezo
  let shortened = text.slice(0, MAX_DESCRIPTION_LENGTH);
  const lastSpace = shortened.lastIndexOf(" ");

  if (lastSpace > 0) {
    shortened = shortened.slice(0, lastSpace);
  }

  const button = document.createElement("button");
  button.type = "button";
  button.className = "description-preview";
  button.setAttribute("aria-haspopup", "dialog");

  button.textContent = shortened + "… ";

  const readMore = document.createElement("span");
  readMore.className = "description-read-more";
  readMore.textContent = "Legi pli…";

  button.appendChild(readMore);

  button.addEventListener("click", () => {
    showEventDescription(item, button);
  });

  descDiv.replaceChildren(button);
}

// ================================
// --- STELIGITAJ EVENTOJ
// ================================

const STARRED_STORAGE_KEY = "printempe-starred-events";
const EVENT_VIEW_STORAGE_KEY = "printempe-event-view";

const STAR_POSITION = "bottom";

// Eventoj ĉiam montrataj
const ALWAYS_VISIBLE_PREFIXES = ["Matenman", "Tagman", "Vesperman", "Forlasi"];

let starredEvents = new Set();
let allCalendarEvents = null;
let activeEventView = "all";
let printingFullCalendar = false;

// Aktivigi nur en la ĉefa kalendaro
function starredEventsEnabled() {
  return document.body.classList.contains("faldebla-kalendaro");
}

// Identigi eventon
function getEventKey(ev) {
  if (!ev.uid) return null;

  return JSON.stringify([ev.uid, ev.occurrence || ""]);
}

// Kontroli ĉu evento estas ĉiam montrata
function isAlwaysVisible(ev) {
  const title = (ev.summary || "").trim().toLowerCase();

  return ALWAYS_VISIBLE_PREFIXES.some((prefix) =>
    title.startsWith(prefix.toLowerCase()),
  );
}

// Kontroli ĉu evento estas steligita
function isStarred(ev) {
  return starredEvents.has(getEventKey(ev));
}

// Konservi la elekton
function saveStarredEvents() {
  try {
    localStorage.setItem(
      STARRED_STORAGE_KEY,
      JSON.stringify([...starredEvents]),
    );

    localStorage.setItem(EVENT_VIEW_STORAGE_KEY, activeEventView);
  } catch (error) {
    console.warn("Ne eblis konservi la elekton:", error);
  }
}

// Ŝargi la konservitan elekton
function initStarredEvents() {
  if (!starredEventsEnabled()) return;

  try {
    const saved = JSON.parse(localStorage.getItem(STARRED_STORAGE_KEY) || "[]");

    if (Array.isArray(saved)) {
      starredEvents = new Set(
        saved.filter((value) => typeof value === "string"),
      );
    }

    if (localStorage.getItem(EVENT_VIEW_STORAGE_KEY) === "starred") {
      activeEventView = "starred";
    }
  } catch (error) {
    console.warn("Ne eblis ŝarĝi la elekton:", error);
  }

  document.getElementById("showAllEvents").addEventListener("click", () => {
    activeEventView = "all";
    saveStarredEvents();
    renderEventViewKeepingDay();
  });

  document.getElementById("showStarredEvents").addEventListener("click", () => {
    activeEventView = "starred";
    saveStarredEvents();
    renderEventViewKeepingDay();
  });

  updateStarredControls();
}

// Ĝisdatigi la langetojn kaj la nombrilon
function updateStarredControls() {
  if (!starredEventsEnabled()) return;

  const count = new Set(
    (allCalendarEvents || [])
      .filter((ev) => !isAlwaysVisible(ev) && isStarred(ev))
      .map(getEventKey),
  ).size;

  document.getElementById("starredCount").textContent = count;

  document
    .getElementById("showAllEvents")
    .setAttribute("aria-pressed", String(activeEventView === "all"));

  document
    .getElementById("showStarredEvents")
    .setAttribute("aria-pressed", String(activeEventView === "starred"));

  document.getElementById("noStarredEvents").hidden =
    activeEventView !== "starred" ||
    count !== 0 ||
    Boolean(getEventSearchPattern());
}

// Konservi la videblan tagon dum ŝanĝo de langeto
function renderEventViewKeepingDay() {
  const tabs = document.querySelector(".event-view-tabs");
  const tables = Array.from(document.querySelectorAll("#calendar .day-table"));

  // Se la langetoj ankoraŭ ne estas fiksitaj,
  // ne ŝanĝi la rulpozicion.
  if (!tabs || tabs.getBoundingClientRect().top > 1) {
    renderEventView();
    return;
  }

  const boundary = tabs.getBoundingClientRect().bottom;

  const visibleTable = tables.find(
    (table) => table.getBoundingClientRect().bottom > boundary,
  );

  const day = visibleTable?.dataset.day;

  // Rekonstrui la kalendaron
  renderEventView();

  if (!day) return;

  // Retrovi la saman tagon en la nova kalendaro
  requestAnimationFrame(() => {
    const newTables = Array.from(
      document.querySelectorAll("#calendar .day-table"),
    );

    const target =
      newTables.find((table) => table.dataset.day === day) ||
      newTables.find((table) => table.dataset.day > day) ||
      newTables[newTables.length - 1];

    if (!target) return;

    const position =
      target.getBoundingClientRect().top +
      window.scrollY -
      tabs.offsetHeight -
      8;

    window.scrollTo({
      top: Math.max(0, position),
      behavior: "instant",
    });
  });
}

// ================================
// --- SERĈADO EN LA PROGRAMEROJ
// ================================

let eventSearchText = "";

function getEventSearchPattern() {
  if (printingFullCalendar || !starredEventsEnabled()) return null;

  const query = eventSearchText.trim();
  if (!query) return null;

  // La serĉteksto estas laŭvorta, ne regula esprimo.
  const pattern = query
    .split(/\s+/u)
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("\\s+");
  return new RegExp(pattern, "giu");
}

// Eltiri tekston kun spacoj inter blokoj, konservante la tekstnodojn.
function searchTextNodes(root) {
  let text = "";
  const nodes = [];
  const blocks = new Set(["P", "DIV", "LI", "UL", "OL", "PRE"]);

  function visit(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const start = text.length;
      text += node.data;
      nodes.push({ node, start, end: text.length });
      return;
    }
    if (
      node.nodeType !== Node.ELEMENT_NODE &&
      node.nodeType !== Node.DOCUMENT_FRAGMENT_NODE
    )
      return;
    if (node.nodeName === "BR") {
      text += " ";
      return;
    }
    const block = blocks.has(node.nodeName);
    if (block) text += " ";
    node.childNodes.forEach(visit);
    if (block) text += " ";
  }

  visit(root);
  return { text, nodes };
}

function eventMatchesSearch(ev, pattern) {
  const fields = [ev.summary || "(Sen titolo)", ev.location || ""];

  if (!ev.allDay) {
    const s = parseDate(ev.start);
    let e = parseDate(ev.end);
    if (s && !isNaN(s)) {
      if (!e || isNaN(e)) e = new Date(s.getTime() + 60 * 60 * 1000);
      fields.push(`${formatTime(s)} - ${formatTime(e)}`);
    }
  }

  if (ev.description) {
    const description = document.createElement("template");
    description.innerHTML = ev.description;
    fields.push(searchTextNodes(description.content).text);
  }

  return fields.some((text) => text.search(pattern) !== -1);
}

// Emfazi kongruojn sen forigi ligilojn aŭ la formatadon de la teksto.
function highlightEventSearch(root) {
  const pattern = getEventSearchPattern();
  if (!pattern) return;

  const { text, nodes } = searchTextNodes(root);
  const matches = Array.from(text.matchAll(pattern), (match) => ({
    start: match.index,
    end: match.index + match[0].length,
  }));

  for (const { node, start, end } of nodes) {
    const ranges = matches.filter(
      (match) => match.start < end && match.end > start,
    );
    if (!ranges.length) continue;

    const fragment = document.createDocumentFragment();
    let offset = 0;
    for (const match of ranges) {
      const from = Math.max(0, match.start - start);
      const to = Math.min(node.length, match.end - start);
      fragment.append(node.data.slice(offset, from));
      const mark = document.createElement("mark");
      mark.className = "event-search-match";
      mark.textContent = node.data.slice(from, to);
      fragment.append(mark);
      offset = to;
    }
    fragment.append(node.data.slice(offset));
    node.replaceWith(fragment);
  }
}

function initEventSearch() {
  const input = document.getElementById("eventSearch");
  const clear = document.getElementById("clearEventSearch");
  if (!input || !clear) return;

  function update() {
    eventSearchText = input.value;
    clear.hidden = input.value.length === 0;
    renderEventView();
  }

  input.addEventListener("input", update);
  clear.addEventListener("click", () => {
    input.value = "";
    input.focus({ preventScroll: true });
    update();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") event.preventDefault();
    if (event.key === "Escape" && input.value) {
      event.preventDefault();
      clear.click();
    }
  });
  update();
}

// Montri la elektitan programon
function renderEventView() {
  if (allCalendarEvents === null) return;

  let events = allCalendarEvents;

  if (
    starredEventsEnabled() &&
    activeEventView === "starred" &&
    !printingFullCalendar
  ) {
    events = events.filter((ev) => isAlwaysVisible(ev) || isStarred(ev));
  }

  updateStarredControls();

  const pattern = getEventSearchPattern();
  if (pattern) events = events.filter((ev) => eventMatchesSearch(ev, pattern));

  const status = document.getElementById("eventSearchStatus");
  if (status) {
    status.hidden = !pattern;
    status.textContent = pattern
      ? events.length
        ? `${events.length} trovitaj programeroj`
        : "Neniu programero trovita."
      : "";
  }

  if (pattern) {
    const noStarred = document.getElementById("noStarredEvents");
    if (noStarred) noStarred.hidden = true;
    if (!events.length) {
      document.getElementById("calendar").replaceChildren();
      return;
    }
  }

  buildCalendar(events);
}

// Krei la stelbutonon
function createStarButton(ev) {
  if (!starredEventsEnabled() || printingFullCalendar || isAlwaysVisible(ev)) {
    return null;
  }

  const key = getEventKey(ev);
  if (!key) return null;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "event-star";
  button.dataset.eventKey = key;

  button.setAttribute(
    "aria-label",
    "Steligi la eventon: " + (ev.summary || "(Sen titolo)"),
  );

  function updateButton(target = button) {
    const starred = starredEvents.has(key);

    target.textContent = starred ? "★" : "☆";
    target.classList.toggle("steligita", starred);
    target.setAttribute("aria-pressed", String(starred));

    target.title = starred ? "Malsteligi la eventon" : "Steligi la eventon";
  }

  button.addEventListener("click", () => {
    if (starredEvents.has(key)) {
      starredEvents.delete(key);
    } else {
      starredEvents.add(key);
    }

    saveStarredEvents();
    updateButton();

    // Ĝisdatigi ĉiujn aperojn de la sama evento (ankaŭ plurtagajn)
    document.querySelectorAll(".event-star").forEach((otherButton) => {
      if (otherButton.dataset.eventKey === key) updateButton(otherButton);
    });

    updateStarredControls();

    // Rekonstrui la programon nur se necese
    if (activeEventView === "starred") {
      renderEventView();

      document
        .getElementById("showStarredEvents")
        .focus({ preventScroll: true });
    }
  });

  updateButton();

  return button;
}

// ================================
// --- KONSTRUI KALENDARON (Dinamika horaro)
// ================================
// Kalkuli la sekvan kalendaran tagon
function nextCalendarDay(key) {
  const date = new Date(key + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function buildCalendar(events) {
  try {
    const container = document.getElementById("calendar");
    if (!container) return;
    container.innerHTML = "";

    // 1. Grupigi eventojn laŭ tago
    const days = {};
    events.forEach((ev) => {
      if (!ev || !ev.start) return;

      // Tuttagaj eventoj: DTEND estas ekskluziva
      if (ev.allDay) {
        const startDay = ev.start.replace(
          /^(\d{4})(\d{2})(\d{2})$/,
          "$1-$2-$3",
        );
        const endDay = ev.end
          ? ev.end.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3")
          : nextCalendarDay(startDay);

        let key = startDay < EVENT_START ? EVENT_START : startDay;
        while (key < endDay && key <= EVENT_END) {
          if (!days[key]) days[key] = [];
          days[key].push(ev);
          key = nextCalendarDay(key);
        }
        return;
      }

      const s = parseDate(ev.start);
      if (!s || isNaN(s)) return;
      const key = s.toLocaleDateString("en-CA", {
        timeZone: EVENT_TIMEZONE,
      });
      if (!days[key]) days[key] = [];
      days[key].push(ev);
    });

    if (Object.keys(days).length === 0) {
      container.innerHTML =
        '<p style="padding:20px;">Neniuj eventoj en la dosiero.</p>';
      return;
    }

    // 2. Por ĉiu tago
    Object.keys(days)
      .sort()
      .forEach((key) => {
        const date = new Date(key);
        const title = formatDateEO(date);

        const allDayEvents = (days[key] || []).filter((ev) => ev.allDay);
        const dayEvents = (days[key] || []).filter((ev) => !ev.allDay);

        // Kalkuli komencan kaj finan horon laŭ eventoj
        let minHour = 24;
        let maxHour = 0;

        dayEvents.forEach((ev) => {
          const s = parseDate(ev.start);
          let e = parseDate(ev.end);
          if (!e || isNaN(e)) e = new Date(s.getTime() + 60 * 60 * 1000);
          const sh = getHourDecimal(s);
          const eh = getHourDecimal(e);
          if (sh < minHour) minHour = sh;
          if (eh > maxHour) maxHour = eh;
        });

        if (minHour === 24) minHour = 9; // fallback
        if (maxHour === 0) maxHour = 23; // fallback

        const H_START = Math.floor(minHour);
        const H_END = Math.ceil(maxHour);
        const HOURS_COUNT = dayEvents.length > 0 ? H_END - H_START + 1 : 0;

        // 3. Prepari eventojn kun startIdx kaj duration
        const enriched = dayEvents
          .map((ev) => {
            const s = parseDate(ev.start);
            let e = parseDate(ev.end);
            if (!e || isNaN(e)) e = new Date(s.getTime() + 60 * 60 * 1000);
            const startHour = parseInt(
              s.toLocaleString("en-US", {
                hour12: false,
                hour: "numeric",
                timeZone: EVENT_TIMEZONE,
              }),
            );
            const startIdx = startHour - H_START; // startIdx relativo al H_START dinamiko
            const duration = Math.max(
              1,
              Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60)),
            );
            return { ev, s, e, startIdx, duration, startHour };
          })
          .filter(
            (x) => x.startIdx < HOURS_COUNT && x.startIdx + x.duration > 0,
          )
          .sort((a, b) => {
            if (a.startIdx !== b.startIdx) return a.startIdx - b.startIdx;
            return b.duration - a.duration;
          });

        // 4. Konstrui la logikajn lanes
        const lanes = [];
        enriched.forEach((item) => {
          const start = Math.max(0, item.startIdx);
          const endExclusive = Math.min(
            HOURS_COUNT,
            item.startIdx + item.duration,
          );
          let placed = false;

          for (let li = 0; li < lanes.length; li++) {
            let lane = lanes[li];
            let free = true;
            for (let k = start; k < endExclusive; k++) {
              if (lane[k] !== null) {
                free = false;
                break;
              }
            }
            if (free) {
              lane[start] = { type: "event", item };
              for (let k = start + 1; k < endExclusive; k++)
                lane[k] = { type: "cont" };
              placed = true;
              break;
            }
          }

          if (!placed) {
            const newLane = new Array(HOURS_COUNT).fill(null);
            newLane[start] = { type: "event", item };
            for (let k = start + 1; k < endExclusive; k++)
              newLane[k] = { type: "cont" };
            lanes.push(newLane);
          }
        });

        // 5. Tabel-larĝo laŭ necesaj lanes
        let maxLaneCols = lanes.length;
        if (maxLaneCols < 1) maxLaneCols = 1;

        const blockedUntil = new Array(maxLaneCols).fill(0);

        const table = document.createElement("table");
        table.className = "day-table";
        table.dataset.day = key;
        const headerColspan = 1 + maxLaneCols;
        table.innerHTML = `<thead><tr><th colspan="${headerColspan}">${title}</th></tr></thead>`;

        // Difini la larĝon de la kolumnoj
        const colgroup = document.createElement("colgroup");

        // Kolumno de la horoj
        const hourCol = document.createElement("col");
        hourCol.className = "hour-column";
        colgroup.appendChild(hourCol);

        // Samlarĝaj kolumnoj de la eventoj
        for (let i = 0; i < maxLaneCols; i++) {
          const col = document.createElement("col");
          col.className = "event-column";
          colgroup.appendChild(col);
        }

        table.prepend(colgroup);

        const tbody = document.createElement("tbody");

        // Montri tuttagajn eventojn super la horaro
        allDayEvents.forEach((ev) => {
          const tr = document.createElement("tr");

          const td = document.createElement("td");
          td.colSpan = headerColspan;
          td.className = "all-day-event";

          const eventoDiv = document.createElement("div");
          eventoDiv.className = "evento";

          // Titolo
          const strong = document.createElement("strong");
          strong.textContent = ev.summary || "(Sen titolo)";
          highlightEventSearch(strong);
          eventoDiv.appendChild(strong);

          // Loko inter krampoj
          if (ev.location) {
            const em = document.createElement("em");
            em.textContent = ` (${ev.location})`;
            highlightEventSearch(em);
            eventoDiv.appendChild(em);
          }

          // Priskribo en la sama linio
          if (ev.description) {
            const descDiv = document.createElement("div");
            descDiv.className = "desc";
            descDiv.innerHTML = ev.description;

            // Anstataŭigi linisaltojn per spacoj
            descDiv.querySelectorAll("br").forEach((br) => {
              br.replaceWith(" ");
            });

            descDiv.querySelectorAll("p, div, li, pre").forEach((el) => {
              el.append(" ");
            });

            if (!printingFullCalendar) {
              shortenDescription(descDiv, { ev });
            }

            highlightEventSearch(descDiv);
            descDiv.prepend(document.createTextNode(": "));

            eventoDiv.appendChild(descDiv);
          }

          // Stelo dekstre de la tuttaga evento
          const starButton = createStarButton(ev);
          if (starButton) {
            const content = document.createElement("div");
            content.className = "all-day-content";
            while (eventoDiv.firstChild) {
              content.appendChild(eventoDiv.firstChild);
            }
            eventoDiv.append(content, starButton);
          }

          td.appendChild(eventoDiv);
          tr.appendChild(td);
          tbody.appendChild(tr);
        });

        for (let hourIdx = 0; hourIdx < HOURS_COUNT; hourIdx++) {
          const currentHour = H_START + hourIdx;
          const tr = document.createElement("tr");

          // Unua kolono: dinamika horo laŭ evento komencanta
          const hourTd = document.createElement("td");
          hourTd.className = "hora";
          const startingEvent = enriched.find((x) => x.startIdx === hourIdx);
          hourTd.textContent = startingEvent
            ? formatTime(startingEvent.s)
            : `${String(currentHour).padStart(2, "0")}:00`;
          tr.appendChild(hourTd);

          // Se estas sekvo ekde supre (antaŭ pritrakti eventojn en tiu ĉi horizontala vico)
          const priorBlocked = blockedUntil.map((v) => v > hourIdx);

          // --- Se ne estas lanes, malplena ĉelo
          if (lanes.length === 0) {
            const td = document.createElement("td");
            tr.appendChild(td);
            tbody.appendChild(tr);
            continue;
          }

          // --- Normala lane mode ---
          for (let li = 0; li < maxLaneCols; li++) {
            if (blockedUntil[li] > hourIdx) continue;

            const cell = lanes[li] ? lanes[li][hourIdx] : null;

            if (!cell) {
              const td = document.createElement("td");
              tr.appendChild(td);
            } else if (cell.type === "event") {
              const { item } = cell;
              const td = document.createElement("td");
              const spanRows = Math.min(item.duration, HOURS_COUNT - hourIdx);
              td.rowSpan = spanRows;

              const eventoDiv = document.createElement("div");
              eventoDiv.className = "evento";

              // ================================
              // --- ASIGNI KOLOROJN LAŬ PREFIKSOJ
              // ================================
              const title = (item.ev.summary || "").trim();

              function startsWithInsensitive(text, prefix) {
                return text.toLowerCase().startsWith(prefix.toLowerCase());
              }

              let colorClass = "";

              if (startsWithInsensitive(title, "E:")) colorClass = "cat-e";
              else if (startsWithInsensitive(title, "Matenman"))
                colorClass = "cat-mangho";
              else if (startsWithInsensitive(title, "Tagman"))
                colorClass = "cat-mangho";
              else if (startsWithInsensitive(title, "Vesperman"))
                colorClass = "cat-mangho";
              else if (startsWithInsensitive(title, "ML"))
                colorClass = "cat-ml";
              else if (startsWithInsensitive(title, "P:")) colorClass = "cat-p";
              else if (
                startsWithInsensitive(title, "Libro") ||
                startsWithInsensitive(title, "K:")
              )
                colorClass = "cat-k";
              else if (startsWithInsensitive(title, "D:")) colorClass = "cat-d";
              else if (startsWithInsensitive(title, "M:")) colorClass = "cat-m";
              else if (startsWithInsensitive(title, "S:")) colorClass = "cat-s";
              else if (
                startsWithInsensitive(title, "AT:") ||
                startsWithInsensitive(title, "Forlasi")
              )
                colorClass = "cat-matena";
              else if (startsWithInsensitive(title, "MU:"))
                colorClass = "cat-mu";
              else if (startsWithInsensitive(title, "VP:"))
                colorClass = "cat-vp";
              else if (startsWithInsensitive(title, "Ludo:"))
                colorClass = "cat-ludo";
              else if (startsWithInsensitive(title, "Bruligo"))
                colorClass = "cat-bruligo";

              // Apliki class al TD
              if (colorClass) td.classList.add(colorClass);

              // 1. Titolo
              const strong = document.createElement("strong");
              strong.textContent = item.ev.summary || "(Sen titolo)";
              highlightEventSearch(strong);
              eventoDiv.appendChild(strong);
              eventoDiv.appendChild(document.createElement("br"));

              const starButton = createStarButton(item.ev);

              // 2. Horaro
              const horario = document.createElement("span");
              horario.textContent = `${formatTime(item.s)} - ${formatTime(item.e)}`;
              highlightEventSearch(horario);

              if (starButton && STAR_POSITION === "time") {
                const timeRow = document.createElement("div");
                timeRow.className = "event-time-row";

                timeRow.append(horario, starButton);
                eventoDiv.appendChild(timeRow);
              } else {
                eventoDiv.appendChild(horario);
                eventoDiv.appendChild(document.createElement("br"));
              }

              // 3. Loko
              if (item.ev.location) {
                const em = document.createElement("em");
                em.textContent = item.ev.location;
                highlightEventSearch(em);
                eventoDiv.appendChild(em);
                eventoDiv.appendChild(document.createElement("br"));
              }

              // 4. Stelo sub la loko
              if (starButton && STAR_POSITION === "bottom") {
                const starRow = document.createElement("div");
                starRow.className = "event-star-bottom";

                starRow.appendChild(starButton);
                eventoDiv.appendChild(starRow);
              }

              // 4. Priskribo (per innerHTML SED post purigado!)
              if (item.ev.description) {
                const descDiv = document.createElement("div");
                descDiv.className = "desc";
                // Uzu innerHTML ĉar la enhavo jam estas purigita de DOMPurify
                descDiv.innerHTML = item.ev.description;

                shortenDescription(descDiv, item);
                highlightEventSearch(descDiv);

                eventoDiv.appendChild(descDiv);
              }

              td.appendChild(eventoDiv);
              tr.appendChild(td);

              blockedUntil[li] = hourIdx + spanRows;
            }
          }

          // ===================================
          // --- MARKU VICIOJN KUN NUR UNU evento
          // ==================================
          // ĉiuj realaj ĉeloj krom la horo
          const dataTds = Array.from(tr.children).filter(
            (td) => !td.classList.contains("hora"),
          );

          // ĉeloj, kiuj enhavas realan eventon (ne sinsekvajn)
          const eventTds = dataTds.filter((td) => td.querySelector(".evento"));

          // nur marki se EKZAKTE UNU ĉelo/evento kaj
          // NE estas sinsekvo devenanta de supraj horizontalaj vicoj.
          const thereWasContinuationFromAbove = priorBlocked.some(Boolean);

          if (eventTds.length === 1 && !thereWasContinuationFromAbove) {
            const eventTd = eventTds[0];
            eventTd.classList.add("solo-evento");

            // marki dekstren (nur la malplenajn realajn ĉelojn, ne la kolono pri horoj)
            let markRight = false;
            dataTds.forEach((td) => {
              if (td === eventTd) {
                markRight = true;
                return;
              }
              if (markRight && !td.querySelector(".evento")) {
                td.classList.add("malplena-dekstra");
              }
            });
          }

          tbody.appendChild(tr);
        }

        table.appendChild(tbody);

        // ================================
        // --- MARKI MALPLENAJN ĈELOJN
        // ================================
        const allRows = table.querySelectorAll("tr");
        allRows.forEach((tr) => {
          // Neglekti horan kolonon:
          const tds = Array.from(tr.children).filter(
            (td) => !td.classList.contains("hora"),
          );
          tds.forEach((td) => {
            // Nur se la ĉelo ne enhavas div.event kaj ne havas vicintervalon kiu igas ĝin parto de alia evento
            if (!td.querySelector(".evento") && td.innerHTML.trim() === "") {
              td.classList.add("malplena");
            }
          });
        });

        setupDayFolding(table, key);
        container.appendChild(table);
      });
  } catch (err) {
    console.error("Eraro en buildCalendar:", err);
  }
}

// ================================
// --- KOPII ICS-LIGILON AL TONDUJO
// ================================
function copyICSLink() {
  const icsURL = ICS_PUBLIC_URL;

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard
      .writeText(icsURL)
      .then(() => {
        showCopyFeedback("Ligilo kopiita!");
      })
      .catch((err) => {
        console.error("Eraro kopiante:", err);
      });
  } else {
    // Fallback por malnovaj retumiloj
    const tempInput = document.createElement("textarea");
    tempInput.value = icsURL;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand("copy");
    document.body.removeChild(tempInput);
    showCopyFeedback("Ligilo kopiita!");
  }
}

// ================================
// --- VIDEBLA FEEDBACK
// ================================
let copyFeedbackTimeout;

function showCopyFeedback(message) {
  const btn = document.getElementById("copyICS");
  if (!btn) return;

  // Konservi la antaŭan konduton en la aliaj versioj
  if (!btn.querySelector(".copy-icon")) {
    const originalText = btn.textContent;
    btn.textContent = message;

    setTimeout(() => {
      btn.textContent = originalText;
    }, 2000);

    return;
  }

  // Montri konfirman ikonon
  clearTimeout(copyFeedbackTimeout);

  btn.classList.add("kopiita");
  btn.title = message;
  btn.setAttribute("aria-label", message);

  copyFeedbackTimeout = setTimeout(() => {
    btn.classList.remove("kopiita");
    btn.title = "Kopii la kalendaran ligilon";
    btn.setAttribute("aria-label", "Kopii la kalendaran ligilon");
  }, 2000);
}

// Aktivigi eventon
document.addEventListener("DOMContentLoaded", () => {
  const copyBtn = document.getElementById("copyICS");
  copyBtn?.addEventListener("click", copyICSLink);
});

// ================================
// --- AŬTOMATA ADAPTADO DE A4-PRESADO
// ================================

// A4 horizontala: 297 × 210 mm, kun marĝenoj de 5 mm.
const PRINT_WIDTH_MM = 287;
const PRINT_HEIGHT_MM = 198;
const PRINT_SAFETY_MM = 1;

// Uzi la samajn regulojn kiel dum presado, ankaŭ se la retumilo
// ankoraŭ montras la ekranajn stilojn dum beforeprint.
function collectPrintStyles() {
  const chunks = [];
  function isPrintMedia(media) {
    return (
      !media ||
      media.split(",").some((part) => /^(all|print)?\s*$/.test(part.trim()))
    );
  }
  function collect(rules) {
    for (const rule of rules) {
      if (rule.type === CSSRule.MEDIA_RULE) {
        if (isPrintMedia(rule.conditionText)) collect(rule.cssRules);
      } else if (rule.type === CSSRule.IMPORT_RULE) {
        if (isPrintMedia(rule.media.mediaText)) {
          try {
            collect(rule.styleSheet.cssRules);
          } catch (error) {
            console.warn("Ne eblis legi importitan presstilon:", error);
          }
        }
      } else if (rule.type !== CSSRule.PAGE_RULE) {
        chunks.push(rule.cssText);
      }
    }
  }
  for (const sheet of document.styleSheets) {
    if (sheet.disabled || !isPrintMedia(sheet.media.mediaText)) continue;
    try {
      collect(sheet.cssRules);
    } catch (error) {
      console.warn("Ne eblis legi eksteran stilfolion:", error);
    }
  }
  return chunks.join("\n");
}

// Mezuri ekster la videbla paĝo, je la efektiva larĝo de A4.
function fitPrintTables() {
  const tables = Array.from(document.querySelectorAll("#calendar .day-table"));
  if (!tables.length) return;

  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.style.cssText = `position:fixed;left:-20000px;top:0;width:${PRINT_WIDTH_MM}mm;height:200mm;border:0;visibility:hidden;pointer-events:none;`;
  document.body.appendChild(frame);
  try {
    const doc = frame.contentDocument;
    doc.documentElement.setAttribute("lang", "eo");
    const theme = document.documentElement.getAttribute("data-theme");
    if (theme) doc.documentElement.setAttribute("data-theme", theme);
    doc.body.className = document.body.className;
    const style = doc.createElement("style");
    style.textContent =
      collectPrintStyles() +
      `
      html, body { margin:0 !important; padding:0 !important; width:${PRINT_WIDTH_MM}mm !important; }
      body::before { display:none !important; }
      #calendar { width:100% !important; margin:0 !important; padding:0 !important; }
      table.day-table { height:auto !important; max-height:none !important; margin:0 !important; }
    `;
    doc.head.appendChild(style);
    const container = doc.createElement("div");
    container.id = "calendar";
    doc.body.appendChild(container);
    const ruler = doc.createElement("div");
    ruler.style.height = `${PRINT_HEIGHT_MM - PRINT_SAFETY_MM}mm`;
    doc.body.appendChild(ruler);
    const available = ruler.getBoundingClientRect().height;
    ruler.remove();
    if (!available) throw new Error("Ne eblis mezuri la presareon");

    for (const table of tables) {
      const clone = doc.importNode(table, true);
      container.replaceChildren(clone);
      function measure(scale) {
        clone.style.setProperty("--pres-skalo", String(scale));
        clone.style.setProperty("zoom", String(scale), "important");
        return clone.getBoundingClientRect().height;
      }
      let scale = 1;
      const naturalHeight = measure(1);
      if (!naturalHeight) throw new Error("Ne eblis mezuri la tabelon");
      if (naturalHeight > available) {
        // Serĉi la plej grandan skalon kiu ankoraŭ eniras la folion.
        let low = 0.1;
        let high = 1;
        if (measure(low) > available) {
          // Ne kaŝi enhavon se eĉ ekstrema malgrandigo ne sufiĉas.
          console.warn(
            "La tago estas tro longa por unu A4-folio:",
            table.dataset.day,
          );
          scale = low;
        } else {
          for (let i = 0; i < 13; i++) {
            const mid = (low + high) / 2;
            if (measure(mid) <= available) low = mid;
            else high = mid;
          }
          scale = Math.floor(low * 1000) / 1000;
        }
      }
      table.style.setProperty("--pres-skalo", String(scale));
      if (scale < 0.65) {
        console.warn("Tre malgranda presita teksto:", table.dataset.day, scale);
      }
      console.debug("A4:", table.dataset.day, "skalo:", scale);
    }
  } finally {
    frame.remove();
  }
}

// Nur calendar.js estas uzata de la ĉefa kalendaro kaj Kolora A4.
// La ekrana stilo kaj la aparta A3-versio restas netuŝitaj.
const printFitStyle = document.createElement("style");
printFitStyle.textContent = `@media print {
  body::before { display:none !important; }
  table.day-table {
    zoom: var(--pres-skalo, 1);
    height: calc(${PRINT_HEIGHT_MM}mm / var(--pres-skalo, 1)) !important;
    max-height: none !important;
    width: 100% !important;
    break-inside: avoid !important;
    page-break-inside: avoid !important;
  }
  #calendar > table.day-table:last-child {
    break-after: auto !important;
    page-break-after: auto !important;
  }
}`;
document.head.appendChild(printFitStyle);

window.addEventListener("beforeprint", () => {
  printingFullCalendar = true;
  renderEventView();
  try {
    fitPrintTables();
  } catch (error) {
    console.error("Eraro dum adaptado de A4-presado:", error);
  }
});

window.addEventListener("afterprint", () => {
  printingFullCalendar = false;
  renderEventView();
});
