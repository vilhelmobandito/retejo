// ================================
// --- KATEGORIOJ DE PROGRAMEROJ
// ================================

export async function loadCategories(baseUrl) {
  const response = await fetch(new URL("kategorioj.json", baseUrl), {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Ne eblis ŝarĝi la kategoriojn");
  }

  const config = await response.json();
  const { categories, all_day: allDay } = config ?? {};

  // Akcepti nur deksesumajn kolorojn; null signifas heredan tekstkoloron.
  const isColor = (value) =>
    typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);

  const isPalette = (palette) =>
    palette &&
    isColor(palette.background) &&
    (palette.text === null || isColor(palette.text));

  if (
    !isPalette(allDay?.light) ||
    !isPalette(allDay?.dark) ||
    !Array.isArray(categories) ||
    !categories.every(
      (category) =>
        category &&
        typeof category.name === "string" &&
        category.name.trim() !== "" &&
        Array.isArray(category.prefixes) &&
        category.prefixes.length > 0 &&
        category.prefixes.every(
          (prefix) => typeof prefix === "string" && prefix.trim() !== "",
        ) &&
        isPalette(category.light) &&
        isPalette(category.dark) &&
        typeof category.always_visible === "boolean",
    )
  ) {
    throw new Error("Nevalida kategorio-agordo");
  }

  const normalized = categories.map((category) => ({
    ...category,
    prefixes: category.prefixes.map((prefix) => prefix.trim().toLowerCase()),
  }));

  // Pli specifaj prefiksoj havas prioritaton (ekz. E: Eltville antaŭ E:).
  const matches = normalized
    .flatMap((category) =>
      category.prefixes.map((prefix) => ({ prefix, category })),
    )
    .sort((a, b) => b.prefix.length - a.prefix.length);

  const find = (title) => {
    const text = (title || "").trim().toLowerCase();
    return matches.find(({ prefix }) => text.startsWith(prefix))?.category;
  };

  function applyPalette(cell, colors) {
    for (const theme of ["light", "dark"]) {
      const palette = colors[theme];
      cell.style.setProperty(
        `--category-${theme}-background`,
        palette.background,
      );

      if (palette.text !== null) {
        cell.style.setProperty(`--category-${theme}-text`, palette.text);
      }
    }
  }

  function apply(cell, title) {
    const category = find(title);
    if (!category) return;

    cell.classList.add("event-category");
    applyPalette(cell, category);
  }

  function applyAllDay(cell) {
    applyPalette(cell, allDay);
  }

  function isAlwaysVisible(title) {
    return find(title)?.always_visible === true;
  }

  return { apply, applyAllDay, isAlwaysVisible };
}
