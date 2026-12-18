// Redaktilo de kategorioj kaj koloroj, kun tuja antaŭrigardo.
(() => {
  "use strict";

  const form = document.getElementById("categories-form");
  if (!form) return;

  const payload = document.getElementById("category-payload");
  const config = JSON.parse(payload.value);
  const labels = JSON.parse(document.getElementById("category-labels").value);
  const list = document.getElementById("category-list");
  const addButton = document.getElementById("add-category");
  const saveButton = document.getElementById("save-categories");
  const errorBox = document.getElementById("categories-error");
  const defaults = { light: "#1e1e1e", dark: "#f1f5f9" };
  const hasEyedropper = window.isSecureContext && typeof window.EyeDropper === "function";
  const editors = [];
  let nextId = 0;

  function element(tag, className = "", text = "") {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function button(text, title = text, className = "secondary") {
    const node = element("button", className, text);
    node.type = "button";
    node.title = title;
    node.setAttribute("aria-label", title);
    return node;
  }

  function fieldId() {
    return "category-field-" + (++nextId);
  }

  function attachLabel(parent, text, control) {
    control.id = fieldId();
    const label = element("label", "", text);
    label.htmlFor = control.id;
    parent.append(label);
  }

  function normalizedColor(value) {
    const raw = value.trim().replace(/^#/, "");
    if (/^[0-9a-f]{6}$/i.test(raw)) return "#" + raw.toLowerCase();
    if (/^[0-9a-f]{3}$/i.test(raw)) {
      return "#" + raw.toLowerCase().split("").map((c) => c + c).join("");
    }
    return null;
  }

  function validText(value) {
    const text = value.trim();
    return [...text].length >= 1 && [...text].length <= 120 && !/[\u0000-\u001f\u007f-\u009f]/.test(text);
  }

  function showError(text) {
    errorBox.textContent = text;
    errorBox.hidden = !text;
  }

  function markField(input, error, message) {
    error.hidden = !message;
    error.textContent = message || "";
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function colorControl(palette, key, theme, update) {
    const field = element("div", "category-color-field");
    const row = element("div", "color-inputs");
    const picker = element("input", "native-color");
    picker.type = "color";
    const text = element("input", "hex-color");
    text.type = "text";
    text.maxLength = 7;
    text.spellcheck = false;
    text.autocomplete = "off";
    const label = labels[key === "background" ? "background_color" : "text_color"];
    attachLabel(field, label, text);
    picker.setAttribute("aria-label", label + " — " + labels.category_color_picker);
    picker.title = labels.category_color_picker;
    const fallback = defaults[theme];
    let lastColor = palette[key] ?? fallback;
    text.value = lastColor;
    picker.value = lastColor;
    row.append(picker, text);
    let sampleButton = null;
    if (hasEyedropper) {
      sampleButton = button("", label + " — " + labels.eyedropper, "secondary eyedropper");
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("width", "20");
      svg.setAttribute("height", "20");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "1.8");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      svg.setAttribute("aria-hidden", "true");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "m14 7 3 3m-5-5 7 7m-2-2 4-4a2.1 2.1 0 0 0-3-3l-4 4M14 7l-9 9v3h3l9-9M5 19l-2 2");
      svg.append(path);
      sampleButton.append(svg);
      row.append(sampleButton);
    }
    const error = element("p", "field-error");
    error.id = fieldId();
    error.hidden = true;
    text.setAttribute("aria-describedby", error.id);
    field.append(row, error);

    function setColor(color) {
      lastColor = color;
      palette[key] = color;
      picker.value = color;
      update();
    }

    function readHex() {
      if (text.disabled) return true;
      const color = normalizedColor(text.value);
      markField(text, error, color ? "" : labels.invalid_color);
      if (!color) return false;
      setColor(color);
      return true;
    }

    text.addEventListener("input", readHex);
    text.addEventListener("blur", () => {
      if (!text.disabled && readHex()) text.value = palette[key];
    });
    function useColor(color) {
      text.value = color;
      readHex();
    }
    picker.addEventListener("input", () => useColor(picker.value));
    picker.addEventListener("change", () => useColor(picker.value));
    if (sampleButton) {
      sampleButton.addEventListener("click", async () => {
        sampleButton.disabled = true;
        try {
          const result = await new window.EyeDropper().open();
          if (!text.disabled && field.isConnected) useColor(result.sRGBHex);
        } catch (error) {
          if (error.name !== "AbortError") showError(labels.eyedropper_error);
        } finally {
          sampleButton.disabled = text.disabled;
          }
      });
    }

    if (key === "text") {
      const useDefault = element("input");
      useDefault.type = "checkbox";
      useDefault.checked = palette.text === null;
      const defaultLabel = element("label", "default-color");
      defaultLabel.append(useDefault, document.createTextNode(labels.default_text_color));
      field.append(defaultLabel);
      function toggleDefault() {
        const disabled = useDefault.checked;
        palette.text = disabled ? null : lastColor;
        text.disabled = disabled;
        picker.disabled = disabled;
        if (sampleButton) sampleButton.disabled = disabled;
        text.value = disabled ? fallback : lastColor;
        picker.value = text.value;
        markField(text, error, "");
        update();
      }
      useDefault.addEventListener("change", toggleDefault);
      toggleDefault();
    }

    return { field, validate: () => readHex() ? null : text };
  }

  function paint(node, item, theme, title) {
    node.style.backgroundColor = item[theme].background;
    node.style.color = item[theme].text ?? defaults[theme];
    node.textContent = title;
  }

  function createEditor(item, allDay = false) {
    const details = element("details", "category-editor");
    const summary = element("summary", "category-summary");
    const description = element("span", "category-description");
    const title = element("strong", "category-title");
    const prefixes = element("span", "category-prefixes");
    description.append(title, prefixes);
    const swatches = element("span", "category-swatches");
    const compact = {};
    const examples = {};
    const validations = [];
    for (const theme of ["light", "dark"]) {
      compact[theme] = element("span", "category-swatch");
      compact[theme].title = labels[theme + "_mode"];
      swatches.append(compact[theme]);
    }
    summary.append(description, swatches);
    const body = element("div", "category-editor-body");
    details.append(summary, body);

    function update() {
      const name = allDay ? labels.all_day_colors : item.name.trim() || labels.new_category;
      title.textContent = name;
      prefixes.textContent = allDay ? "" : item.prefixes.join(" · ");
      const content = allDay ? labels.example_event :
        (item.prefixes[0] ? item.prefixes[0] + " " : "") + labels.example_event;
      for (const theme of ["light", "dark"]) {
        paint(compact[theme], item, theme, "Aa");
        if (examples[theme]) paint(examples[theme], item, theme, content);
      }
    }

    let nameInput;
    if (!allDay) {
      const fields = element("div", "field-grid");
      const nameField = element("div", "field full-width");
      nameInput = element("input");
      nameInput.type = "text";
      nameInput.maxLength = 120;
      nameInput.value = item.name;
      attachLabel(nameField, labels.category_name, nameInput);
      const nameError = element("p", "field-error");
      nameError.id = fieldId();
      nameError.hidden = true;
      nameInput.setAttribute("aria-describedby", nameError.id);
      nameField.append(nameInput, nameError);
      function validateName() {
        const valid = validText(nameInput.value);
        markField(nameInput, nameError, valid ? "" : labels.invalid_name);
        return valid ? null : nameInput;
      }
      nameInput.addEventListener("input", () => {
        item.name = nameInput.value;
        validateName();
        update();
      });
      validations.push(validateName);

      const prefixField = element("div", "field full-width");
      const prefixInput = element("textarea", "prefix-input");
      prefixInput.rows = Math.max(2, Math.min(5, item.prefixes.length));
      prefixInput.value = item.prefixes.join("\n");
      prefixInput.spellcheck = false;
      attachLabel(prefixField, labels.prefixes, prefixInput);
      const hint = element("p", "hint", labels.prefixes_hint);
      const prefixError = element("p", "field-error");
      hint.id = fieldId();
      prefixError.id = fieldId();
      prefixError.hidden = true;
      prefixInput.setAttribute("aria-describedby", hint.id + " " + prefixError.id);
      prefixField.append(prefixInput, hint, prefixError);
      function validatePrefixes() {
        const valid = item.prefixes.length > 0 && item.prefixes.length <= 50 &&
          item.prefixes.every(validText);
        markField(prefixInput, prefixError, valid ? "" : labels.invalid_prefixes);
        return valid ? null : prefixInput;
      }
      prefixInput.addEventListener("input", () => {
        item.prefixes = prefixInput.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
        validatePrefixes();
        update();
      });
      validations.push(validatePrefixes);

      const always = element("input");
      always.type = "checkbox";
      always.checked = item.always_visible;
      always.addEventListener("change", () => { item.always_visible = always.checked; });
      const visible = element("label", "category-checkbox");
      visible.append(always, document.createTextNode(labels.always_visible_label));
      const visibility = element("div", "field full-width");
      visibility.append(visible, element("p", "hint", labels.always_visible_hint));
      fields.append(nameField, prefixField, visibility);
      body.append(fields);
    }
    const palettes = element("div", "palette-grid");
    for (const theme of ["light", "dark"]) {
      const panel = element("div", "palette");
      const heading = element("h3", "", labels[theme + "_mode"]);
      examples[theme] = element("div", "event-preview");
      const bg = colorControl(item[theme], "background", theme, update);
      const fg = colorControl(item[theme], "text", theme, update);
      validations.push(bg.validate, fg.validate);
      panel.append(heading, examples[theme], bg.field, fg.field);
      palettes.append(panel);
    }
    body.append(palettes);
    const editor = { item, details, nameInput, validations };
    if (!allDay) {
      const actions = element("div", "category-actions");
      const up = button("↑", labels.move_up);
      const down = button("↓", labels.move_down);
      const remove = button(labels.delete_category, labels.delete_category, "secondary danger");
      editor.up = up;
      editor.down = down;
      up.addEventListener("click", () => move(editor, -1));
      down.addEventListener("click", () => move(editor, 1));
      remove.addEventListener("click", () => {
        if (!window.confirm(labels.confirm_delete_category)) return;
        const index = editors.indexOf(editor);
        editors.splice(index, 1);
        config.categories.splice(index, 1);
        details.remove();
        refreshList();
        (editors[index]?.details.querySelector("summary") || addButton).focus();
      });
      actions.append(up, down, remove);
      body.append(actions);
    }
    update();
    return editor;
  }

  const empty = element("p", "hint empty-categories", labels.no_categories);
  function refreshList() {
    if (!empty.isConnected) list.append(empty);
    empty.hidden = editors.length !== 0;
    addButton.disabled = editors.length >= 200;
    addButton.title = addButton.disabled ? labels.max_categories : "";
    editors.forEach((editor, index) => {
      editor.up.disabled = index === 0;
      editor.down.disabled = index === editors.length - 1;
    });
  }

  function move(editor, delta) {
    const index = editors.indexOf(editor);
    const next = index + delta;
    if (next < 0 || next >= editors.length) return;
    const target = editors[next];
    [editors[index], editors[next]] = [editors[next], editors[index]];
    [config.categories[index], config.categories[next]] =
      [config.categories[next], config.categories[index]];
    if (delta < 0) list.insertBefore(editor.details, target.details);
    else list.insertBefore(target.details, editor.details);
    refreshList();
    const control = delta < 0 ? editor.up : editor.down;
    if (control.disabled) editor.details.querySelector("summary").focus();
    else control.focus();
  }

  const allDay = createEditor(config.all_day, true);
  document.getElementById("all-day-editor").append(allDay.details);
  for (const category of config.categories) {
    const editor = createEditor(category);
    editors.push(editor);
    list.append(editor.details);
  }
  refreshList();
  addButton.addEventListener("click", () => {
    if (editors.length >= 200) return;
    const category = {
      name: "", prefixes: [],
      light: { background: "#ffffff", text: null },
      dark: { background: "#394c64", text: null },
      always_visible: false,
    };
    config.categories.push(category);
    const editor = createEditor(category);
    editors.push(editor);
    list.insertBefore(editor.details, empty);
    editor.details.open = true;
    refreshList();
    editor.nameInput.focus();
  });

  form.addEventListener("submit", (event) => {
    showError("");
    let firstInvalid = null;
    for (const editor of [allDay, ...editors]) {
      for (const validate of editor.validations) {
        const invalid = validate();
        if (invalid && !firstInvalid) {
          firstInvalid = invalid;
          editor.details.open = true;
        }
      }
    }
    if (firstInvalid) {
      event.preventDefault();
      showError(labels.categories_validation_error);
      firstInvalid.focus();
      return;
    }
    const value = JSON.stringify(config);
    if (new TextEncoder().encode(value).length > 524288) {
      event.preventDefault();
      showError(labels.categories_validation_error);
      return;
    }
    payload.value = value;
  });
  saveButton.disabled = false;
})();
