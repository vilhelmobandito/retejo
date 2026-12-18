(() => {
  "use strict";
  const input = document.getElementById("icon-upload");
  const preview = document.getElementById("icon-new-preview");
  const image = document.getElementById("icon-new-image");
  let generation = 0;
  input?.addEventListener("change", () => {
    const current = ++generation;
    preview.hidden = true;
    image.removeAttribute("src");
    const file = input.files[0];
    if (!file || file.type !== "image/png" || file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (current !== generation || typeof reader.result !== "string") return;
      image.src = reader.result;
      preview.hidden = false;
    });
    reader.readAsDataURL(file);
  });
  const reset = document.getElementById("icon-reset");
  reset?.addEventListener("submit", (event) => {
    if (!window.confirm(reset.querySelector("button").dataset.confirm)) event.preventDefault();
  });
})();
