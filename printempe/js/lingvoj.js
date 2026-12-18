// ================================
// --- LINGVOJ DE LA INTERFACO
// ================================

const DEFAULT_LANGUAGE = "eo";

// Nur sekuraj lingvokodoj povas esti uzataj kiel dosiernomoj.
function normalizeLanguage(value) {
  if (
    typeof value !== "string" ||
    !/^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,3}$/i.test(value)
  ) {
    return DEFAULT_LANGUAGE;
  }
  return value.toLowerCase();
}

async function readDictionary(baseUrl, language) {
  const response = await fetch(
    new URL(`lingvoj/${language}.json`, baseUrl),
    { cache: "no-store" },
  );
  if (!response.ok) throw new Error(`Ne eblis ŝarĝi la lingvon: ${language}`);
  const dictionary = await response.json();
  if (!dictionary || typeof dictionary !== "object" || Array.isArray(dictionary)) {
    throw new Error(`Nevalida lingvodosiero: ${language}`);
  }
  return dictionary;
}

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isWeekdayList = (value) =>
  Array.isArray(value) && value.length === 7 && value.every(isText);

export async function loadLanguage(baseUrl, requestedLanguage) {
  const preferred = normalizeLanguage(requestedLanguage);
  const fallback = await readDictionary(baseUrl, DEFAULT_LANGUAGE);
  let language = DEFAULT_LANGUAGE;
  let dictionary = fallback;

  if (preferred !== DEFAULT_LANGUAGE) {
    try {
      dictionary = await readDictionary(baseUrl, preferred);
      language = preferred;
    } catch (error) {
      console.warn("La elektita lingvo ne disponeblas; Esperanto estos uzata.", error);
    }
  }

  function t(key, params = {}) {
    const value = Object.hasOwn(dictionary, key) && isText(dictionary[key])
      ? dictionary[key]
      : Object.hasOwn(fallback, key) && isText(fallback[key])
        ? fallback[key]
        : key;
    // Anstataŭigo de parametroj kiel {count} kaj {title}; neniu HTML.
    return value.replace(/\{([a-z_]+)\}/g, (match, name) =>
      Object.hasOwn(params, name) ? String(params[name]) : match,
    );
  }

  function formatDate(key) {
    // ISO-dato jam reprezentas la tagon en la horzono de la evento.
    // Ne rekonvertu la daton al alia horzono (tio povus ŝanĝi la semajntagon).
    const [year, month, day] = key.split("-");
    const date = new Date(`${key}T00:00:00Z`);
    const weekdays = isWeekdayList(dictionary.weekdays)
      ? dictionary.weekdays
      : fallback.weekdays;
    return t("date_header", {
      weekday: weekdays[date.getUTCDay()],
      year,
      month,
      day,
    });
  }

  function applyDocument(config) {
    document.documentElement.lang = language;
    const eventName = isText(config.event_name) ? config.event_name.trim() : t("program");
    const params = { event_name: eventName };

    for (const element of document.querySelectorAll("[data-i18n]")) {
      element.textContent = t(element.dataset.i18n, params);
    }

    // Traduki ankaŭ nevideblajn etikedojn por alirebleco.
    for (const attribute of ["title", "aria-label", "placeholder"]) {
      const marker = `data-i18n-${attribute}`;
      for (const element of document.querySelectorAll(`[${marker}]`)) {
        element.setAttribute(attribute, t(element.getAttribute(marker), params));
      }
    }

    const organizer = document.getElementById("organizerName");
    if (organizer && isText(config.organizer_name)) {
      // Ne disigi la nomon de la organizaĵo ĉe linifino.
      organizer.textContent = config.organizer_name.trim().replace(/\s+/gu, "\u00a0");
    }

    const fontkodo = document.getElementById("fontkodo");
    if (fontkodo && isText(config.source_code_url)) {
      try {
        const url = new URL(config.source_code_url);
        if (["https:", "http:"].includes(url.protocol)) fontkodo.href = url.href;
      } catch {
        // La komuna deponeja ligilo restas valida.
      }
    }

    if (isText(config.icon_version)) {
      for (const link of document.querySelectorAll('link[href*="favicon.php?size="]')) {
        const url = new URL(link.href);
        url.searchParams.set("v", config.icon_version);
        if (link.href !== url.href) link.href = url.href;
      }
    }

    const impressum = document.getElementById("impressumLink");
    if (impressum && isText(config.impressum_url)) {
      try {
        const url = new URL(config.impressum_url);
        if (["https:", "http:"].includes(url.protocol)) {
          impressum.href = url.href;
          if (isText(config.organizer_name)) {
            const credit = document.getElementById("organizationCredit");
            if (credit) credit.hidden = false;
          }
        }
      } catch {
        // Ne montru nekonfirmitajn organizajn informojn.
      }
    }
  }

  return { language, t, formatDate, applyDocument };
}
